import { MainNav } from "@/components/main-nav"
import { SiteFooter } from "@/components/site-footer"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { 
  Target, 
  Lightbulb, 
  Users,
  Code2,
  Database,
  Brain,
  Server,
  Layout,
  CheckCircle
} from "lucide-react"

const technologies = [
  {
    category: "Backend",
    icon: Server,
    items: [
      { name: "Python", description: "Core programming language" },
      { name: "Flask", description: "Web framework for API" },
      { name: "Pandas", description: "Data manipulation library" },
      { name: "NumPy", description: "Numerical computing" },
    ]
  },
  {
    category: "Machine Learning",
    icon: Brain,
    items: [
      { name: "Scikit-Learn", description: "ML algorithms" },
      { name: "Isolation Forest", description: "Outlier detection" },
      { name: "Statistical Methods", description: "Z-score, IQR analysis" },
    ]
  },
  {
    category: "Frontend",
    icon: Layout,
    items: [
      { name: "Next.js", description: "React framework" },
      { name: "Tailwind CSS", description: "Utility-first CSS" },
      { name: "shadcn/ui", description: "UI components" },
      { name: "Lucide Icons", description: "Icon library" },
    ]
  },
]

const objectives = [
  "Automate the detection of missing values in datasets",
  "Identify and remove duplicate data entries",
  "Use AI algorithms to detect statistical outliers",
  "Provide data normalization and standardization",
  "Export cleaned datasets ready for ML model training",
  "Offer a user-friendly web interface for data cleaning"
]

export default function AboutPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <MainNav />
      
      <main className="flex-1">
        {/* Header */}
        <section className="py-16 bg-muted/30">
          <div className="container mx-auto px-4 text-center">
            <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-4 text-balance">
              About SmartClean AI
            </h1>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              An intelligent data cleaning system designed to prepare datasets 
              for machine learning model training
            </p>
          </div>
        </section>

        {/* Project Description */}
        <section className="py-16">
          <div className="container mx-auto px-4">
            <div className="grid lg:grid-cols-2 gap-12 items-center">
              <div>
                <div className="flex items-center gap-2 text-primary mb-4">
                  <Target className="h-5 w-5" />
                  <span className="text-sm font-semibold uppercase tracking-wide">Project Overview</span>
                </div>
                <h2 className="text-3xl font-bold text-foreground mb-6">
                  Intelligent Data Cleaning System for AI Model Training
                </h2>
                <div className="space-y-4 text-muted-foreground">
                  <p>
                    SmartClean AI is a college mini project that addresses one of the most 
                    critical challenges in machine learning: data quality. Poor quality data 
                    leads to poor model performance, making data cleaning an essential step 
                    in any ML pipeline.
                  </p>
                  <p>
                    Our system automatically detects and handles common data quality issues 
                    including missing values, duplicate entries, and statistical outliers. 
                    Using advanced algorithms from scikit-learn, we provide intelligent 
                    data cleaning that prepares your datasets for optimal model training.
                  </p>
                  <p>
                    The project combines a Python Flask backend for data processing with a 
                    modern Next.js frontend for a seamless user experience. This architecture 
                    allows for efficient processing of large datasets while providing real-time 
                    feedback to users.
                  </p>
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                {[
                  { icon: Database, label: "Data Processing", value: "Pandas & NumPy" },
                  { icon: Brain, label: "ML Algorithms", value: "Scikit-Learn" },
                  { icon: Server, label: "Backend", value: "Python Flask" },
                  { icon: Layout, label: "Frontend", value: "Next.js" },
                ].map((item, index) => (
                  <Card key={index} className="text-center">
                    <CardContent className="pt-6">
                      <item.icon className="h-10 w-10 mx-auto mb-3 text-primary" />
                      <p className="text-sm text-muted-foreground">{item.label}</p>
                      <p className="font-semibold text-foreground">{item.value}</p>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Objectives */}
        <section className="py-16 bg-muted/30">
          <div className="container mx-auto px-4">
            <div className="text-center mb-12">
              <div className="flex items-center justify-center gap-2 text-primary mb-4">
                <Lightbulb className="h-5 w-5" />
                <span className="text-sm font-semibold uppercase tracking-wide">Project Goals</span>
              </div>
              <h2 className="text-3xl font-bold text-foreground mb-4">
                Project Objectives
              </h2>
              <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
                Key goals that drive the development of SmartClean AI
              </p>
            </div>
            
            <div className="max-w-3xl mx-auto">
              <Card>
                <CardContent className="pt-6">
                  <ul className="space-y-4">
                    {objectives.map((objective, index) => (
                      <li key={index} className="flex items-start gap-3">
                        <CheckCircle className="h-5 w-5 text-primary mt-0.5 flex-shrink-0" />
                        <span className="text-foreground">{objective}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            </div>
          </div>
        </section>

        {/* Technologies */}
        <section className="py-16">
          <div className="container mx-auto px-4">
            <div className="text-center mb-12">
              <div className="flex items-center justify-center gap-2 text-primary mb-4">
                <Code2 className="h-5 w-5" />
                <span className="text-sm font-semibold uppercase tracking-wide">Tech Stack</span>
              </div>
              <h2 className="text-3xl font-bold text-foreground mb-4">
                Technologies Used
              </h2>
              <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
                Modern tools and frameworks powering SmartClean AI
              </p>
            </div>
            
            <div className="grid md:grid-cols-3 gap-6">
              {technologies.map((tech, index) => (
                <Card key={index} className="h-full">
                  <CardHeader>
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                        <tech.icon className="h-5 w-5 text-primary" />
                      </div>
                      <CardTitle className="text-xl">{tech.category}</CardTitle>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <ul className="space-y-3">
                      {tech.items.map((item, i) => (
                        <li key={i} className="flex items-start gap-2">
                          <div className="w-1.5 h-1.5 rounded-full bg-primary mt-2 flex-shrink-0" />
                          <div>
                            <p className="font-medium text-foreground">{item.name}</p>
                            <p className="text-sm text-muted-foreground">{item.description}</p>
                          </div>
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* Team / Purpose */}
        <section className="py-16 bg-muted/30">
          <div className="container mx-auto px-4">
            <Card className="max-w-3xl mx-auto border-none shadow-lg">
              <CardHeader className="text-center">
                <div className="flex items-center justify-center gap-2 text-primary mb-2">
                  <Users className="h-5 w-5" />
                  <span className="text-sm font-semibold uppercase tracking-wide">Academic Project</span>
                </div>
                <CardTitle className="text-2xl">College Mini Project</CardTitle>
                <CardDescription>
                  Developed as part of academic curriculum
                </CardDescription>
              </CardHeader>
              <CardContent className="text-center space-y-4 pb-8">
                <p className="text-muted-foreground">
                  SmartClean AI was developed as a college mini project to demonstrate 
                  practical application of machine learning concepts in data preprocessing. 
                  The project showcases full-stack development skills combining Python 
                  backend processing with modern web technologies.
                </p>
                <div className="pt-4 flex flex-wrap justify-center gap-3">
                  {["Data Science", "Machine Learning", "Web Development", "Python", "React"].map((tag) => (
                    <span 
                      key={tag}
                      className="px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-medium"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </section>
      </main>
      
      <SiteFooter />
    </div>
  )
}
