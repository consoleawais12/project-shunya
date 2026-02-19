"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Check } from "lucide-react"
import { IncidentMap } from "./incident-map"

interface LocationSelectorProps {
  onLocationConfirm: (location: { lat: number; lng: number }) => void
  onCancel: () => void
}

export function LocationSelector({ onLocationConfirm, onCancel }: LocationSelectorProps) {
  const [selectedLocation, setSelectedLocation] = useState<{ lat: number; lng: number } | null>(null)

  const handleLocationSelect = (location: { lat: number; lng: number }) => {
    setSelectedLocation(location)
  }

  const handleConfirm = () => {
    if (selectedLocation) {
      onLocationConfirm(selectedLocation)
    }
  }

  return (
    <Card className="p-4">
      <div className="space-y-4">
        <div className="text-center">
          <h3 className="font-semibold mb-2">Select Incident Location</h3>
          <p className="text-sm text-muted-foreground">Tap on the map to mark where the incident occurred</p>
        </div>

        <IncidentMap
          incidents={[]} // Don't show other incidents during selection
          onLocationSelect={handleLocationSelect}
          selectionMode={true}
          selectedLocation={selectedLocation}
        />

        <div className="flex gap-2">
          <Button onClick={onCancel} variant="outline" className="flex-1 bg-transparent">
            Cancel
          </Button>
          <Button
            onClick={handleConfirm}
            disabled={!selectedLocation}
            className="flex-1 bg-primary hover:bg-primary/90"
          >
            <Check className="mr-2 h-4 w-4" />
            Confirm Location
          </Button>
        </div>

        {selectedLocation && (
          <div className="text-center text-xs text-muted-foreground">
            Selected: {selectedLocation.lat.toFixed(6)}, {selectedLocation.lng.toFixed(6)}
          </div>
        )}
      </div>
    </Card>
  )
}
