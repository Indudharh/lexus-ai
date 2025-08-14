import { type NextRequest, NextResponse } from "next/server"
import { DocumentProcessor } from "@/lib/document-processor"
import type { AnalysisRequest, AnalysisResponse } from "@/types/analysis"

export async function POST(request: NextRequest) {
  try {
    const body: AnalysisRequest = await request.json()

    // Validate request
    if (!body.fileName || !body.fileContent || !body.fileType) {
      return NextResponse.json(
        { success: false, error: "Missing required fields: fileName, fileContent, fileType" },
        { status: 400 },
      )
    }

    // Validate file type
    const supportedTypes = ["pdf", "docx", "txt"]
    if (!supportedTypes.includes(body.fileType)) {
      return NextResponse.json({ success: false, error: `Unsupported file type: ${body.fileType}` }, { status: 400 })
    }

    // Process document
    const processor = DocumentProcessor.getInstance()
    const analysis = await processor.processDocument(body)

    const response: AnalysisResponse = {
      success: true,
      analysis,
    }

    return NextResponse.json(response)
  } catch (error) {
    console.error("Analysis error:", error)

    const response: AnalysisResponse = {
      success: false,
      error: error instanceof Error ? error.message : "Internal server error",
    }

    return NextResponse.json(response, { status: 500 })
  }
}

export async function GET() {
  return NextResponse.json({
    message: "ClauseWise Document Analysis API",
    version: "1.0.0",
    supportedFormats: ["PDF", "DOCX", "TXT"],
    features: ["Document Classification", "Named Entity Recognition", "Clause Extraction", "Text Simplification"],
  })
}
