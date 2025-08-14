"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { ArrowLeft, Users, Loader2, AlertCircle, CheckCircle } from "lucide-react"
import Link from "next/link"
import { DocumentProcessor } from "@/lib/document-processor"
import type { NamedEntity } from "@/types/analysis"

export default function NamedEntityRecognitionPage() {
  const [inputText, setInputText] = useState("")
  const [entities, setEntities] = useState<NamedEntity[]>([])
  const [isProcessing, setIsProcessing] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)

  useEffect(() => {
    return () => {
      setError(null)
      setSuccess(false)
    }
  }, [])

  const handleExtractEntities = async () => {
    if (!inputText.trim()) {
      setError("Please enter some text to analyze.")
      return
    }

    setError(null)
    setSuccess(false)
    setIsProcessing(true)

    try {
      console.log("Starting entity extraction...")
      const processor = new DocumentProcessor()
      const result = await processor.extractNamedEntities(inputText)

      setEntities(result)
      setSuccess(true)
      console.log(`Entity extraction completed: ${result.length} entities found`)
    } catch (error) {
      console.error("Error extracting entities:", error)
      const errorMessage = error instanceof Error ? error.message : "Unknown error occurred"
      setError(
        `Failed to extract entities: ${errorMessage}. Please try again or contact support if the issue persists.`,
      )
      setEntities([])
    } finally {
      setIsProcessing(false)
    }
  }

  const handleClear = () => {
    setInputText("")
    setEntities([])
    setError(null)
    setSuccess(false)
  }

  const getEntityColor = (type: string) => {
    const colors: Record<string, string> = {
      person: "bg-blue-100 text-blue-800",
      organization: "bg-green-100 text-green-800",
      date: "bg-purple-100 text-purple-800",
      money: "bg-yellow-100 text-yellow-800",
      obligation: "bg-red-100 text-red-800",
      jurisdiction: "bg-indigo-100 text-indigo-800",
      address: "bg-pink-100 text-pink-800",
      email: "bg-cyan-100 text-cyan-800",
      phone: "bg-orange-100 text-orange-800",
      contract_term: "bg-violet-100 text-violet-800",
      percentage: "bg-emerald-100 text-emerald-800",
    }
    return colors[type] || "bg-gray-100 text-gray-800"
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
              <Users className="w-6 h-6 text-primary" />
            </div>
            <h1 className="text-3xl font-bold text-foreground">Named Entity Recognition</h1>
          </div>
          <p className="text-muted-foreground">
            Identify and extract key legal entities from your documents including parties, dates, and obligations.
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
              Entity extraction completed! Found {entities.length} entities.
            </AlertDescription>
          </Alert>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <Card>
            <CardHeader>
              <CardTitle>Legal Document Text</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <Textarea
                placeholder="Paste your legal document text here..."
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
                <Button onClick={handleExtractEntities} disabled={!inputText.trim() || isProcessing} className="flex-1">
                  {isProcessing ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Extracting Entities...
                    </>
                  ) : (
                    "Extract Entities"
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
              <CardTitle>Extracted Entities ({entities.length})</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="min-h-[300px]">
                {entities.length > 0 ? (
                  <div className="space-y-4">
                    {entities.map((entity, index) => (
                      <div key={index} className="p-3 border rounded-lg">
                        <div className="flex items-center justify-between mb-2">
                          <Badge className={getEntityColor(entity.type)}>{entity.type.toUpperCase()}</Badge>
                          <span className="text-sm text-muted-foreground">
                            {Math.round(entity.confidence * 100)}% confidence
                          </span>
                        </div>
                        <p className="font-medium">{entity.text}</p>
                        <p className="text-xs text-muted-foreground mt-1">
                          Position: {entity.startIndex}-{entity.endIndex}
                        </p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-muted-foreground italic">
                    {isProcessing
                      ? "Analyzing text for entities..."
                      : "Extracted entities will appear here after processing..."}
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
