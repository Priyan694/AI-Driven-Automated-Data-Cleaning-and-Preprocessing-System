import { CheckCircle2, Brain, Shield, Zap } from "lucide-react"

const benefits = [
  {
    icon: Brain,
    title: "AI-Powered Intelligence",
    description: "Advanced machine learning algorithms for accurate data cleaning",
  },
  {
    icon: Zap,
    title: "Lightning Fast",
    description: "Process large datasets in seconds with optimized algorithms",
  },
  {
    icon: Shield,
    title: "Secure Processing",
    description: "Your data is processed securely and never stored on our servers",
  },
]

const techStack = [
  "Python",
  "Flask",
  "Pandas",
  "Scikit-learn",
  "NumPy",
  "HTML/CSS",
  "JavaScript",
]

export function AboutSection() {
  return (
    <section id="about" className="bg-secondary/30 py-20 sm:py-32">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-2 lg:gap-16">
          {/* About Content */}
          <div>
            <h2 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
              About <span className="text-primary">SmartClean AI</span>
            </h2>
            <p className="mt-6 text-lg leading-relaxed text-muted-foreground">
              SmartClean AI is an intelligent data cleaning system designed specifically for
              preparing datasets for AI/ML model training. Our system leverages advanced machine
              learning techniques to automatically detect and handle common data quality issues.
            </p>
            <p className="mt-4 text-lg leading-relaxed text-muted-foreground">
              Whether you{"'"}re dealing with missing values, duplicate entries, or statistical
              outliers, SmartClean AI provides a one-click solution to clean your data and improve
              your model{"'"}s performance.
            </p>

            {/* Benefits */}
            <div className="mt-8 space-y-4">
              {benefits.map((benefit) => (
                <div key={benefit.title} className="flex items-start gap-4">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10">
                    <benefit.icon className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-foreground">{benefit.title}</h3>
                    <p className="text-sm text-muted-foreground">{benefit.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Tech Stack & Features */}
          <div className="space-y-8">
            {/* How it works */}
            <div className="rounded-2xl border border-border bg-card p-6 shadow-sm">
              <h3 className="text-xl font-semibold text-foreground">How It Works</h3>
              <div className="mt-6 space-y-4">
                {[
                  { step: "1", text: "Upload your CSV dataset" },
                  { step: "2", text: "AI analyzes and detects data issues" },
                  { step: "3", text: "View detailed cleaning report" },
                  { step: "4", text: "Download your cleaned dataset" },
                ].map((item) => (
                  <div key={item.step} className="flex items-center gap-4">
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-bold text-primary-foreground">
                      {item.step}
                    </div>
                    <p className="text-muted-foreground">{item.text}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Tech Stack */}
            <div className="rounded-2xl border border-border bg-card p-6 shadow-sm">
              <h3 className="text-xl font-semibold text-foreground">Technology Stack</h3>
              <div className="mt-4 flex flex-wrap gap-2">
                {techStack.map((tech) => (
                  <span
                    key={tech}
                    className="inline-flex items-center rounded-full bg-primary/10 px-3 py-1 text-sm font-medium text-primary"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </div>

            {/* Key Capabilities */}
            <div className="rounded-2xl border border-border bg-card p-6 shadow-sm">
              <h3 className="text-xl font-semibold text-foreground">Key Capabilities</h3>
              <ul className="mt-4 space-y-3">
                {[
                  "Automatic missing value imputation",
                  "Smart duplicate detection and removal",
                  "Statistical outlier identification",
                  "Data type validation and conversion",
                  "Export-ready cleaned datasets",
                ].map((capability) => (
                  <li key={capability} className="flex items-center gap-3 text-muted-foreground">
                    <CheckCircle2 className="h-5 w-5 shrink-0 text-green-500" />
                    {capability}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
