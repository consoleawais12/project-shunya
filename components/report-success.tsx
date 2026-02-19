"use client"

import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { CheckCircle, Award, Home, Map } from "lucide-react"

interface ReportSuccessProps {
  pointsEarned: number
  reportId: string
  onGoHome: () => void
  onViewMap: () => void
}

export function ReportSuccess({ pointsEarned, reportId, onGoHome, onViewMap }: ReportSuccessProps) {
  return (
    <div className="space-y-6 text-center">
      <div className="space-y-4">
        <div className="mx-auto w-16 h-16 bg-green-500/20 rounded-full flex items-center justify-center">
          <CheckCircle className="h-8 w-8 text-green-600" />
        </div>

        <div>
          <h2 className="text-2xl font-bold text-green-600 mb-2">Report Submitted!</h2>
          <p className="text-muted-foreground">Thank you for helping make your community safer</p>
        </div>
      </div>

      <Card className="p-6 bg-accent/10 border-accent/20">
        <div className="flex items-center justify-center space-x-3 mb-4">
          <Award className="h-8 w-8 text-accent" />
          <div>
            <div className="text-2xl font-bold text-accent">+{pointsEarned}</div>
            <div className="text-sm text-muted-foreground">Points Earned</div>
          </div>
        </div>
        <p className="text-sm text-muted-foreground">Your report has been forwarded to the relevant authorities</p>
      </Card>

      <Card className="p-4 bg-muted/20">
        <div className="text-sm">
          <div className="font-medium mb-1">Report ID</div>
          <div className="text-muted-foreground font-mono">{reportId}</div>
        </div>
      </Card>

      <div className="space-y-3">
        <Button onClick={onGoHome} className="w-full bg-primary hover:bg-primary/90">
          <Home className="mr-2 h-4 w-4" />
          Back to Home
        </Button>
        <Button onClick={onViewMap} variant="outline" className="w-full bg-transparent">
          <Map className="mr-2 h-4 w-4" />
          View on Map
        </Button>
      </div>

      <div className="text-xs text-muted-foreground">You'll receive updates on your report via notifications</div>
    </div>
  )
}
