"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Textarea } from "@/components/ui/textarea"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { AlertTriangle, Heart, Wrench, Camera, MapPin, FileText, Send, ArrowLeft, Award } from "lucide-react"

export type IncidentType = "accident" | "medical" | "civil"

export interface ReportData {
  type: IncidentType | null
  photo: string | null
  location: { lat: number; lng: number } | null
  title: string
  description: string
  urgency: "low" | "medium" | "high"
}

interface IncidentReportFlowProps {
  onComplete: (reportData: ReportData) => void
  onCancel: () => void
  initialPhoto?: string | null
  initialLocation?: { lat: number; lng: number } | null
}

export function IncidentReportFlow({
  onComplete,
  onCancel,
  initialPhoto = null,
  initialLocation = null,
}: IncidentReportFlowProps) {
  const [currentStep, setCurrentStep] = useState(1)
  const [reportData, setReportData] = useState<ReportData>({
    type: null,
    photo: initialPhoto,
    location: initialLocation,
    title: "",
    description: "",
    urgency: "medium",
  })

  const incidentTypes = [
    {
      id: "accident" as IncidentType,
      icon: AlertTriangle,
      title: "Accident",
      description: "Traffic accidents, collisions, road incidents",
      color: "bg-primary text-primary-foreground",
      examples: ["Vehicle collision", "Road accident", "Traffic incident"],
    },
    {
      id: "medical" as IncidentType,
      icon: Heart,
      title: "Medical Emergency",
      description: "Health emergencies, injured animals",
      color: "bg-accent text-accent-foreground",
      examples: ["Injured person", "Animal in distress", "Medical emergency"],
    },
    {
      id: "civil" as IncidentType,
      icon: Wrench,
      title: "Civil Issues",
      description: "Infrastructure, public services, utilities",
      color: "bg-secondary text-secondary-foreground",
      examples: ["Broken streetlight", "Pothole", "Water leak", "Damaged property"],
    },
  ]

  const urgencyLevels = [
    { id: "low", label: "Low", description: "Can wait, not urgent", color: "bg-green-500/20 text-green-600" },
    { id: "medium", label: "Medium", description: "Needs attention soon", color: "bg-accent/20 text-accent" },
    {
      id: "high",
      label: "High",
      description: "Immediate attention required",
      color: "bg-destructive/20 text-destructive",
    },
  ]

  const handleTypeSelect = (type: IncidentType) => {
    setReportData((prev) => ({ ...prev, type }))
    setCurrentStep(2)
  }

  const handleDetailsSubmit = () => {
    if (reportData.title.trim() && reportData.description.trim()) {
      setCurrentStep(3)
    }
  }

  const handleFinalSubmit = () => {
    onComplete(reportData)
  }

  const getStepTitle = () => {
    switch (currentStep) {
      case 1:
        return "Select Incident Type"
      case 2:
        return "Add Details"
      case 3:
        return "Review & Submit"
      default:
        return "Report Incident"
    }
  }

  const selectedType = incidentTypes.find((t) => t.id === reportData.type)

  return (
    <div className="space-y-6">
      {/* Progress Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2">
          {currentStep > 1 && (
            <Button variant="ghost" size="sm" onClick={() => setCurrentStep(currentStep - 1)}>
              <ArrowLeft className="h-4 w-4" />
            </Button>
          )}
          <div>
            <h2 className="text-xl font-bold">{getStepTitle()}</h2>
            <p className="text-sm text-muted-foreground">Step {currentStep} of 3</p>
          </div>
        </div>
        <Button variant="ghost" size="sm" onClick={onCancel}>
          Cancel
        </Button>
      </div>

      {/* Progress Bar */}
      <div className="w-full bg-muted/20 rounded-full h-2">
        <div
          className="bg-primary h-2 rounded-full transition-all duration-300"
          style={{ width: `${(currentStep / 3) * 100}%` }}
        />
      </div>

      {/* Step 1: Incident Type Selection */}
      {currentStep === 1 && (
        <div className="space-y-4">
          <p className="text-muted-foreground text-center">What type of incident are you reporting?</p>

          <div className="grid grid-cols-1 gap-4">
            {incidentTypes.map((type) => (
              <Card
                key={type.id}
                className="p-4 cursor-pointer hover:bg-accent/10 transition-colors border-2 hover:border-primary/20"
                onClick={() => handleTypeSelect(type.id)}
              >
                <div className="flex items-start space-x-4">
                  <div className={`rounded-full p-3 ${type.color}`}>
                    <type.icon className="h-6 w-6" />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-semibold mb-1">{type.title}</h3>
                    <p className="text-sm text-muted-foreground mb-2">{type.description}</p>
                    <div className="flex flex-wrap gap-1">
                      {type.examples.map((example, index) => (
                        <Badge key={index} variant="secondary" className="text-xs">
                          {example}
                        </Badge>
                      ))}
                    </div>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Step 2: Details Form */}
      {currentStep === 2 && selectedType && (
        <div className="space-y-6">
          {/* Selected Type Display */}
          <Card className="p-4 bg-primary/5 border-primary/20">
            <div className="flex items-center space-x-3">
              <div className={`rounded-full p-2 ${selectedType.color}`}>
                <selectedType.icon className="h-5 w-5" />
              </div>
              <div>
                <h3 className="font-semibold">{selectedType.title}</h3>
                <p className="text-sm text-muted-foreground">{selectedType.description}</p>
              </div>
            </div>
          </Card>

          {/* Form Fields */}
          <div className="space-y-4">
            <div>
              <Label htmlFor="title">Incident Title *</Label>
              <Input
                id="title"
                placeholder="Brief title describing the incident"
                value={reportData.title}
                onChange={(e) => setReportData((prev) => ({ ...prev, title: e.target.value }))}
                className="mt-1"
              />
            </div>

            <div>
              <Label htmlFor="description">Description *</Label>
              <Textarea
                id="description"
                placeholder="Provide detailed information about the incident, including what happened, when, and any other relevant details..."
                value={reportData.description}
                onChange={(e) => setReportData((prev) => ({ ...prev, description: e.target.value }))}
                className="mt-1 min-h-24"
              />
            </div>

            <div>
              <Label>Urgency Level</Label>
              <div className="grid grid-cols-3 gap-2 mt-2">
                {urgencyLevels.map((level) => (
                  <button
                    key={level.id}
                    onClick={() => setReportData((prev) => ({ ...prev, urgency: level.id as any }))}
                    className={`p-3 rounded-lg border-2 transition-colors text-center ${
                      reportData.urgency === level.id
                        ? "border-primary bg-primary/10"
                        : "border-border hover:border-primary/50"
                    }`}
                  >
                    <div className={`text-xs font-semibold mb-1 ${level.color}`}>{level.label}</div>
                    <div className="text-xs text-muted-foreground">{level.description}</div>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Media & Location Summary */}
          <div className="grid grid-cols-2 gap-4">
            <Card className="p-3">
              <div className="flex items-center space-x-2 text-sm">
                <Camera className="h-4 w-4 text-primary" />
                <span className={reportData.photo ? "text-green-600" : "text-muted-foreground"}>
                  {reportData.photo ? "Photo attached" : "No photo"}
                </span>
              </div>
            </Card>
            <Card className="p-3">
              <div className="flex items-center space-x-2 text-sm">
                <MapPin className="h-4 w-4 text-primary" />
                <span className={reportData.location ? "text-green-600" : "text-muted-foreground"}>
                  {reportData.location ? "Location set" : "No location"}
                </span>
              </div>
            </Card>
          </div>

          <Button
            onClick={handleDetailsSubmit}
            disabled={!reportData.title.trim() || !reportData.description.trim()}
            className="w-full bg-primary hover:bg-primary/90"
          >
            <FileText className="mr-2 h-4 w-4" />
            Continue to Review
          </Button>
        </div>
      )}

      {/* Step 3: Review & Submit */}
      {currentStep === 3 && selectedType && (
        <div className="space-y-6">
          <Card className="p-6">
            <div className="space-y-4">
              <div className="flex items-center space-x-3 pb-4 border-b">
                <div className={`rounded-full p-3 ${selectedType.color}`}>
                  <selectedType.icon className="h-6 w-6" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold">{reportData.title}</h3>
                  <Badge className={urgencyLevels.find((l) => l.id === reportData.urgency)?.color}>
                    {urgencyLevels.find((l) => l.id === reportData.urgency)?.label} Priority
                  </Badge>
                </div>
              </div>

              <div>
                <h4 className="font-medium mb-2">Description</h4>
                <p className="text-sm text-muted-foreground">{reportData.description}</p>
              </div>

              {reportData.photo && (
                <div>
                  <h4 className="font-medium mb-2">Photo Evidence</h4>
                  <img
                    src={reportData.photo || "/placeholder.svg"}
                    alt="Incident evidence"
                    className="w-full h-48 object-cover rounded-lg"
                  />
                </div>
              )}

              {reportData.location && (
                <div>
                  <h4 className="font-medium mb-2">Location</h4>
                  <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                    <MapPin className="h-4 w-4" />
                    <span>
                      {reportData.location.lat.toFixed(6)}, {reportData.location.lng.toFixed(6)}
                    </span>
                  </div>
                </div>
              )}
            </div>
          </Card>

          <Card className="p-4 bg-accent/10 border-accent/20">
            <div className="flex items-center space-x-3">
              <Award className="h-5 w-5 text-accent" />
              <div>
                <p className="font-medium">Earn 20 Points</p>
                <p className="text-sm text-muted-foreground">
                  You'll earn points for submitting this report to help your community
                </p>
              </div>
            </div>
          </Card>

          <div className="flex gap-3">
            <Button onClick={() => setCurrentStep(2)} variant="outline" className="flex-1">
              Edit Report
            </Button>
            <Button onClick={handleFinalSubmit} className="flex-1 bg-primary hover:bg-primary/90">
              <Send className="mr-2 h-4 w-4" />
              Submit Report
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}
