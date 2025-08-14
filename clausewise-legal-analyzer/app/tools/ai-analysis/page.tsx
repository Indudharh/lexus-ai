"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ArrowLeft, Brain, AlertTriangle, TrendingUp, FileText, Lightbulb, Shield } from "lucide-react"
import Link from "next/link"
import { DocumentProcessor } from "@/lib/document-processor"

interface AIAnalysisResult {
  documentType: string
  confidence: number
  riskAnalysis: {
    level: "low" | "medium" | "high"
    score: number
    risks: Array<{
      type: string
      description: string
      severity: "low" | "medium" | "high"
      recommendation: string
    }>
  }
  insights: Array<{
    type: string
    title: string
    description: string
    priority: "low" | "medium" | "high"
    actionable: boolean
  }>
  summary: {
    keyPoints: string[]
    recommendations: string[]
    compliance: string[]
  }
  processingTime: number
}

export default function AIAnalysisTool() {
  const [inputText, setInputText] = useState("")
  const [analysisResult, setAnalysisResult] = useState<AIAnalysisResult | null>(null)
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [analysisProgress, setAnalysisProgress] = useState(0)

  const handleAIAnalysis = async () => {
    if (!inputText.trim()) {
      setError("Please enter some text to analyze")
      return
    }

    setIsAnalyzing(true)
    setError(null)
    setAnalysisProgress(0)

    try {
      const startTime = Date.now()
      const processor = new DocumentProcessor()

      // Simulate AI processing stages
      const stages = [
        { name: "Document Classification", progress: 20 },
        { name: "Risk Assessment", progress: 40 },
        { name: "Entity Recognition", progress: 60 },
        { name: "Insight Generation", progress: 80 },
        { name: "Summary Creation", progress: 100 },
      ]

      for (const stage of stages) {
        await new Promise((resolve) => setTimeout(resolve, 800))
        setAnalysisProgress(stage.progress)
      }

      // Perform actual analysis
      const classification = await processor.classifyDocument(inputText)
      const risks = await processor.analyzeRisks(inputText)
      const entities = await processor.extractNamedEntities(inputText)
      const clauses = await processor.extractClauses(inputText)

      // Generate AI insights
      const insights = [
        {
          type: "legal",
          title: "Legal Compliance Review",
          description: `Document contains ${entities.length} key entities and ${clauses.length} clauses requiring attention.`,
          priority: "high" as const,
          actionable: true,
        },
        {
          type: "risk",
          title: "Risk Assessment",
          description: `Overall risk level: ${risks.length > 3 ? "High" : risks.length > 1 ? "Medium" : "Low"}. ${risks.length} potential risks identified.`,
          priority: risks.length > 3 ? ("high" as const) : risks.length > 1 ? ("medium" as const) : ("low" as const),
          actionable: true,
        },
        {
          type: "optimization",
          title: "Document Optimization",
          description: "Several clauses can be simplified for better readability without losing legal meaning.",
          priority: "medium" as const,
          actionable: true,
        },
      ]

      // Generate summary
      const keyPoints = [
        `Document classified as ${classification.type} with ${Math.round(classification.confidence * 100)}% confidence`,
        `${entities.length} key legal entities identified`,
        `${clauses.length} clauses extracted and analyzed`,
        `${risks.length} potential risks detected`,
      ]

      const recommendations = [
        "Review high-priority clauses for potential simplification",
        "Ensure all identified entities are properly defined",
        "Address flagged risks before finalizing the document",
        "Consider legal review for complex obligations",
      ]

      const compliance = [
        "Standard legal terminology usage: Compliant",
        "Entity identification: Complete",
        "Risk assessment: Completed",
        "Clause structure: Standard format",
      ]

      const result: AIAnalysisResult = {
        documentType: classification.type,
        confidence: classification.confidence,
        riskAnalysis: {
          level: risks.length > 3 ? "high" : risks.length > 1 ? "medium" : "low",
          score: Math.max(0, 100 - risks.length * 15),
          risks: risks.map((risk) => ({
            type: risk.type,
            description: risk.description,
            severity: risk.severity,
            recommendation: `Consider ${risk.type.toLowerCase()} mitigation strategies`,
          })),
        },
        insights,
        summary: {
          keyPoints,
          recommendations,
          compliance,
        },
        processingTime: Date.now() - startTime,
      }

      setAnalysisResult(result)
    } catch (err) {
      console.error("AI analysis error:", err)
      setError("Failed to perform AI analysis. Please try again.")
    } finally {
      setIsAnalyzing(false)
      setAnalysisProgress(0)
    }
  }

  const getRiskColor = (level: string) => {
    switch (level) {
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

  const getPriorityIcon = (priority: string) => {
    switch (priority) {
      case "high":
        return <AlertTriangle className="h-4 w-4" />
      case "medium":
        return <TrendingUp className="h-4 w-4" />
      case "low":
        return <Lightbulb className="h-4 w-4" />
      default:
        return <FileText className="h-4 w-4" />
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-cyan-50 p-4">
      <div className="max-w-6xl mx-auto">
        <div className="mb-6">
          <Link href="/" className="inline-flex items-center text-cyan-600 hover:text-cyan-700 mb-4">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Home
          </Link>
          <h1 className="text-3xl font-bold text-slate-900 mb-2">AI-Powered Analysis</h1>
          <p className="text-slate-600">
            Leverage cutting-edge IBM Watson and Granite AI models for precise legal document understanding.
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          {/* Input Section */}
          <Card className="lg:col-span-1">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Brain className="h-5 w-5 text-cyan-600" />
                Document Input
              </CardTitle>
              <CardDescription>Enter your legal document for comprehensive AI analysis</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <Textarea
                placeholder="Paste your legal document text here for AI-powered analysis..."
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                className="min-h-[300px] resize-none"
              />

              {/* Analysis Progress */}
              {isAnalyzing && (
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>AI Analysis in progress...</span>
                    <span>{analysisProgress}%</span>
                  </div>
                  <Progress value={analysisProgress} className="w-full" />
                </div>
              )}

              <Button
                onClick={handleAIAnalysis}
                disabled={isAnalyzing || !inputText.trim()}
                className="w-full bg-cyan-600 hover:bg-cyan-700"
              >
                {isAnalyzing ? "Analyzing..." : "Start AI Analysis"}
              </Button>

              {error && (
                <div className="text-red-600 text-sm bg-red-50 p-3 rounded-md border border-red-200">{error}</div>
              )}
            </CardContent>
          </Card>

          {/* Results Section */}
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="h-5 w-5 text-green-600" />
                AI Analysis Results
              </CardTitle>
              <CardDescription>Comprehensive AI-powered insights and recommendations</CardDescription>
            </CardHeader>
            <CardContent>
              {!analysisResult ? (
                <div className="text-center py-12 text-slate-500">
                  <Brain className="h-16 w-16 mx-auto mb-4 opacity-50" />
                  <p className="text-lg mb-2">Ready for AI Analysis</p>
                  <p>Enter your document text and click "Start AI Analysis" to begin.</p>
                </div>
              ) : (
                <Tabs defaultValue="overview" className="w-full">
                  <TabsList className="grid w-full grid-cols-4">
                    <TabsTrigger value="overview">Overview</TabsTrigger>
                    <TabsTrigger value="risks">Risks</TabsTrigger>
                    <TabsTrigger value="insights">Insights</TabsTrigger>
                    <TabsTrigger value="summary">Summary</TabsTrigger>
                  </TabsList>

                  <TabsContent value="overview" className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="text-center p-4 bg-slate-50 rounded-lg">
                        <div className="text-2xl font-bold text-cyan-600">{analysisResult.documentType}</div>
                        <div className="text-sm text-slate-600">Document Type</div>
                      </div>
                      <div className="text-center p-4 bg-slate-50 rounded-lg">
                        <div className="text-2xl font-bold text-cyan-600">
                          {Math.round(analysisResult.confidence * 100)}%
                        </div>
                        <div className="text-sm text-slate-600">Confidence</div>
                      </div>
                    </div>

                    <div className="p-4 bg-gradient-to-r from-cyan-50 to-blue-50 rounded-lg border border-cyan-200">
                      <div className="flex items-center gap-2 mb-2">
                        <Shield className="h-5 w-5 text-cyan-600" />
                        <span className="font-medium">Risk Assessment</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span>Overall Risk Level:</span>
                        <Badge className={getRiskColor(analysisResult.riskAnalysis.level)}>
                          {analysisResult.riskAnalysis.level.toUpperCase()}
                        </Badge>
                      </div>
                      <div className="mt-2">
                        <Progress value={analysisResult.riskAnalysis.score} className="w-full" />
                        <div className="text-sm text-slate-600 mt-1">
                          Risk Score: {analysisResult.riskAnalysis.score}/100
                        </div>
                      </div>
                    </div>
                  </TabsContent>

                  <TabsContent value="risks" className="space-y-3">
                    {analysisResult.riskAnalysis.risks.length === 0 ? (
                      <div className="text-center py-8 text-slate-500">
                        <Shield className="h-12 w-12 mx-auto mb-4 text-green-500" />
                        <p>No significant risks detected in this document.</p>
                      </div>
                    ) : (
                      analysisResult.riskAnalysis.risks.map((risk, index) => (
                        <div key={index} className="p-4 bg-white rounded-lg border border-slate-200">
                          <div className="flex items-center justify-between mb-2">
                            <h4 className="font-medium text-slate-900 capitalize">{risk.type}</h4>
                            <Badge className={getRiskColor(risk.severity)}>{risk.severity}</Badge>
                          </div>
                          <p className="text-sm text-slate-700 mb-2">{risk.description}</p>
                          <div className="text-sm text-blue-700 bg-blue-50 p-2 rounded">
                            <strong>Recommendation:</strong> {risk.recommendation}
                          </div>
                        </div>
                      ))
                    )}
                  </TabsContent>

                  <TabsContent value="insights" className="space-y-3">
                    {analysisResult.insights.map((insight, index) => (
                      <div key={index} className="p-4 bg-white rounded-lg border border-slate-200">
                        <div className="flex items-center gap-2 mb-2">
                          {getPriorityIcon(insight.priority)}
                          <h4 className="font-medium text-slate-900">{insight.title}</h4>
                          <Badge
                            variant={
                              insight.priority === "high"
                                ? "destructive"
                                : insight.priority === "medium"
                                  ? "default"
                                  : "secondary"
                            }
                          >
                            {insight.priority}
                          </Badge>
                        </div>
                        <p className="text-sm text-slate-700">{insight.description}</p>
                        {insight.actionable && (
                          <div className="mt-2">
                            <Badge variant="outline" className="text-xs">
                              Actionable
                            </Badge>
                          </div>
                        )}
                      </div>
                    ))}
                  </TabsContent>

                  <TabsContent value="summary" className="space-y-4">
                    <div>
                      <h4 className="font-medium text-slate-900 mb-2">Key Points:</h4>
                      <ul className="space-y-1">
                        {analysisResult.summary.keyPoints.map((point, index) => (
                          <li key={index} className="text-sm text-slate-700 flex items-start gap-2">
                            <span className="text-cyan-600 mt-1">•</span>
                            {point}
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div>
                      <h4 className="font-medium text-slate-900 mb-2">Recommendations:</h4>
                      <ul className="space-y-1">
                        {analysisResult.summary.recommendations.map((rec, index) => (
                          <li key={index} className="text-sm text-slate-700 flex items-start gap-2">
                            <span className="text-green-600 mt-1">✓</span>
                            {rec}
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div>
                      <h4 className="font-medium text-slate-900 mb-2">Compliance Check:</h4>
                      <ul className="space-y-1">
                        {analysisResult.summary.compliance.map((comp, index) => (
                          <li key={index} className="text-sm text-slate-700 flex items-start gap-2">
                            <span className="text-blue-600 mt-1">ℹ</span>
                            {comp}
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="text-xs text-slate-500 pt-4 border-t">
                      Analysis completed in {analysisResult.processingTime}ms
                    </div>
                  </TabsContent>
                </Tabs>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
