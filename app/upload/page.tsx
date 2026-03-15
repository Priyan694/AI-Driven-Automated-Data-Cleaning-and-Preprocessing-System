"use client"

import { useState, useCallback } from "react"
import { MainNav } from "@/components/main-nav"
import { SiteFooter } from "@/components/site-footer"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { 
  Upload, 
  FileSpreadsheet, 
  X, 
  CheckCircle,
  AlertCircle,
  Loader2
} from "lucide-react"

export default function UploadPage() {
  const [file, setFile] = useState<File | null>(null)
  const [isDragging, setIsDragging] = useState(false)
  const [isUploading, setIsUploading] = useState(false)
  const [uploadStatus, setUploadStatus] = useState<"idle" | "success" | "error">("idle")

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(true)
  }, [])

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
  }, [])

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
    
    const droppedFile = e.dataTransfer.files[0]
    if (droppedFile && droppedFile.name.endsWith(".csv")) {
      setFile(droppedFile)
      setUploadStatus("idle")
    }
  }, [])

  const handleFileChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0]
    if (selectedFile) {
      setFile(selectedFile)
      setUploadStatus("idle")
    }
  }, [])

  const removeFile = useCallback(() => {
    setFile(null)
    setUploadStatus("idle")
  }, [])

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    if (!file) return

    setIsUploading(true)
    setUploadStatus("idle")

    setTimeout(() => {
      setIsUploading(false)
      setUploadStatus("success")
    }, 2000)
  }

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return bytes + " B"
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB"
    return (bytes / (1024 * 1024)).toFixed(1) + " MB"
  }

  return (
    <div className="min-h-screen flex flex-col">
      <MainNav />
      
      <main className="flex-1 py-12">
        <div className="container mx-auto px-4 max-w-3xl">
          {/* Header */}
          <div className="text-center mb-10">
            <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-3">
              Upload Your Dataset
            </h1>
            <p className="text-lg text-muted-foreground">
              Upload a CSV file to start the AI-powered data cleaning process
            </p>
          </div>

          {/* Upload Form */}
          <Card className="shadow-lg">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileSpreadsheet className="h-5 w-5 text-primary" />
                Dataset Upload
              </CardTitle>
              <CardDescription>
                Drag and drop your CSV file or click to browse
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form 
                method="POST" 
                encType="multipart/form-data"
                action="http://127.0.0.1:5000/upload"
                onSubmit={handleSubmit}
                className="space-y-6"
              >
                {/* Dropzone */}
                <div
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onDrop={handleDrop}
                  className={`
                    relative border-2 border-dashed rounded-xl p-10 text-center
                    transition-all duration-200 cursor-pointer
                    ${isDragging 
                      ? "border-primary bg-primary/5" 
                      : "border-border hover:border-primary/50 hover:bg-muted/50"
                    }
                  `}
                >
                  <input
                    type="file"
                    name="file"
                    accept=".csv"
                    onChange={handleFileChange}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                  />
                  
                  <div className="flex flex-col items-center gap-4">
                    <div className={`
                      w-16 h-16 rounded-full flex items-center justify-center
                      ${isDragging ? "bg-primary/20" : "bg-muted"}
                    `}>
                      <Upload className={`h-8 w-8 ${isDragging ? "text-primary" : "text-muted-foreground"}`} />
                    </div>
                    <div>
                      <p className="text-lg font-medium text-foreground">
                        {isDragging ? "Drop your file here" : "Drag and drop your CSV file"}
                      </p>
                      <p className="text-sm text-muted-foreground mt-1">
                        or click to browse from your computer
                      </p>
                    </div>
                  </div>
                </div>

                {/* Selected File */}
                {file && (
                  <div className="flex items-center justify-between p-4 rounded-lg bg-muted/50 border border-border">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                        <FileSpreadsheet className="h-5 w-5 text-primary" />
                      </div>
                      <div>
                        <p className="font-medium text-foreground">{file.name}</p>
                        <p className="text-sm text-muted-foreground">{formatFileSize(file.size)}</p>
                      </div>
                    </div>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={removeFile}
                      className="text-muted-foreground hover:text-destructive"
                    >
                      <X className="h-5 w-5" />
                    </Button>
                  </div>
                )}

                {/* Status Messages */}
                {uploadStatus === "success" && (
                  <div className="flex items-center gap-2 p-4 rounded-lg bg-green-50 border border-green-200 text-green-700">
                    <CheckCircle className="h-5 w-5" />
                    <span>File uploaded successfully!</span>
                  </div>
                )}
                
                {uploadStatus === "error" && (
                  <div className="flex items-center gap-2 p-4 rounded-lg bg-red-50 border border-red-200 text-red-700">
                    <AlertCircle className="h-5 w-5" />
                    <span>Upload failed. Please try again.</span>
                  </div>
                )}

                {/* Submit Button */}
                <Button 
                  type="submit" 
                  size="lg" 
                  className="w-full gap-2"
                  disabled={!file || isUploading}
                >
                  {isUploading ? (
                    <>
                      <Loader2 className="h-5 w-5 animate-spin" />
                      Processing...
                    </>
                  ) : (
                    <>
                      <Upload className="h-5 w-5" />
                      Clean Dataset
                    </>
                  )}
                </Button>

                {/* Supported Format */}
                <p className="text-center text-sm text-muted-foreground">
                  Supported format: <span className="font-medium">CSV</span>
                </p>
              </form>
            </CardContent>
          </Card>

          {/* Tips */}
          <div className="mt-8 grid sm:grid-cols-3 gap-4">
            {[
              { title: "Max File Size", description: "Up to 50MB per file" },
              { title: "Data Privacy", description: "Files are processed securely" },
              { title: "Quick Processing", description: "Results in seconds" },
            ].map((tip, index) => (
              <Card key={index} className="border-none shadow-sm">
                <CardContent className="pt-4 pb-4 text-center">
                  <p className="font-medium text-foreground">{tip.title}</p>
                  <p className="text-sm text-muted-foreground">{tip.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </main>
      
      <SiteFooter />
    </div>
  )
}