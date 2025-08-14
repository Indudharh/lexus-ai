export interface DocumentAnalysis {
  id: string
  fileName: string
  fileSize: number
  uploadedAt: string
  status: "processing" | "completed" | "error"
  documentType?: DocumentType
  entities?: NamedEntity[]
  clauses?: ExtractedClause[]
  simplifiedText?: string
  confidence: number
  riskAnalysis?: Array<{
    type: string
    level: "high" | "medium" | "low"
    description: string
  }>
  aiInsights?: Array<{
    type: "classification" | "entities" | "risk" | "clauses" | "general"
    message: string
    priority: "high" | "medium" | "low"
  }>
}

export interface DocumentType {
  category:
    | "NDA"
    | "lease"
    | "employment"
    | "service_agreement"
    | "purchase_agreement"
    | "partnership"
    | "license"
    | "contract"
    | "other"
  confidence: number
  subcategory?: string
}

export interface NamedEntity {
  text: string
  type:
    | "person"
    | "organization"
    | "date"
    | "money"
    | "obligation"
    | "location"
    | "legal_term"
    | "jurisdiction"
    | "address"
    | "email"
    | "phone"
  startIndex: number
  endIndex: number
  confidence: number
}

export interface ExtractedClause {
  id: string
  text: string
  type:
    | "termination"
    | "payment"
    | "confidentiality"
    | "liability"
    | "governing_law"
    | "intellectual_property"
    | "force_majeure"
    | "warranty"
    | "other"
  simplifiedText?: string
  importance: "high" | "medium" | "low"
  startIndex: number
  endIndex: number
}

export interface AnalysisRequest {
  fileName: string
  fileContent: string
  fileType: "pdf" | "docx" | "txt"
}

export interface AnalysisResponse {
  success: boolean
  analysis?: DocumentAnalysis
  error?: string
}

export interface RiskAnalysis {
  type: string
  level: "high" | "medium" | "low"
  description: string
  recommendation?: string
}

export interface AIInsight {
  type: "classification" | "entities" | "risk" | "clauses" | "general"
  message: string
  priority: "high" | "medium" | "low"
  actionable?: boolean
}

export interface ClauseSimplification {
  originalText: string
  simplifiedText: string
  confidence: number
  legalTermsReplaced: Array<{
    original: string
    simplified: string
  }>
}
