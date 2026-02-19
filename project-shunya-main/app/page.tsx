"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Camera, MapPin, Home, Map, Award, UserIcon, AlertTriangle, Heart, Wrench, Shield, LogIn } from "lucide-react"
import { CameraCapture } from "@/components/camera-capture"
import { IncidentMap, type IncidentPin } from "@/components/incident-map"
import { LocationSelector } from "@/components/location-selector"
import { IncidentReportFlow, type ReportData } from "@/components/incident-report-flow"
import { ReportSuccess } from "@/components/report-success"
import { RewardsSystem } from "@/components/rewards-system"
import { AuthModal } from "@/components/auth-modal"
import { UserMenu } from "@/components/user-menu"

interface UserData {
  id: string
  name: string
  email: string
  phone: string
  role: "citizen" | "authority"
  level?: number
  points?: number
  department?: string
  location?: string
}

export default function HomePage() {
  const [activeTab, setActiveTab] = useState("home")
  const [userPoints, setUserPoints] = useState(105)
  const [userReports, setUserReports] = useState(17)
  const [showCamera, setShowCamera] = useState(false)
  const [capturedPhoto, setCapturedPhoto] = useState<string | null>(null)
  const [showLocationSelector, setShowLocationSelector] = useState(false)
  const [selectedLocation, setSelectedLocation] = useState<{ lat: number; lng: number } | null>(null)
  const [showReportFlow, setShowReportFlow] = useState(false)
  const [showReportSuccess, setShowReportSuccess] = useState(false)
  const [lastReportId, setLastReportId] = useState<string>("")
  const [error, setError] = useState<string | null>(null)

  const [user, setUser] = useState<UserData | null>(null)
  const [showAuthModal, setShowAuthModal] = useState(false)

  const [submittedIncidents, setSubmittedIncidents] = useState<IncidentPin[]>([])

  useEffect(() => {
    const savedUser = localStorage.getItem("project-shunya-user")
    if (savedUser) {
      try {
        const userData = JSON.parse(savedUser)
        setUser(userData)
        if (userData.role === "citizen" && userData.points) {
          setUserPoints(userData.points)
        }
      } catch (error) {
        console.error("Failed to restore user session:", error)
        localStorage.removeItem("project-shunya-user")
      }
    }

    const savedIncidents = localStorage.getItem("project-shunya-incidents")
    if (savedIncidents) {
      try {
        const incidents = JSON.parse(savedIncidents).map((incident: any) => ({
          ...incident,
          timestamp: new Date(incident.timestamp),
        }))
        setSubmittedIncidents(incidents)
      } catch (error) {
        console.error("Failed to restore incidents:", error)
        localStorage.removeItem("project-shunya-incidents")
      }
    }
  }, [])

  useEffect(() => {
    if (submittedIncidents.length > 0) {
      localStorage.setItem("project-shunya-incidents", JSON.stringify(submittedIncidents))
    }
  }, [submittedIncidents])

  const handleLogin = (userData: UserData) => {
    setUser(userData)
    localStorage.setItem("project-shunya-user", JSON.stringify(userData))
    if (userData.role === "citizen" && userData.points) {
      setUserPoints(userData.points)
    }
  }

  const handleLogout = () => {
    setUser(null)
    localStorage.removeItem("project-shunya-user")
    setUserPoints(105)
    setActiveTab("home")
  }

  const requireAuth = (action: () => void, requiredRole?: "citizen" | "authority") => {
    if (!user) {
      setShowAuthModal(true)
      return
    }
    if (requiredRole && user.role !== requiredRole) {
      setError(`This action requires ${requiredRole} access`)
      return
    }
    action()
  }

  const handleAuthorityAccess = () => {
    if (user?.role === "authority") {
      window.open("/authority", "_blank")
    } else {
      setShowAuthModal(true)
    }
  }

  const handlePhotoCapture = (photoDataUrl: string) => {
    setCapturedPhoto(photoDataUrl)
    setShowCamera(false)
    console.log("[shunya] Photo captured, data URL length:", photoDataUrl.length)
  }

  const handleCameraCancel = () => {
    setShowCamera(false)
  }

  const handleLocationConfirm = (location: { lat: number; lng: number }) => {
    setSelectedLocation(location)
    setShowLocationSelector(false)
    console.log("[shunya] Location confirmed:", location)
  }

  const handleLocationCancel = () => {
    setShowLocationSelector(false)
  }

  const handleContinueReport = () => {
    requireAuth(() => setShowReportFlow(true), "citizen")
  }

  const handleReportComplete = (reportData: ReportData) => {
    try {
      console.log("[shunya] Starting report submission process:", reportData)

      if (!reportData) {
        throw new Error("Report data is missing")
      }

      if (!reportData.type) {
        throw new Error("Report type is required")
      }

      if (!reportData.title?.trim()) {
        throw new Error("Report title is required")
      }

      if (!reportData.description?.trim()) {
        throw new Error("Report description is required")
      }

      const reportId = `RPT-${Date.now().toString(36).toUpperCase()}`
      setLastReportId(reportId)

      let validLocation = { lat: 28.6139, lng: 77.209 } // Default fallback location
      if (
        reportData.location &&
        typeof reportData.location.lat === "number" &&
        typeof reportData.location.lng === "number" &&
        !isNaN(reportData.location.lat) &&
        !isNaN(reportData.location.lng)
      ) {
        validLocation = reportData.location
      }

      const newIncident: IncidentPin = {
        id: reportId,
        type: reportData.type as "accident" | "medical" | "civil",
        title: reportData.title.trim(),
        description: reportData.description.trim(),
        location: validLocation,
        timestamp: new Date(),
        reporter: user?.name || "Anonymous User",
        status: "pending",
        photo: reportData.photo || undefined,
        priority: reportData.urgency || "medium",
        verified: false,
      }

      console.log("[shunya] Created new incident object:", newIncident)

      setSubmittedIncidents((prev) => {
        try {
          // Ensure prev is always an array
          const currentIncidents = Array.isArray(prev) ? prev : []
          const updated = [newIncident, ...currentIncidents]
          console.log("[shunya] Updated incidents list, total count:", updated.length)
          return updated
        } catch (stateError) {
          console.error("[shunya] Error updating incidents state:", stateError)
          // Return at least the new incident if state update fails
          return [newIncident]
        }
      })

      const pointsEarned = 20
      setUserPoints((prev) => {
        try {
          const currentPoints = typeof prev === "number" ? prev : 105
          const newPoints = currentPoints + pointsEarned
          console.log("[shunya] Updated user points:", newPoints)
          return newPoints
        } catch (pointsError) {
          console.error("[shunya] Error updating points:", pointsError)
          return prev
        }
      })

      setUserReports((prev) => {
        try {
          const currentReports = typeof prev === "number" ? prev : 0
          const newReports = currentReports + 1
          console.log("[shunya] Updated user reports count:", newReports)
          return newReports
        } catch (reportsError) {
          console.error("[shunya] Error updating reports count:", reportsError)
          return prev
        }
      })

      if (user && user.role === "citizen") {
        try {
          const currentPoints = typeof user.points === "number" ? user.points : 0
          const updatedUser = { ...user, points: currentPoints + pointsEarned }
          setUser(updatedUser)
          localStorage.setItem("project-shunya-user", JSON.stringify(updatedUser))
          console.log("[shunya] Updated user data in localStorage")
        } catch (storageError) {
          console.error("[shunya] Failed to update user data in localStorage:", storageError)
          // Continue execution even if localStorage fails
        }
      }

      try {
        setCapturedPhoto(null)
        setSelectedLocation(null)
        setShowReportFlow(false)
        setShowReportSuccess(true)
        setError(null) // Clear any previous errors
      } catch (resetError) {
        console.error("[shunya] Error resetting form state:", resetError)
        // Force reset even if there's an error
        setTimeout(() => {
          setShowReportFlow(false)
          setShowReportSuccess(true)
        }, 100)
      }

      console.log("[shunya] Report submission completed successfully:", { reportId, pointsEarned })
    } catch (error) {
      console.error("[shunya] Error during report submission:", error)

      const errorMessage = error instanceof Error ? error.message : "Unknown error occurred"
      setError(`Failed to submit report: ${errorMessage}`)

      // Reset form state even on error to prevent stuck state
      try {
        setShowReportFlow(false)
        setCapturedPhoto(null)
        setSelectedLocation(null)
      } catch (resetError) {
        console.error("[shunya] Error resetting form after failure:", resetError)
      }

      // Show error to user with better messaging
      setTimeout(() => {
        alert(
          `Report submission failed: ${errorMessage}\n\nPlease try again. If the problem persists, refresh the page.`,
        )
      }, 100)
    }
  }

  const handleReportCancel = () => {
    setShowReportFlow(false)
  }

  const handleSuccessGoHome = () => {
    setShowReportSuccess(false)
    setActiveTab("home")
  }

  const handleSuccessViewMap = () => {
    setShowReportSuccess(false)
    setActiveTab("map")
  }

  const totalReports = submittedIncidents.length
  const pendingReports = submittedIncidents.filter((incident) => incident.status === "pending").length

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Header */}
      <header className="bg-card/80 backdrop-blur-sm border-b border-border/50 p-3 md:p-4 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center space-x-2 md:space-x-3">
            <div className="text-lg md:text-2xl font-serif font-bold text-gradient">PROJECT</div>
            <div className="text-lg md:text-2xl font-serif font-bold text-foreground bg-primary px-2 md:px-3 py-1 rounded-lg shadow-sm">
              शून्य
            </div>
          </div>

          <div className="flex items-center space-x-2 md:space-x-4">
            <Button
              variant="outline"
              size="sm"
              onClick={handleAuthorityAccess}
              className="hidden md:flex border-primary/20 hover:bg-primary/10 bg-transparent"
            >
              <Shield className="h-4 w-4 mr-1" />
              Authority Portal
            </Button>

            {user ? (
              <UserMenu user={user} onLogout={handleLogout} />
            ) : (
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowAuthModal(true)}
                className="border-primary/20 hover:bg-primary/10 text-xs md:text-sm"
              >
                <LogIn className="h-4 w-4 mr-1" />
                <span className="hidden sm:inline">Sign In</span>
                <span className="sm:hidden">Login</span>
              </Button>
            )}
          </div>
        </div>
        <p className="text-xs md:text-sm text-muted-foreground mt-1 font-medium max-w-7xl mx-auto">
          Ground Level Reporting
        </p>
      </header>

      {/* Main Content */}
      <main className="flex-1 p-3 md:p-4 pb-20 lg:pb-4 max-w-7xl mx-auto">
        {activeTab === "home" && (
          <div className="space-y-4 md:space-y-6">
            {/* Hero Section */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 md:gap-6">
              {/* Hero Section */}
              <Card className="lg:col-span-2 p-4 md:p-6 text-center bg-gradient-to-br from-primary/10 via-accent/5 to-primary/5 border-primary/20 shadow-lg">
                <div className="mb-3 md:mb-4">
                  <img
                    src="/accident-scene-red-car.png"
                    alt="Report incidents in your community"
                    className="w-full h-32 sm:h-40 md:h-48 lg:h-64 object-cover rounded-xl shadow-md"
                  />
                </div>
                <h1 className="text-lg sm:text-xl lg:text-2xl font-serif font-bold mb-2 text-gradient">
                  Report Community Issues
                </h1>
                <p className="text-sm md:text-base text-muted-foreground mb-3 md:mb-4 leading-relaxed px-2">
                  Help make your community safer by reporting accidents, medical emergencies, and civic issues
                </p>
                <Button
                  size="lg"
                  className="w-full bg-primary hover:bg-primary/90 text-primary-foreground shadow-lg hover:shadow-xl transition-all duration-200 h-12 md:h-auto text-sm md:text-base"
                  onClick={() => requireAuth(() => setActiveTab("capture"))}
                >
                  <AlertTriangle className="mr-2 h-4 md:h-5 w-4 md:w-5 text-primary" />
                  REPORT INCIDENT
                </Button>
              </Card>

              {/* Quick Stats */}
              <div className="grid grid-cols-2 lg:grid-cols-1 gap-3 md:gap-4">
                <Card className="p-3 md:p-4 text-center border-primary/20 bg-gradient-to-br from-primary/5 to-transparent">
                  <div className="text-xl sm:text-2xl lg:text-3xl font-serif font-bold text-primary">
                    {totalReports}
                  </div>
                  <div className="text-xs md:text-sm text-muted-foreground font-medium">Reports Filed</div>
                </Card>
                <Card className="p-3 md:p-4 text-center border-accent/20 bg-gradient-to-br from-accent/5 to-transparent">
                  <div className="text-xl sm:text-2xl lg:text-3xl font-serif font-bold text-accent">
                    {pendingReports}
                  </div>
                  <div className="text-xs md:text-sm text-muted-foreground font-medium">Pending Reports</div>
                </Card>
              </div>
            </div>

            {/* Issue Categories */}
            <div className="space-y-3 md:space-y-4">
              <h2 className="text-base md:text-lg lg:text-xl font-serif font-semibold">Report Categories</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 md:gap-4">
                <Card className="p-3 md:p-4 flex items-center space-x-3 md:space-x-4 hover:bg-accent/5 transition-all duration-200 border-primary/10 hover:border-primary/20 hover:shadow-md">
                  <div className="bg-primary/20 p-2 md:p-3 rounded-xl flex-shrink-0">
                    <AlertTriangle className="h-4 md:h-5 w-4 md:w-5 text-primary" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="font-serif font-medium text-sm md:text-base">Accidents</div>
                    <div className="text-xs md:text-sm text-muted-foreground">Traffic accidents, collisions</div>
                  </div>
                </Card>

                <Card className="p-3 md:p-4 flex items-center space-x-3 md:space-x-4 hover:bg-accent/5 transition-all duration-200 border-accent/10 hover:border-accent/20 hover:shadow-md">
                  <div className="bg-accent/20 p-2 md:p-3 rounded-xl flex-shrink-0">
                    <Heart className="h-4 md:h-5 w-4 md:w-5 text-accent" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="font-serif font-medium text-sm md:text-base">Medical Emergency</div>
                    <div className="text-xs md:text-sm text-muted-foreground">Health emergencies, animals in need</div>
                  </div>
                </Card>

                <Card className="p-3 md:p-4 flex items-center space-x-3 md:space-x-4 hover:bg-accent/5 transition-all duration-200 border-secondary/20 hover:border-secondary/30 hover:shadow-md sm:col-span-2 lg:col-span-1">
                  <div className="bg-secondary/30 p-2 md:p-3 rounded-xl flex-shrink-0">
                    <Wrench className="h-4 md:h-5 w-4 md:w-5 text-secondary-foreground" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="font-medium text-sm truncate">Civil Issues</div>
                    <div className="text-xs md:text-sm text-muted-foreground truncate">
                      Infrastructure, public services
                    </div>
                  </div>
                </Card>
              </div>
            </div>

            {submittedIncidents.length > 0 && (
              <div className="space-y-3 md:space-y-4">
                <h2 className="text-base md:text-lg lg:text-xl font-serif font-semibold">Recent Reports</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 md:gap-4">
                  {submittedIncidents.slice(0, 3).map((incident) => (
                    <Card
                      key={incident.id}
                      className="p-3 md:p-4 hover:bg-accent/5 transition-all duration-200 border-primary/10 hover:border-primary/20 hover:shadow-md"
                    >
                      <div className="flex items-start space-x-3">
                        <div
                          className={`rounded-full p-2 ${
                            incident.type === "accident"
                              ? "bg-red-500/20 text-red-600"
                              : incident.type === "medical"
                                ? "bg-pink-500/20 text-pink-600"
                                : "bg-blue-500/20 text-blue-600"
                          }`}
                        >
                          {incident.type === "accident" ? (
                            <AlertTriangle className="h-4 w-4" />
                          ) : incident.type === "medical" ? (
                            <Heart className="h-4 w-4" />
                          ) : (
                            <Wrench className="h-4 w-4" />
                          )}
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="font-medium text-sm truncate">{incident.title}</div>
                          <div className="text-xs md:text-sm text-muted-foreground truncate">
                            {incident.description}
                          </div>
                          <div className="text-xs md:text-sm text-muted-foreground mt-1">
                            {incident.timestamp.toLocaleDateString()} • {incident.status}
                          </div>
                        </div>
                      </div>
                    </Card>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {activeTab === "capture" && (
          <div className="space-y-4 md:space-y-6 max-w-2xl mx-auto">
            {!user ? (
              <Card className="p-6 md:p-8 text-center border-primary/20">
                <LogIn className="h-10 md:h-12 w-10 md:w-12 text-primary mx-auto mb-3 md:mb-4" />
                <h3 className="font-serif font-semibold mb-2 text-base md:text-lg">Sign In Required</h3>
                <p className="text-sm md:text-base text-muted-foreground mb-3 md:mb-4">
                  Please sign in to report incidents and earn community points
                </p>
                <Button
                  onClick={() => setShowAuthModal(true)}
                  className="bg-primary hover:bg-primary/90 w-full sm:w-auto"
                >
                  Sign In to Continue
                </Button>
              </Card>
            ) : showReportSuccess ? (
              <ReportSuccess
                pointsEarned={20}
                reportId={lastReportId}
                onGoHome={handleSuccessGoHome}
                onViewMap={handleSuccessViewMap}
              />
            ) : showReportFlow ? (
              <IncidentReportFlow
                onComplete={handleReportComplete}
                onCancel={handleReportCancel}
                initialPhoto={capturedPhoto}
                initialLocation={selectedLocation}
              />
            ) : (
              <>
                <div className="text-center">
                  <h2 className="text-lg md:text-xl font-bold mb-2">Report Incident</h2>
                  <p className="text-sm md:text-base text-muted-foreground">Take a photo and mark the location</p>
                </div>

                {showCamera ? (
                  <CameraCapture onPhotoCapture={handlePhotoCapture} onCancel={handleCameraCancel} />
                ) : capturedPhoto ? (
                  <Card className="p-6">
                    <div className="space-y-4">
                      <div className="text-center">
                        <h3 className="font-semibold mb-2">Photo Ready</h3>
                        <p className="text-sm text-muted-foreground">Your incident photo has been captured</p>
                      </div>

                      <div className="relative rounded-lg overflow-hidden">
                        <img
                          src={capturedPhoto || "/placeholder.svg"}
                          alt="Captured incident"
                          className="w-full h-auto max-h-64 object-cover"
                        />
                      </div>

                      <div className="flex gap-2">
                        <Button
                          onClick={() => {
                            setCapturedPhoto(null)
                            setShowCamera(true)
                          }}
                          variant="outline"
                          className="flex-1"
                        >
                          <Camera className="mr-2 h-4 w-4" />
                          Retake Photo
                        </Button>
                        <Button onClick={handleContinueReport} className="flex-1 bg-primary hover:bg-primary/90">
                          Continue Report
                        </Button>
                      </div>
                    </div>
                  </Card>
                ) : (
                  <Card className="p-6">
                    <div className="bg-muted/20 border-2 border-dashed border-muted rounded-lg p-8 text-center">
                      <Camera className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                      <p className="text-muted-foreground mb-4">Upload a photo of the incident</p>
                      <Button onClick={() => setShowCamera(true)} className="w-full bg-primary hover:bg-primary/90">
                        <Camera className="mr-2 h-4 w-4" />
                        Open Camera
                      </Button>
                    </div>
                  </Card>
                )}

                {showLocationSelector ? (
                  <LocationSelector onLocationConfirm={handleLocationConfirm} onCancel={handleLocationCancel} />
                ) : (
                  <Card className="p-4">
                    <div className="flex items-center space-x-2 mb-3">
                      <MapPin className="h-5 w-5 text-primary" />
                      <span className="font-medium">Incident Location</span>
                    </div>

                    {selectedLocation ? (
                      <div className="space-y-3">
                        <div className="bg-primary/10 rounded-lg p-3">
                          <div className="flex items-center space-x-2 text-sm">
                            <MapPin className="h-4 w-4 text-primary" />
                            <span>Location Selected</span>
                          </div>
                          <div className="text-xs text-muted-foreground mt-1">
                            {selectedLocation.lat.toFixed(6)}, {selectedLocation.lng.toFixed(6)}
                          </div>
                        </div>
                        <Button onClick={() => setShowLocationSelector(true)} variant="outline" className="w-full">
                          Change Location
                        </Button>
                      </div>
                    ) : (
                      <Button
                        onClick={() => setShowLocationSelector(true)}
                        className="w-full bg-primary hover:bg-primary/90"
                      >
                        <MapPin className="mr-2 h-4 w-4" />
                        Select Location on Map
                      </Button>
                    )}
                  </Card>
                )}
              </>
            )}
          </div>
        )}

        {activeTab === "map" && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-xl lg:text-2xl font-bold">Incident Map</h2>
              <div className="text-sm text-muted-foreground">Live incidents in your area</div>
            </div>
            <IncidentMap incidents={submittedIncidents} userRole={user?.role} showAllReports={true} />
          </div>
        )}

        {activeTab === "rewards" && (
          <div className="space-y-4 max-w-4xl mx-auto">
            {!user ? (
              <Card className="p-8 text-center border-accent/20">
                <Award className="h-12 w-12 text-accent mx-auto mb-4" />
                <h3 className="font-serif font-semibold mb-2">Sign In to View Rewards</h3>
                <p className="text-sm md:text-base text-muted-foreground mb-4">
                  Track your points, achievements, and redeem rewards
                </p>
                <Button onClick={() => setShowAuthModal(true)} className="bg-primary hover:bg-primary/90">
                  Sign In to Continue
                </Button>
              </Card>
            ) : (
              <>
                <h2 className="text-xl font-bold">Rewards & Points</h2>
                <RewardsSystem userPoints={user.points || userPoints} userReports={userReports} />
              </>
            )}
          </div>
        )}

        {activeTab === "user" && (
          <div className="space-y-4 max-w-2xl mx-auto">
            {!user ? (
              <Card className="p-8 text-center border-primary/20">
                <UserIcon className="h-12 w-12 text-primary mx-auto mb-4" />
                <h3 className="font-serif font-semibold mb-2">Sign In to View Profile</h3>
                <p className="text-sm md:text-base text-muted-foreground mb-4">
                  Access your profile, settings, and community statistics
                </p>
                <Button onClick={() => setShowAuthModal(true)} className="bg-primary hover:bg-primary/90">
                  Sign In to Continue
                </Button>
              </Card>
            ) : (
              <>
                <h2 className="text-xl font-bold">Profile</h2>
                <Card className="p-6">
                  <div className="text-center mb-6">
                    <div
                      className={`w-16 h-16 rounded-full mx-auto mb-3 flex items-center justify-center ${
                        user.role === "citizen" ? "bg-primary/20" : "bg-accent/20"
                      }`}
                    >
                      {user.role === "citizen" ? (
                        <UserIcon className="h-8 w-8 text-primary" />
                      ) : (
                        <Shield className="h-8 w-8 text-accent" />
                      )}
                    </div>
                    <h3 className="font-semibold">{user.name}</h3>
                    <p className="text-sm text-muted-foreground capitalize">
                      {user.role === "citizen" ? `Level ${user.level} Contributor` : user.department}
                    </p>
                  </div>

                  <div className="space-y-3">
                    <div className="flex justify-between">
                      <span>Reports Submitted</span>
                      <span className="font-semibold">{userReports}</span>
                    </div>
                    {user.role === "citizen" && (
                      <div className="flex justify-between">
                        <span>Points Earned</span>
                        <span className="font-semibold text-accent">{user.points || userPoints}</span>
                      </div>
                    )}
                    <div className="flex justify-between">
                      <span>Community Rank</span>
                      <span className="font-semibold">#42</span>
                    </div>
                  </div>
                </Card>
              </>
            )}
          </div>
        )}
      </main>

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 bg-card/90 backdrop-blur-sm border-t border-border/50 shadow-lg lg:hidden">
        <div className="flex justify-around py-2 md:py-3 px-2">
          {[
            { id: "home", icon: Home, label: "Home" },
            { id: "map", icon: Map, label: "Map" },
            { id: "capture", icon: Camera, label: "Capture" },
            { id: "rewards", icon: Award, label: "Rewards" },
            { id: "user", icon: UserIcon, label: "User" },
          ].map(({ id, icon: Icon, label }) => (
            <button
              key={id}
              onClick={() => setActiveTab(id)}
              className={`flex flex-col items-center py-2 px-2 md:px-4 rounded-xl transition-all duration-200 min-w-0 flex-1 ${
                activeTab === id
                  ? "text-primary bg-primary/10 shadow-sm"
                  : "text-muted-foreground hover:text-foreground hover:bg-accent/5"
              }`}
            >
              <Icon className="h-4 md:h-5 w-4 md:w-5 mb-1" />
              <span className="text-xs font-medium truncate">{label}</span>
            </button>
          ))}
        </div>
      </nav>

      {/* Desktop Sidebar Navigation */}
      <nav className="hidden lg:flex fixed left-4 top-1/2 transform -translate-y-1/2 flex-col space-y-2 bg-card/90 backdrop-blur-sm border border-border/50 rounded-xl p-3 shadow-lg z-40">
        {[
          { id: "home", icon: Home, label: "Home" },
          { id: "map", icon: Map, label: "Map" },
          { id: "capture", icon: Camera, label: "Capture" },
          { id: "rewards", icon: Award, label: "Rewards" },
          { id: "user", icon: UserIcon, label: "User" },
        ].map(({ id, icon: Icon, label }) => (
          <button
            key={id}
            onClick={() => setActiveTab(id)}
            className={`flex flex-col items-center py-3 px-4 rounded-xl transition-all duration-200 ${
              activeTab === id
                ? "text-primary bg-primary/10 shadow-sm"
                : "text-muted-foreground hover:text-foreground hover:bg-accent/5"
            }`}
            title={label}
          >
            <Icon className="h-5 w-5 mb-1" />
            <span className="text-xs font-medium">{label}</span>
          </button>
        ))}
      </nav>

      <AuthModal isOpen={showAuthModal} onClose={() => setShowAuthModal(false)} onLogin={handleLogin} />
    </div>
  )
}
