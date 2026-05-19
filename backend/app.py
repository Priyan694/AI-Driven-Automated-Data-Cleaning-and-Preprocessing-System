from __future__ import annotations

import hashlib
import os
import re
import uuid
import warnings
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from typing import Any

import numpy as np
import pandas as pd
from flask import Flask, jsonify, request, send_file
from sklearn.ensemble import IsolationForest, RandomForestClassifier, RandomForestRegressor
from sklearn.impute import SimpleImputer
from sklearn.metrics import accuracy_score, f1_score, mean_absolute_error, r2_score
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import OrdinalEncoder, RobustScaler
from werkzeug.utils import secure_filename

app = Flask(__name__)

BASE_DIR = Path(__file__).resolve().parent
UPLOAD_FOLDER = BASE_DIR / "uploads"
CLEAN_FOLDER = BASE_DIR / "cleaned"
ALLOWED_EXTENSIONS = {"csv"}
PREVIEW_ROWS = 10
MAX_FILE_SIZE_BYTES = 50 * 1024 * 1024
RANDOM_STATE = 42

app.config["MAX_CONTENT_LENGTH"] = MAX_FILE_SIZE_BYTES

UPLOAD_FOLDER.mkdir(parents=True, exist_ok=True)
CLEAN_FOLDER.mkdir(parents=True, exist_ok=True)

SENSITIVE_NAME_PATTERNS = [
    re.compile(pattern, re.IGNORECASE)
    for pattern in [
        r"email",
        r"phone|mobile|contact",
        r"address|street|city|state|country|postal|zip",
        r"name|first_name|last_name|full_name",
        r"ssn|aadhaar|passport|pan|tax",
        r"account|card|iban|swift|bank",
        r"dob|birth",
    ]
]
IDENTIFIER_NAME_PATTERNS = [
    re.compile(pattern, re.IGNORECASE)
    for pattern in [
        r"\bid\b",
        r"user_id|customer_id|order_id|product_id",
        r"phone|mobile|postal|zip|account|passport|pan|ssn|aadhaar",
    ]
]
MISSING_TOKENS = {"", "na", "n/a", "null", "none", "nil", "missing", "nan", "?"}


def allowed_file(filename: str) -> bool:
    return "." in filename and filename.rsplit(".", 1)[1].lower() in ALLOWED_EXTENSIONS


def make_storage_name(filename: str) -> str:
    safe_name = secure_filename(filename) or "dataset.csv"
    digest = hashlib.sha256(f"{safe_name}-{uuid.uuid4()}".encode("utf-8")).hexdigest()[:16]
    return f"{digest}.csv"


def normalize_missing_tokens(dataframe: pd.DataFrame) -> pd.DataFrame:
    normalized = dataframe.copy()
    object_columns = normalized.select_dtypes(include=["object", "string"]).columns
    for column in object_columns:
        series = normalized[column].astype("string").str.strip()
        lowered = series.str.lower()
        normalized[column] = series.mask(lowered.isin(MISSING_TOKENS), pd.NA)
    return normalized


def json_safe(value: Any) -> Any:
    if isinstance(value, (np.integer,)):
        return int(value)
    if isinstance(value, (np.floating, float)):
        if np.isnan(value) or np.isinf(value):
            return None
        return float(value)
    if isinstance(value, (pd.Timestamp,)):
        return value.isoformat()
    if isinstance(value, (pd.Timedelta,)):
        return str(value)
    if pd.isna(value):
        return None
    return value


def detect_sensitive_columns(dataframe: pd.DataFrame) -> list[str]:
    sensitive_columns: list[str] = []
    for column in dataframe.columns:
        column_name = str(column)
        if any(pattern.search(column_name) for pattern in SENSITIVE_NAME_PATTERNS):
            sensitive_columns.append(column_name)
            continue

        series = dataframe[column]
        if pd.api.types.is_numeric_dtype(series):
            continue

        non_null = series.dropna().astype(str).head(25)
        if non_null.empty:
            continue

        joined = " ".join(non_null.tolist()).lower()
        if "@" in joined or re.search(r"\b\d{10}\b", joined) or re.search(r"\b\d{4}[- ]\d{4}\b", joined):
            sensitive_columns.append(column_name)
    return sensitive_columns


def mask_sensitive_value(value: Any) -> Any:
    if value is None or pd.isna(value):
        return None

    text = str(value)
    if "@" in text:
        local, _, domain = text.partition("@")
        if not local:
            return "***@" + domain
        return f"{local[:1]}***@{domain}"

    digits = sum(char.isdigit() for char in text)
    if digits >= 6:
        visible = text[-2:] if len(text) > 2 else ""
        return "*" * max(len(text) - len(visible), 3) + visible

    if len(text) <= 3:
        return "***"
    return text[:1] + "*" * (len(text) - 2) + text[-1:]


