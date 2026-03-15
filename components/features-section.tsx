import { Search, Copy, TrendingUp, Download } from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"

const features = [
  {
    icon: Search,
    title: "Missing Value Detection",
    description:
      "Automatically identifies and handles missing values in your dataset using intelligent imputation techniques.",
    color: "bg-blue-500/10 text-blue-600",
  },
  {
    icon: Copy,
    title: "Duplicate Removal",
    description:
      "Detects and removes duplicate rows from your data to ensure model training on unique, quality samples.",
    color: "bg-purple-500/10 text-purple-600",
  },
  {
    icon: TrendingUp,
    title: "Outlier Detection using AI",
    description:
      "Uses machine learning algorithms to identify statistical outliers that could negatively impact model performance.",
    color: "bg-indigo-500/10 text-indigo-600",
  },
  {
    icon: Download,
    title: "Clean Dataset Export",
    description:
      "Download your cleaned dataset in CSV format, ready for immediate use in AI/ML model training pipelines.",
    color: "bg-cyan-500/10 text-cyan-600",
  },
]

export function FeaturesSection() {
  return (
    <section id="features" className="py-20 sm:py-32">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <h2 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            Powerful Features for{" "}
            <span className="text-primary">Data Cleaning</span>
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-lg text-muted-foreground">
            Our AI-powered system provides comprehensive data cleaning capabilities to prepare your
            datasets for machine learning.
          </p>
        </div>

        <div className="mt-16 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {features.map((feature) => (
            <Card
              key={feature.title}
              className="group relative overflow-hidden border-border transition-all duration-300 hover:-translate-y-1 hover:shadow-lg"
            >
              <CardHeader>
                <div
                  className={`mb-4 inline-flex h-12 w-12 items-center justify-center rounded-lg ${feature.color}`}
                >
                  <feature.icon className="h-6 w-6" />
                </div>
                <CardTitle className="text-lg">{feature.title}</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription className="text-sm leading-relaxed">
                  {feature.description}
                </CardDescription>
              </CardContent>
              {/* Hover accent */}
              <div className="absolute bottom-0 left-0 h-1 w-0 bg-gradient-to-r from-primary to-accent transition-all duration-300 group-hover:w-full" />
            </Card>
          ))}
        </div>
      </div>
    </section>
  )
}
