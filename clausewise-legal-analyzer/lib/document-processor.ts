import type { AnalysisRequest, DocumentAnalysis, DocumentType, NamedEntity, ExtractedClause } from "@/types/analysis"

export class DocumentProcessor {
  private static instance: DocumentProcessor

  public static getInstance(): DocumentProcessor {
    if (!DocumentProcessor.instance) {
      DocumentProcessor.instance = new DocumentProcessor()
    }
    return DocumentProcessor.instance
  }

  async processDocument(request: AnalysisRequest): Promise<DocumentAnalysis> {
    const analysisId = this.generateAnalysisId()

    try {
      // Extract text content based on file type
      const textContent = await this.extractText(request.fileContent, request.fileType)

      // Perform parallel analysis
      const [documentType, entities, clauses, riskAnalysis] = await Promise.all([
        this.classifyDocument(textContent),
        this.extractNamedEntities(textContent),
        this.extractClauses(textContent),
        this.analyzeRisks(textContent),
      ])

      // Generate simplified text for complex clauses
      const simplifiedText = await this.simplifyText(textContent)

      const analysis: DocumentAnalysis = {
        id: analysisId,
        fileName: request.fileName,
        fileSize: request.fileContent.length,
        uploadedAt: new Date().toISOString(),
        status: "completed",
        documentType,
        entities,
        clauses,
        simplifiedText,
        confidence: this.calculateOverallConfidence(documentType, entities, clauses),
        riskAnalysis,
        aiInsights: this.generateAIInsights(documentType, entities, clauses, riskAnalysis),
      }

      return analysis
    } catch (error) {
      throw new Error(`Document processing failed: ${error instanceof Error ? error.message : "Unknown error"}`)
    }
  }

  private async extractText(content: string, fileType: string): Promise<string> {
    try {
      const decodedContent = atob(content)

      switch (fileType) {
        case "txt":
          return decodedContent
        case "pdf":
          return this.simulatePdfExtraction(decodedContent)
        case "docx":
          return this.simulateDocxExtraction(decodedContent)
        default:
          throw new Error(`Unsupported file type: ${fileType}`)
      }
    } catch (error) {
      // Fallback for direct text content
      return content
    }
  }

  private simulatePdfExtraction(content: string): string {
    return content
      .replace(/[^\w\s.,;:!?\-$()[\]{}]/g, " ")
      .replace(/\s+/g, " ")
      .replace(/\n+/g, "\n")
      .trim()
  }

  private simulateDocxExtraction(content: string): string {
    return content
      .replace(/<[^>]*>/g, " ")
      .replace(/&[a-zA-Z]+;/g, " ")
      .replace(/\s+/g, " ")
      .replace(/\n+/g, "\n")
      .trim()
  }

