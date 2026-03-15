import Link from "next/link"
import { MainNav } from "@/components/main-nav"
import { SiteFooter } from "@/components/site-footer"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { 
  Download, 
  FileSpreadsheet, 
  AlertTriangle, 
  Copy, 
  TrendingUp,
  Database,
  Rows3,
  Columns3,
  CheckCircle,
  Upload
} from "lucide-react"

// Placeholder data - would come from Flask backend
const datasetSummary = {
  fileName: "sample_dataset.csv",
  totalRows: 10000,
  totalColumns: 15,
  fileSize: "2.4 MB",
  uploadTime: "2 minutes ago"
}

const cleaningResults = {
  missingValues: { count: 234, percentage: 2.3 },
  duplicates: { count: 45, percentage: 0.45 },
  outliers: { count: 89, percentage: 0.89 },
  cleanRows: { count: 9632, percentage: 96.32 }
}

const columnStats = [
  { name: "age", missing: 12, outliers: 8, type: "numeric" },
  { name: "income", missing: 45, outliers: 23, type: "numeric" },
  { name: "category", missing: 3, outliers: 0, type: "categorical" },
  { name: "score", missing: 28, outliers: 15, type: "numeric" },
  { name: "date", missing: 5, outliers: 0, type: "datetime" },
]

