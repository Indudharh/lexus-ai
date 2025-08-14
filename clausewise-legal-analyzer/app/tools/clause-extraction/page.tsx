"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible"
import { ChevronDown, ChevronUp, ArrowLeft, FileText, AlertTriangle, CheckCircle } from "lucide-react"
import Link from "next/link"
import { DocumentProcessor } from "@/lib/document-processor"

interface ExtractedClause {
  id: string
  type: string
  content: string
  simplified: string
  importance: "high" | "medium" | "low"
  position: number
}

export default function ClauseExtractionTool() {
  const [inputText, setInputText] = useState("")
  const [extractedClauses, setExtractedClauses] = useState<ExtractedClause[]>([])
  const [isProcessing, setIsProcessing] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [expandedClauses, setExpandedClauses] = useState<Set<string>>(new Set())

  const handleExtractClauses = async () => {
    if (!inputText.trim()) {
      setError("Please enter some text to analyze")
      return
    }

    setIsProcessing(true)
    setError(null)

    try {
      const processor = new DocumentProcessor()
      const clauses = await processor.extractClauses(inputText)

      const transformedClauses: ExtractedClause[] = clauses.map((clause, index) => {
        let simplifiedText: string
        try {
          const simplified = processor.simplifyClause(clause.content)
          simplifiedText = simplified && typeof simplified === "string" ? simplified : clause.content
        } catch (error) {
          console.warn("Simplification failed for clause:", clause.content.substring(0, 50))
          simplifiedText = clause.content // Fallback to original text
        }

        return {
          id: `clause-${index}`,
          type: clause.type,
          content: clause.content,
          simplified: simplifiedText,
          importance: clause.importance,
          position: clause.position,
        }
      })

      setExtractedClauses(transformedClauses)
    } catch (err) {
      console.error("Clause extraction error:", err)
      setError("Failed to extract clauses. Please try again.")
    } finally {
      setIsProcessing(false)
    }
  }

  const toggleClause = (clauseId: string) => {
    const newExpanded = new Set(expandedClauses)
    if (newExpanded.has(clauseId)) {
      newExpanded.delete(clauseId)
    } else {
      newExpanded.add(clauseId)
    }
    setExpandedClauses(newExpanded)
  }

  const getImportanceColor = (importance: string) => {
    switch (importance) {
      case "high":
        return "bg-red-100 text-red-800 border-red-200"
      case "medium":
        return "bg-yellow-100 text-yellow-800 border-yellow-200"
      case "low":
        return "bg-green-100 text-green-800 border-green-200"
      default:
        return "bg-gray-100 text-gray-800 border-gray-200"
    }
  }

  const getImportanceIcon = (importance: string) => {
    switch (importance) {
      case "high":
        return <AlertTriangle className="h-4 w-4" />
      case "medium":
        return <FileText className="h-4 w-4" />
      case "low":
        return <CheckCircle className="h-4 w-4" />
      default:
        return <FileText className="h-4 w-4" />
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-cyan-50 p-4">
      <div className="max-w-4xl mx-auto">
        <div className="mb-6">
          <Link href="/" className="inline-flex items-center text-cyan-600 hover:text-cyan-700 mb-4">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Home
          </Link>
          <h1 className="text-3xl font-bold text-slate-900 mb-2">Clause Extraction</h1>
          <p className="text-slate-600">
            Detect and segment individual clauses from lengthy legal documents for focused review.
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          {/* Input Section */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5 text-cyan-600" />
                Document Input
              </CardTitle>
              <CardDescription>Paste your legal document text to extract individual clauses</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <Textarea
                placeholder="Enter your legal document text here..."
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                className="min-h-[200px] resize-none"
              />
              <Button
                onClick={handleExtractClauses}
                disabled={isProcessing || !inputText.trim()}
                className="w-full bg-cyan-600 hover:bg-cyan-700"
              >
                {isProcessing ? "Extracting Clauses..." : "Extract Clauses"}
              </Button>
              {error && (
                <div className="text-red-600 text-sm bg-red-50 p-3 rounded-md border border-red-200">{error}</div>
              )}
            </CardContent>
          </Card>

          {/* Results Section */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CheckCircle className="h-5 w-5 text-green-600" />
                Extracted Clauses ({extractedClauses.length})
              </CardTitle>
              <CardDescription>Individual clauses detected and categorized by importance</CardDescription>
            </CardHeader>
            <CardContent>
              {extractedClauses.length === 0 ? (
                <div className="text-center py-8 text-slate-500">
                  <FileText className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>No clauses extracted yet. Enter text and click "Extract Clauses" to begin.</p>
                </div>
              ) : (
                <div className="space-y-3 max-h-[400px] overflow-y-auto">
                  {extractedClauses
                    .sort((a, b) => {
                      const importanceOrder = { high: 3, medium: 2, low: 1 }
                      return importanceOrder[b.importance] - importanceOrder[a.importance]
                    })
                    .map((clause) => (
                      <Collapsible key={clause.id}>
                        <CollapsibleTrigger onClick={() => toggleClause(clause.id)} className="w-full">
                          <div className="flex items-center justify-between p-3 bg-slate-50 rounded-lg hover:bg-slate-100 transition-colors">
                            <div className="flex items-center gap-3">
                              {getImportanceIcon(clause.importance)}
                              <div className="text-left">
                                <div className="font-medium text-slate-900 capitalize">
                                  {clause.type.replace(/([A-Z])/g, " $1").trim()}
                                </div>
                                <div className="text-sm text-slate-600">Position: {clause.position}</div>
                              </div>
                            </div>
                            <div className="flex items-center gap-2">
                              <Badge className={getImportanceColor(clause.importance)}>{clause.importance}</Badge>
                              {expandedClauses.has(clause.id) ? (
                                <ChevronUp className="h-4 w-4" />
                              ) : (
                                <ChevronDown className="h-4 w-4" />
                              )}
                            </div>
                          </div>
                        </CollapsibleTrigger>
                        <CollapsibleContent>
                          <div className="mt-2 p-4 bg-white rounded-lg border border-slate-200 space-y-3">
                            <div>
                              <h4 className="font-medium text-slate-900 mb-2">Original Text:</h4>
                              <p className="text-sm text-slate-700 leading-relaxed">{clause.content}</p>
                            </div>
                            <div>
                              <h4 className="font-medium text-slate-900 mb-2">Simplified Version:</h4>
                              <p className="text-sm text-green-700 leading-relaxed bg-green-50 p-3 rounded-md">
                                {clause.simplified}
                              </p>
                            </div>
                          </div>
                        </CollapsibleContent>
                      </Collapsible>
                    ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