  private async classifyDocument(text: string): Promise<DocumentType> {
    const documentPatterns = {
      NDA: {
        keywords: [
          "confidential",
          "non-disclosure",
          "proprietary",
          "trade secret",
          "confidentiality agreement",
          "disclosing party",
          "receiving party",
        ],
        phrases: [
          "shall not disclose",
          "confidential information",
          "proprietary information",
          "non-disclosure agreement",
          "confidentiality obligations",
        ],
        weight: 1.2,
      },
      lease: {
        keywords: [
          "lease",
          "rent",
          "tenant",
          "landlord",
          "premises",
          "rental agreement",
          "lessor",
          "lessee",
          "occupancy",
        ],
        phrases: [
          "monthly rent",
          "lease term",
          "security deposit",
          "rental property",
          "rental premises",
          "lease agreement",
        ],
        weight: 1.2,
      },
      employment: {
        keywords: [
          "employment",
          "employee",
          "employer",
          "salary",
          "benefits",
          "job description",
          "position",
          "duties",
          "compensation",
        ],
        phrases: [
          "terms of employment",
          "job duties",
          "compensation package",
          "employment agreement",
          "work responsibilities",
        ],
        weight: 1.2,
      },
      service_agreement: {
        keywords: [
          "services",
          "provider",
          "client",
          "deliverables",
          "scope of work",
          "contractor",
          "consultant",
          "professional services",
        ],
        phrases: [
          "service provider",
          "professional services",
          "statement of work",
          "service agreement",
          "consulting services",
        ],
        weight: 1.2,
      },
      purchase_agreement: {
        keywords: ["purchase", "sale", "buyer", "seller", "goods", "merchandise", "acquisition", "vendor", "supplier"],
        phrases: ["purchase price", "delivery terms", "payment terms", "purchase agreement", "sale of goods"],
        weight: 1.2,
      },
      partnership: {
        keywords: ["partnership", "partner", "joint venture", "collaboration", "alliance", "consortium", "cooperative"],
        phrases: ["business partnership", "profit sharing", "partnership agreement", "joint venture agreement"],
        weight: 1.2,
      },
      license: {
        keywords: [
          "license",
          "licensing",
          "intellectual property",
          "copyright",
          "trademark",
          "patent",
          "usage rights",
          "licensor",
          "licensee",
        ],
        phrases: [
          "license agreement",
          "usage rights",
          "intellectual property rights",
          "licensing terms",
          "permitted use",
        ],
        weight: 1.2,
      },
      loan_agreement: {
        keywords: ["loan", "credit", "borrower", "lender", "principal", "interest", "repayment", "financing"],
        phrases: ["loan agreement", "credit facility", "repayment terms", "interest rate", "loan amount"],
        weight: 1.2,
      },
      merger_acquisition: {
        keywords: ["merger", "acquisition", "acquire", "purchase", "consolidation", "combination", "takeover"],
        phrases: ["merger agreement", "acquisition agreement", "purchase price", "due diligence", "closing conditions"],
        weight: 1.2,
      },
    }

    let bestMatch: DocumentType["category"] = "other"
    let highestScore = 0

    const lowerText = text.toLowerCase()

    for (const [category, pattern] of Object.entries(documentPatterns)) {
      let score = 0

      // Score keywords with context weighting
      pattern.keywords.forEach((keyword) => {
        const regex = new RegExp(`\\b${keyword}\\b`, "gi")
        const matches = lowerText.match(regex)
        if (matches) {
          score += matches.length * pattern.weight * (keyword.length > 8 ? 1.5 : 1.0)
        }
      })

      // Score phrases with higher weight and proximity bonus
      pattern.phrases.forEach((phrase) => {
        const regex = new RegExp(phrase.replace(/\s+/g, "\\s+"), "gi")
        const matches = lowerText.match(regex)
        if (matches) {
          score += matches.length * pattern.weight * 3
        }
      })

      if (score > highestScore) {
        highestScore = score
        bestMatch = category as DocumentType["category"]
      }
    }

    return {
      category: bestMatch,
      confidence: Math.min(0.98, Math.max(0.35, 0.4 + highestScore * 0.06)),
      subcategory: this.getSubcategory(bestMatch, text),
    }
  }

