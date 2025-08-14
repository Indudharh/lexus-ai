"use client"

import type React from "react"

import { useState, useCallback, useRef } from "react"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import { Upload, FileText, CheckCircle, AlertCircle, Brain, FileCheck, ArrowRight } from "lucide-react"
import { cn } from "@/lib/utils"
import { useAnalysis } from "@/hooks/use-analysis"
import type { DocumentAnalysis } from "@/types/analysis"

interface UploadedFile {
  file: File
  status: "uploading" | "success" | "error"
  progress: number
  analysis?: DocumentAnalysis
}

export function DocumentUpload() {
  const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>([])
  const [isDragActive, setIsDragActive] = useState(false)
  const { analyzeDocument, isAnalyzing, error } = useAnalysis()
  const router = useRouter()
  const fileInputRef = useRef<HTMLInputElement>(null)

  const acceptedTypes = [".pdf", ".docx", ".txt"]
  const maxFileSize = 10 * 1024 * 1024 // 10MB

  const validateFile = (file: File): boolean => {
    console.log("Validating file:", file.name, "Size:", file.size, "Type:", file.type) // Debug log

    const extension = "." + file.name.split(".").pop()?.toLowerCase()
    if (!acceptedTypes.includes(extension)) {
      const message = `File type ${extension} is not supported. Please upload PDF, DOCX, or TXT files.`
      alert(message)
      console.error(message)
      return false
    }
    if (file.size > maxFileSize) {
      const message = `File size exceeds 10MB limit. Please choose a smaller file.`
      alert(message)
      console.error(message)
      return false
    }
    return true
  }

  const processFiles = useCallback((files: FileList | File[]) => {
    console.log("Processing files:", files.length) // Debug log
    const fileArray = Array.from(files)
    const validFiles = fileArray.filter(validateFile)

    if (validFiles.length === 0) {
      console.log("No valid files to process")
      return
    }

    console.log("Valid files:", validFiles.length) // Debug log

    const newFiles = validFiles.map((file) => ({
      file,
      status: "uploading" as const,
      progress: 0,
    }))

    setUploadedFiles((prev) => [...prev, ...newFiles])

    // Simulate upload progress with better error handling
    newFiles.forEach((uploadFile) => {
      let progress = 0
      const interval = setInterval(() => {
        progress += Math.random() * 15 + 5 // Random progress between 5-20%
        if (progress >= 100) {
          progress = 100
          clearInterval(interval)
          console.log("Upload complete for:", uploadFile.file.name) // Debug log
          setUploadedFiles((prev) =>
            prev.map((f) => (f.file === uploadFile.file ? { ...f, status: "success", progress: 100 } : f)),
          )
        } else {
          setUploadedFiles((prev) =>
            prev.map((f) => (f.file === uploadFile.file ? { ...f, progress: Math.min(progress, 100) } : f)),
          )
        }
      }, 200)
    })
  }, [])

  const handleDragEnter = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragActive(true)
  }

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragActive(false)
  }

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragActive(false)

    const files = e.dataTransfer.files
    if (files.length > 0) {
      processFiles(files)
    }
  }

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (files && files.length > 0) {
      processFiles(files)
    }
    // Reset input value to allow selecting the same file again
    if (fileInputRef.current) {
      fileInputRef.current.value = ""
    }
  }

  const handleClick = () => {
    console.log("Upload area clicked") // Debug log
    if (fileInputRef.current) {
      fileInputRef.current.click()
    } else {
      console.error("File input ref is null")
    }
  }

  const handleAnalyze = async () => {
    console.log("Starting analysis...") // Debug log
    const successfulFiles = uploadedFiles.filter((f) => f.status === "success")

    if (successfulFiles.length === 0) {
      alert("No files to analyze. Please upload files first.")
      return
    }

    for (const uploadFile of successfulFiles) {
      try {
        console.log("Analyzing file:", uploadFile.file.name) // Debug log
        const analysis = await analyzeDocument(uploadFile.file)
        if (analysis) {
          console.log("Analysis complete:", analysis) // Debug log
          setUploadedFiles((prev) => prev.map((f) => (f.file === uploadFile.file ? { ...f, analysis } : f)))
        }
      } catch (err) {
        console.error("Analysis failed for", uploadFile.file.name, err)
        alert(`Analysis failed for ${uploadFile.file.name}: ${err instanceof Error ? err.message : "Unknown error"}`)
        setUploadedFiles((prev) => prev.map((f) => (f.file === uploadFile.file ? { ...f, status: "error" } : f)))
      }
    }
  }

  const handleViewResults = (analysis: DocumentAnalysis) => {
    // Store analysis data in sessionStorage for the results page
    sessionStorage.setItem(`analysis_${analysis.id}`, JSON.stringify(analysis))
    router.push(`/results?id=${analysis.id}`)
  }

  const hasSuccessfulUploads = uploadedFiles.some((f) => f.status === "success")
  const hasAnalyzedFiles = uploadedFiles.some((f) => f.analysis)

  return (
    <div className="space-y-6">
      <Card className="border-2 border-dashed border-border hover:border-primary/50 transition-colors">
        <CardContent className="p-8">
          <div
            onDragEnter={handleDragEnter}
            onDragLeave={handleDragLeave}
            onDragOver={handleDragOver}
            onDrop={handleDrop}
            onClick={handleClick}
            className={cn(
              "flex flex-col items-center justify-center space-y-4 cursor-pointer transition-colors rounded-lg p-8",
              isDragActive && "text-primary bg-primary/5 border-primary",
            )}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault()
                handleClick()
              }
            }}
            aria-label="Upload legal documents by dragging and dropping or clicking to browse"
          >
            <input
              ref={fileInputRef}
              type="file"
              multiple
              accept=".pdf,.docx,.txt"
              onChange={handleFileSelect}
              className="hidden"
              aria-hidden="true"
            />
            <div className="flex items-center justify-center w-16 h-16 bg-accent rounded-full">
              <Upload className="w-8 h-8 text-primary" />
            </div>
            <div className="text-center space-y-2">
              <h3 className="text-lg font-semibold">
                {isDragActive ? "Drop your documents here" : "Upload Legal Documents"}
              </h3>
              <p className="text-muted-foreground">
                Drag and drop your PDF, DOCX, or TXT files here, or click to browse
              </p>
              <p className="text-sm text-muted-foreground">Supports: PDF, DOCX, TXT • Max file size: 10MB</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Error Display */}
      {error && (
        <Card className="border-destructive/50 bg-destructive/5" role="alert">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-destructive">
              <AlertCircle className="w-4 h-4" />
              <p className="text-sm font-medium">{error}</p>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Uploaded Files */}
      {uploadedFiles.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="w-5 h-5" />
              Uploaded Documents ({uploadedFiles.length})
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {uploadedFiles.map((uploadFile, index) => (
              <div key={`${uploadFile.file.name}-${index}`} className="space-y-3">
                <div className="flex items-center gap-3 p-3 bg-accent/50 rounded-lg">
                  <FileText className="w-5 h-5 text-primary flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{uploadFile.file.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {(uploadFile.file.size / 1024 / 1024).toFixed(2)} MB
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    {uploadFile.status === "uploading" && (
                      <div
                        className="w-24"
                        role="progressbar"
                        aria-valuenow={uploadFile.progress}
                        aria-valuemin={0}
                        aria-valuemax={100}
                      >
                        <Progress value={uploadFile.progress} className="h-2" />
                        <span className="sr-only">Uploading: {uploadFile.progress}% complete</span>
                      </div>
                    )}
                    {uploadFile.status === "success" && !uploadFile.analysis && (
                      <CheckCircle className="w-5 h-5 text-green-500" aria-label="Upload successful" />
                    )}
                    {uploadFile.analysis && (
                      <FileCheck className="w-5 h-5 text-primary" aria-label="Analysis complete" />
                    )}
                    {uploadFile.status === "error" && (
                      <AlertCircle className="w-5 h-5 text-destructive" aria-label="Upload failed" />
                    )}
                  </div>
                </div>

                {uploadFile.analysis && (
                  <Card className="ml-8 border-primary/20 bg-primary/5">
                    <CardContent className="p-4 space-y-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Brain className="w-4 h-4 text-primary" />
                          <h4 className="font-semibold text-sm">Analysis Complete</h4>
                          <Badge variant="secondary" className="text-xs">
                            {Math.round(uploadFile.analysis.confidence * 100)}% confidence
                          </Badge>
                        </div>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleViewResults(uploadFile.analysis!)}
                          className="text-xs"
                        >
                          View Details
                          <ArrowRight className="w-3 h-3 ml-1" />
                        </Button>
                      </div>

                      {/* Document Classification */}
                      {uploadFile.analysis.documentType && (
                        <div className="space-y-2">
                          <h5 className="text-sm font-medium text-muted-foreground">Document Type</h5>
                          <div className="flex items-center gap-2 flex-wrap">
                            <Badge variant="outline" className="capitalize">
                              {uploadFile.analysis.documentType.category.replace("_", " ")}
                            </Badge>
                            {uploadFile.analysis.documentType.subcategory && (
                              <Badge variant="secondary" className="capitalize text-xs">
                                {uploadFile.analysis.documentType.subcategory}
                              </Badge>
                            )}
                            <span className="text-xs text-muted-foreground">
                              {Math.round(uploadFile.analysis.documentType.confidence * 100)}% match
                            </span>
                          </div>
                        </div>
                      )}

                      {/* Quick Stats */}
                      <div className="grid grid-cols-3 gap-4 pt-2 border-t border-border/50">
                        <div className="text-center">
                          <p className="text-lg font-semibold text-primary">
                            {uploadFile.analysis.entities?.length || 0}
                          </p>
                          <p className="text-xs text-muted-foreground">Entities Found</p>
                        </div>
                        <div className="text-center">
                          <p className="text-lg font-semibold text-primary">
                            {uploadFile.analysis.clauses?.length || 0}
                          </p>
                          <p className="text-xs text-muted-foreground">Clauses Extracted</p>
                        </div>
                        <div className="text-center">
                          <p className="text-lg font-semibold text-primary">{uploadFile.analysis.risks?.length || 0}</p>
                          <p className="text-xs text-muted-foreground">Risks Identified</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                )}
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {/* Action Buttons */}
      <div className="flex justify-center gap-4">
        {hasSuccessfulUploads && !hasAnalyzedFiles && (
          <Button
            size="lg"
            onClick={handleAnalyze}
            disabled={isAnalyzing}
            className="px-8 py-3 text-lg font-semibold"
            aria-describedby="analyze-description"
          >
            {isAnalyzing ? (
              <>
                <div className="w-4 h-4 border-2 border-primary-foreground border-t-transparent rounded-full animate-spin mr-2" />
                Analyzing Documents...
              </>
            ) : (
              <>
                <Brain className="w-4 h-4 mr-2" />
                Analyze Documents
              </>
            )}
          </Button>
        )}

        {hasAnalyzedFiles && (
          <Button
            size="lg"
            onClick={() => {
              const firstAnalysis = uploadedFiles.find((f) => f.analysis)?.analysis
              if (firstAnalysis) {
                handleViewResults(firstAnalysis)
              }
            }}
            className="px-8 py-3 text-lg font-semibold"
          >
            <FileCheck className="w-4 h-4 mr-2" />
            View All Results
            <ArrowRight className="w-4 h-4 ml-2" />
          </Button>
        )}
      </div>

      <p id="analyze-description" className="sr-only">
        Click to start AI analysis of uploaded documents
      </p>
    </div>
  )
}