export default function DashboardPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <MainNav />
      
      <main className="flex-1 py-8 bg-muted/20">
        <div className="container mx-auto px-4">
          {/* Header */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
            <div>
              <h1 className="text-3xl font-bold text-foreground">Dashboard</h1>
              <p className="text-muted-foreground">
                Data cleaning results and analysis
              </p>
            </div>
            <div className="flex gap-3">
              <Button asChild variant="outline">
                <Link href="/upload">
                  <Upload className="h-4 w-4 mr-2" />
                  Upload New
                </Link>
              </Button>
              <Button className="gap-2">
                <Download className="h-4 w-4" />
                Download Cleaned Dataset
              </Button>
            </div>
          </div>

          {/* Dataset Summary */}
          <Card className="mb-6">
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2">
                <FileSpreadsheet className="h-5 w-5 text-primary" />
                Dataset Summary
              </CardTitle>
              <CardDescription>
                Overview of your uploaded dataset
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                <div className="p-4 rounded-lg bg-muted/50">
                  <p className="text-sm text-muted-foreground">File Name</p>
                  <p className="font-semibold text-foreground truncate">{datasetSummary.fileName}</p>
                </div>
                <div className="p-4 rounded-lg bg-muted/50">
                  <p className="text-sm text-muted-foreground">Total Rows</p>
                  <p className="font-semibold text-foreground">{datasetSummary.totalRows.toLocaleString()}</p>
                </div>
                <div className="p-4 rounded-lg bg-muted/50">
                  <p className="text-sm text-muted-foreground">Total Columns</p>
                  <p className="font-semibold text-foreground">{datasetSummary.totalColumns}</p>
                </div>
                <div className="p-4 rounded-lg bg-muted/50">
                  <p className="text-sm text-muted-foreground">File Size</p>
                  <p className="font-semibold text-foreground">{datasetSummary.fileSize}</p>
                </div>
                <div className="p-4 rounded-lg bg-muted/50">
                  <p className="text-sm text-muted-foreground">Uploaded</p>
                  <p className="font-semibold text-foreground">{datasetSummary.uploadTime}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Cleaning Results Cards */}
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            <Card className="border-l-4 border-l-yellow-500">
              <CardContent className="pt-6">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Missing Values</p>
                    <p className="text-3xl font-bold text-foreground">{cleaningResults.missingValues.count}</p>
                    <p className="text-sm text-yellow-600">{cleaningResults.missingValues.percentage}% of data</p>
                  </div>
                  <div className="w-12 h-12 rounded-lg bg-yellow-100 flex items-center justify-center">
                    <AlertTriangle className="h-6 w-6 text-yellow-600" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-l-4 border-l-orange-500">
              <CardContent className="pt-6">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Duplicate Rows</p>
                    <p className="text-3xl font-bold text-foreground">{cleaningResults.duplicates.count}</p>
                    <p className="text-sm text-orange-600">{cleaningResults.duplicates.percentage}% of data</p>
                  </div>
                  <div className="w-12 h-12 rounded-lg bg-orange-100 flex items-center justify-center">
                    <Copy className="h-6 w-6 text-orange-600" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-l-4 border-l-red-500">
              <CardContent className="pt-6">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Outliers Detected</p>
                    <p className="text-3xl font-bold text-foreground">{cleaningResults.outliers.count}</p>
                    <p className="text-sm text-red-600">{cleaningResults.outliers.percentage}% of data</p>
                  </div>
                  <div className="w-12 h-12 rounded-lg bg-red-100 flex items-center justify-center">
                    <TrendingUp className="h-6 w-6 text-red-600" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-l-4 border-l-green-500">
              <CardContent className="pt-6">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Clean Rows</p>
                    <p className="text-3xl font-bold text-foreground">{cleaningResults.cleanRows.count.toLocaleString()}</p>
                    <p className="text-sm text-green-600">{cleaningResults.cleanRows.percentage}% of data</p>
                  </div>
                  <div className="w-12 h-12 rounded-lg bg-green-100 flex items-center justify-center">
                    <CheckCircle className="h-6 w-6 text-green-600" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Charts and Statistics */}
          <div className="grid lg:grid-cols-2 gap-6 mb-6">
            {/* Data Quality Chart */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Database className="h-5 w-5 text-primary" />
                  Data Quality Overview
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  <div>
                    <div className="flex justify-between text-sm mb-2">
                      <span className="text-foreground">Clean Data</span>
                      <span className="text-muted-foreground">{cleaningResults.cleanRows.percentage}%</span>
                    </div>
                    <Progress value={cleaningResults.cleanRows.percentage} className="h-3" />
                  </div>
                  <div>
                    <div className="flex justify-between text-sm mb-2">
                      <span className="text-foreground">Missing Values</span>
                      <span className="text-muted-foreground">{cleaningResults.missingValues.percentage}%</span>
                    </div>
                    <Progress value={cleaningResults.missingValues.percentage} className="h-3 [&>div]:bg-yellow-500" />
                  </div>
                  <div>
                    <div className="flex justify-between text-sm mb-2">
                      <span className="text-foreground">Outliers</span>
                      <span className="text-muted-foreground">{cleaningResults.outliers.percentage}%</span>
                    </div>
                    <Progress value={cleaningResults.outliers.percentage} className="h-3 [&>div]:bg-red-500" />
                  </div>
                  <div>
                    <div className="flex justify-between text-sm mb-2">
                      <span className="text-foreground">Duplicates</span>
                      <span className="text-muted-foreground">{cleaningResults.duplicates.percentage}%</span>
                    </div>
                    <Progress value={cleaningResults.duplicates.percentage} className="h-3 [&>div]:bg-orange-500" />
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Data Distribution Chart Placeholder */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="h-5 w-5 text-primary" />
                  Issue Distribution
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-64 flex items-center justify-center bg-muted/30 rounded-lg border border-dashed border-border">
                  <div className="text-center">
                    <div className="flex justify-center gap-4 mb-4">
                      <div className="w-16 h-24 bg-yellow-400 rounded-t-lg" />
                      <div className="w-16 h-16 bg-red-400 rounded-t-lg self-end" />
                      <div className="w-16 h-10 bg-orange-400 rounded-t-lg self-end" />
                    </div>
                    <p className="text-sm text-muted-foreground">
                      Bar Chart: Issues by Type
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">
                      (Connect to Flask backend for real data)
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Column Statistics */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Columns3 className="h-5 w-5 text-primary" />
                Column Statistics
              </CardTitle>
              <CardDescription>
                Detailed statistics for each column in your dataset
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-border">
                      <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Column Name</th>
                      <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Type</th>
                      <th className="text-center py-3 px-4 text-sm font-medium text-muted-foreground">Missing</th>
                      <th className="text-center py-3 px-4 text-sm font-medium text-muted-foreground">Outliers</th>
                      <th className="text-center py-3 px-4 text-sm font-medium text-muted-foreground">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {columnStats.map((col, index) => (
                      <tr key={index} className="border-b border-border last:border-0 hover:bg-muted/30">
                        <td className="py-3 px-4">
                          <span className="font-medium text-foreground">{col.name}</span>
                        </td>
                        <td className="py-3 px-4">
                          <span className="px-2 py-1 rounded-md text-xs bg-muted text-muted-foreground">
                            {col.type}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-center">
                          <span className={col.missing > 0 ? "text-yellow-600" : "text-green-600"}>
                            {col.missing}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-center">
                          <span className={col.outliers > 0 ? "text-red-600" : "text-green-600"}>
                            {col.outliers}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-center">
                          {col.missing === 0 && col.outliers === 0 ? (
                            <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-green-100 text-green-700 text-xs">
                              <CheckCircle className="h-3 w-3" />
                              Clean
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-yellow-100 text-yellow-700 text-xs">
                              <AlertTriangle className="h-3 w-3" />
                              Issues
                            </span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>

          {/* Download Section */}
          <Card className="mt-6 bg-gradient-to-r from-primary/5 to-accent/5 border-primary/20">
            <CardContent className="py-8">
              <div className="flex flex-col md:flex-row items-center justify-between gap-6">
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 rounded-xl bg-primary/10 flex items-center justify-center">
                    <Rows3 className="h-7 w-7 text-primary" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-foreground">Cleaned Dataset Ready</h3>
                    <p className="text-muted-foreground">
                      {cleaningResults.cleanRows.count.toLocaleString()} clean rows ready for ML training
                    </p>
                  </div>
                </div>
                <Button size="lg" className="gap-2">
                  <Download className="h-5 w-5" />
                  Download Cleaned Dataset
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
      
      <SiteFooter />
    </div>
  )
}
