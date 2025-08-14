"use client"

import { useState, useEffect } from "react"
import { useSearchParams } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ArrowLeft, FileText, Brain, Users, Scale, Lightbulb, Download, AlertCircle } from "lucide-react"
import { NamedEntitiesDisplay } from "@/components/named-entities-display"
import { ClauseExtractionDisplay } from "@/components/clause-extraction-display"
import { TextSimplificationDisplay } from "@/components/text-simplification-display"
import type { DocumentAnalysis } from "@/types/analysis"
import Link from "next/link"

export default function ResultsPage() {
  const searchParams = useSearchParams()
  const analysisId = searchParams.get("id")
  const [analysis, setAnalysis] = useState<DocumentAnalysis | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [activeTab, setActiveTab] = useState("entities")

  useEffect(() => {
    if (analysisId) {
      try {
        const storedAnalysis = sessionStorage.getItem(`analysis_${analysisId}`)
        if (storedAnalysis) {
          const result = JSON.parse(storedAnalysis) as DocumentAnalysis
          setAnalysis(result)
        } else {
          setError("Analysis not found. Please go back and analyze a document first.")
        }
      } catch (err) {
        setError("Failed to load analysis data")
        console.error("Error loading analysis:", err)
      }
    } else {
      setError("No analysis ID provided")
    }
    setLoading(false)
  }, [analysisId])

  const handleExportReport = () => {
    if (!analysis) return

    const reportData = {
      fileName: analysis.fileName,
      documentType: analysis.documentType,
      entities: analysis.entities,
      clauses: analysis.clauses,
      risks: analysis.risks,
      insights: analysis.insights,
      confidence: analysis.confidence,
      exportedAt: new Date().toISOString(),
    }

    const blob = new Blob([JSON.stringify(reportData, null, 2)], { type: "application/json" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `${analysis.fileName.replace(/\.[^/.]+$/, "")}-analysis-report.json`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-background via-accent/20 to-background">
        <div className="container mx-auto px-4 py-12">
          <div className="flex items-center justify-center min-h-[400px]">
            <div className="text-center space-y-4">
              <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto" />
              <p className="text-muted-foreground">Loading analysis results...</p>
            </div>
          </div>
        </div>
      </div>
    )
  }

  if (error || !analysis) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-background via-accent/20 to-background">
        <div className="container mx-auto px-4 py-12">
          <div className="text-center space-y-4">
            <AlertCircle className="w-16 h-16 text-muted-foreground mx-auto" />
            <h1 className="text-2xl font-bold text-foreground">
              {error === "Analysis not found. Please go back and analyze a document first."
                ? "Analysis Not Found"
                : "Error Loading Analysis"}
            </h1>
            <p className="text-muted-foreground max-w-md mx-auto">
              {error || "The requested analysis could not be found or loaded."}
            </p>
            <Link href="/">
              <Button>
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back to Home
              </Button>
            </Link>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-accent/20 to-background">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-4">
            <Link href="/">
              <Button variant="outline" size="sm">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back
              </Button>
            </Link>
            <div>
              <h1 className="text-3xl font-bold text-foreground">Analysis Results</h1>
              <p className="text-muted-foreground">Detailed analysis for {analysis.fileName}</p>
            </div>
          </div>
          <Button variant="outline" onClick={handleExportReport}>
            <Download className="w-4 h-4 mr-2" />
            Export Report
          </Button>
        </div>

        {/* Document Overview */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="w-5 h-5" />
              Document Overview
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="space-y-2">
                <p className="text-sm text-muted-foreground">File Name</p>
                <p className="font-medium">{analysis.fileName}</p>
              </div>
              <div className="space-y-2">
                <p className="text-sm text-muted-foreground">File Size</p>
                <p className="font-medium">{(analysis.fileSize / 1024).toFixed(2)} KB</p>
              </div>
              <div className="space-y-2">
                <p className="text-sm text-muted-foreground">Analyzed</p>
                <p className="font-medium">{new Date(analysis.uploadedAt).toLocaleDateString()}</p>
              </div>
              <div className="space-y-2">
                <p className="text-sm text-muted-foreground">Overall Confidence</p>
                <div className="flex items-center gap-2">
                  <Badge variant="secondary">{Math.round(analysis.confidence * 100)}%</Badge>
                  <div className="flex-1 bg-secondary rounded-full h-2">
                    <div
                      className="bg-primary h-2 rounded-full transition-all"
                      style={{ width: `${analysis.confidence * 100}%` }}
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Document Classification */}
            {analysis.documentType && (
              <div className="mt-6 pt-6 border-t border-border/50">
                <h3 className="font-semibold mb-3 flex items-center gap-2">
                  <Scale className="w-4 h-4" />
                  Document Classification
                </h3>
                <div className="flex items-center gap-3 flex-wrap">
                  <Badge variant="outline" className="capitalize text-base px-3 py-1">
                    {analysis.documentType.category.replace("_", " ")}
                  </Badge>
                  {analysis.documentType.subcategory && (
                    <Badge variant="secondary" className="capitalize">
                      {analysis.documentType.subcategory}
                    </Badge>
                  )}
                  <span className="text-sm text-muted-foreground">
                    {Math.round(analysis.documentType.confidence * 100)}% confidence
                  </span>
                </div>
                {analysis.documentType.description && (
                  <p className="text-sm text-muted-foreground mt-2">{analysis.documentType.description}</p>
                )}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Analysis Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="entities" className="flex items-center gap-2">
              <Users className="w-4 h-4" />
              Entities ({analysis.entities?.length || 0})
            </TabsTrigger>
            <TabsTrigger value="clauses" className="flex items-center gap-2">
              <FileText className="w-4 h-4" />
              Clauses ({analysis.clauses?.length || 0})
            </TabsTrigger>
            <TabsTrigger value="simplified" className="flex items-center gap-2">
              <Lightbulb className="w-4 h-4" />
              Simplified
            </TabsTrigger>
            <TabsTrigger value="insights" className="flex items-center gap-2">
              <Brain className="w-4 h-4" />
              Insights
            </TabsTrigger>
          </TabsList>

          <TabsContent value="entities" className="space-y-0">
            <NamedEntitiesDisplay entities={analysis.entities || []} />
          </TabsContent>

          <TabsContent value="clauses" className="space-y-0">
            <ClauseExtractionDisplay clauses={analysis.clauses || []} />
          </TabsContent>

          <TabsContent value="simplified" className="space-y-0">
            <TextSimplificationDisplay
              originalText={
                analysis.clauses?.map((c) => c.text).join("\n\n") || "Original document text not available for display."
              }
              simplifiedText={analysis.simplifiedText || "No simplified text available for this document."}
            />
          </TabsContent>

          <TabsContent value="insights" className="space-y-0">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Brain className="w-5 h-5" />
                  AI Insights & Recommendations
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Risk Analysis */}
                {analysis.risks && analysis.risks.length > 0 && (
                  <div>
                    <h3 className="font-semibold mb-3 flex items-center gap-2">
                      <AlertCircle className="w-4 h-4" />
                      Risk Analysis
                    </h3>
                    <div className="space-y-3">
                      {analysis.risks.map((risk, index) => (
                        <div
                          key={index}
                          className={`p-4 border rounded-lg ${
                            risk.severity === "high"
                              ? "bg-destructive/5 border-destructive/20"
                              : risk.severity === "medium"
                                ? "bg-yellow-500/5 border-yellow-500/20"
                                : "bg-blue-500/5 border-blue-500/20"
                          }`}
                        >
                          <div className="flex items-center justify-between mb-2">
                            <h4 className="font-medium text-sm capitalize">{risk.type.replace("_", " ")}</h4>
                            <Badge
                              variant={
                                risk.severity === "high"
                                  ? "destructive"
                                  : risk.severity === "medium"
                                    ? "secondary"
                                    : "outline"
                              }
                              className="text-xs"
                            >
                              {risk.severity} risk
                            </Badge>
                          </div>
                          <p className="text-sm text-muted-foreground">{risk.description}</p>
                          {risk.recommendation && (
                            <p className="text-sm font-medium mt-2">Recommendation: {risk.recommendation}</p>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Key Findings */}
                <div>
                  <h3 className="font-semibold mb-3">Key Findings</h3>
                  <div className="space-y-3">
                    <div className="p-4 bg-primary/5 border border-primary/20 rounded-lg">
                      <h4 className="font-medium text-sm mb-2">Document Complexity</h4>
                      <p className="text-sm text-muted-foreground">
                        This document contains {analysis.clauses?.length || 0} clauses with{" "}
                        {analysis.clauses?.filter((c) => c.importance === "high").length || 0} high-priority items
                        requiring attention.
                      </p>
                    </div>
                    <div className="p-4 bg-accent/30 border border-border rounded-lg">
                      <h4 className="font-medium text-sm mb-2">Entity Coverage</h4>
                      <p className="text-sm text-muted-foreground">
                        Identified {analysis.entities?.length || 0} key entities including parties, dates, and
                        obligations with an average confidence of{" "}
                        {Math.round(
                          ((analysis.entities?.reduce((sum, e) => sum + e.confidence, 0) || 0) /
                            (analysis.entities?.length || 1)) *
                            100,
                        )}
                        %.
                      </p>
                    </div>
                  </div>
                </div>

                {/* AI Insights */}
                {analysis.insights && analysis.insights.length > 0 && (
                  <div>
                    <h3 className="font-semibold mb-3">AI Recommendations</h3>
                    <div className="space-y-2">
                      {analysis.insights.map((insight, index) => (
                        <div
                          key={index}
                          className="flex items-start gap-3 p-3 bg-background border border-border rounded-lg"
                        >
                          <div
                            className={`w-2 h-2 rounded-full mt-2 flex-shrink-0 ${
                              insight.priority === "high"
                                ? "bg-destructive"
                                : insight.priority === "medium"
                                  ? "bg-yellow-500"
                                  : "bg-primary"
                            }`}
                          />
                          <div className="flex-1">
                            <p className="font-medium text-sm">{insight.title}</p>
                            <p className="text-xs text-muted-foreground">{insight.description}</p>
                          </div>
                          <Badge variant="outline" className="text-xs">
                            {insight.priority}
                          </Badge>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
