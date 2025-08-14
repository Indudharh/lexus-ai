"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { Input } from "@/components/ui/input"
import {
  User,
  Building,
  Calendar,
  DollarSign,
  FileText,
  MapPin,
  Scale,
  Search,
  Filter,
  Eye,
  EyeOff,
} from "lucide-react"
import type { NamedEntity } from "@/types/analysis"

interface NamedEntitiesDisplayProps {
  entities: NamedEntity[]
  className?: string
}

const entityIcons = {
  person: User,
  organization: Building,
  date: Calendar,
  money: DollarSign,
  obligation: FileText,
  location: MapPin,
  legal_term: Scale,
}

const entityColors = {
  person: "bg-blue-100 text-blue-800 border-blue-200",
  organization: "bg-green-100 text-green-800 border-green-200",
  date: "bg-purple-100 text-purple-800 border-purple-200",
  money: "bg-yellow-100 text-yellow-800 border-yellow-200",
  obligation: "bg-red-100 text-red-800 border-red-200",
  location: "bg-indigo-100 text-indigo-800 border-indigo-200",
  legal_term: "bg-cyan-100 text-cyan-800 border-cyan-200",
}

export function NamedEntitiesDisplay({ entities, className }: NamedEntitiesDisplayProps) {
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedTypes, setSelectedTypes] = useState<Set<string>>(new Set())
  const [minConfidence, setMinConfidence] = useState(0)
  const [expandedTypes, setExpandedTypes] = useState<Set<string>>(new Set())
  const [showFilters, setShowFilters] = useState(false)

  if (!entities || entities.length === 0) {
    return (
      <Card className={className}>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <User className="w-5 h-5" />
            Named Entities
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground text-sm">No entities found in this document.</p>
        </CardContent>
      </Card>
    )
  }

  // Filter entities based on search term, selected types, and confidence
  const filteredEntities = entities.filter((entity) => {
    const matchesSearch = entity.text.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesType = selectedTypes.size === 0 || selectedTypes.has(entity.type)
    const matchesConfidence = entity.confidence >= minConfidence / 100
    return matchesSearch && matchesType && matchesConfidence
  })

  // Group filtered entities by type
  const groupedEntities = filteredEntities.reduce(
    (acc, entity) => {
      if (!acc[entity.type]) {
        acc[entity.type] = []
      }
      acc[entity.type].push(entity)
      return acc
    },
    {} as Record<string, NamedEntity[]>,
  )

  // Sort entities within each group by confidence
  Object.keys(groupedEntities).forEach((type) => {
    groupedEntities[type].sort((a, b) => b.confidence - a.confidence)
  })

  const allTypes = Array.from(new Set(entities.map((e) => e.type)))

  const toggleTypeFilter = (type: string) => {
    setSelectedTypes((prev) => {
      const newSet = new Set(prev)
      if (newSet.has(type)) {
        newSet.delete(type)
      } else {
        newSet.add(type)
      }
      return newSet
    })
  }

  const toggleTypeExpansion = (type: string) => {
    setExpandedTypes((prev) => {
      const newSet = new Set(prev)
      if (newSet.has(type)) {
        newSet.delete(type)
      } else {
        newSet.add(type)
      }
      return newSet
    })
  }

  const clearFilters = () => {
    setSearchTerm("")
    setSelectedTypes(new Set())
    setMinConfidence(0)
  }

  return (
    <Card className={className}>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <User className="w-5 h-5" />
            Named Entities
            <Badge variant="secondary" className="ml-2">
              {filteredEntities.length} of {entities.length}
            </Badge>
          </CardTitle>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowFilters(!showFilters)}
            className="flex items-center gap-2"
          >
            <Filter className="w-4 h-4" />
            {showFilters ? "Hide Filters" : "Show Filters"}
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Filters */}
        {showFilters && (
          <div className="space-y-4 p-4 bg-accent/20 rounded-lg border">
            <div className="flex items-center gap-2">
              <Search className="w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search entities..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="flex-1"
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Entity Types:</label>
              <div className="flex flex-wrap gap-2">
                {allTypes.map((type) => {
                  const Icon = entityIcons[type as keyof typeof entityIcons] || FileText
                  const isSelected = selectedTypes.has(type)
                  return (
                    <Button
                      key={type}
                      variant={isSelected ? "default" : "outline"}
                      size="sm"
                      onClick={() => toggleTypeFilter(type)}
                      className="flex items-center gap-1"
                    >
                      <Icon className="w-3 h-3" />
                      {type.replace("_", " ")}
                    </Button>
                  )
                })}
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Minimum Confidence: {minConfidence}%</label>
              <input
                type="range"
                min="0"
                max="100"
                value={minConfidence}
                onChange={(e) => setMinConfidence(Number(e.target.value))}
                className="w-full"
              />
            </div>

            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={clearFilters}>
                Clear Filters
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setExpandedTypes(new Set(Object.keys(groupedEntities)))}
              >
                Expand All
              </Button>
              <Button variant="outline" size="sm" onClick={() => setExpandedTypes(new Set())}>
                Collapse All
              </Button>
            </div>
          </div>
        )}

        {/* Entity Groups */}
        {Object.entries(groupedEntities).map(([type, typeEntities]) => {
          const Icon = entityIcons[type as keyof typeof entityIcons] || FileText
          const colorClass =
            entityColors[type as keyof typeof entityColors] || "bg-gray-100 text-gray-800 border-gray-200"
          const isExpanded = expandedTypes.has(type)
          const displayLimit = isExpanded ? typeEntities.length : 5

          return (
            <div key={type} className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Icon className="w-4 h-4 text-muted-foreground" />
                  <h4 className="font-semibold text-sm capitalize">
                    {type.replace("_", " ")} ({typeEntities.length})
                  </h4>
                </div>
                {typeEntities.length > 5 && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => toggleTypeExpansion(type)}
                    className="flex items-center gap-1"
                  >
                    {isExpanded ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
                    {isExpanded ? "Show Less" : "Show All"}
                  </Button>
                )}
              </div>

              <div className="grid gap-2">
                {typeEntities.slice(0, displayLimit).map((entity, index) => (
                  <div
                    key={index}
                    className="flex items-center justify-between p-3 bg-accent/30 rounded-lg hover:bg-accent/50 transition-colors"
                  >
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-sm truncate">{entity.text}</p>
                      <div className="flex items-center gap-2 mt-1">
                        <Badge variant="outline" className={`text-xs ${colorClass}`}>
                          {type.replace("_", " ")}
                        </Badge>
                        <span className="text-xs text-muted-foreground">
                          Position: {entity.startIndex}-{entity.endIndex}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 ml-3">
                      <div className="w-16">
                        <Progress value={entity.confidence * 100} className="h-1.5" />
                      </div>
                      <span className="text-xs text-muted-foreground font-medium">
                        {Math.round(entity.confidence * 100)}%
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )
        })}

        {filteredEntities.length === 0 && (
          <div className="text-center py-8">
            <p className="text-muted-foreground">No entities match your current filters.</p>
            <Button variant="outline" size="sm" onClick={clearFilters} className="mt-2 bg-transparent">
              Clear Filters
            </Button>
          </div>
        )}

        {/* Summary Statistics */}
        <div className="pt-4 border-t border-border/50">
          <h4 className="font-semibold text-sm mb-3">Entity Summary</h4>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {Object.entries(groupedEntities).map(([type, typeEntities]) => {
              const Icon = entityIcons[type as keyof typeof entityIcons] || FileText
              const avgConfidence =
                typeEntities.reduce((sum, entity) => sum + entity.confidence, 0) / typeEntities.length

              return (
                <div key={type} className="text-center p-3 bg-accent/20 rounded-lg">
                  <Icon className="w-4 h-4 mx-auto mb-1 text-primary" />
                  <p className="text-lg font-semibold text-primary">{typeEntities.length}</p>
                  <p className="text-xs text-muted-foreground capitalize">{type.replace("_", " ")}</p>
                  <p className="text-xs text-muted-foreground">{Math.round(avgConfidence * 100)}% avg</p>
                </div>
              )
            })}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
