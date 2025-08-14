"use client"

import type React from "react"

import { useState, useRef } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { ArrowLeft, Upload, FileText, File, CheckCircle, AlertCircle } from "lucide-react"
import Link from "next/link"
import { DocumentProcessor } from "@/lib/document-processor"

interface ProcessedDocument {
  name: string
  type: string
  size: number
  extractedText: string
  wordCount: number
  characterCount: number
  processingTime: number
}

export default function MultiFormatSupportTool() {
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [isProcessing, setIsProcessing] = useState(false)
  const [processedDocument, setProcessedDocument] = useState<ProcessedDocument | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [uploadProgress, setUploadProgress] = useState(0)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const supportedFormats = [
    { extension: "PDF", description: "Portable Document Format", icon: "📄" },
    { extension: "DOCX", description: "Microsoft Word Document", icon: "📝" },
    { extension: "TXT", description: "Plain Text File", icon: "📃" },
  ]

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (file) {
      const allowedTypes = [
        "application/pdf",
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        "text/plain",
      ]

      if (!allowedTypes.includes(file.type)) {
        setError("Unsupported file format. Please upload PDF, DOCX, or TXT files only.")
        return
      }

      if (file.size > 10 * 1024 * 1024) {
        // 10MB limit
        setError("File size too large. Please upload files smaller than 10MB.")
        return
      }

      setSelectedFile(file)
      setError(null)
      setProcessedDocument(null)
    }
  }

  const handleDragOver = (event: React.DragEvent) => {
    event.preventDefault()
  }

  const handleDrop = (event: React.DragEvent) => {
    event.preventDefault()
    const file = event.dataTransfer.files[0]
    if (file) {
      // Simulate file input change
      const fakeEvent = {
        target: { files: [file] },
      } as React.ChangeEvent<HTMLInputElement>
      handleFileSelect(fakeEvent)
    }
  }

  const processDocument = async () => {
    if (!selectedFile) return

    setIsProcessing(true)
    setError(null)
    setUploadProgress(0)

    try {
      const startTime = Date.now()

      // Simulate upload progress
      const progressInterval = setInterval(() => {
        setUploadProgress((prev) => {
          if (prev >= 90) {
            clearInterval(progressInterval)
            return 90
          }
          return prev + 10
        })
      }, 200)

      const processor = new DocumentProcessor()
      const extractedText = await processor.extractText(selectedFile)

      clearInterval(progressInterval)
      setUploadProgress(100)

      const processingTime = Date.now() - startTime
      const wordCount = extractedText.split(/\s+/).filter((word) => word.length > 0).length
      const characterCount = extractedText.length

      const processed: ProcessedDocument = {
        name: selectedFile.name,
        type: selectedFile.type,
        size: selectedFile.size,
        extractedText,
        wordCount,
        characterCount,
        processingTime,
      }

      setProcessedDocument(processed)
    } catch (err) {
      console.error("Document processing error:", err)
      setError("Failed to process document. Please try again with a different file.")
    } finally {
      setIsProcessing(false)
      setUploadProgress(0)
    }
  }

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return "0 Bytes"
    const k = 1024
    const sizes = ["Bytes", "KB", "MB", "GB"]
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return Number.parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i]
  }

  const getFileTypeIcon = (type: string) => {
    if (type.includes("pdf")) return "📄"
    if (type.includes("word")) return "📝"
    if (type.includes("text")) return "📃"
    return "📄"
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-cyan-50 p-4">
      <div className="max-w-4xl mx-auto">
        <div className="mb-6">
          <Link href="/" className="inline-flex items-center text-cyan-600 hover:text-cyan-700 mb-4">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Home
          </Link>
          <h1 className="text-3xl font-bold text-slate-900 mb-2">Multi-Format Support</h1>
          <p className="text-slate-600">
            Process legal documents in PDF, DOCX, or TXT formats seamlessly with advanced parsing technology.
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          {/* Upload Section */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Upload className="h-5 w-5 text-cyan-600" />
                Document Upload
              </CardTitle>
              <CardDescription>Upload your legal document in PDF, DOCX, or TXT format</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Supported Formats */}
              <div className="grid grid-cols-3 gap-2 mb-4">
                {supportedFormats.map((format) => (
                  <div key={format.extension} className="text-center p-3 bg-slate-50 rounded-lg">
                    <div className="text-2xl mb-1">{format.icon}</div>
                    <div className="font-medium text-sm">{format.extension}</div>
                  </div>
                ))}
              </div>

              {/* File Upload Area */}
              <div
                className="border-2 border-dashed border-slate-300 rounded-lg p-6 text-center hover:border-cyan-400 transition-colors cursor-pointer"
                onDragOver={handleDragOver}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
              >
                <Upload className="h-12 w-12 mx-auto mb-4 text-slate-400" />
                <p className="text-slate-600 mb-2">Drag and drop your document here, or click to browse</p>
                <p className="text-sm text-slate-500">Maximum file size: 10MB</p>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".pdf,.docx,.txt"
                  onChange={handleFileSelect}
                  className="hidden"
                />
              </div>

              {/* Selected File Info */}
              {selectedFile && (
                <div className="flex items-center gap-3 p-3 bg-cyan-50 rounded-lg border border-cyan-200">
                  <div className="text-2xl">{getFileTypeIcon(selectedFile.type)}</div>
                  <div className="flex-1">
                    <div className="font-medium text-slate-900">{selectedFile.name}</div>
                    <div className="text-sm text-slate-600">
                      {formatFileSize(selectedFile.size)} • {selectedFile.type.split("/")[1].toUpperCase()}
                    </div>
                  </div>
                  <CheckCircle className="h-5 w-5 text-green-600" />
                </div>
              )}

              {/* Processing Progress */}
              {isProcessing && (
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Processing document...</span>
                    <span>{uploadProgress}%</span>
                  </div>
                  <Progress value={uploadProgress} className="w-full" />
                </div>
              )}

              <Button
                onClick={processDocument}
                disabled={!selectedFile || isProcessing}
                className="w-full bg-cyan-600 hover:bg-cyan-700"
              >
                {isProcessing ? "Processing..." : "Process Document"}
              </Button>

              {error && (
                <div className="text-red-600 text-sm bg-red-50 p-3 rounded-md border border-red-200 flex items-center gap-2">
                  <AlertCircle className="h-4 w-4" />
                  {error}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Results Section */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5 text-green-600" />
                Processing Results
              </CardTitle>
              <CardDescription>Extracted text and document statistics</CardDescription>
            </CardHeader>
            <CardContent>
              {!processedDocument ? (
                <div className="text-center py-8 text-slate-500">
                  <File className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>No document processed yet. Upload a file to begin.</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {/* Document Stats */}
                  <div className="grid grid-cols-2 gap-4">
                    <div className="text-center p-3 bg-slate-50 rounded-lg">
                      <div className="text-2xl font-bold text-cyan-600">
                        {processedDocument.wordCount.toLocaleString()}
                      </div>
                      <div className="text-sm text-slate-600">Words</div>
                    </div>
                    <div className="text-center p-3 bg-slate-50 rounded-lg">
                      <div className="text-2xl font-bold text-cyan-600">
                        {processedDocument.characterCount.toLocaleString()}
                      </div>
                      <div className="text-sm text-slate-600">Characters</div>
                    </div>
                  </div>

                  {/* Processing Info */}
                  <div className="flex justify-between items-center p-3 bg-green-50 rounded-lg border border-green-200">
                    <div className="flex items-center gap-2">
                      <CheckCircle className="h-5 w-5 text-green-600" />
                      <span className="font-medium text-green-800">Successfully Processed</span>
                    </div>
                    <Badge variant="secondary">{processedDocument.processingTime}ms</Badge>
                  </div>

                  {/* Extracted Text Preview */}
                  <div>
                    <h4 className="font-medium text-slate-900 mb-2">Extracted Text Preview:</h4>
                    <div className="max-h-[200px] overflow-y-auto p-3 bg-slate-50 rounded-lg border text-sm text-slate-700">
                      {processedDocument.extractedText.length > 500
                        ? `${processedDocument.extractedText.substring(0, 500)}...`
                        : processedDocument.extractedText}
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        const blob = new Blob([processedDocument.extractedText], { type: "text/plain" })
                        const url = URL.createObjectURL(blob)
                        const a = document.createElement("a")
                        a.href = url
                        a.download = `${processedDocument.name}_extracted.txt`
                        a.click()
                        URL.revokeObjectURL(url)
                      }}
                    >
                      Download Text
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        // Store in sessionStorage and navigate to results
                        const analysisData = {
                          fileName: processedDocument.name,
                          extractedText: processedDocument.extractedText,
                          wordCount: processedDocument.wordCount,
                          characterCount: processedDocument.characterCount,
                        }
                        sessionStorage.setItem("analysisData", JSON.stringify(analysisData))
                        window.location.href = "/results"
                      }}
                    >
                      Analyze Document
                    </Button>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
