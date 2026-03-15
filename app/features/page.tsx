import { MainNav } from "@/components/main-nav"
import { SiteFooter } from "@/components/site-footer"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { 
  Search, 
  Copy, 
  TrendingUp, 
  Scaling, 
  Download,
  Brain,
  Shield,
  Zap,
  Database,
  CheckCircle
} from "lucide-react"

const features = [
  {
    icon: Search,
    title: "Missing Value Detection",
    description: "Automatically identifies null, empty, or missing values across all columns in your dataset. Provides detailed reports on missing data patterns and suggests appropriate imputation strategies.",
    highlights: ["Null value detection", "Empty string identification", "Pattern analysis"]
  },
  {
    icon: Copy,
    title: "Duplicate Data Removal",
    description: "Detects and removes duplicate rows based on configurable matching criteria. Supports exact matching and fuzzy matching for near-duplicate detection.",
    highlights: ["Exact duplicate removal", "Near-duplicate detection", "Configurable matching"]
  },
  {
    icon: TrendingUp,
    title: "AI-Based Outlier Detection",
    description: "Uses machine learning algorithms including Isolation Forest and Z-score analysis to identify statistical outliers and anomalies in numerical data.",
    highlights: ["Isolation Forest algorithm", "Z-score analysis", "IQR method"]
  },
  {
    icon: Scaling,
    title: "Data Normalization",
    description: "Standardizes numerical features using various scaling techniques including Min-Max scaling, Z-score normalization, and robust scaling.",
    highlights: ["Min-Max scaling", "Z-score normalization", "Robust scaling"]
  },
  {
    icon: Download,
    title: "Clean Dataset Export",
    description: "Export your cleaned dataset in CSV format, ready for use in machine learning pipelines. Includes detailed cleaning report and metadata.",
    highlights: ["CSV export", "Cleaning report", "Metadata included"]
  },
]

const additionalCapabilities = [
  {
    icon: Brain,
    title: "Smart Imputation",
    description: "AI-powered imputation strategies for handling missing data"
  },
  {
    icon: Shield,
    title: "Data Validation",
    description: "Ensures data integrity and consistency across all columns"
  },
  {
    icon: Zap,
    title: "Fast Processing",
    description: "Optimized algorithms for quick processing of large datasets"
  },
  {
    icon: Database,
    title: "Format Support",
    description: "Support for various CSV formats and encodings"
  },
]

export default function FeaturesPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <MainNav />
      
      <main className="flex-1">
        {/* Header */}
        <section className="py-16 bg-muted/30">
          <div className="container mx-auto px-4 text-center">
            <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-4 text-balance">
              Powerful Features for Data Cleaning
            </h1>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Our AI-powered system provides comprehensive tools to detect and fix 
              data quality issues before training your machine learning models.
            </p>
          </div>
        </section>

        {/* Main Features */}
        <section className="py-20">
          <div className="container mx-auto px-4">
            <div className="grid gap-8">
              {features.map((feature, index) => (
                <Card key={index} className="overflow-hidden hover:shadow-lg transition-shadow">
                  <div className="flex flex-col md:flex-row">
                    <div className="md:w-1/4 p-6 bg-gradient-to-br from-primary/10 to-accent/10 flex items-center justify-center">
                      <div className="w-20 h-20 rounded-2xl bg-primary/20 flex items-center justify-center">
                        <feature.icon className="h-10 w-10 text-primary" />
                      </div>
                    </div>
                    <div className="md:w-3/4">
                      <CardHeader>
                        <CardTitle className="text-2xl">{feature.title}</CardTitle>
                        <CardDescription className="text-base">
                          {feature.description}
                        </CardDescription>
                      </CardHeader>
                      <CardContent>
                        <div className="flex flex-wrap gap-2">
                          {feature.highlights.map((highlight, i) => (
                            <div 
                              key={i}
                              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary/10 text-sm text-primary"
                            >
                              <CheckCircle className="h-3.5 w-3.5" />
                              {highlight}
                            </div>
                          ))}
                        </div>
                      </CardContent>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* Additional Capabilities */}
        <section className="py-20 bg-muted/30">
          <div className="container mx-auto px-4">
            <div className="text-center mb-12">
              <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
                Additional Capabilities
              </h2>
              <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
                Beyond core cleaning features, SmartClean AI offers these additional capabilities
              </p>
            </div>
            
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {additionalCapabilities.map((capability, index) => (
                <Card key={index} className="text-center hover:shadow-lg transition-shadow border-none">
                  <CardContent className="pt-8 pb-6">
                    <div className="w-14 h-14 rounded-xl bg-primary/10 flex items-center justify-center mx-auto mb-4">
                      <capability.icon className="h-7 w-7 text-primary" />
                    </div>
                    <h3 className="font-semibold text-foreground mb-2">{capability.title}</h3>
                    <p className="text-sm text-muted-foreground">{capability.description}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* Tech Stack */}
        <section className="py-20">
          <div className="container mx-auto px-4">
            <div className="text-center mb-12">
              <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
                Powered By Advanced Technology
              </h2>
            </div>
            
            <div className="flex flex-wrap justify-center gap-4">
              {["Python", "Flask", "Pandas", "NumPy", "Scikit-Learn", "Next.js", "React"].map((tech) => (
                <div 
                  key={tech}
                  className="px-6 py-3 rounded-full bg-card border border-border text-foreground font-medium shadow-sm"
                >
                  {tech}
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>
      
      <SiteFooter />
    </div>
  )
}
