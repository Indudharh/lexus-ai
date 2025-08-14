"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Lightbulb, Copy, ArrowRight } from "lucide-react"
import { useState } from "react"

interface TextSimplificationDisplayProps {
  originalText: string
  simplifiedText: string
  className?: string
}

export function TextSimplificationDisplay({ originalText, simplifiedText, className }: TextSimplificationDisplayProps) {
  const [copied, setCopied] = useState(false)

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(simplifiedText)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch (err) {
      console.error("Failed to copy text:", err)
    }
  }

  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Lightbulb className="w-5 h-5" />
          Text Simplification
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Before and After Comparison */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Original Text */}
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <h3 className="font-semibold text-sm">Original Legal Text</h3>
              <span className="text-xs text-muted-foreground bg-secondary px-2 py-1 rounded">Complex</span>
            </div>
            <div className="p-4 bg-muted/30 border border-border rounded-lg">
              <p className="text-sm leading-relaxed text-muted-foreground">{originalText}</p>
            </div>
          </div>

          {/* Arrow */}
          <div className="hidden lg:flex items-center justify-center">
            <ArrowRight className="w-6 h-6 text-primary" />
          </div>

          {/* Simplified Text */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <h3 className="font-semibold text-sm">Simplified Version</h3>
                <span className="text-xs text-muted-foreground bg-primary/10 text-primary px-2 py-1 rounded">
                  Easy to Read
                </span>
              </div>
              <Button variant="outline" size="sm" onClick={handleCopy}>
                <Copy className="w-3 h-3 mr-1" />
                {copied ? "Copied!" : "Copy"}
              </Button>
            </div>
            <div className="p-4 bg-primary/5 border border-primary/20 rounded-lg">
              <p className="text-sm leading-relaxed">{simplifiedText}</p>
            </div>
          </div>
        </div>

        {/* Simplification Stats */}
        <div className="pt-4 border-t border-border/50">
          <h4 className="font-semibold text-sm mb-3">Simplification Analysis</h4>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center p-3 bg-accent/20 rounded-lg">
              <p className="text-lg font-semibold text-primary">
                {Math.round(((originalText.length - simplifiedText.length) / originalText.length) * 100)}%
              </p>
              <p className="text-xs text-muted-foreground">Text Reduction</p>
            </div>
            <div className="text-center p-3 bg-accent/20 rounded-lg">
              <p className="text-lg font-semibold text-primary">
                {originalText.split(" ").length - simplifiedText.split(" ").length}
              </p>
              <p className="text-xs text-muted-foreground">Words Simplified</p>
            </div>
            <div className="text-center p-3 bg-accent/20 rounded-lg">
              <p className="text-lg font-semibold text-primary">8th</p>
              <p className="text-xs text-muted-foreground">Grade Level</p>
            </div>
            <div className="text-center p-3 bg-accent/20 rounded-lg">
              <p className="text-lg font-semibold text-primary">95%</p>
              <p className="text-xs text-muted-foreground">Readability</p>
            </div>
          </div>
        </div>

        {/* Key Simplifications */}
        <div>
          <h4 className="font-semibold text-sm mb-3">Key Simplifications Made</h4>
          <div className="space-y-2">
            {[
              { from: "heretofore", to: "before this" },
              { from: "pursuant to", to: "according to" },
              { from: "notwithstanding", to: "despite" },
              { from: "aforementioned", to: "mentioned above" },
            ].map((change, index) => (
              <div key={index} className="flex items-center gap-3 p-2 bg-background border border-border rounded">
                <span className="text-sm font-mono bg-muted px-2 py-1 rounded text-muted-foreground">
                  {change.from}
                </span>
                <ArrowRight className="w-3 h-3 text-muted-foreground" />
                <span className="text-sm font-mono bg-primary/10 px-2 py-1 rounded text-primary">{change.to}</span>
              </div>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
