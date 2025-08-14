"use client"

import { useState, useCallback } from "react"
import type { DocumentAnalysis } from "@/types/analysis"
import { AnalysisService } from "@/lib/analysis-service"

export function useAnalysis() {
  const [analyses, setAnalyses] = useState<DocumentAnalysis[]>([])
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const analyzeDocument = useCallback(async (file: File): Promise<DocumentAnalysis | null> => {
    setIsAnalyzing(true)
    setError(null)

    try {
      const service = AnalysisService.getInstance()
      const analysis = await service.analyzeDocument(file)

      setAnalyses((prev) => [...prev, analysis])
      return analysis
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Analysis failed"
      setError(errorMessage)
      return null
    } finally {
      setIsAnalyzing(false)
    }
  }, [])

  const getAnalysis = useCallback(
    (id: string): DocumentAnalysis | undefined => {
      return analyses.find((analysis) => analysis.id === id)
    },
    [analyses],
  )

  const clearError = useCallback(() => {
    setError(null)
  }, [])

  return {
    analyses,
    isAnalyzing,
    error,
    analyzeDocument,
    getAnalysis,
    clearError,
  }
}