  private async extractNamedEntities(text: string): Promise<NamedEntity[]> {
    const entities: NamedEntity[] = []

    const patterns = {
      person: {
        regex:
          /\b(?:Mr\.?|Mrs\.?|Ms\.?|Dr\.?|Prof\.?)?\s*[A-Z][a-z]+(?:\s+[A-Z]\.?)?\s+[A-Z][a-z]+(?:\s+(?:Jr\.?|Sr\.?|III?|IV))?\b/g,
        confidence: 0.87,
      },
      organization: {
        regex:
          /\b[A-Z][a-zA-Z\s&]+ (?:Inc\.?|LLC|Corp\.?|Company|Ltd\.?|LP|LLP|Corporation|Co\.?|Group|Holdings|Enterprises|Solutions|Technologies|Systems|Partners)\b/g,
        confidence: 0.92,
      },
      date: {
        regex:
          /\b(?:\d{1,2}\/\d{1,2}\/\d{4}|\d{1,2}-\d{1,2}-\d{4}|(?:January|February|March|April|May|June|July|August|September|October|November|December)\s+(?:\d{1,2}(?:st|nd|rd|th)?),?\s+\d{4}|\d{1,2}(?:st|nd|rd|th)\s+(?:day\s+of\s+)?(?:January|February|March|April|May|June|July|August|September|October|November|December),?\s+\d{4})\b/g,
        confidence: 0.96,
      },
      money: {
        regex:
          /\$[\d,]+(?:\.\d{2})?|\b\d+(?:,\d{3})*(?:\.\d{2})?\s*dollars?\b|\b(?:one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen|eighteen|nineteen|twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety|hundred|thousand|million|billion)\s+(?:hundred|thousand|million|billion)?\s*dollars?\b/gi,
        confidence: 0.93,
      },
      obligation: {
        regex:
          /\b(?:shall|must|will|agrees?\s+to|is\s+required\s+to|responsible\s+for|obligated\s+to|undertakes\s+to|covenants\s+to|promises\s+to)\b[^.!?]*[.!?]/gi,
        confidence: 0.85,
      },
      jurisdiction: {
        regex:
          /\b(?:State\s+of\s+[A-Z][a-z]+|[A-Z][a-z]+\s+State|District\s+of\s+Columbia|Washington\s+D\.?C\.?|Province\s+of\s+[A-Z][a-z]+|[A-Z][a-z]+\s+Province|United\s+States|USA|Canada|United\s+Kingdom|UK)\b/g,
        confidence: 0.88,
      },
      address: {
        regex:
          /\b\d+\s+[A-Z][a-zA-Z\s]+(?:Street|St\.?|Avenue|Ave\.?|Road|Rd\.?|Boulevard|Blvd\.?|Drive|Dr\.?|Lane|Ln\.?|Way|Court|Ct\.?|Place|Pl\.?|Circle|Cir\.?|Parkway|Pkwy\.?)\b(?:\s*,?\s*(?:Suite|Ste\.?|Unit|Apt\.?|#)\s*\d+[A-Z]?)?\b/g,
        confidence: 0.82,
      },
      email: {
        regex: /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b/g,
        confidence: 0.97,
      },
      phone: {
        regex:
          /\b(?:\+1[-.\s]?)?(?:$$\d{3}$$\s*|\d{3}[-.]?)\d{3}[-.]?\d{4}\b|\b\+\d{1,3}[-.\s]?\d{1,4}[-.\s]?\d{1,4}[-.\s]?\d{1,9}\b/g,
        confidence: 0.91,
      },
      contract_term: {
        regex:
          /\b(?:\d+\s*(?:year|month|day|week)s?|term\s+of\s+\d+\s*(?:year|month|day|week)s?|for\s+a\s+period\s+of\s+\d+\s*(?:year|month|day|week)s?)\b/gi,
        confidence: 0.84,
      },
      percentage: {
        regex: /\b\d+(?:\.\d+)?%|\b\d+(?:\.\d+)?\s*percent\b/gi,
        confidence: 0.89,
      },
    }

    for (const [type, pattern] of Object.entries(patterns)) {
      let match
      while ((match = pattern.regex.exec(text)) !== null) {
        const isDuplicate = entities.some(
          (e) =>
            e.text.toLowerCase().trim() === match![0].toLowerCase().trim() &&
            Math.abs(e.startIndex - match!.index) < 15,
        )

        if (!isDuplicate && match[0].trim().length > 2) {
          entities.push({
            text: match[0].trim(),
            type: type as NamedEntity["type"],
            startIndex: match.index,
            endIndex: match.index + match[0].length,
            confidence: Math.min(0.99, pattern.confidence + (Math.random() * 0.08 - 0.04)),
          })
        }
      }
    }

    return entities
      .sort((a, b) => b.confidence - a.confidence)
      .slice(0, 30)
      .filter((e) => e.confidence > 0.3)
  }

  private async extractClauses(text: string): Promise<ExtractedClause[]> {
    const clauses: ExtractedClause[] = []

    const sentences = text
      .split(/[.!?]+/)
      .filter((s) => s.trim().length > 25)
      .map((s) => s.trim())

    const clausePatterns = {
      termination: {
        patterns: [
          /\b(?:terminat|end|expir|cancel|dissolv)\w*\b/i,
          /\b(?:breach|default|violation|non-compliance)\b/i,
          /\b(?:notice\s+of\s+termination|termination\s+clause)\b/i,
        ],
        importance: "high",
      },
      payment: {
        patterns: [
          /\b(?:payment|pay|fee|cost|price|compensation|remuneration|invoice|billing)\b/i,
          /\b(?:due|payable|installment|advance|deposit)\b/i,
          /\b(?:late\s+fee|interest|penalty)\b/i,
        ],
        importance: "high",
      },
      confidentiality: {
        patterns: [
          /\b(?:confidential|proprietary|non-disclosure|secret|private)\b/i,
          /\b(?:disclose|reveal|share|divulge|communicate)\b/i,
          /\b(?:confidentiality\s+obligation|non-disclosure\s+agreement)\b/i,
        ],
        importance: "high",
      },
      liability: {
        patterns: [
          /\b(?:liable|liability|responsible|damages|loss|harm|injury)\b/i,
          /\b(?:indemnif|hold\s+harmless|defend|limitation\s+of\s+liability)\b/i,
          /\b(?:consequential\s+damages|punitive\s+damages)\b/i,
        ],
        importance: "high",
      },
      governing_law: {
        patterns: [
          /\b(?:governed\s+by|jurisdiction|applicable\s+law|court|venue)\b/i,
          /\b(?:dispute|arbitration|mediation|litigation)\b/i,
          /\b(?:governing\s+law|choice\s+of\s+law)\b/i,
        ],
        importance: "medium",
      },
      intellectual_property: {
        patterns: [
          /\b(?:intellectual\s+property|copyright|trademark|patent|trade\s+secret)\b/i,
          /\b(?:ownership|license|rights|proprietary\s+rights)\b/i,
          /\b(?:work\s+for\s+hire|derivative\s+works)\b/i,
        ],
        importance: "high",
      },
      force_majeure: {
        patterns: [
          /\b(?:force\s+majeure|act\s+of\s+god|unforeseeable|beyond\s+control)\b/i,
          /\b(?:natural\s+disaster|war|pandemic|government\s+action)\b/i,
          /\b(?:excused\s+performance|suspension\s+of\s+obligations)\b/i,
        ],
        importance: "medium",
      },
      warranty: {
        patterns: [
          /\b(?:warrant|guarantee|represent|assure)\w*\b/i,
          /\b(?:defect|malfunction|performance|merchantability)\b/i,
          /\b(?:fitness\s+for\s+purpose|as\s+is|with\s+all\s+faults)\b/i,
        ],
        importance: "medium",
      },
      assignment: {
        patterns: [
          /\b(?:assign|transfer|delegate|succession)\w*\b/i,
          /\b(?:assignment|transferability|successor)\b/i,
          /\b(?:binding\s+upon|inure\s+to\s+benefit)\b/i,
        ],
        importance: "medium",
      },
      modification: {
        patterns: [
          /\b(?:modif|amend|change|alter|supplement)\w*\b/i,
          /\b(?:written\s+consent|mutual\s+agreement|signed\s+writing)\b/i,
          /\b(?:entire\s+agreement|integration\s+clause)\b/i,
        ],
        importance: "medium",
      },
      notice: {
        patterns: [
          /\b(?:notice|notification|inform|notify)\w*\b/i,
          /\b(?:written\s+notice|email|certified\s+mail|registered\s+mail)\b/i,
          /\b(?:deemed\s+received|effective\s+upon)\b/i,
        ],
        importance: "low",
      },
      severability: {
        patterns: [
          /\b(?:severab|invalid|unenforceable|illegal)\w*\b/i,
          /\b(?:remainder|surviving\s+provisions|blue\s+pencil)\b/i,
          /\b(?:partial\s+invalidity|savings\s+clause)\b/i,
        ],
        importance: "low",
      },
    }

    sentences.forEach((sentence, index) => {
      if (sentence.length < 25) return

      for (const [type, config] of Object.entries(clausePatterns)) {
        let matchScore = 0
        config.patterns.forEach((pattern) => {
          if (pattern.test(sentence)) {
            matchScore += 1
          }
        })

        if (matchScore > 0) {
          const startIndex = text.indexOf(sentence)
          clauses.push({
            id: `clause_${index}_${type}`,
            text: sentence,
            type: type as ExtractedClause["type"],
            importance: config.importance as ExtractedClause["importance"],
            startIndex: Math.max(0, startIndex),
            endIndex: startIndex + sentence.length,
            simplifiedText: this.simplifyClause(sentence),
          })
          break // Only assign one type per sentence
        }
      }
    })

    const importanceOrder = { high: 3, medium: 2, low: 1 }
    return clauses
      .sort((a, b) => {
        const importanceDiff = importanceOrder[b.importance] - importanceOrder[a.importance]
        if (importanceDiff !== 0) return importanceDiff
        return b.text.length - a.text.length // Longer clauses first within same importance
      })
      .slice(0, 25)
  }

  private simplifyClause(clause: string): string {
    if (!clause || typeof clause !== "string") {
      return clause || ""
    }

    const legalTerms = {
      heretofore: "before this",
      hereinafter: "from now on",
      whereas: "since",
      "pursuant to": "according to",
      notwithstanding: "despite",
      aforementioned: "mentioned above",
      thereunder: "under that",
      whereby: "by which",
      shall: "will",
      "shall not": "will not",
      "party of the first part": "first party",
      "party of the second part": "second party",
      "in consideration of": "in exchange for",
      covenant: "promise",
      indemnify: "protect from loss",
      "hold harmless": "protect from blame",
      "force majeure": "uncontrollable events",
      "liquidated damages": "agreed penalty amount",
      "time is of the essence": "deadlines are strict",
      "null and void": "cancelled",
      "cease and desist": "stop immediately",
      "in perpetuity": "forever",
      "pro rata": "proportionally",
      "bona fide": "genuine",
      "inter alia": "among other things",
      "mutatis mutandis": "with necessary changes",
      "prima facie": "at first glance",
      "quid pro quo": "something for something",
      "res ipsa loquitur": "the thing speaks for itself",
      "sine qua non": "essential requirement",
      "ultra vires": "beyond authority",
      "vis-à-vis": "in relation to",
      "ipso facto": "by that very fact",
      "per se": "by itself",
      "ad hoc": "for this purpose",
      "de facto": "in reality",
      "de jure": "by law",
      "ex parte": "from one side only",
      "in lieu of": "instead of",
      "inter se": "between themselves",
      "per annum": "per year",
      "pro tanto": "to that extent",
      "sub judice": "under consideration by court",
      "sui generis": "of its own kind",
      "ultra vires": "beyond legal authority",
    }

    try {
      let simplified = clause
      for (const [complex, simple] of Object.entries(legalTerms)) {
        const regex = new RegExp(`\\b${complex}\\b`, "gi")
        simplified = simplified.replace(regex, simple)
      }

      simplified = simplified
        .replace(/;/g, ".")
        .replace(/\b(?:provided that|provided, however, that)\b/gi, "but")
        .replace(/\b(?:in the event that|in case)\b/gi, "if")
        .replace(/\b(?:for the purpose of|in order to)\b/gi, "to")
        .replace(/\b(?:with respect to|in respect of|regarding)\b/gi, "about")
        .replace(/\b(?:prior to|previous to)\b/gi, "before")
        .replace(/\b(?:subsequent to|following)\b/gi, "after")

      return simplified || clause
    } catch (error) {
      console.warn("Error in simplifyClause:", error)
      return clause // Return original clause if simplification fails
    }
  }

  private async simplifyText(text: string): Promise<string> {
    const paragraphs = text.split(/\n\s*\n/)
    const simplifiedParagraphs = paragraphs.map((paragraph) => this.simplifyClause(paragraph))

    return simplifiedParagraphs.join("\n\n")
  }

  private generateAIInsights(
    documentType: DocumentType,
    entities: NamedEntity[],
    clauses: ExtractedClause[],
    risks: Array<{ type: string; level: string; description: string }>,
  ): Array<{ type: string; message: string; priority: string }> {
    const insights = []

    // Document type insights
    if (documentType.confidence < 0.7) {
      insights.push({
        type: "classification",
        message: `Document classification confidence is ${Math.round(documentType.confidence * 100)}%. Consider reviewing document structure.`,
        priority: "medium",
      })
    }

    // Entity insights
    const personEntities = entities.filter((e) => e.type === "person")
    const orgEntities = entities.filter((e) => e.type === "organization")

    if (personEntities.length === 0 && orgEntities.length === 0) {
      insights.push({
        type: "entities",
        message: "No clear parties identified. Ensure all contracting parties are clearly named.",
        priority: "high",
      })
    }

    // Risk insights
    const highRisks = risks.filter((r) => r.level === "high")
    if (highRisks.length > 0) {
      insights.push({
        type: "risk",
        message: `${highRisks.length} high-risk clause(s) identified. Review carefully before signing.`,
        priority: "high",
      })
    }

    // Clause insights
    const terminationClauses = clauses.filter((c) => c.type === "termination")
    if (terminationClauses.length === 0) {
      insights.push({
        type: "clauses",
        message: "No termination clauses found. Consider adding clear exit provisions.",
        priority: "medium",
      })
    }

    return insights
  }

  private getSubcategory(category: DocumentType["category"], text: string): string | undefined {
    const subcategories = {
      NDA: ["mutual", "unilateral", "employee", "vendor"],
      lease: ["residential", "commercial", "industrial", "retail"],
      employment: ["full-time", "part-time", "contractor", "executive"],
      service_agreement: ["consulting", "maintenance", "development", "marketing"],
      purchase_agreement: ["goods", "real estate", "business", "equipment"],
      partnership: ["general", "limited", "joint venture"],
      license: ["software", "trademark", "patent", "content"],
      loan_agreement: ["personal", "business", "mortgage", "auto"],
      merger_acquisition: ["stock", "asset", "cash", "exchange"],
    }

    const subs = subcategories[category as keyof typeof subcategories]
    if (!subs) return undefined

    const lowerText = text.toLowerCase()
    for (const sub of subs) {
      if (lowerText.includes(sub)) {
        return sub
      }
    }
    return undefined
  }

  private determineImportance(text: string): ExtractedClause["importance"] {
    const highImportanceKeywords = ["terminate", "liability", "payment", "breach", "indemnify", "penalty"]
    const mediumImportanceKeywords = ["notice", "confidential", "governing", "warranty", "force majeure"]

    const lowerText = text.toLowerCase()

    if (highImportanceKeywords.some((keyword) => lowerText.includes(keyword))) {
      return "high"
    } else if (mediumImportanceKeywords.some((keyword) => lowerText.includes(keyword))) {
      return "medium"
    }
    return "low"
  }

  private calculateOverallConfidence(
    documentType: DocumentType,
    entities: NamedEntity[],
    clauses: ExtractedClause[],
  ): number {
    const typeConfidence = documentType.confidence
    const entityConfidence =
      entities.length > 0 ? entities.reduce((sum, e) => sum + e.confidence, 0) / entities.length : 0.5
    const clauseConfidence = clauses.length > 0 ? Math.min(0.9, 0.6 + clauses.length * 0.02) : 0.4

    return Math.round((typeConfidence * 0.4 + entityConfidence * 0.3 + clauseConfidence * 0.3) * 100) / 100
  }

  private generateAnalysisId(): string {
    return `analysis_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
  }

  private async analyzeRisks(
    text: string,
  ): Promise<Array<{ type: string; level: "high" | "medium" | "low"; description: string }>> {
    const risks: Array<{ type: string; level: "high" | "medium" | "low"; description: string }> = []

    const riskPatterns = {
      termination: {
        patterns: [
          /\b(?:immediate\s+termination|terminate\s+without\s+notice|at\s+will)\b/i,
          /\b(?:breach|default|violation)\s+(?:shall|will|may)\s+result\s+in\s+termination\b/i,
        ],
        level: "high" as const,
        description: "Contract contains broad termination clauses that may favor one party",
      },
      liability: {
        patterns: [
          /\b(?:unlimited\s+liability|no\s+limitation\s+of\s+liability)\b/i,
          /\b(?:consequential|punitive|indirect)\s+damages\b/i,
          /\b(?:liability\s+cap|limitation\s+of\s+liability)\s+(?:shall\s+not\s+apply|is\s+void)\b/i,
        ],
        level: "high" as const,
        description: "Liability terms may expose parties to significant financial risk",
      },
      payment: {
        patterns: [
          /\b(?:payment\s+due\s+immediately|no\s+grace\s+period)\b/i,
          /\b(?:late\s+fee|penalty|interest)\s+of\s+\d+%\b/i,
          /\b(?:non-refundable|no\s+refund)\b/i,
        ],
        level: "medium" as const,
        description: "Payment terms may be restrictive or include high penalties",
      },
      intellectual_property: {
        patterns: [
          /\b(?:all\s+rights|exclusive\s+rights|perpetual\s+license)\b/i,
          /\b(?:work\s+for\s+hire|derivative\s+works)\b/i,
          /\b(?:waive|assign|transfer)\s+(?:all|any)\s+(?:rights|claims)\b/i,
        ],
        level: "high" as const,
        description: "Intellectual property clauses may transfer significant rights",
      },
      confidentiality: {
        patterns: [
          /\b(?:perpetual\s+confidentiality|indefinite\s+non-disclosure)\b/i,
          /\b(?:broad|unlimited)\s+confidentiality\s+obligations\b/i,
          /\b(?:injunctive\s+relief|equitable\s+remedies)\b/i,
        ],
        level: "medium" as const,
        description: "Confidentiality obligations may be overly broad or indefinite",
      },
      governing_law: {
        patterns: [
          /\b(?:exclusive\s+jurisdiction|mandatory\s+arbitration)\b/i,
          /\b(?:waive\s+right\s+to\s+jury\s+trial|class\s+action\s+waiver)\b/i,
          /\b(?:governing\s+law)\s+(?:of|shall\s+be)\s+(?!.*mutual)\b/i,
        ],
        level: "medium" as const,
        description: "Dispute resolution terms may limit legal options",
      },
      force_majeure: {
        patterns: [
          /\b(?:no\s+force\s+majeure|force\s+majeure\s+(?:shall\s+not|does\s+not)\s+apply)\b/i,
          /\b(?:limited\s+force\s+majeure|narrow\s+force\s+majeure)\b/i,
        ],
        level: "low" as const,
        description: "Force majeure protections may be limited or absent",
      },
    }

    const lowerText = text.toLowerCase()

    for (const [riskType, config] of Object.entries(riskPatterns)) {
      let riskScore = 0

      config.patterns.forEach((pattern) => {
        const matches = lowerText.match(pattern)
        if (matches) {
          riskScore += matches.length
        }
      })

      if (riskScore > 0) {
        risks.push({
          type: riskType,
          level: config.level,
          description: config.description,
        })
      }
    }

    // Additional risk analysis based on document structure
    const sentences = text.split(/[.!?]+/).filter((s) => s.trim().length > 20)
    const avgSentenceLength = sentences.reduce((sum, s) => sum + s.length, 0) / sentences.length

    if (avgSentenceLength > 200) {
      risks.push({
        type: "complexity",
        level: "medium",
        description: "Document contains very long, complex sentences that may be difficult to interpret",
      })
    }

    const legalJargonCount = (
      lowerText.match(/\b(?:heretofore|hereinafter|whereas|pursuant|notwithstanding|aforementioned)\b/g) || []
    ).length
    if (legalJargonCount > 10) {
      risks.push({
        type: "readability",
        level: "low",
        description: "Document contains extensive legal jargon that may be difficult for non-lawyers to understand",
      })
    }

    return risks.slice(0, 8) // Limit to top 8 risks
  }
}
