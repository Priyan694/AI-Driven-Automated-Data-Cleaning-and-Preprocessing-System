"use client"

import { useMemo, useState } from "react"
import { MainNav } from "@/components/main-nav"
import { SiteFooter } from "@/components/site-footer"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  AlertCircle,
  CheckCircle2,
  Database,
  Download,
  Eye,
  FileSpreadsheet,
  Loader2,
  ShieldCheck,
  Sparkles,
  Upload,
  X,
} from "lucide-react"

type PreviewRow = Record<string, string | number | boolean | null>

type TaskMetric = {
  affected_entries: number
  method: string
  columns_changed?: number
  flagged_rows?: number
  confidence_score?: number | null
  details?: Array<Record<string, string | number>>
}

type EvaluationColumn = {
  column: string
  status: string
  reason?: string
  target_type?: string
  train_size?: number
  test_size?: number
  primary_metric?: string
  primary_score?: number | null
  confidence_score?: number | null
  mae?: number | null
  mae_seconds?: number | null
  f1_weighted?: number | null
}

type CleanResponse = {
  success: boolean
  download_url: string
  file_name: string
  summary: {
    file_name: string
    file_size: string
    original_rows: number
    cleaned_rows: number
    columns: number
  }
  task_metrics: {
    remove_duplicates: TaskMetric
    fix_data_types: TaskMetric
    missing_values: TaskMetric
    outliers: TaskMetric
  }
  preview: {
    columns: string[]
    rows: PreviewRow[]
    masked_columns: string[]
  }
  privacy: {
    summary: string
    measures: string[]
    preview_masked_columns: string[]
    sensitive_columns: string[]
  }
  pipeline: {
    encoding: string
    scaling: string
    parallelization: string[]
    output_data_types: Record<string, string>
  }
  evaluation: {
    imputation_validation: {
      available: boolean
      summary: string
      average_primary_score?: number | null
      average_confidence_score?: number | null
      columns: EvaluationColumn[]
    }
    notes: string[]
  }
}

type CompareDataset = {
  file_name: string
  file_size: string
  rows: number
  columns: number
  missing_values: number
  duplicate_rows: number
  outlier_rows: number
  type_adjustments: number
  quality_score: number
  sensitive_columns: string[]
}

type CompareResponse = {
  success: boolean
  datasets: CompareDataset[]
  best_dataset: CompareDataset
  recommendation: string
  privacy_note: string
}

const API_BASE = process.env.NEXT_PUBLIC_API_BASE || "http://127.0.0.1:5000"

