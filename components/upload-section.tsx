"use client"

import { useState, useRef, type DragEvent, type ChangeEvent } from "react"
import { Upload, FileSpreadsheet, X, CheckCircle2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"

export function UploadSection() {
  const [isDragging, setIsDragging] = useState(false)
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleDragOver = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    setIsDragging(true)
  }

  const handleDragLeave = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    setIsDragging(false)
  }

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    setIsDragging(false)
    const file = e.dataTransfer.files[0]
    if (file && file.name.endsWith(".csv")) {
      setSelectedFile(file)
    }
  }

  const handleFileSelect = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      setSelectedFile(file)
    }
  }

  const handleRemoveFile = () => {
    setSelectedFile(null)
    if (fileInputRef.current) {
      fileInputRef.current.value = ""
    }
  }

  const handleBrowseClick = () => {
    fileInputRef.current?.click()
  }

  return (
    <section id="upload" className="bg-secondary/30 py-20 sm:py-32">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <h2 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            Upload Your Dataset
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-lg text-muted-foreground">
            Upload your CSV file and let our AI clean it automatically. Fast, secure, and reliable.
          </p>
        </div>

        <Card className="mt-12 overflow-hidden border-border shadow-lg">
          <CardHeader className="border-b border-border bg-card">
            <CardTitle className="flex items-center gap-2 text-xl">
              <FileSpreadsheet className="h-5 w-5 text-primary" />
              Dataset Upload
            </CardTitle>
            <CardDescription>
              Drag and drop your CSV file or click to browse
            </CardDescription>
          </CardHeader>
          <CardContent className="p-6">
            <form method="POST" encType="multipart/form-data" action="/api/upload">
              {/* Drag and Drop Area */}
              <div
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                className={`relative flex min-h-[200px] cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed p-8 transition-all ${
                  isDragging
                    ? "border-primary bg-primary/5"
                    : selectedFile
                      ? "border-green-500 bg-green-50"
                      : "border-border bg-muted/30 hover:border-primary/50 hover:bg-muted/50"
                }`}
                onClick={!selectedFile ? handleBrowseClick : undefined}
              >
                {selectedFile ? (
                  <div className="flex flex-col items-center gap-3">
                    <div className="flex h-16 w-16 items-center justify-center rounded-full bg-green-100">
                      <CheckCircle2 className="h-8 w-8 text-green-600" />
                    </div>
                    <div className="text-center">
                      <p className="font-medium text-foreground">{selectedFile.name}</p>
                      <p className="text-sm text-muted-foreground">
                        {(selectedFile.size / 1024).toFixed(2)} KB
                      </p>
                    </div>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={(e) => {
                        e.stopPropagation()
                        handleRemoveFile()
                      }}
                      className="gap-2"
                    >
                      <X className="h-4 w-4" />
                      Remove File
                    </Button>
                  </div>
                ) : (
                  <>
                    <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-primary/10">
                      <Upload className="h-8 w-8 text-primary" />
                    </div>
                    <p className="mb-2 text-lg font-medium text-foreground">
                      {isDragging ? "Drop your file here" : "Drag and drop your CSV file here"}
                    </p>
                    <p className="text-sm text-muted-foreground">or click to browse files</p>
                  </>
                )}
              </div>

              {/* Hidden File Input */}
              <input
                ref={fileInputRef}
                type="file"
                name="file"
                accept=".csv"
                onChange={handleFileSelect}
                className="hidden"
              />

              {/* File Input Button (visible alternative) */}
              <div className="mt-4 flex items-center justify-center gap-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleBrowseClick}
                  className="gap-2"
                >
                  <Upload className="h-4 w-4" />
                  Browse Files
                </Button>
              </div>

              {/* Supported Format Text */}
              <p className="mt-4 text-center text-sm text-muted-foreground">
                Supported format: <span className="font-medium text-foreground">CSV</span>
              </p>

              {/* Clean Dataset Button */}
              <div className="mt-6">
                <Button
                  type="submit"
                  size="lg"
                  className="w-full gap-2"
                  disabled={!selectedFile}
                >
                  <FileSpreadsheet className="h-5 w-5" />
                  Clean Dataset
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </section>
  )
}
