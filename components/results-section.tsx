import { BarChart3, AlertCircle, Copy, TrendingDown, Download, FileCheck } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"

const resultCards = [
  {
    icon: BarChart3,
    title: "Dataset Summary",
    value: "—",
    description: "Total rows and columns",
    color: "text-blue-600",
    bgColor: "bg-blue-500/10",
  },
  {
    icon: AlertCircle,
    title: "Missing Values Detected",
    value: "—",
    description: "Empty or null entries",
    color: "text-amber-600",
    bgColor: "bg-amber-500/10",
  },
  {
    icon: Copy,
    title: "Duplicate Rows Detected",
    value: "—",
    description: "Identical entries found",
    color: "text-purple-600",
    bgColor: "bg-purple-500/10",
  },
  {
    icon: TrendingDown,
    title: "Outliers Detected",
    value: "—",
    description: "Statistical anomalies",
    color: "text-red-600",
    bgColor: "bg-red-500/10",
  },
]

export function ResultsSection() {
  return (
    <section id="results" className="py-20 sm:py-32">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <h2 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            Cleaning Results
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-lg text-muted-foreground">
            View the analysis summary and download your cleaned dataset.
          </p>
        </div>

        {/* Results Grid */}
        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {resultCards.map((card) => (
            <Card
              key={card.title}
              className="relative overflow-hidden border-border transition-all hover:shadow-md"
            >
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <div className={`rounded-lg p-2 ${card.bgColor}`}>
                    <card.icon className={`h-5 w-5 ${card.color}`} />
                  </div>
                </div>
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  {card.title}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-foreground">{card.value}</div>
                <CardDescription className="mt-1 text-xs">
                  {card.description}
                </CardDescription>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Cleaned Dataset Info */}
        <Card className="mt-8 border-border">
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-green-500/10 p-2">
                <FileCheck className="h-5 w-5 text-green-600" />
              </div>
              <div>
                <CardTitle>Cleaned Dataset</CardTitle>
                <CardDescription>
                  Your dataset has been processed and is ready for download
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="rounded-lg bg-muted/50 p-4">
                <div className="grid grid-cols-2 gap-x-8 gap-y-2 text-sm">
                  <div>
                    <span className="text-muted-foreground">Original Rows:</span>
                    <span className="ml-2 font-medium">—</span>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Cleaned Rows:</span>
                    <span className="ml-2 font-medium">—</span>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Removed Rows:</span>
                    <span className="ml-2 font-medium">—</span>
                  </div>
                  <div>
                    <span className="text-muted-foreground">File Size:</span>
                    <span className="ml-2 font-medium">—</span>
                  </div>
                </div>
              </div>
              <Button size="lg" className="gap-2" disabled>
                <Download className="h-5 w-5" />
                Download Cleaned Dataset
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Placeholder message */}
        <div className="mt-8 rounded-xl border border-dashed border-border bg-muted/20 p-8 text-center">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-muted">
            <BarChart3 className="h-6 w-6 text-muted-foreground" />
          </div>
          <h3 className="text-lg font-medium text-foreground">No Dataset Processed Yet</h3>
          <p className="mt-2 text-sm text-muted-foreground">
            Upload a CSV file and click {"\"Clean Dataset\""} to see the analysis results here.
          </p>
          <Button variant="outline" className="mt-4" asChild>
            <a href="#upload">Upload Dataset</a>
          </Button>
        </div>
      </div>
    </section>
  )
}
