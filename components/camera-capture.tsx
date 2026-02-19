"use client"

import type React from "react"
import { useState, useRef } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { RotateCcw, Check, X, Upload } from "lucide-react"

interface CameraCaptureProps {
  onPhotoCapture: (photoDataUrl: string) => void
  onCancel: () => void
}

export function CameraCapture({ onPhotoCapture, onCancel }: CameraCaptureProps) {
  const [capturedPhoto, setCapturedPhoto] = useState<string | null>(null)
  const [isProcessing, setIsProcessing] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    setIsProcessing(true)
    const reader = new FileReader()

    reader.onload = (e) => {
      const result = e.target?.result as string
      setCapturedPhoto(result)
      setIsProcessing(false)
    }

    reader.onerror = () => {
      setIsProcessing(false)
      alert("Error reading file. Please try again.")
    }

    reader.readAsDataURL(file)
  }

  const openCamera = () => {
    fileInputRef.current?.click()
  }

  const retakePhoto = () => {
    setCapturedPhoto(null)
    if (fileInputRef.current) {
      fileInputRef.current.value = ""
    }
  }

  const confirmPhoto = () => {
    if (capturedPhoto) {
      onPhotoCapture(capturedPhoto)
    }
  }

  if (capturedPhoto) {
    return (
      <Card className="p-6 border-primary/20 bg-primary/5">
        <div className="space-y-4">
          <div className="text-center">
            <h3 className="font-serif font-semibold mb-2">Photo Selected</h3>
            <p className="text-sm text-muted-foreground">Review your photo</p>
          </div>

          <div className="relative rounded-xl overflow-hidden shadow-lg">
            <img
              src={capturedPhoto || "/placeholder.svg"}
              alt="Selected incident photo"
              className="w-full h-auto max-h-[500px] object-cover"
            />
          </div>

          <div className="flex gap-3">
            <Button onClick={retakePhoto} variant="outline" size="sm">
              <RotateCcw className="mr-2 h-4 w-4" />
              Choose Different
            </Button>
            <Button onClick={confirmPhoto} className="flex-1 bg-primary hover:bg-primary/90">
              <Check className="mr-2 h-4 w-4" />
              Use Photo
            </Button>
          </div>
        </div>
      </Card>
    )
  }

  return (
    <Card className="p-6 border-primary/20">
      <div className="space-y-4">
        <div className="text-center">
          <h3 className="font-serif font-semibold mb-2">Upload Incident Photo</h3>
          <p className="text-sm text-muted-foreground">Select a photo from your device</p>
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          capture="environment"
          onChange={handleFileSelect}
          className="hidden"
        />

        <div className="relative rounded-xl overflow-hidden bg-gradient-to-br from-slate-800 to-slate-900 shadow-lg border-2 border-primary/20">
          <div className="aspect-video h-48 sm:h-64 md:h-80 lg:h-[400px] flex items-center justify-center">
            <div className="text-center text-white px-4">
              <Upload className="h-12 w-12 sm:h-16 sm:w-16 md:h-20 md:w-20 mx-auto mb-2 sm:mb-4 text-primary animate-pulse" />
              <h4 className="font-semibold mb-1 sm:mb-2 text-lg sm:text-xl">Select incident photo</h4>
              <p className="text-xs sm:text-sm text-slate-300 mb-4 sm:mb-6 px-2">
                Tap "Upload Photo" to choose from gallery or camera
              </p>

              {/* Camera frame overlay */}
              <div className="absolute inset-4 sm:inset-6 md:inset-8 border-2 border-white/40 rounded-lg pointer-events-none">
                {/* Corner indicators */}
                <div className="absolute top-0 left-0 w-4 h-4 sm:w-6 sm:h-6 border-t-2 sm:border-t-4 border-l-2 sm:border-l-4 border-primary"></div>
                <div className="absolute top-0 right-0 w-4 h-4 sm:w-6 sm:h-6 border-t-2 sm:border-t-4 border-r-2 sm:border-r-4 border-primary"></div>
                <div className="absolute bottom-0 left-0 w-4 h-4 sm:w-6 sm:h-6 border-b-2 sm:border-b-4 border-l-2 sm:border-l-4 border-primary"></div>
                <div className="absolute bottom-0 right-0 w-4 h-4 sm:w-6 sm:h-6 border-b-2 sm:border-b-4 border-r-2 sm:border-r-4 border-primary"></div>
              </div>
            </div>
          </div>
        </div>

        <div className="flex gap-3">
          <Button
            onClick={openCamera}
            disabled={isProcessing}
            className="flex-1 bg-primary hover:bg-primary/90 h-12 text-lg font-semibold"
          >
            {isProcessing ? (
              <>
                <Upload className="mr-2 h-5 w-5 animate-spin" />
                Processing...
              </>
            ) : (
              <>
                <Upload className="mr-2 h-5 w-5" />
                Upload Photo
              </>
            )}
          </Button>
          <Button onClick={onCancel} variant="outline" size="sm">
            <X className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </Card>
  )
}