export default function UploadPage() {
  const [activeTab, setActiveTab] = useState("clean")
  const [cleanFile, setCleanFile] = useState<File | null>(null)
  const [compareFiles, setCompareFiles] = useState<File[]>([])
  const [isCleaning, setIsCleaning] = useState(false)
  const [isComparing, setIsComparing] = useState(false)
  const [cleanResult, setCleanResult] = useState<CleanResponse | null>(null)
  const [compareResult, setCompareResult] = useState<CompareResponse | null>(null)
  const [cleanError, setCleanError] = useState<string | null>(null)
  const [compareError, setCompareError] = useState<string | null>(null)

  const cleanCards = useMemo(() => {
    if (!cleanResult) return []

    return [
      {
        title: "Duplicates Removed",
        value: cleanResult.task_metrics.remove_duplicates.affected_entries,
        subtitle: cleanResult.task_metrics.remove_duplicates.method,
      },
      {
        title: "Type Fixes Applied",
        value: cleanResult.task_metrics.fix_data_types.affected_entries,
        subtitle: `${cleanResult.task_metrics.fix_data_types.columns_changed || 0} columns updated`,
      },
      {
        title: "Missing Values Imputed",
        value: cleanResult.task_metrics.missing_values.affected_entries,
        subtitle: cleanResult.task_metrics.missing_values.method,
      },
      {
        title: "Outliers Handled",
        value: cleanResult.task_metrics.outliers.affected_entries,
        subtitle: `${cleanResult.task_metrics.outliers.flagged_rows || 0} rows flagged`,
      },
    ]
  }, [cleanResult])

  const previewColumns = cleanResult?.preview.columns || []
  const previewRows = cleanResult?.preview.rows || []

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
  }

  const resetCleanState = () => {
    setCleanResult(null)
    setCleanError(null)
  }

  const handleCleanFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = event.target.files?.[0] || null
    setCleanFile(selectedFile)
    resetCleanState()
  }

  const handleCompareFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFiles = Array.from(event.target.files || []).filter((file) => file.name.endsWith(".csv"))
    setCompareFiles(selectedFiles)
    setCompareResult(null)
    setCompareError(null)
  }

  const removeCompareFile = (fileName: string) => {
    setCompareFiles((current) => current.filter((file) => file.name !== fileName))
    setCompareResult(null)
    setCompareError(null)
  }

  const handleCleanSubmit = async () => {
    if (!cleanFile) return

    setIsCleaning(true)
    setCleanError(null)
    setCleanResult(null)

    const formData = new FormData()
    formData.append("file", cleanFile)

    try {
      const response = await fetch(`${API_BASE}/api/clean`, {
        method: "POST",
        body: formData,
      })

      const payload = await response.json()
      if (!response.ok) {
        throw new Error(payload.error || "Cleaning failed.")
      }

      setCleanResult(payload)
    } catch (error) {
      setCleanError(error instanceof Error ? error.message : "Cleaning failed.")
    } finally {
      setIsCleaning(false)
    }
  }

  const handleCompareSubmit = async () => {
    if (compareFiles.length < 2) return

    setIsComparing(true)
    setCompareError(null)
    setCompareResult(null)

    const formData = new FormData()
    compareFiles.forEach((file) => formData.append("files", file))

    try {
      const response = await fetch(`${API_BASE}/api/compare`, {
        method: "POST",
        body: formData,
      })

      const payload = await response.json()
      if (!response.ok) {
        throw new Error(payload.error || "Comparison failed.")
      }

      setCompareResult(payload)
    } catch (error) {
      setCompareError(error instanceof Error ? error.message : "Comparison failed.")
    } finally {
      setIsComparing(false)
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-[radial-gradient(circle_at_top,rgba(64,145,108,0.12),transparent_32%),linear-gradient(180deg,rgba(248,249,245,0.9),rgba(255,255,255,1))]">
      <MainNav />

      <main className="flex-1 py-12">
        <div className="container mx-auto max-w-6xl px-4">
          <div className="mb-10 text-center">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-4 py-1.5 text-sm font-medium text-primary">
              <Sparkles className="h-4 w-4" />
              Cleaner pipeline rebuilt for analysis, preview, and comparison
            </div>
            <h1 className="mb-3 text-3xl font-bold text-foreground md:text-5xl">
              Upload, Clean, Preview, and Compare CSV Datasets
            </h1>
            <p className="mx-auto max-w-3xl text-lg text-muted-foreground">
              Run an end-to-end cleaning pipeline with exact deduplication, rule-based type fixes,
              Random Forest imputation, Isolation Forest outlier handling, and privacy-safe previews.
            </p>
          </div>

          <Tabs value={activeTab} onValueChange={setActiveTab} className="gap-6">
            <TabsList className="grid w-full grid-cols-2 bg-secondary/70 p-1">
              <TabsTrigger value="clean" className="gap-2">
                <Upload className="h-4 w-4" />
                Clean Dataset
              </TabsTrigger>
              <TabsTrigger value="compare" className="gap-2">
                <Database className="h-4 w-4" />
                Compare Databases
              </TabsTrigger>
            </TabsList>

            <TabsContent value="clean" className="space-y-6">
              <Card className="border-primary/15 shadow-lg shadow-primary/5">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <FileSpreadsheet className="h-5 w-5 text-primary" />
                    Dataset Cleaning
                  </CardTitle>
                  <CardDescription>
                    Upload one CSV file to clean it and inspect the result before downloading.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <label className="block cursor-pointer rounded-2xl border-2 border-dashed border-primary/30 bg-white/80 p-8 text-center transition hover:border-primary/50 hover:bg-primary/5">
                    <input type="file" accept=".csv" className="hidden" onChange={handleCleanFileChange} />
                    <div className="flex flex-col items-center gap-3">
                      <div className="rounded-full bg-primary/10 p-4">
                        <Upload className="h-7 w-7 text-primary" />
                      </div>
                      <div>
                        <p className="text-lg font-semibold text-foreground">
                          {cleanFile ? cleanFile.name : "Choose a CSV file"}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          {cleanFile ? formatFileSize(cleanFile.size) : "Maximum 50 MB"}
                        </p>
                      </div>
                    </div>
                  </label>

                  {cleanFile && (
                    <div className="flex items-center justify-between rounded-xl border bg-muted/30 p-4">
                      <div>
                        <p className="font-medium text-foreground">{cleanFile.name}</p>
                        <p className="text-sm text-muted-foreground">{formatFileSize(cleanFile.size)}</p>
                      </div>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        onClick={() => {
                          setCleanFile(null)
                          resetCleanState()
                        }}
                      >
                        <X className="h-5 w-5" />
                      </Button>
                    </div>
                  )}

                  {cleanError && (
                    <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 p-4 text-red-700">
                      <AlertCircle className="h-5 w-5" />
                      <span>{cleanError}</span>
                    </div>
                  )}

                  <div className="flex flex-col gap-3 sm:flex-row">
                    <Button
                      type="button"
                      size="lg"
                      className="flex-1 gap-2"
                      disabled={!cleanFile || isCleaning}
                      onClick={handleCleanSubmit}
                    >
                      {isCleaning ? (
                        <>
                          <Loader2 className="h-5 w-5 animate-spin" />
                          Cleaning in progress...
                        </>
                      ) : (
                        <>
                          <Sparkles className="h-5 w-5" />
                          Run Cleaning Pipeline
                        </>
                      )}
                    </Button>

                    {cleanResult && (
                      <Button
                        type="button"
                        size="lg"
                        variant="outline"
                        className="gap-2"
                        onClick={() => window.open(cleanResult.download_url, "_blank", "noopener,noreferrer")}
                      >
                        <Download className="h-5 w-5" />
                        Download Cleaned CSV
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>

              {cleanResult && (
                <>
                  <div className="grid gap-4 md:grid-cols-4">
                    {cleanCards.map((card) => (
                      <Card key={card.title} className="border-none bg-white/90 shadow-md">
                        <CardContent className="pt-6">
                          <p className="text-sm text-muted-foreground">{card.title}</p>
                          <p className="mt-2 text-3xl font-bold text-foreground">{card.value}</p>
                          <p className="mt-2 text-sm text-muted-foreground">{card.subtitle}</p>
                        </CardContent>
                      </Card>
                    ))}
                  </div>

                  <Card className="border-none shadow-lg">
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <CheckCircle2 className="h-5 w-5 text-primary" />
                        Cleaning Output
                      </CardTitle>
                      <CardDescription>
                        Cleaned dataset summary, task-by-task comparison, preview, and privacy status.
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <Tabs defaultValue="summary" className="gap-4">
                        <TabsList className="grid w-full grid-cols-3">
                          <TabsTrigger value="summary">Summary</TabsTrigger>
                          <TabsTrigger value="preview">Data Preview</TabsTrigger>
                          <TabsTrigger value="privacy">Privacy</TabsTrigger>
                        </TabsList>

                        <TabsContent value="summary" className="space-y-6">
                          <div className="grid gap-4 md:grid-cols-4">
                            <MetricBlock label="File" value={cleanResult.summary.file_name} />
                            <MetricBlock label="Size" value={cleanResult.summary.file_size} />
                            <MetricBlock label="Rows" value={`${cleanResult.summary.original_rows} -> ${cleanResult.summary.cleaned_rows}`} />
                            <MetricBlock label="Columns" value={cleanResult.summary.columns} />
                          </div>

                          <div className="overflow-x-auto rounded-xl border">
                            <table className="min-w-full text-sm">
                              <thead className="bg-muted/40 text-left">
                                <tr>
                                  <th className="px-4 py-3 font-medium">Task</th>
                                  <th className="px-4 py-3 font-medium">Method</th>
                                  <th className="px-4 py-3 font-medium">Affected Entries</th>
                                  <th className="px-4 py-3 font-medium">Extra Info</th>
                                </tr>
                              </thead>
                              <tbody>
                                <TaskMetricRow
                                  label="Remove Duplicates"
                                  metric={cleanResult.task_metrics.remove_duplicates}
                                  extra={`${cleanResult.summary.cleaned_rows} rows remained after downstream cleaning`}
                                />
                                <TaskMetricRow
                                  label="Fix Data Types"
                                  metric={cleanResult.task_metrics.fix_data_types}
                                  extra={`${cleanResult.task_metrics.fix_data_types.columns_changed || 0} columns changed`}
                                />
                                <TaskMetricRow
                                  label="Missing Values"
                                  metric={cleanResult.task_metrics.missing_values}
                                  extra={`${cleanResult.task_metrics.missing_values.details?.length || 0} columns imputed`}
                                />
                                <TaskMetricRow
                                  label="Outliers"
                                  metric={cleanResult.task_metrics.outliers}
                                  extra={`${cleanResult.task_metrics.outliers.flagged_rows ?? 0} rows flagged by Isolation Forest`}
                                />
                              </tbody>
                            </table>
                          </div>

                          <div className="grid gap-4 md:grid-cols-2">
                            <Card className="border bg-muted/20 shadow-none">
                              <CardHeader className="pb-3">
                                <CardTitle className="text-base">Pipeline Design</CardTitle>
                              </CardHeader>
                              <CardContent className="space-y-2 text-sm text-muted-foreground">
                                <p><span className="font-medium text-foreground">Encoding:</span> {cleanResult.pipeline.encoding}</p>
                                <p><span className="font-medium text-foreground">Scaling:</span> {cleanResult.pipeline.scaling}</p>
                                {cleanResult.pipeline.parallelization.map((item) => (
                                  <p key={item}>{item}</p>
                                ))}
                              </CardContent>
                            </Card>

                            <Card className="border bg-muted/20 shadow-none">
                              <CardHeader className="pb-3">
                                <CardTitle className="text-base">Model Accuracy and Confidence</CardTitle>
                              </CardHeader>
                              <CardContent className="space-y-3 text-sm text-muted-foreground">
                                <p>{cleanResult.evaluation.imputation_validation.summary}</p>
                                {cleanResult.evaluation.imputation_validation.available ? (
                                  <>
                                    <p>
                                      <span className="font-medium text-foreground">Average holdout score:</span>{" "}
                                      {String(cleanResult.evaluation.imputation_validation.average_primary_score ?? "—")}
                                    </p>
                                    <p>
                                      <span className="font-medium text-foreground">Average confidence:</span>{" "}
                                      {String(cleanResult.evaluation.imputation_validation.average_confidence_score ?? "—")}
                                    </p>
                                    <div className="overflow-x-auto rounded-lg border">
                                      <table className="min-w-full text-sm">
                                        <thead className="bg-muted/40 text-left">
                                          <tr>
                                            <th className="px-3 py-2 font-medium">Column</th>
                                            <th className="px-3 py-2 font-medium">Metric</th>
                                            <th className="px-3 py-2 font-medium">Score</th>
                                            <th className="px-3 py-2 font-medium">Confidence</th>
                                            <th className="px-3 py-2 font-medium">Split</th>
                                          </tr>
                                        </thead>
                                        <tbody>
                                          {cleanResult.evaluation.imputation_validation.columns.map((item) => (
                                            <tr key={item.column} className="border-t">
                                              <td className="px-3 py-2 text-foreground">{item.column}</td>
                                              <td className="px-3 py-2">
                                                {item.status === "evaluated" ? item.primary_metric : "skipped"}
                                              </td>
                                              <td className="px-3 py-2">
                                                {item.status === "evaluated" ? String(item.primary_score ?? "—") : "—"}
                                              </td>
                                              <td className="px-3 py-2">
                                                {item.status === "evaluated" ? String(item.confidence_score ?? "—") : "—"}
                                              </td>
                                              <td className="px-3 py-2">
                                                {item.status === "evaluated"
                                                  ? `${item.train_size}/${item.test_size}`
                                                  : (item.reason || "—")}
                                              </td>
                                            </tr>
                                          ))}
                                        </tbody>
                                      </table>
                                    </div>
                                  </>
                                ) : (
                                  <p>No train-test metrics were available for this dataset.</p>
                                )}
                                {cleanResult.evaluation.notes.map((note) => (
                                  <p key={note}>{note}</p>
                                ))}
                                <p>
                                  <span className="font-medium text-foreground">Outlier confidence:</span>{" "}
                                  {String(cleanResult.task_metrics.outliers.confidence_score ?? "—")}
                                </p>
                              </CardContent>
                            </Card>

                            <Card className="border bg-muted/20 shadow-none">
                              <CardHeader className="pb-3">
                                <CardTitle className="text-base">Output Data Types</CardTitle>
                              </CardHeader>
                              <CardContent className="space-y-2 text-sm text-muted-foreground">
                                {Object.entries(cleanResult.pipeline.output_data_types).slice(0, 8).map(([column, dtype]) => (
                                  <p key={column}>
                                    <span className="font-medium text-foreground">{column}:</span> {dtype}
                                  </p>
                                ))}
                              </CardContent>
                            </Card>
                          </div>
                        </TabsContent>

                        <TabsContent value="preview" className="space-y-4">
                          <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-emerald-700">
                            <Eye className="h-5 w-5" />
                            <span>
                              Preview is shown before download, and any sensitive columns are masked on screen.
                            </span>
                          </div>

                          <div className="overflow-x-auto rounded-xl border">
                            <table className="min-w-full text-sm">
                              <thead className="bg-muted/40 text-left">
                                <tr>
                                  {previewColumns.map((column) => (
                                    <th key={column} className="px-4 py-3 font-medium">
                                      {column}
                                      {cleanResult.preview.masked_columns.includes(column) ? " (masked)" : ""}
                                    </th>
                                  ))}
                                </tr>
                              </thead>
                              <tbody>
                                {previewRows.map((row, index) => (
                                  <tr key={index} className="border-t">
                                    {previewColumns.map((column) => (
                                      <td key={column} className="px-4 py-3 text-muted-foreground">
                                        {String(row[column] ?? "—")}
                                      </td>
                                    ))}
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        </TabsContent>

                        <TabsContent value="privacy" className="space-y-4">
                          <div className="rounded-2xl border border-primary/20 bg-primary/5 p-5">
                            <div className="mb-3 flex items-center gap-2">
                              <ShieldCheck className="h-5 w-5 text-primary" />
                              <p className="font-semibold text-foreground">How privacy was maintained</p>
                            </div>
                            <p className="text-sm text-muted-foreground">{cleanResult.privacy.summary}</p>
                          </div>

                          <div className="grid gap-4 md:grid-cols-2">
                            <Card className="border bg-muted/20 shadow-none">
                              <CardHeader className="pb-3">
                                <CardTitle className="text-base">Measures Applied</CardTitle>
                              </CardHeader>
                              <CardContent className="space-y-2 text-sm text-muted-foreground">
                                {cleanResult.privacy.measures.map((item) => (
                                  <p key={item}>{item}</p>
                                ))}
                              </CardContent>
                            </Card>

                            <Card className="border bg-muted/20 shadow-none">
                              <CardHeader className="pb-3">
                                <CardTitle className="text-base">Sensitive Fields Detected</CardTitle>
                              </CardHeader>
                              <CardContent className="space-y-2 text-sm text-muted-foreground">
                                {cleanResult.privacy.sensitive_columns.length > 0 ? (
                                  cleanResult.privacy.sensitive_columns.map((item) => <p key={item}>{item}</p>)
                                ) : (
                                  <p>No high-risk columns were detected by the privacy scan.</p>
                                )}
                              </CardContent>
                            </Card>
                          </div>
                        </TabsContent>
                      </Tabs>
                    </CardContent>
                  </Card>
                </>
              )}
            </TabsContent>

            <TabsContent value="compare" className="space-y-6">
              <Card className="border-primary/15 shadow-lg shadow-primary/5">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Database className="h-5 w-5 text-primary" />
                    Database Comparison
                  </CardTitle>
                  <CardDescription>
                    Upload two or more CSV datasets and compare which one is healthier before training.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <label className="block cursor-pointer rounded-2xl border-2 border-dashed border-primary/30 bg-white/80 p-8 text-center transition hover:border-primary/50 hover:bg-primary/5">
                    <input type="file" accept=".csv" multiple className="hidden" onChange={handleCompareFileChange} />
                    <div className="flex flex-col items-center gap-3">
                      <div className="rounded-full bg-primary/10 p-4">
                        <Database className="h-7 w-7 text-primary" />
                      </div>
                      <div>
                        <p className="text-lg font-semibold text-foreground">
                          {compareFiles.length ? `${compareFiles.length} files selected` : "Choose two or more CSV files"}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          The system ranks them on missing values, duplicates, outliers, and type issues.
                        </p>
                      </div>
                    </div>
                  </label>

                  {compareFiles.length > 0 && (
                    <div className="grid gap-3 md:grid-cols-2">
                      {compareFiles.map((file) => (
                        <div key={file.name} className="flex items-center justify-between rounded-xl border bg-muted/30 p-4">
                          <div>
                            <p className="font-medium text-foreground">{file.name}</p>
                            <p className="text-sm text-muted-foreground">{formatFileSize(file.size)}</p>
                          </div>
                          <Button type="button" variant="ghost" size="icon" onClick={() => removeCompareFile(file.name)}>
                            <X className="h-5 w-5" />
                          </Button>
                        </div>
                      ))}
                    </div>
                  )}

                  {compareError && (
                    <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 p-4 text-red-700">
                      <AlertCircle className="h-5 w-5" />
                      <span>{compareError}</span>
                    </div>
                  )}

                  <Button
                    type="button"
                    size="lg"
                    className="w-full gap-2"
                    disabled={compareFiles.length < 2 || isComparing}
                    onClick={handleCompareSubmit}
                  >
                    {isComparing ? (
                      <>
                        <Loader2 className="h-5 w-5 animate-spin" />
                        Comparing datasets...
                      </>
                    ) : (
                      <>
                        <Database className="h-5 w-5" />
                        Compare Databases
                      </>
                    )}
                  </Button>
                </CardContent>
              </Card>

              {compareResult && (
                <>
                  <Card className="border-none bg-primary text-primary-foreground shadow-lg">
                    <CardContent className="flex flex-col gap-2 py-6 md:flex-row md:items-center md:justify-between">
                      <div>
                        <p className="text-sm uppercase tracking-[0.2em] text-primary-foreground/80">Best dataset</p>
                        <p className="text-2xl font-bold">{compareResult.best_dataset.file_name}</p>
                      </div>
                      <div className="text-sm text-primary-foreground/90">
                        Quality Score: {compareResult.best_dataset.quality_score}
                      </div>
                    </CardContent>
                  </Card>

                  <Card className="border-none shadow-lg">
                    <CardHeader>
                      <CardTitle>Comparison Results</CardTitle>
                      <CardDescription>{compareResult.recommendation}</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="overflow-x-auto rounded-xl border">
                        <table className="min-w-full text-sm">
                          <thead className="bg-muted/40 text-left">
                            <tr>
                              <th className="px-4 py-3 font-medium">Dataset</th>
                              <th className="px-4 py-3 font-medium">Score</th>
                              <th className="px-4 py-3 font-medium">Missing</th>
                              <th className="px-4 py-3 font-medium">Duplicates</th>
                              <th className="px-4 py-3 font-medium">Outlier Rows</th>
                              <th className="px-4 py-3 font-medium">Type Fixes</th>
                              <th className="px-4 py-3 font-medium">Shape</th>
                            </tr>
                          </thead>
                          <tbody>
                            {compareResult.datasets.map((dataset) => (
                              <tr key={dataset.file_name} className="border-t">
                                <td className="px-4 py-3 font-medium text-foreground">{dataset.file_name}</td>
                                <td className="px-4 py-3 text-muted-foreground">{dataset.quality_score}</td>
                                <td className="px-4 py-3 text-muted-foreground">{dataset.missing_values}</td>
                                <td className="px-4 py-3 text-muted-foreground">{dataset.duplicate_rows}</td>
                                <td className="px-4 py-3 text-muted-foreground">{dataset.outlier_rows}</td>
                                <td className="px-4 py-3 text-muted-foreground">{dataset.type_adjustments}</td>
                                <td className="px-4 py-3 text-muted-foreground">
                                  {dataset.rows} x {dataset.columns}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>

                      <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-5 text-sm text-emerald-700">
                        {compareResult.privacy_note}
                      </div>
                    </CardContent>
                  </Card>
                </>
              )}
            </TabsContent>
          </Tabs>
        </div>
      </main>

      <SiteFooter />
    </div>
  )
}

function MetricBlock({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="rounded-xl border bg-muted/20 p-4">
      <p className="text-sm text-muted-foreground">{label}</p>
      <p className="mt-2 text-lg font-semibold text-foreground">{value}</p>
    </div>
  )
}

function TaskMetricRow({
  label,
  metric,
  extra,
}: {
  label: string
  metric: TaskMetric
  extra: string
}) {
  return (
    <tr className="border-t">
      <td className="px-4 py-3 font-medium text-foreground">{label}</td>
      <td className="px-4 py-3 text-muted-foreground">{metric.method}</td>
      <td className="px-4 py-3 text-muted-foreground">{metric.affected_entries}</td>
      <td className="px-4 py-3 text-muted-foreground">{extra}</td>
    </tr>
  )
}
