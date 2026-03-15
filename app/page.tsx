import Link from "next/link"
import { MainNav } from "@/components/main-nav"
import { SiteFooter } from "@/components/site-footer"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { 
  ArrowRight, 
  Sparkles, 
  Database, 
  Shield, 
  Zap,
  Brain,
  FileCheck,
  BarChart3
} from "lucide-react"

export default function HomePage() {
  return (
    <div className="min-h-screen flex flex-col">
      <MainNav />
      
      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative overflow-hidden py-20 lg:py-32">
          {/* Background decoration */}
          <div className="absolute inset-0 -z-10">
            <div className="absolute top-0 left-1/4 w-96 h-96 bg-primary/10 rounded-full blur-3xl" />
            <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-accent/10 rounded-full blur-3xl" />
          </div>
          
          <div className="container mx-auto px-4">
            <div className="flex flex-col lg:flex-row items-center gap-12">
              <div className="flex-1 text-center lg:text-left">
                <div className="inline-flex items-center gap-2 px-3 py-1 mb-6 text-sm font-medium rounded-full bg-primary/10 text-primary">
                  <Sparkles className="h-4 w-4" />
                  AI-Powered Data Cleaning
                </div>
                
                <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight text-foreground mb-6 text-balance">
                  AI-Powered Data Cleaning for{" "}
                  <span className="text-primary">Machine Learning</span>
                </h1>
                
                <p className="text-lg md:text-xl text-muted-foreground mb-8 max-w-2xl leading-relaxed">
                  Our intelligent system automatically detects missing values, 
                  duplicate rows, and outliers in your datasets before training AI models. 
                  Get cleaner data for better model performance.
                </p>
                
                <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
                  <Button asChild size="lg" className="gap-2">
                    <Link href="/upload">
                      Start Cleaning Dataset
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  </Button>
                  <Button asChild variant="outline" size="lg">
                    <Link href="/features">
                      Explore Features
                    </Link>
                  </Button>
                </div>
              </div>
              
              {/* AI Graphic */}
              <div className="flex-1 w-full max-w-lg">
                <div className="relative">
                  <div className="absolute inset-0 bg-gradient-to-br from-primary/20 to-accent/20 rounded-3xl blur-2xl" />
                  <Card className="relative border-2 border-primary/20 bg-card/80 backdrop-blur">
                    <CardContent className="p-8">
                      <div className="grid grid-cols-2 gap-4">
                        <div className="flex flex-col items-center p-4 rounded-xl bg-primary/10">
                          <Brain className="h-10 w-10 text-primary mb-2" />
                          <span className="text-xs font-medium text-center text-foreground">AI Analysis</span>
                        </div>
                        <div className="flex flex-col items-center p-4 rounded-xl bg-accent/10">
                          <Database className="h-10 w-10 text-accent mb-2" />
                          <span className="text-xs font-medium text-center text-foreground">Data Processing</span>
                        </div>
                        <div className="flex flex-col items-center p-4 rounded-xl bg-accent/10">
                          <FileCheck className="h-10 w-10 text-accent mb-2" />
                          <span className="text-xs font-medium text-center text-foreground">Quality Check</span>
                        </div>
                        <div className="flex flex-col items-center p-4 rounded-xl bg-primary/10">
                          <BarChart3 className="h-10 w-10 text-primary mb-2" />
                          <span className="text-xs font-medium text-center text-foreground">Clean Export</span>
                        </div>
                      </div>
                      <div className="mt-6 h-2 bg-muted rounded-full overflow-hidden">
                        <div className="h-full w-3/4 bg-gradient-to-r from-primary to-accent rounded-full" />
                      </div>
                      <p className="text-center text-sm text-muted-foreground mt-3">
                        Data cleaning in progress...
                      </p>
                    </CardContent>
                  </Card>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Quick Stats */}
        <section className="py-16 bg-muted/30">
          <div className="container mx-auto px-4">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              {[
                { icon: Database, label: "Datasets Processed", value: "1,000+" },
                { icon: Shield, label: "Issues Detected", value: "50,000+" },
                { icon: Zap, label: "Processing Speed", value: "10x Faster" },
                { icon: FileCheck, label: "Accuracy Rate", value: "99.9%" },
              ].map((stat, index) => (
                <Card key={index} className="text-center border-none shadow-md">
                  <CardContent className="pt-6">
                    <stat.icon className="h-8 w-8 mx-auto mb-3 text-primary" />
                    <p className="text-2xl md:text-3xl font-bold text-foreground">{stat.value}</p>
                    <p className="text-sm text-muted-foreground">{stat.label}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* How It Works */}
        <section className="py-20">
          <div className="container mx-auto px-4">
            <div className="text-center mb-12">
              <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
                How It Works
              </h2>
              <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
                Three simple steps to get your data ready for AI model training
              </p>
            </div>
            
            <div className="grid md:grid-cols-3 gap-8">
              {[
                {
                  step: "01",
                  title: "Upload Dataset",
                  description: "Upload your CSV file through our simple drag-and-drop interface",
                },
                {
                  step: "02",
                  title: "AI Analysis",
                  description: "Our AI automatically detects data quality issues and anomalies",
                },
                {
                  step: "03",
                  title: "Download Clean Data",
                  description: "Get your cleaned dataset ready for machine learning models",
                },
              ].map((item, index) => (
                <div key={index} className="relative">
                  <Card className="h-full hover:shadow-lg transition-shadow">
                    <CardContent className="pt-8 pb-6">
                      <div className="text-6xl font-bold text-primary/20 mb-4">
                        {item.step}
                      </div>
                      <h3 className="text-xl font-semibold text-foreground mb-2">
                        {item.title}
                      </h3>
                      <p className="text-muted-foreground">
                        {item.description}
                      </p>
                    </CardContent>
                  </Card>
                  {index < 2 && (
                    <div className="hidden md:block absolute top-1/2 -right-4 transform -translate-y-1/2 z-10">
                      <ArrowRight className="h-6 w-6 text-primary" />
                    </div>
                  )}
                </div>
              ))}
            </div>
            
            <div className="text-center mt-12">
              <Button asChild size="lg">
                <Link href="/upload">
                  Get Started Now
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
            </div>
          </div>
        </section>
      </main>
      
      <SiteFooter />
    </div>
  )
}
