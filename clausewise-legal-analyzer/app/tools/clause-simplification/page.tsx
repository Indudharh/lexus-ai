"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { ArrowLeft, FileText, Loader2, AlertCircle, CheckCircle } from "lucide-react"
import Link from "next/link"
import { DocumentProcessor } from "@/lib/document-processor"

export default function ClauseSimplificationPage() {
  const [inputText, setInputText] = useState("")
  const [simplifiedText, setSimplifiedText] = useState("")
  const [isProcessing, setIsProcessing] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)

  useEffect(() => {
    return () => {
      setError(null)
      setSuccess(false)
    }
  }, [])

  const handleSimplify = async () => {
    if (!inputText.trim()) {
      setError("Please enter some text to simplify.")
      return
    }

    setError(null)
    setSuccess(false)
    setIsProcessing(true)

    try {
      console.log("Starting text simplification...")
      const processor = new DocumentProcessor()
      const result = await processor.simplifyText(inputText)

      if (!result || result.trim() === "") {
        throw new Error("Simplification returned empty result")
      }

      setSimplifiedText(result)
      setSuccess(true)
      console.log("Text simplification completed successfully")
    } catch (error) {
      console.error("Error simplifying text:", error)
      const errorMessage = error instanceof Error ? error.message : "Unknown error occurred"
      setError(`Failed to simplify text: ${errorMessage}. Please try again or contact support if the issue persists.`)
      setSimplifiedText("")
    } finally {
      setIsProcessing(false)
    }
  }

  const handleClear = () => {
    setInputText("")
    setSimplifiedText("")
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
              <FileText className="w-6 h-6 text-primary" />
            </div>
            <h1 className="text-3xl font-bold text-foreground">Clause Simplification</h1>
          </div>
          <p className="text-muted-foreground">
            Transform complex legal language into clear, understandable text while preserving legal meaning.
          </p>
        </div>

        {error && (
          <Alert variant="destructive" className="mb-6">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {success && (
          <Alert className="mb-6 border-green-200 bg-green-50">
            <CheckCircle className="h-4 w-4 text-green-600" />
            <AlertDescription className="text-green-800">
              Text simplified successfully! Review the results below.
            </AlertDescription>
          </Alert>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <Card>
            <CardHeader>
              <CardTitle>Original Legal Text</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <Textarea
                placeholder="Paste your complex legal clause here..."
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
                <Button onClick={handleSimplify} disabled={!inputText.trim() || isProcessing} className="flex-1">
                  {isProcessing ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Simplifying...
                    </>
                  ) : (
                    "Simplify Text"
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
              <CardTitle>Simplified Text</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="min-h-[300px] p-4 bg-muted/50 rounded-lg border">
                {simplifiedText ? (
                  <p className="text-foreground leading-relaxed whitespace-pre-wrap">{simplifiedText}</p>
                ) : (
                  <p className="text-muted-foreground italic">
                    {isProcessing ? "Processing your text..." : "Simplified text will appear here after processing..."}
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