def build_preview(dataframe: pd.DataFrame, sensitive_columns: list[str]) -> dict[str, Any]:
    preview_frame = dataframe.head(PREVIEW_ROWS).copy()
    for column in sensitive_columns:
        if column in preview_frame.columns:
            preview_frame[column] = preview_frame[column].map(mask_sensitive_value)

    rows: list[dict[str, Any]] = []
    for _, row in preview_frame.iterrows():
        rows.append({str(column): json_safe(value) for column, value in row.items()})

    return {
        "columns": [str(column) for column in preview_frame.columns],
        "rows": rows,
        "masked_columns": sensitive_columns,
    }


def describe_size(file_size: int) -> str:
    if file_size < 1024:
        return f"{file_size} B"
    if file_size < 1024 * 1024:
        return f"{file_size / 1024:.1f} KB"
    return f"{file_size / (1024 * 1024):.1f} MB"


def is_identifier_column(column_name: str) -> bool:
    return any(pattern.search(column_name) for pattern in IDENTIFIER_NAME_PATTERNS)


def infer_and_convert_series(column_name: str, series: pd.Series) -> tuple[pd.Series, dict[str, Any]]:
    converted = series.copy()
    original_dtype = str(series.dtype)
    summary = {
        "column": column_name,
        "original_dtype": original_dtype,
        "new_dtype": original_dtype,
        "affected_entries": 0,
    }

    if pd.api.types.is_object_dtype(series) or pd.api.types.is_string_dtype(series):
        text_series = series.astype("string").str.strip()
        text_series = text_series.mask(text_series.str.lower().isin(MISSING_TOKENS), pd.NA)
        changed_count = int((text_series.fillna("<NA>") != series.astype("string").fillna("<NA>")).sum())
        converted = text_series
        summary["affected_entries"] += changed_count
    else:
        text_series = converted.astype("string")

    non_null = text_series.dropna()
    if non_null.empty:
        return converted, summary

    lowered = non_null.str.lower()
    bool_map = {
        "true": True,
        "false": False,
        "yes": True,
        "no": False,
        "y": True,
        "n": False,
        "1": True,
        "0": False,
    }
    if lowered.isin(bool_map.keys()).all():
        mapped = text_series.str.lower().map(bool_map).astype("boolean")
        summary["new_dtype"] = str(mapped.dtype)
        summary["affected_entries"] += int(mapped.notna().sum())
        return mapped, summary

    if not is_identifier_column(column_name):
        cleaned_numeric = text_series.str.replace(",", "", regex=False)
        numeric_candidate = pd.to_numeric(cleaned_numeric, errors="coerce")
        numeric_ratio = float(numeric_candidate.notna().sum()) / max(len(non_null), 1)
        if numeric_ratio >= 0.9 and numeric_candidate.notna().sum() >= 3:
            summary["new_dtype"] = str(numeric_candidate.dtype)
            summary["affected_entries"] += int(numeric_candidate.notna().sum())
            return numeric_candidate, summary

    looks_datetime = bool(re.search(r"date|time|year|month|day", column_name, re.IGNORECASE))
    if not looks_datetime:
        separator_ratio = float(non_null.str.contains(r"[-/:]").sum()) / max(len(non_null), 1)
        looks_datetime = separator_ratio >= 0.8

    if looks_datetime:
        with warnings.catch_warnings():
            warnings.simplefilter("ignore", UserWarning)
            datetime_candidate = pd.to_datetime(text_series, errors="coerce")
        datetime_ratio = float(datetime_candidate.notna().sum()) / max(len(non_null), 1)
        if datetime_ratio >= 0.9 and datetime_candidate.notna().sum() >= 3:
            summary["new_dtype"] = str(datetime_candidate.dtype)
            summary["affected_entries"] += int(datetime_candidate.notna().sum())
            return datetime_candidate, summary

    return converted, summary


def apply_rule_based_types(dataframe: pd.DataFrame) -> tuple[pd.DataFrame, dict[str, Any]]:
    converted_columns: dict[str, pd.Series] = {}
    column_summaries: list[dict[str, Any]] = []
    max_workers = min(8, max(1, os.cpu_count() or 1), max(1, len(dataframe.columns)))

    with ThreadPoolExecutor(max_workers=max_workers) as executor:
        futures = {
            column: executor.submit(infer_and_convert_series, str(column), dataframe[column].copy())
            for column in dataframe.columns
        }
        for column, future in futures.items():
            converted_series, summary = future.result()
            converted_columns[str(column)] = converted_series
            if summary["new_dtype"] != summary["original_dtype"] or summary["affected_entries"] > 0:
                column_summaries.append(summary)

    converted_frame = pd.DataFrame(converted_columns)
    total_affected_entries = sum(item["affected_entries"] for item in column_summaries)

    return converted_frame, {
        "affected_entries": int(total_affected_entries),
        "columns_changed": int(sum(item["new_dtype"] != item["original_dtype"] for item in column_summaries)),
        "details": column_summaries,
    }


