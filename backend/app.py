from flask import Flask, request, send_file, jsonify
import pandas as pd
from sklearn.impute import KNNImputer
import numpy as np
import os

app = Flask(__name__)

UPLOAD_FOLDER = "uploads"
CLEAN_FOLDER = "cleaned"

os.makedirs(UPLOAD_FOLDER, exist_ok=True)
os.makedirs(CLEAN_FOLDER, exist_ok=True)


@app.route("/upload", methods=["POST"])
def upload_file():

    if "file" not in request.files:
        return jsonify({"error": "No file uploaded"}), 400

    file = request.files["file"]
    filepath = os.path.join(UPLOAD_FOLDER, file.filename)
    file.save(filepath)

    # Load dataset
    data = pd.read_csv(filepath)

    # -----------------------------
    # 1 Remove duplicate rows
    # -----------------------------
    data = data.drop_duplicates()

    # -----------------------------
    # 2 Strip spaces from text
    # -----------------------------
    for col in data.select_dtypes(include="object"):
        data[col] = data[col].astype(str).str.strip()

    # -----------------------------
    # 3 Convert numeric columns
    # -----------------------------
    for col in data.columns:
        data[col] = pd.to_numeric(data[col], errors="ignore")

    # -----------------------------
    # 4 Handle missing numeric values (AI KNN)
    # -----------------------------
    numeric_cols = data.select_dtypes(include=["int64","float64"]).columns

    if len(numeric_cols) > 0:
        imputer = KNNImputer(n_neighbors=3)
        data[numeric_cols] = imputer.fit_transform(data[numeric_cols])

    # -----------------------------
    # 5 Handle missing categorical values
    # -----------------------------
    cat_cols = data.select_dtypes(include="object").columns

    for col in cat_cols:
        data[col].fillna(data[col].mode()[0], inplace=True)

    # -----------------------------
    # 6 Remove outliers using IQR
    # -----------------------------
    for col in numeric_cols:

        Q1 = data[col].quantile(0.25)
        Q3 = data[col].quantile(0.75)
        IQR = Q3 - Q1

        lower = Q1 - 1.5 * IQR
        upper = Q3 + 1.5 * IQR

        data = data[(data[col] >= lower) & (data[col] <= upper)]

    # -----------------------------
    # Save cleaned dataset
    # -----------------------------
    clean_path = os.path.join(CLEAN_FOLDER, "cleaned_dataset.csv")
    data.to_csv(clean_path, index=False)

    return send_file(clean_path, as_attachment=True)


if __name__ == "__main__":
    app.run(debug=True)