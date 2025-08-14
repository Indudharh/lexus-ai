import { DocumentUpload } from "@/components/document-upload"
import { Header } from "@/components/header"
import { FeatureCards } from "@/components/feature-cards"

export default function HomePage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-accent/20 to-background">
      <Header />
      <main className="container mx-auto px-4 py-12">
        <div className="max-w-4xl mx-auto space-y-12">
          {/* Hero Section */}
          <div className="text-center space-y-6">
            <h1 className="text-4xl md:text-6xl font-bold text-foreground leading-tight">
              Transform Your Legal Insights with <span className="text-primary">AI-Powered Precision</span>
            </h1>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto leading-relaxed">
              ClauseWise simplifies your legal documents, extracts vital information, and classifies with ease.
            </p>
          </div>

          {/* Document Upload Section */}
          <DocumentUpload />

          {/* Features Section */}
          <FeatureCards />
        </div>
      </main>
    </div>
  )
}