def prepare_feature_matrix(dataframe: pd.DataFrame, target_column: str) -> np.ndarray:
    feature_frame = dataframe.drop(columns=[target_column]).copy()
    if feature_frame.empty:
        return np.empty((len(dataframe), 0))

    datetime_columns = feature_frame.select_dtypes(include=["datetime64[ns]", "datetimetz"]).columns
    for column in datetime_columns:
        feature_frame[column] = feature_frame[column].view("int64").astype("float64")
        feature_frame[column] = feature_frame[column].replace(-9223372036854775808, np.nan)

    numeric_columns = feature_frame.select_dtypes(include=["number", "bool"]).columns.tolist()
    categorical_columns = [column for column in feature_frame.columns if column not in numeric_columns]

    matrices: list[np.ndarray] = []
    if numeric_columns:
        numeric_data = feature_frame[numeric_columns].astype("float64")
        numeric_imputer = SimpleImputer(strategy="median")
        numeric_filled = numeric_imputer.fit_transform(numeric_data)
        scaler = RobustScaler()
        matrices.append(scaler.fit_transform(numeric_filled))

    if categorical_columns:
        categorical_data = feature_frame[categorical_columns].astype("string").fillna("__missing__")
        encoder = OrdinalEncoder(handle_unknown="use_encoded_value", unknown_value=-1)
        matrices.append(encoder.fit_transform(categorical_data))

    if not matrices:
        return np.empty((len(dataframe), 0))
    return np.hstack(matrices)


def build_feature_matrices(
    train_features: pd.DataFrame,
    test_features: pd.DataFrame,
) -> tuple[np.ndarray, np.ndarray]:
    if train_features.empty:
        empty_train = np.empty((len(train_features), 0))
        empty_test = np.empty((len(test_features), 0))
        return empty_train, empty_test

    train_frame = train_features.copy()
    test_frame = test_features.copy()

    datetime_columns = train_frame.select_dtypes(include=["datetime64[ns]", "datetimetz"]).columns
    for column in datetime_columns:
        train_frame[column] = train_frame[column].view("int64").astype("float64")
        test_frame[column] = test_frame[column].view("int64").astype("float64")
        train_frame[column] = train_frame[column].replace(-9223372036854775808, np.nan)
        test_frame[column] = test_frame[column].replace(-9223372036854775808, np.nan)

    numeric_columns = train_frame.select_dtypes(include=["number", "bool"]).columns.tolist()
    categorical_columns = [column for column in train_frame.columns if column not in numeric_columns]

    train_matrices: list[np.ndarray] = []
    test_matrices: list[np.ndarray] = []

    if numeric_columns:
        train_numeric = train_frame[numeric_columns].astype("float64")
        test_numeric = test_frame[numeric_columns].astype("float64")
        numeric_imputer = SimpleImputer(strategy="median")
        train_numeric_filled = numeric_imputer.fit_transform(train_numeric)
        test_numeric_filled = numeric_imputer.transform(test_numeric)
        scaler = RobustScaler()
        train_matrices.append(scaler.fit_transform(train_numeric_filled))
        test_matrices.append(scaler.transform(test_numeric_filled))

    if categorical_columns:
        train_categorical = train_frame[categorical_columns].astype("string").fillna("__missing__")
        test_categorical = test_frame[categorical_columns].astype("string").fillna("__missing__")
        encoder = OrdinalEncoder(handle_unknown="use_encoded_value", unknown_value=-1)
        train_matrices.append(encoder.fit_transform(train_categorical))
        test_matrices.append(encoder.transform(test_categorical))

    if not train_matrices:
        empty_train = np.empty((len(train_features), 0))
        empty_test = np.empty((len(test_features), 0))
        return empty_train, empty_test

    return np.hstack(train_matrices), np.hstack(test_matrices)


