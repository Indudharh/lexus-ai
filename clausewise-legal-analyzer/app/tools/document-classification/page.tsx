"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { ArrowLeft, FolderOpen, Loader2, AlertCircle, CheckCircle } from "lucide-react"
import Link from "next/link"
import { DocumentProcessor } from "@/lib/document-processor"
import type { DocumentType } from "@/types/analysis"

export default function DocumentClassificationPage() {
  const [inputText, setInputText] = useState("")
  const [classification, setClassification] = useState<DocumentType | null>(null)
  const [isProcessing, setIsProcessing] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)

  useEffect(() => {
    return () => {
      setError(null)
      setSuccess(false)
    }
  }, [])

  const handleClassify = async () => {
    if (!inputText.trim()) {
      setError("Please enter some document content to classify.")
      return
    }

    setError(null)
    setSuccess(false)
    setIsProcessing(true)

    try {
      console.log("Starting document classification...")
      const processor = new DocumentProcessor()
      const result = await processor.classifyDocument(inputText)

      if (!result || !result.category) {
        throw new Error("Classification returned invalid result")
      }

      setClassification(result)
      setSuccess(true)
      console.log(
        `Document classification completed: ${result.category} (${Math.round(result.confidence * 100)}% confidence)`,
      )
    } catch (error) {
      console.error("Error classifying document:", error)
      const errorMessage = error instanceof Error ? error.message : "Unknown error occurred"
      setError(
        `Failed to classify document: ${errorMessage}. Please try again or contact support if the issue persists.`,
      )
      setClassification(null)
    } finally {
      setIsProcessing(false)
    }
  }

  const handleClear = () => {
    setInputText("")
    setClassification(null)
    setError(null)
    setSuccess(false)
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <Link href="/" className="inline-flex items-center text-primary hover:text-primary/80 mb-4">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Home
          </Link>
          <div className="flex items-center gap-3 mb-2">
            <div className="flex items-center justify-center w-12 h-12 bg-primary/10 rounded-lg">
              <FolderOpen className="w-6 h-6 text-primary" />
            </div>
            <h1 className="text-3xl font-bold text-foreground">Document Classification</h1>
          </div>
          <p className="text-muted-foreground">
            Automatically categorize legal documents into types like NDA, lease, employment contract, or service
            agreement.
          </p>
        </div>

        {error && (
          <Alert variant="destructive" className="mb-6">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {success && classification && (
          <Alert className="mb-6 border-green-200 bg-green-50">
            <CheckCircle className="h-4 w-4 text-green-600" />
            <AlertDescription className="text-green-800">
              Document classified as "{classification.category.replace("_", " ")}" with{" "}
              {Math.round(classification.confidence * 100)}% confidence.
            </AlertDescription>
          </Alert>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <Card>
            <CardHeader>
              <CardTitle>Document Content</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <Textarea
                placeholder="Paste your legal document content here..."
                value={inputText}
                onChange={(e) => {
                  setInputText(e.target.value)
                  if (error) setError(null)
                  if (success) setSuccess(false)
                }}
                className="min-h-[300px] resize-none"
                disabled={isProcessing}
              />
              <div className="flex gap-2">
                <Button onClick={handleClassify} disabled={!inputText.trim() || isProcessing} className="flex-1">
                  {isProcessing ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Classifying Document...
                    </>
                  ) : (
                    "Classify Document"
                  )}
                </Button>
                <Button variant="outline" onClick={handleClear} disabled={isProcessing}>
                  Clear
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Classification Results</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="min-h-[300px]">
                {classification ? (
                  <div className="space-y-6">
                    <div>
                      <h3 className="text-lg font-semibold mb-2">Document Type</h3>
                      <Badge variant="default" className="text-lg px-3 py-1 capitalize">
                        {classification.category.replace("_", " ")}
                      </Badge>
                      {classification.subcategory && (
                        <Badge variant="secondary" className="ml-2 capitalize">
                          {classification.subcategory}
                        </Badge>
                      )}
                    </div>

                    <div>
                      <h3 className="text-lg font-semibold mb-3">Confidence Score</h3>
                      <div className="space-y-2">
                        <div className="flex justify-between">
                          <span>Confidence</span>
                          <span>{Math.round(classification.confidence * 100)}%</span>
                        </div>
                        <Progress value={classification.confidence * 100} className="h-2" />
                        <p className="text-sm text-muted-foreground">
                          {classification.confidence >= 0.8
                            ? "High confidence - classification is very reliable"
                            : classification.confidence >= 0.6
                              ? "Medium confidence - classification is likely correct"
                              : "Low confidence - manual review recommended"}
                        </p>
                      </div>
                    </div>
                  </div>
                ) : (
                  <p className="text-muted-foreground italic">
                    {isProcessing
                      ? "Analyzing document content..."
                      : "Classification results will appear here after processing..."}
                  </p>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
