"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible"
import { ChevronDown, ChevronRight, FileText, AlertTriangle, Info, CheckCircle } from "lucide-react"
import { useState } from "react"
import type { ExtractedClause } from "@/types/analysis"

interface ClauseExtractionDisplayProps {
  clauses: ExtractedClause[]
  className?: string
}

const clauseIcons = {
  termination: AlertTriangle,
  payment: CheckCircle,
  confidentiality: FileText,
  liability: AlertTriangle,
  governing_law: Info,
  other: FileText,
}

const importanceColors = {
  high: "bg-red-100 text-red-800 border-red-200",
  medium: "bg-yellow-100 text-yellow-800 border-yellow-200",
  low: "bg-green-100 text-green-800 border-green-200",
}

export function ClauseExtractionDisplay({ clauses, className }: ClauseExtractionDisplayProps) {
  const [expandedClauses, setExpandedClauses] = useState<Set<string>>(new Set())

  if (!clauses || clauses.length === 0) {
    return (
      <Card className={className}>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="w-5 h-5" />
            Extracted Clauses
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground text-sm">No clauses found in this document.</p>
        </CardContent>
      </Card>
    )
  }

  const toggleClause = (clauseId: string) => {
    setExpandedClauses((prev) => {
      const newExpanded = new Set(prev)
      if (newExpanded.has(clauseId)) {
        newExpanded.delete(clauseId)
      } else {
        newExpanded.add(clauseId)
      }
      return newExpanded
    })
  }

  const expandAll = () => {
    setExpandedClauses(new Set(clauses.map((c) => c.id)))
  }

  const collapseAll = () => {
    setExpandedClauses(new Set())
  }

  // Group clauses by importance
  const groupedClauses = clauses.reduce(
    (acc, clause) => {
      if (!acc[clause.importance]) {
        acc[clause.importance] = []
      }
      acc[clause.importance].push(clause)
      return acc
    },
    {} as Record<string, ExtractedClause[]>,
  )

  return (
    <Card className={className}>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <FileText className="w-5 h-5" />
            Extracted Clauses
            <Badge variant="secondary" className="ml-2">
              {clauses.length} found
            </Badge>
          </CardTitle>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={expandAll}>
              Expand All
            </Button>
            <Button variant="outline" size="sm" onClick={collapseAll}>
              Collapse All
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {(["high", "medium", "low"] as const).map((importance) => {
          const importanceClauses = groupedClauses[importance]
          if (!importanceClauses || importanceClauses.length === 0) return null

          return (
            <div key={importance} className="space-y-2">
              <div className="flex items-center gap-2">
                <Badge className={importanceColors[importance]} variant="outline">
                  {importance.toUpperCase()} PRIORITY
                </Badge>
                <span className="text-sm text-muted-foreground">({importanceClauses.length} clauses)</span>
              </div>

              <div className="space-y-2">
                {importanceClauses.map((clause) => {
                  const Icon = clauseIcons[clause.type] || FileText
                  const isExpanded = expandedClauses.has(clause.id)

                  return (
                    <Collapsible key={clause.id} open={isExpanded} onOpenChange={() => toggleClause(clause.id)}>
                      <CollapsibleTrigger asChild>
                        <Button
                          variant="ghost"
                          className="w-full justify-start p-3 h-auto bg-accent/30 hover:bg-accent/50 transition-colors"
                          aria-expanded={isExpanded}
                          aria-controls={`clause-content-${clause.id}`}
                        >
                          <div className="flex items-center gap-3 w-full">
                            {isExpanded ? (
                              <ChevronDown className="w-4 h-4 text-muted-foreground" />
                            ) : (
                              <ChevronRight className="w-4 h-4 text-muted-foreground" />
                            )}
                            <Icon className="w-4 h-4 text-primary" />
                            <div className="flex-1 text-left">
                              <p className="font-medium text-sm capitalize">{clause.type.replace("_", " ")} Clause</p>
                              <p className="text-xs text-muted-foreground truncate">
                                {clause.text.substring(0, 100)}...
                              </p>
                            </div>
                            <Badge variant="outline" className="text-xs">
                              {clause.type}
                            </Badge>
                          </div>
                        </Button>
                      </CollapsibleTrigger>
                      <CollapsibleContent className="px-3 pb-3" id={`clause-content-${clause.id}`}>
                        <div className="mt-3 p-4 bg-background border border-border rounded-lg space-y-3">
                          <div>
                            <h5 className="font-semibold text-sm mb-2">Original Text</h5>
                            <p className="text-sm text-muted-foreground leading-relaxed">{clause.text}</p>
                          </div>

                          {clause.simplified && (
                            <div>
                              <h5 className="font-semibold text-sm mb-2">Simplified Version</h5>
                              <p className="text-sm text-foreground leading-relaxed bg-primary/5 p-3 rounded border-l-4 border-primary">
                                {clause.simplified}
                              </p>
                            </div>
                          )}

                          <div className="flex items-center gap-4 text-xs text-muted-foreground pt-2 border-t border-border/50">
                            <span>
                              Position: {clause.startIndex}-{clause.endIndex}
                            </span>
                            <span>Type: {clause.type.replace("_", " ")}</span>
                            <span>Priority: {clause.importance}</span>
                          </div>
                        </div>
                      </CollapsibleContent>
                    </Collapsible>
                  )
                })}
              </div>
            </div>
          )
        })}

        {/* Summary */}
        <div className="pt-4 border-t border-border/50">
          <h4 className="font-semibold text-sm mb-3">Clause Summary</h4>
          <div className="grid grid-cols-3 gap-3">
            {(["high", "medium", "low"] as const).map((importance) => {
              const count = groupedClauses[importance]?.length || 0
              return (
                <div key={importance} className="text-center p-3 bg-accent/20 rounded-lg">
                  <p className="text-lg font-semibold text-primary">{count}</p>
                  <p className="text-xs text-muted-foreground capitalize">{importance} Priority</p>
                </div>
              )
            })}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