def fallback_fill(series: pd.Series) -> Any:
    non_null = series.dropna()
    if non_null.empty:
        return 0 if pd.api.types.is_numeric_dtype(series) else "Unknown"
    if pd.api.types.is_numeric_dtype(series):
        return float(non_null.median())
    if pd.api.types.is_datetime64_any_dtype(series):
        return non_null.sort_values().iloc[len(non_null) // 2]
    mode = non_null.mode()
    return mode.iloc[0] if not mode.empty else non_null.iloc[0]


def normalize_score(value: float | None) -> float | None:
    if value is None or np.isnan(value) or np.isinf(value):
        return None
    return round(float(value), 4)


def confidence_from_numeric_error(y_true: np.ndarray, y_pred: np.ndarray) -> float | None:
    if len(y_true) == 0:
        return None
    baseline = float(np.nanstd(y_true))
    if baseline <= 1e-9:
        exact_match = float(np.allclose(y_true, y_pred))
        return round(exact_match, 4)
    mae = mean_absolute_error(y_true, y_pred)
    confidence = max(0.0, 1.0 - (mae / (baseline + 1e-9)))
    return round(float(min(confidence, 1.0)), 4)


def evaluate_imputation_column(dataframe: pd.DataFrame, target_column: str) -> dict[str, Any]:
    series = dataframe[target_column]
    observed_mask = ~series.isna()
    observed_count = int(observed_mask.sum())

    if observed_count < 30:
        return {
            "column": str(target_column),
            "status": "skipped",
            "reason": "Not enough observed values for a reliable train-test split.",
        }

    observed_indices = dataframe.index[observed_mask]
    test_size = max(1, int(round(observed_count * 0.2)))
    if observed_count - test_size < 12:
        test_size = max(1, observed_count - 12)
    if test_size <= 0:
        return {
            "column": str(target_column),
            "status": "skipped",
            "reason": "Not enough observations left after reserving training rows.",
        }

    if pd.api.types.is_numeric_dtype(series) or pd.api.types.is_datetime64_any_dtype(series):
        train_indices, test_indices = train_test_split(
            observed_indices,
            test_size=test_size,
            random_state=RANDOM_STATE,
        )
    else:
        observed_values = series.loc[observed_indices].astype("string")
        stratify_values = observed_values if observed_values.nunique(dropna=True) >= 2 else None
        try:
            train_indices, test_indices = train_test_split(
                observed_indices,
                test_size=test_size,
                random_state=RANDOM_STATE,
                stratify=stratify_values,
            )
        except ValueError:
            train_indices, test_indices = train_test_split(
                observed_indices,
                test_size=test_size,
                random_state=RANDOM_STATE,
            )

    evaluation_frame = dataframe.copy()
    evaluation_frame.loc[test_indices, target_column] = pd.NA
    train_features_frame = evaluation_frame.loc[train_indices].drop(columns=[target_column])
    test_features_frame = evaluation_frame.loc[test_indices].drop(columns=[target_column])
    x_train, x_test = build_feature_matrices(train_features_frame, test_features_frame)

    if x_train.shape[1] == 0:
        return {
            "column": str(target_column),
            "status": "skipped",
            "reason": "No usable predictor features were available for evaluation.",
        }

    if pd.api.types.is_datetime64_any_dtype(series):
        y_train = series.loc[train_indices].view("int64").astype("float64")
        y_test = series.loc[test_indices].view("int64").astype("float64")
        model = RandomForestRegressor(
            n_estimators=160,
            max_depth=14,
            min_samples_leaf=2,
            random_state=RANDOM_STATE,
            n_jobs=1,
        )
        model.fit(x_train, y_train)
        predictions = model.predict(x_test)
        mae_seconds = mean_absolute_error(y_test, predictions) / 1_000_000_000
        return {
            "column": str(target_column),
            "status": "evaluated",
            "target_type": "datetime",
            "train_size": int(len(train_indices)),
            "test_size": int(len(test_indices)),
            "primary_metric": "r2",
            "primary_score": normalize_score(r2_score(y_test, predictions)),
            "mae_seconds": normalize_score(mae_seconds),
            "confidence_score": confidence_from_numeric_error(y_test, predictions),
        }

    if pd.api.types.is_numeric_dtype(series):
        y_train = pd.to_numeric(series.loc[train_indices], errors="coerce").astype("float64")
        y_test = pd.to_numeric(series.loc[test_indices], errors="coerce").astype("float64")
        model = RandomForestRegressor(
            n_estimators=160,
            max_depth=14,
            min_samples_leaf=2,
            random_state=RANDOM_STATE,
            n_jobs=1,
        )
        model.fit(x_train, y_train)
        predictions = model.predict(x_test)
        return {
            "column": str(target_column),
            "status": "evaluated",
            "target_type": "numeric",
            "train_size": int(len(train_indices)),
            "test_size": int(len(test_indices)),
            "primary_metric": "r2",
            "primary_score": normalize_score(r2_score(y_test, predictions)),
            "mae": normalize_score(mean_absolute_error(y_test, predictions)),
            "confidence_score": confidence_from_numeric_error(y_test, predictions),
        }

    y_train = series.loc[train_indices].astype("string")
    y_test = series.loc[test_indices].astype("string")
    if y_train.nunique(dropna=True) < 2:
        return {
            "column": str(target_column),
            "status": "skipped",
            "reason": "Not enough class variation for classification evaluation.",
        }

    unique_values = y_train.nunique(dropna=True)
    if unique_values > min(50, max(10, int(y_train.count() * 0.5))):
        return {
            "column": str(target_column),
            "status": "skipped",
            "reason": "High-cardinality text column uses fallback fill instead of a classifier.",
        }

    model = RandomForestClassifier(
        n_estimators=160,
        max_depth=14,
        min_samples_leaf=2,
        random_state=RANDOM_STATE,
        n_jobs=1,
    )
    model.fit(x_train, y_train)
    predictions = model.predict(x_test)
    probabilities = model.predict_proba(x_test)
    confidence = float(np.mean(np.max(probabilities, axis=1))) if len(probabilities) else None
    return {
        "column": str(target_column),
        "status": "evaluated",
        "target_type": "categorical",
        "train_size": int(len(train_indices)),
        "test_size": int(len(test_indices)),
        "primary_metric": "accuracy",
        "primary_score": normalize_score(accuracy_score(y_test, predictions)),
        "f1_weighted": normalize_score(f1_score(y_test, predictions, average="weighted")),
        "confidence_score": normalize_score(confidence),
    }


def impute_target_column(dataframe: pd.DataFrame, target_column: str) -> tuple[str, pd.Series, int]:
    series = dataframe[target_column].copy()
    missing_mask = series.isna()
    missing_count = int(missing_mask.sum())
    if missing_count == 0:
        return target_column, series, 0

    features = prepare_feature_matrix(dataframe, target_column)
    if features.shape[1] == 0:
        fill_value = fallback_fill(series)
        series.loc[missing_mask] = fill_value
        return target_column, series, missing_count

    observed_mask = ~missing_mask
    if int(observed_mask.sum()) < 12:
        fill_value = fallback_fill(series)
        series.loc[missing_mask] = fill_value
        return target_column, series, missing_count

    target_is_datetime = pd.api.types.is_datetime64_any_dtype(series)
    if target_is_datetime:
        target_values = series.view("int64").astype("float64")
        target_values = target_values.replace(-9223372036854775808, np.nan)
        model = RandomForestRegressor(
            n_estimators=160,
            max_depth=14,
            min_samples_leaf=2,
            random_state=RANDOM_STATE,
            n_jobs=1,
        )
        model.fit(features[observed_mask], target_values[observed_mask])
        predictions = model.predict(features[missing_mask])
        series.loc[missing_mask] = pd.to_datetime(predictions.round().astype("int64"))
        return target_column, series, missing_count

    if pd.api.types.is_numeric_dtype(series):
        target_values = pd.to_numeric(series, errors="coerce").astype("float64")
        model = RandomForestRegressor(
            n_estimators=160,
            max_depth=14,
            min_samples_leaf=2,
            random_state=RANDOM_STATE,
            n_jobs=1,
        )
        model.fit(features[observed_mask], target_values[observed_mask])
        predictions = model.predict(features[missing_mask])
        if pd.api.types.is_integer_dtype(series.dtype):
            predictions = np.round(predictions)
        series.loc[missing_mask] = predictions
        return target_column, series, missing_count

    target_values = series.astype("string")
    observed_values = target_values[observed_mask]
    unique_values = observed_values.nunique(dropna=True)
    if unique_values > min(50, max(10, int(observed_values.count() * 0.5))):
        fill_value = fallback_fill(series)
        series.loc[missing_mask] = fill_value
        return target_column, series, missing_count

    if observed_values.nunique(dropna=True) < 2:
        fill_value = fallback_fill(series)
        series.loc[missing_mask] = fill_value
        return target_column, series, missing_count

    model = RandomForestClassifier(
        n_estimators=160,
        max_depth=14,
        min_samples_leaf=2,
        random_state=RANDOM_STATE,
        n_jobs=1,
    )
    model.fit(features[observed_mask], observed_values)
    predictions = model.predict(features[missing_mask])
    series.loc[missing_mask] = predictions
    return target_column, series, missing_count


def impute_missing_values(dataframe: pd.DataFrame) -> tuple[pd.DataFrame, dict[str, Any]]:
    missing_columns = [column for column in dataframe.columns if dataframe[column].isna().any()]
    if not missing_columns:
        return dataframe, {"affected_entries": 0, "columns_imputed": []}

    imputed_frame = dataframe.copy()
    max_workers = min(4, max(1, os.cpu_count() or 1), len(missing_columns))
    results: list[tuple[str, pd.Series, int]] = []

    with ThreadPoolExecutor(max_workers=max_workers) as executor:
        futures = [executor.submit(impute_target_column, dataframe.copy(), column) for column in missing_columns]
        for future in futures:
            results.append(future.result())

    total_imputed = 0
    columns_imputed: list[dict[str, Any]] = []
    for column, series, count in results:
        imputed_frame[column] = series
        if count:
            total_imputed += count
            columns_imputed.append({"column": str(column), "affected_entries": int(count)})

    return imputed_frame, {
        "affected_entries": int(total_imputed),
        "columns_imputed": columns_imputed,
    }


def evaluate_imputation_models(dataframe: pd.DataFrame) -> dict[str, Any]:
    missing_columns = [column for column in dataframe.columns if dataframe[column].isna().any()]
    if not missing_columns:
        return {
            "available": False,
            "summary": "No missing values were present, so train-test evaluation was not needed.",
            "columns": [],
        }

    max_workers = min(4, max(1, os.cpu_count() or 1), len(missing_columns))
    results: list[dict[str, Any]] = []
    with ThreadPoolExecutor(max_workers=max_workers) as executor:
        futures = [executor.submit(evaluate_imputation_column, dataframe.copy(), column) for column in missing_columns]
        for future in futures:
            results.append(future.result())

    evaluated = [item for item in results if item["status"] == "evaluated"]
    if not evaluated:
        return {
            "available": False,
            "summary": "Missing-value columns were found, but none had enough stable training data for holdout evaluation.",
            "columns": results,
        }

    primary_scores = [item["primary_score"] for item in evaluated if item.get("primary_score") is not None]
    confidence_scores = [item["confidence_score"] for item in evaluated if item.get("confidence_score") is not None]
    return {
        "available": True,
        "summary": "Train-test holdout evaluation was run on columns with missing values before final imputation.",
        "columns": results,
        "average_primary_score": normalize_score(float(np.mean(primary_scores))) if primary_scores else None,
        "average_confidence_score": normalize_score(float(np.mean(confidence_scores))) if confidence_scores else None,
    }


def handle_outliers(dataframe: pd.DataFrame) -> tuple[pd.DataFrame, dict[str, Any]]:
    numeric_columns = dataframe.select_dtypes(include=["number"]).columns.tolist()
    if not numeric_columns or len(dataframe) < 10:
        return dataframe, {"affected_entries": 0, "flagged_rows": 0, "flagged_columns": []}

    numeric_frame = dataframe[numeric_columns].astype("float64")
    imputer = SimpleImputer(strategy="median")
    filled = imputer.fit_transform(numeric_frame)
    scaler = RobustScaler()
    scaled = scaler.fit_transform(filled)

    contamination = min(0.12, max(0.02, 12 / max(len(dataframe), 50)))
    detector = IsolationForest(
        contamination=contamination,
        random_state=RANDOM_STATE,
        n_estimators=200,
    )
    predicted_labels = detector.fit_predict(scaled)
    anomaly_scores = detector.decision_function(scaled)
    outlier_mask = predicted_labels == -1
    if not outlier_mask.any():
        return dataframe, {
            "affected_entries": 0,
            "flagged_rows": 0,
            "flagged_columns": [],
            "confidence_score": 1.0,
            "mean_anomaly_score": normalize_score(float(np.mean(anomaly_scores))) if len(anomaly_scores) else None,
        }

    cleaned = dataframe.copy()
    changed_cells = 0
    flagged_columns: list[dict[str, Any]] = []
    row_index = cleaned.index[outlier_mask]

    for column in numeric_columns:
        cleaned[column] = cleaned[column].astype("float64")
        column_series = cleaned[column]
        lower_bound = column_series.quantile(0.01)
        upper_bound = column_series.quantile(0.99)
        flagged_values = column_series.loc[row_index]
        clipped_values = flagged_values.clip(lower=lower_bound, upper=upper_bound)
        changed_mask = ~(flagged_values.fillna(0).round(10) == clipped_values.fillna(0).round(10))
        changed_count = int(changed_mask.sum())
        if changed_count:
            cleaned.loc[row_index, column] = clipped_values
            changed_cells += changed_count
            flagged_columns.append({"column": str(column), "affected_entries": changed_count})

    return cleaned, {
        "affected_entries": int(changed_cells),
        "flagged_rows": int(outlier_mask.sum()),
        "flagged_columns": flagged_columns,
        "confidence_score": normalize_score(float(np.mean(-anomaly_scores[outlier_mask]))) if outlier_mask.any() else None,
        "mean_anomaly_score": normalize_score(float(np.mean(anomaly_scores))) if len(anomaly_scores) else None,
    }


def serialize_data_types(dataframe: pd.DataFrame) -> dict[str, str]:
    return {str(column): str(dtype) for column, dtype in dataframe.dtypes.items()}


def build_privacy_report(sensitive_columns: list[str]) -> dict[str, Any]:
    measures = [
        "Processing stays inside the local Flask service and does not call external APIs.",
        "Uploaded source files are stored with hashed filenames and deleted right after processing.",
        "Sensitive columns are masked in the frontend preview so raw personal values are not exposed on screen.",
        "Only the generated cleaned dataset is retained for download.",
    ]
    return {
        "sensitive_columns": sensitive_columns,
        "preview_masked_columns": sensitive_columns,
        "measures": measures,
        "summary": "Local-only processing, temporary hashed storage, source file deletion, and masked previews keep sensitive data contained.",
    }


def save_cleaned_dataset(dataframe: pd.DataFrame) -> str:
    dataset_id = f"{uuid.uuid4().hex}.csv"
    output_path = CLEAN_FOLDER / dataset_id
    dataframe.to_csv(output_path, index=False)
    return dataset_id


def delete_file_if_exists(path: Path) -> None:
    if path.exists():
        path.unlink()


def clean_dataset(dataframe: pd.DataFrame, file_name: str, file_size: int) -> dict[str, Any]:
    normalized = normalize_missing_tokens(dataframe)
    sensitive_columns = detect_sensitive_columns(normalized)

    original_rows = len(normalized)
    duplicate_rows = int(normalized.duplicated().sum())
    deduplicated = normalized.drop_duplicates().reset_index(drop=True)

    typed_frame, type_summary = apply_rule_based_types(deduplicated)
    evaluation_summary = evaluate_imputation_models(typed_frame)
    imputed_frame, missing_summary = impute_missing_values(typed_frame)
    cleaned_frame, outlier_summary = handle_outliers(imputed_frame)

    dataset_id = save_cleaned_dataset(cleaned_frame)
    preview = build_preview(cleaned_frame, sensitive_columns)
    privacy = build_privacy_report(sensitive_columns)

    return {
        "success": True,
        "file_name": file_name,
        "download_id": dataset_id,
        "download_url": f"http://127.0.0.1:5000/api/download/{dataset_id}",
        "summary": {
            "file_name": file_name,
            "file_size": describe_size(file_size),
            "original_rows": int(original_rows),
            "cleaned_rows": int(len(cleaned_frame)),
            "columns": int(cleaned_frame.shape[1]),
        },
        "task_metrics": {
            "remove_duplicates": {
                "affected_entries": duplicate_rows,
                "method": "Exact match row deduplication",
            },
            "fix_data_types": {
                "affected_entries": type_summary["affected_entries"],
                "columns_changed": type_summary["columns_changed"],
                "method": "Rule-based column inference",
                "details": type_summary["details"],
            },
            "missing_values": {
                "affected_entries": missing_summary["affected_entries"],
                "method": "Random Forest imputation",
                "details": missing_summary["columns_imputed"],
            },
            "outliers": {
                "affected_entries": outlier_summary["affected_entries"],
                "flagged_rows": outlier_summary["flagged_rows"],
                "method": "Isolation Forest with percentile clipping",
                "details": outlier_summary["flagged_columns"],
                "confidence_score": outlier_summary["confidence_score"],
            },
        },
        "evaluation": {
            "imputation_validation": evaluation_summary,
            "notes": [
                "Exact duplicate removal and rule-based data type fixing are deterministic steps, so they do not use train-test accuracy.",
                "Missing-value accuracy is estimated with a holdout split on observed values before final imputation.",
                "Isolation Forest is unsupervised, so its confidence is reported from anomaly scores instead of supervised accuracy.",
            ],
        },
        "pipeline": {
            "encoding": "OrdinalEncoder for model-ready categorical features",
            "scaling": "RobustScaler for outlier-aware numeric scaling",
            "parallelization": [
                "Column-wise type inference runs in a thread pool.",
                "Missing-value models are trained per column in parallel threads.",
            ],
            "output_data_types": serialize_data_types(cleaned_frame),
        },
        "preview": preview,
        "privacy": privacy,
    }


def analyze_dataset_quality(dataframe: pd.DataFrame, file_name: str, file_size: int) -> dict[str, Any]:
    normalized = normalize_missing_tokens(dataframe)
    duplicate_rows = int(normalized.duplicated().sum())
    typed_frame, type_summary = apply_rule_based_types(normalized)
    missing_cells = int(typed_frame.isna().sum().sum())
    outlier_summary = handle_outliers(typed_frame)[1]
    sensitive_columns = detect_sensitive_columns(normalized)

    total_cells = max(int(typed_frame.shape[0] * typed_frame.shape[1]), 1)
    missing_ratio = missing_cells / total_cells
    duplicate_ratio = duplicate_rows / max(len(typed_frame), 1)
    outlier_ratio = outlier_summary["flagged_rows"] / max(len(typed_frame), 1)
    type_fix_ratio = type_summary["affected_entries"] / total_cells

    quality_score = max(
        0.0,
        100.0
        - (missing_ratio * 45.0)
        - (duplicate_ratio * 30.0)
        - (outlier_ratio * 15.0)
        - (type_fix_ratio * 10.0),
    )

    return {
        "file_name": file_name,
        "file_size": describe_size(file_size),
        "rows": int(typed_frame.shape[0]),
        "columns": int(typed_frame.shape[1]),
        "missing_values": missing_cells,
        "duplicate_rows": duplicate_rows,
        "outlier_rows": outlier_summary["flagged_rows"],
        "type_adjustments": type_summary["affected_entries"],
        "sensitive_columns": sensitive_columns,
        "quality_score": round(quality_score, 2),
    }


@app.after_request
def add_cors_headers(response):
    response.headers["Access-Control-Allow-Origin"] = "*"
    response.headers["Access-Control-Allow-Headers"] = "Content-Type"
    response.headers["Access-Control-Allow-Methods"] = "GET,POST,OPTIONS"
    return response


@app.route("/api/health", methods=["GET"])
def health_check():
    return jsonify({"status": "ok"})


@app.route("/api/clean", methods=["POST", "OPTIONS"])
def upload_file():
    if request.method == "OPTIONS":
        return ("", 204)

    file = request.files.get("file")
    if file is None or file.filename == "":
        return jsonify({"error": "No CSV file uploaded."}), 400

    if not allowed_file(file.filename):
        return jsonify({"error": "Only CSV uploads are supported."}), 400

    storage_name = make_storage_name(file.filename)
    upload_path = UPLOAD_FOLDER / storage_name
    file.save(upload_path)

    try:
        dataframe = pd.read_csv(upload_path)
        response = clean_dataset(dataframe, file.filename, upload_path.stat().st_size)
        return jsonify(response)
    except Exception as exc:
        return jsonify({"error": f"Failed to process dataset: {exc}"}), 500
    finally:
        delete_file_if_exists(upload_path)


@app.route("/api/compare", methods=["POST", "OPTIONS"])
def compare_datasets():
    if request.method == "OPTIONS":
        return ("", 204)

    files = request.files.getlist("files")
    valid_files = [file for file in files if file and file.filename]
    if len(valid_files) < 2:
        return jsonify({"error": "Upload at least two CSV files to compare datasets."}), 400

    analyses: list[dict[str, Any]] = []
    temporary_paths: list[Path] = []

    try:
        for file in valid_files:
            if not allowed_file(file.filename):
                return jsonify({"error": f"{file.filename} is not a CSV file."}), 400

            storage_name = make_storage_name(file.filename)
            upload_path = UPLOAD_FOLDER / storage_name
            file.save(upload_path)
            temporary_paths.append(upload_path)

            dataframe = pd.read_csv(upload_path)
            analyses.append(analyze_dataset_quality(dataframe, file.filename, upload_path.stat().st_size))

        ranked = sorted(analyses, key=lambda item: item["quality_score"], reverse=True)
        best_dataset = ranked[0]

        return jsonify(
            {
                "success": True,
                "datasets": ranked,
                "best_dataset": best_dataset,
                "recommendation": (
                    f"{best_dataset['file_name']} ranks highest because it has the strongest quality score "
                    "after comparing missing values, duplicates, type inconsistencies, and outlier rows."
                ),
                "privacy_note": "Comparison also stays local to the Flask service, and uploaded source files are deleted after analysis.",
            }
        )
    except Exception as exc:
        return jsonify({"error": f"Failed to compare datasets: {exc}"}), 500
    finally:
        for path in temporary_paths:
            delete_file_if_exists(path)


@app.route("/api/download/<dataset_id>", methods=["GET"])
def download_cleaned_file(dataset_id: str):
    safe_name = secure_filename(dataset_id)
    file_path = CLEAN_FOLDER / safe_name
    if not file_path.exists():
        return jsonify({"error": "Cleaned dataset not found."}), 404
    return send_file(file_path, as_attachment=True, download_name="cleaned_dataset.csv")


if __name__ == "__main__":
    app.run(debug=True)
