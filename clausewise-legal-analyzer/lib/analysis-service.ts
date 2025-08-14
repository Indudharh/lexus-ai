import type { AnalysisRequest, AnalysisResponse, DocumentAnalysis } from "@/types/analysis"

export class AnalysisService {
  private static instance: AnalysisService
  private analyses: Map<string, DocumentAnalysis> = new Map()

  public static getInstance(): AnalysisService {
    if (!AnalysisService.instance) {
      AnalysisService.instance = new AnalysisService()
    }
    return AnalysisService.instance
  }

  async analyzeDocument(file: File): Promise<DocumentAnalysis> {
    console.log("AnalysisService: Starting analysis for", file.name) // Debug log

    try {
      // Convert file to base64 for API transmission
      console.log("Converting file to base64...") // Debug log
      const fileContent = await this.fileToBase64(file)
      const fileType = this.getFileType(file.name)

      console.log("File type detected:", fileType) // Debug log

      const request: AnalysisRequest = {
        fileName: file.name,
        fileContent,
        fileType,
      }

      console.log("Sending request to /api/analyze...") // Debug log
      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(request),
      })

      console.log("API response status:", response.status) // Debug log

      if (!response.ok) {
        const errorText = await response.text()
        console.error("API error response:", errorText) // Debug log
        throw new Error(`Analysis failed: ${response.statusText} - ${errorText}`)
      }

      const result: AnalysisResponse = await response.json()
      console.log("API response:", result) // Debug log

      if (!result.success || !result.analysis) {
        throw new Error(result.error || "Analysis failed")
      }

      // Store analysis result
      this.analyses.set(result.analysis.id, result.analysis)
      console.log("Analysis stored successfully") // Debug log

      return result.analysis
    } catch (error) {
      console.error("AnalysisService error:", error) // Debug log
      throw new Error(`Document analysis failed: ${error instanceof Error ? error.message : "Unknown error"}`)
    }
  }

  getAnalysis(id: string): DocumentAnalysis | null {
    return this.analyses.get(id) || null
  }

  getAllAnalyses(): DocumentAnalysis[] {
    return Array.from(this.analyses.values())
  }

  clearAllAnalyses(): void {
    this.analyses.clear()
  }

  private async fileToBase64(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader()
      reader.readAsDataURL(file)
      reader.onload = () => {
        const result = reader.result as string
        // Remove data URL prefix
        const base64 = result.split(",")[1]
        resolve(base64)
      }
      reader.onerror = (error) => reject(error)
    })
  }

  private getFileType(fileName: string): "pdf" | "docx" | "txt" {
    const extension = fileName.toLowerCase().split(".").pop()
    switch (extension) {
      case "pdf":
        return "pdf"
      case "docx":
        return "docx"
      case "txt":
        return "txt"
      default:
        throw new Error(`Unsupported file type: ${extension}`)
    }
  }
}
