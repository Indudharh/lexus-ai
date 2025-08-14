import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { FileText, Users, Search, FolderOpen, Upload, Zap, ArrowRight } from "lucide-react"
import Link from "next/link"

const features = [
  {
    icon: FileText,
    title: "Clause Simplification",
    description:
      "Automatically rewrites complex legal clauses into simplified, layman-friendly language for better comprehension.",
    href: "/tools/clause-simplification",
  },
  {
    icon: Users,
    title: "Named Entity Recognition",
    description: "Identifies and extracts key legal entities such as parties, dates, obligations, and monetary values.",
    href: "/tools/named-entity-recognition",
  },
  {
    icon: Search,
    title: "Clause Extraction",
    description: "Detects and segments individual clauses from lengthy legal documents for focused analysis.",
    href: "/tools/clause-extraction",
  },
  {
    icon: FolderOpen,
    title: "Document Classification",
    description:
      "Accurately classifies uploaded documents into categories like NDA, lease, employment contract, or service agreement.",
    href: "/tools/document-classification",
  },
  {
    icon: Upload,
    title: "Multi-Format Support",
    description:
      "Process legal documents in PDF, DOCX, or TXT formats seamlessly with our advanced parsing technology.",
    href: "/tools/multi-format-support",
  },
  {
    icon: Zap,
    title: "AI-Powered Analysis",
    description: "Leverage cutting-edge IBM Watson and Granite AI models for precise legal document understanding.",
    href: "/tools/ai-analysis",
  },
]

export function FeatureCards() {
  return (
    <div className="space-y-8">
      <div className="text-center">
        <h2 className="text-3xl font-bold text-foreground mb-4">Powerful Features for Legal Professionals</h2>
        <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
          Unlock the complexities of your legal documents effortlessly with our comprehensive AI-powered toolkit.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {features.map((feature, index) => (
          <Card key={index} className="hover:shadow-lg transition-shadow duration-300 border-border/50 group">
            <CardContent className="p-6 space-y-4">
              <div className="flex items-center justify-center w-12 h-12 bg-primary/10 rounded-lg group-hover:bg-primary/20 transition-colors">
                <feature.icon className="w-6 h-6 text-primary" />
              </div>
              <div className="space-y-2">
                <h3 className="text-lg font-semibold text-foreground">{feature.title}</h3>
                <p className="text-muted-foreground leading-relaxed">{feature.description}</p>
              </div>
              <div className="pt-2">
                <Link href={feature.href}>
                  <Button className="w-full group/btn bg-transparent" variant="outline">
                    Open Tool
                    <ArrowRight className="w-4 h-4 ml-2 group-hover/btn:translate-x-1 transition-transform" />
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}
