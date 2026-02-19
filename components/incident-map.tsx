"use client"
import { useState, useEffect, useCallback, useRef } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { MapPin, Navigation, AlertTriangle, Heart, Wrench, X, Filter, Eye } from "lucide-react"

declare global {
  interface Window {
    L: any
  }
}

export interface IncidentPin {
  id: string
  type: "accident" | "medical" | "civil"
  title: string
  description: string
  location: { lat: number; lng: number }
  timestamp: Date
  reporter: string
  status: "pending" | "in-progress" | "resolved"
  photo?: string
  priority?: "low" | "medium" | "high"
  verified?: boolean
}

interface IncidentMapProps {
  incidents?: IncidentPin[]
  onLocationSelect?: (location: { lat: number; lng: number }) => void
  selectionMode?: boolean
  selectedLocation?: { lat: number; lng: number } | null
  showAllReports?: boolean
  userRole?: "citizen" | "authority"
}

export function IncidentMap({
  incidents = [],
  onLocationSelect,
  selectionMode = false,
  selectedLocation,
  showAllReports = true,
  userRole = "citizen",
}: IncidentMapProps) {
  const mapRef = useRef<HTMLDivElement>(null)
  const mapInstanceRef = useRef<any>(null)
  const markersRef = useRef<any[]>([])

  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null)
  const [selectedIncident, setSelectedIncident] = useState<IncidentPin | null>(null)
  const [mapCenter, setMapCenter] = useState({ lat: 28.6139, lng: 77.209 })
  const [isLoadingLocation, setIsLoadingLocation] = useState(false)
  const [statusFilter, setStatusFilter] = useState<string>("all")
  const [typeFilter, setTypeFilter] = useState<string>("all")
  const [showVerifiedOnly, setShowVerifiedOnly] = useState(false)
  const [isTrackingLocation, setIsTrackingLocation] = useState(false)
  const [locationAccuracy, setLocationAccuracy] = useState<number | null>(null)
  const [watchId, setWatchId] = useState<number | null>(null)
  const [lastLocationUpdate, setLastLocationUpdate] = useState<Date | null>(null)
  const [mapLoaded, setMapLoaded] = useState(false)
  const [mapError, setMapError] = useState(false)

  const initializeMap = useCallback(() => {
    if (!mapRef.current || mapInstanceRef.current) return

    if (document.querySelector('script[src*="leaflet.js"]')) {
      // Script already loaded, just initialize map
      if (window.L) {
        try {
          mapInstanceRef.current = window.L.map(mapRef.current).setView([mapCenter.lat, mapCenter.lng], 13)

          window.L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
            attribution: "© OpenStreetMap contributors",
            maxZoom: 19,
          }).addTo(mapInstanceRef.current)

          setMapLoaded(true)
          setMapError(false)
          console.log("[shunya] Leaflet map loaded successfully with OpenStreetMap")

          // Handle map clicks for location selection
          mapInstanceRef.current.on("click", (e: any) => {
            const { lat, lng } = e.latlng
            if (selectionMode && onLocationSelect) {
              onLocationSelect({ lat, lng })
              console.log("[shunya] Location confirmed:", { lat, lng })
            } else {
              console.log("[shunya] Map clicked at:", { lat, lng })
            }
          })
        } catch (error) {
          console.error("[shunya] Failed to initialize Leaflet map:", error)
          setMapError(true)
        }
      }
      return
    }

    // Load Leaflet CSS and JS
    const link = document.createElement("link")
    link.href = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css"
    link.rel = "stylesheet"
    document.head.appendChild(link)

    const script = document.createElement("script")
    script.src = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"
    script.onload = () => {
      try {
        // Initialize Leaflet map with OpenStreetMap tiles (no API key required)
        mapInstanceRef.current = window.L.map(mapRef.current).setView([mapCenter.lat, mapCenter.lng], 13)

        // Add OpenStreetMap tile layer (completely free)
        window.L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
          attribution: "© OpenStreetMap contributors",
          maxZoom: 19,
        }).addTo(mapInstanceRef.current)

        setMapLoaded(true)
        setMapError(false)
        console.log("[shunya] Leaflet map loaded successfully with OpenStreetMap")

        // Handle map clicks for location selection
        mapInstanceRef.current.on("click", (e: any) => {
          const { lat, lng } = e.latlng
          if (selectionMode && onLocationSelect) {
            onLocationSelect({ lat, lng })
            console.log("[shunya] Location confirmed:", { lat, lng })
          } else {
            console.log("[shunya] Map clicked at:", { lat, lng })
          }
        })
      } catch (error) {
        console.error("[shunya] Failed to initialize Leaflet map:", error)
        setMapError(true)
      }
    }

    script.onerror = () => {
      console.error("[shunya] Failed to load Leaflet library")
      setMapError(true)
    }

    document.head.appendChild(script)
  }, []) // Removed all dependencies to prevent recreation

  const updateMapMarkers = useCallback(() => {
    if (!mapInstanceRef.current || !mapLoaded || !window.L) return

    // Clear existing markers
    markersRef.current.forEach((marker) => mapInstanceRef.current.removeLayer(marker))
    markersRef.current = []

    // Add incident markers
    incidents.forEach((incident) => {
      const color = getIncidentColor(incident.type, incident.status)

      // Create custom icon
      const iconHtml = `
        <div style="
          width: 20px;
          height: 20px;
          border-radius: 50%;
          background-color: ${color};
          border: 2px solid white;
          box-shadow: 0 2px 4px rgba(0,0,0,0.3);
          position: relative;
          display: flex;
          align-items: center;
          justify-content: center;
        ">
          ${incident.verified ? '<div style="position: absolute; top: -4px; right: -4px; width: 12px; height: 12px; background: #10b981; color: white; border-radius: 50%; font-size: 8px; display: flex; align-items: center; justify-content: center; border: 1px solid white;">✓</div>' : ""}
        </div>
      `

      const customIcon = window.L.divIcon({
        html: iconHtml,
        className: "custom-incident-marker",
        iconSize: [20, 20],
        iconAnchor: [10, 10],
      })

      const marker = window.L.marker([incident.location.lat, incident.location.lng], {
        icon: customIcon,
      }).addTo(mapInstanceRef.current)

      marker.on("click", () => {
        setSelectedIncident(incident)
      })

      markersRef.current.push(marker)
    })

    // Add user location marker
    if (userLocation) {
      const userIconHtml = `
        <div style="
          width: 16px;
          height: 16px;
          border-radius: 50%;
          background-color: #3b82f6;
          border: 2px solid white;
          box-shadow: 0 0 0 4px rgba(59, 130, 246, 0.3);
          animation: pulse 2s infinite;
        "></div>
      `

      const userIcon = window.L.divIcon({
        html: userIconHtml,
        className: "user-location-marker",
        iconSize: [16, 16],
        iconAnchor: [8, 8],
      })

      const userMarker = window.L.marker([userLocation.lat, userLocation.lng], {
        icon: userIcon,
      }).addTo(mapInstanceRef.current)

      markersRef.current.push(userMarker)
    }

    // Add selected location marker
    if (selectedLocation && selectionMode) {
      const selectedIconHtml = `
        <div style="
          width: 24px;
          height: 24px;
          border-radius: 50%;
          background-color: #ef4444;
          border: 3px solid white;
          box-shadow: 0 2px 8px rgba(0,0,0,0.4);
          animation: bounce 1s infinite;
        "></div>
      `

      const selectedIcon = window.L.divIcon({
        html: selectedIconHtml,
        className: "selected-location-marker",
        iconSize: [24, 24],
        iconAnchor: [12, 12],
      })

      const selectedMarker = window.L.marker([selectedLocation.lat, selectedLocation.lng], {
        icon: selectedIcon,
      }).addTo(mapInstanceRef.current)

      markersRef.current.push(selectedMarker)
    }
  }, [incidents, userLocation, selectedLocation, selectionMode, mapLoaded])

  useEffect(() => {
    if (!mapInstanceRef.current) {
      initializeMap()
    }
    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove()
        mapInstanceRef.current = null
        setMapLoaded(false)
      }
    }
  }, []) // Empty dependency array to run only once

  useEffect(() => {
    updateMapMarkers()
  }, [updateMapMarkers])

  useEffect(() => {
    if (mapInstanceRef.current && userLocation && window.L && mapLoaded) {
      mapInstanceRef.current.setView([userLocation.lat, userLocation.lng], 15)
    }
  }, [userLocation, mapLoaded])

  const startLocationTracking = useCallback(() => {
    if (!navigator.geolocation) {
      console.error("[shunya] Geolocation not supported")
      return
    }

    if (watchId !== null) {
      navigator.geolocation.clearWatch(watchId)
    }

    setIsTrackingLocation(true)
    setIsLoadingLocation(true)

    const options = {
      enableHighAccuracy: true,
      timeout: 10000, // Reduced timeout from 15000ms to 10000ms to prevent long waits
      maximumAge: 1000,
    }

    let lastUpdateTime = 0
    const updateThrottle = 2000 // 2 seconds minimum between updates

    const newWatchId = navigator.geolocation.watchPosition(
      (position) => {
        try {
          const now = Date.now()
          if (now - lastUpdateTime < updateThrottle) {
            return // Skip this update
          }
          lastUpdateTime = now

          const newLocation = {
            lat: position.coords.latitude,
            lng: position.coords.longitude,
          }

          const timestamp = new Date()

          setUserLocation(newLocation)
          setMapCenter(newLocation)
          setLocationAccuracy(position.coords.accuracy)
          setLastLocationUpdate(timestamp)
          setIsLoadingLocation(false)

          console.log("[shunya] Real-time location update:", {
            location: newLocation,
            accuracy: position.coords.accuracy,
            timestamp: timestamp.toISOString(),
          })
        } catch (error) {
          console.error("[shunya] Error processing location update:", String(error))
          setIsLoadingLocation(false)
        }
      },
      (error) => {
        try {
          let errorMessage = "Location tracking error"
          let shouldTryFallback = false

          switch (error.code) {
            case 1: // PERMISSION_DENIED
              errorMessage = "Location access denied by user"
              break
            case 2: // POSITION_UNAVAILABLE
              errorMessage = "Location information unavailable"
              shouldTryFallback = true
              break
            case 3: // TIMEOUT
              errorMessage = "Location request timed out - trying with lower accuracy"
              shouldTryFallback = true
              break
            default:
              errorMessage = "Unknown location error"
              shouldTryFallback = true
          }

          console.log("[shunya]", errorMessage)

          if (shouldTryFallback) {
            navigator.geolocation.getCurrentPosition(
              (position) => {
                try {
                  const fallbackLocation = {
                    lat: position.coords.latitude,
                    lng: position.coords.longitude,
                  }
                  setUserLocation(fallbackLocation)
                  setMapCenter(fallbackLocation)
                  setIsLoadingLocation(false)
                  console.log("[shunya] Fallback location obtained:", fallbackLocation)
                } catch (fallbackError) {
                  console.error("[shunya] Fallback location processing error:", String(fallbackError))
                  setIsLoadingLocation(false)
                }
              },
              (fallbackError) => {
                console.log("[shunya] Fallback location failed, using default location")
                const defaultLocation = { lat: 28.6139, lng: 77.209 }
                setUserLocation(defaultLocation)
                setMapCenter(defaultLocation)
                setIsLoadingLocation(false)
              },
              {
                enableHighAccuracy: false,
                timeout: 5000, // Shorter timeout for fallback
                maximumAge: 60000,
              },
            )
          } else {
            setIsLoadingLocation(false)
            setIsTrackingLocation(false)
          }
        } catch (handlingError) {
          console.error("[shunya] Error in location error handling:", String(handlingError))
          setIsLoadingLocation(false)
          setIsTrackingLocation(false)

          // Set default location as final fallback
          const defaultLocation = { lat: 28.6139, lng: 77.209 }
          setUserLocation(defaultLocation)
          setMapCenter(defaultLocation)
        }
      },
      options,
    )

    setWatchId(newWatchId)
  }, []) // Removed watchId from dependencies to prevent recreation

  const stopLocationTracking = useCallback(() => {
    if (watchId !== null) {
      navigator.geolocation.clearWatch(watchId)
      setWatchId(null)
    }
    setIsTrackingLocation(false)
    console.log("[shunya] Location tracking stopped")
  }, [watchId])

  const getCurrentLocation = useCallback(() => {
    if (isTrackingLocation) {
      stopLocationTracking()
    } else {
      startLocationTracking()
    }
  }, [isTrackingLocation, startLocationTracking, stopLocationTracking])

  useEffect(() => {
    startLocationTracking()

    return () => {
      if (watchId !== null) {
        navigator.geolocation.clearWatch(watchId)
      }
    }
  }, []) // Empty dependency array to run only once

  const filteredIncidents = incidents.filter((incident) => {
    if (statusFilter !== "all" && incident.status !== statusFilter) return false
    if (typeFilter !== "all" && incident.type !== typeFilter) return false
    if (showVerifiedOnly && !incident.verified) return false
    return true
  })

  const getIncidentColor = (type: IncidentPin["type"], status: IncidentPin["status"]) => {
    if (status === "resolved") return "#10b981"

    switch (type) {
      case "accident":
        return "#ef4444"
      case "medical":
        return "#ec4899"
      case "civil":
        return "#3b82f6"
      default:
        return "#6b7280"
    }
  }

  const getStatusBadgeColor = (status: IncidentPin["status"]) => {
    switch (status) {
      case "pending":
        return "#ef4444"
      case "in-progress":
        return "#f59e0b"
      case "resolved":
        return "#10b981"
      default:
        return "#6b7280"
    }
  }

  const formatTimeAgo = (date: Date) => {
    const now = new Date()
    const diffMs = now.getTime() - date.getTime()
    const diffMins = Math.floor(diffMs / 60000)
    const diffHours = Math.floor(diffMs / 3600000)
    const diffDays = Math.floor(diffMs / 86400000)

    if (diffMins < 1) return "Just now"
    if (diffMins < 60) return `${diffMins}m ago`
    if (diffHours < 24) return `${diffHours}h ago`
    return `${diffDays}d ago`
  }

  if (mapError) {
    return (
      <div className="space-y-4">
        <Card className="p-8 text-center">
          <div className="text-red-500 mb-4">
            <AlertTriangle className="h-12 w-12 mx-auto mb-2" />
            <h3 className="text-lg font-semibold">Map Loading Failed</h3>
            <p className="text-sm text-muted-foreground mt-2">
              Unable to load the interactive map. Please check your internet connection and try again.
            </p>
          </div>
          <Button onClick={() => window.location.reload()} variant="outline">
            Retry
          </Button>
        </Card>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center space-x-2">
          <Button
            onClick={getCurrentLocation}
            disabled={isLoadingLocation}
            variant={isTrackingLocation ? "default" : "outline"}
            size="sm"
          >
            <Navigation className={`h-4 w-4 mr-1 ${isTrackingLocation ? "animate-pulse" : ""}`} />
            {isLoadingLocation ? "Locating..." : isTrackingLocation ? "Stop Tracking" : "Start Tracking"}
          </Button>

          <Badge variant="secondary" className="flex items-center space-x-1">
            <Eye className="h-3 w-3" />
            <span>{incidents.length} Reports</span>
          </Badge>

          {userLocation && (
            <Badge variant="outline" className="text-xs">
              <MapPin className="h-3 w-3 mr-1" />
              {userLocation.lat.toFixed(6)}, {userLocation.lng.toFixed(6)}
            </Badge>
          )}
        </div>

        <div className="flex items-center space-x-2 text-sm">
          <Filter className="h-4 w-4 text-muted-foreground" />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="bg-background border border-border rounded px-2 py-1 text-sm"
          >
            <option value="all">All Status</option>
            <option value="pending">Pending</option>
            <option value="in-progress">In Progress</option>
            <option value="resolved">Resolved</option>
          </select>

          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="bg-background border border-border rounded px-2 py-1 text-sm"
          >
            <option value="all">All Types</option>
            <option value="accident">Accidents</option>
            <option value="medical">Medical</option>
            <option value="civil">Civil Issues</option>
          </select>

          {userRole === "authority" && (
            <label className="flex items-center space-x-1 cursor-pointer">
              <input
                type="checkbox"
                checked={showVerifiedOnly}
                onChange={(e) => setShowVerifiedOnly(e.target.checked)}
                className="rounded"
              />
              <span className="text-xs">Verified Only</span>
            </label>
          )}
        </div>

        {selectionMode && (
          <Badge variant="secondary" className="animate-pulse">
            Click map to select location
          </Badge>
        )}
      </div>

      {isTrackingLocation && (
        <Card className="p-3 bg-blue-50 border-blue-200">
          <div className="flex items-center justify-between text-sm">
            <div className="flex items-center space-x-2 text-blue-700">
              <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse"></div>
              <span>Real-time tracking active</span>
            </div>
            <div className="text-blue-600 text-xs">
              {locationAccuracy && `±${Math.round(locationAccuracy)}m accuracy`}
              {lastLocationUpdate && ` • Updated ${formatTimeAgo(lastLocationUpdate)}`}
            </div>
          </div>
        </Card>
      )}

      <Card className="relative overflow-hidden">
        <div ref={mapRef} className="h-80 lg:h-96 w-full relative" style={{ minHeight: "320px" }}>
          {!mapLoaded && !mapError && (
            <div className="absolute inset-0 flex items-center justify-center bg-gray-100">
              <div className="text-center">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-2"></div>
                <p className="text-sm text-muted-foreground">Loading OpenStreetMap...</p>
              </div>
            </div>
          )}

          {selectionMode && mapLoaded && (
            <div className="absolute top-4 left-4 bg-primary/90 backdrop-blur-sm text-primary-foreground px-3 py-2 rounded-lg text-sm font-medium shadow-lg z-10">
              {selectedLocation
                ? "Location selected! Click elsewhere to change"
                : "Click anywhere on map to mark incident location"}
            </div>
          )}

          <div className="absolute bottom-4 left-4 bg-white/95 backdrop-blur-sm rounded-lg p-3 space-y-2 shadow-lg border border-border/50 z-10">
            <div className="text-xs font-semibold mb-2">Legend</div>
            <div className="space-y-1">
              <div className="flex items-center space-x-2 text-xs">
                <div className="bg-red-500 rounded-full w-3 h-3 border border-white"></div>
                <span>Accidents</span>
              </div>
              <div className="flex items-center space-x-2 text-xs">
                <div className="bg-pink-500 rounded-full w-3 h-3 border border-white"></div>
                <span>Medical</span>
              </div>
              <div className="flex items-center space-x-2 text-xs">
                <div className="bg-blue-500 rounded-full w-3 h-3 border border-white"></div>
                <span>Civil Issues</span>
              </div>
              <div className="flex items-center space-x-2 text-xs pt-1 border-t border-border/50">
                <div className="bg-green-500 rounded-full w-2 h-2"></div>
                <span>Resolved</span>
              </div>
              {isTrackingLocation && (
                <div className="flex items-center space-x-2 text-xs">
                  <div className="bg-blue-500 rounded-full w-2 h-2 animate-pulse"></div>
                  <span>Your Location</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </Card>

      {selectedIncident && (
        <Card className="border-primary/20 bg-gradient-to-r from-white to-primary/5">
          <div className="p-4">
            <div className="flex items-start justify-between mb-3">
              <div className="flex items-center space-x-3">
                <div
                  className={`rounded-full p-2 ${
                    selectedIncident.status === "resolved"
                      ? "bg-green-500"
                      : selectedIncident.type === "accident"
                        ? "bg-red-500"
                        : selectedIncident.type === "medical"
                          ? "bg-pink-500"
                          : "bg-blue-500"
                  } text-white border-2 border-white shadow-md`}
                >
                  {selectedIncident.type === "accident" ? (
                    <AlertTriangle className="h-4 w-4" />
                  ) : selectedIncident.type === "medical" ? (
                    <Heart className="h-4 w-4" />
                  ) : (
                    <Wrench className="h-4 w-4" />
                  )}
                </div>
                <div>
                  <div className="flex items-center space-x-2">
                    <h3 className="font-semibold text-lg">{selectedIncident.title}</h3>
                    {selectedIncident.verified && (
                      <Badge variant="secondary" className="text-xs bg-green-500/20 text-green-600 border-green-200">
                        ✓ Verified
                      </Badge>
                    )}
                  </div>
                  <div className="flex items-center space-x-2 mt-1">
                    <Badge
                      className={`text-xs text-white`}
                      style={{ backgroundColor: getStatusBadgeColor(selectedIncident.status) }}
                    >
                      {selectedIncident.status.replace("-", " ").toUpperCase()}
                    </Badge>
                    {selectedIncident.priority && (
                      <Badge
                        variant="outline"
                        className={`text-xs font-medium ${
                          selectedIncident.priority === "high"
                            ? "border-red-300 text-red-600 bg-red-50"
                            : selectedIncident.priority === "medium"
                              ? "border-yellow-300 text-yellow-600 bg-yellow-50"
                              : "border-gray-300 text-gray-600 bg-gray-50"
                        }`}
                      >
                        {selectedIncident.priority.toUpperCase()} PRIORITY
                      </Badge>
                    )}
                  </div>
                </div>
              </div>
              <Button variant="ghost" size="sm" onClick={() => setSelectedIncident(null)} className="hover:bg-red-100">
                <X className="h-4 w-4" />
              </Button>
            </div>

            <p className="text-sm text-muted-foreground mb-4 leading-relaxed">{selectedIncident.description}</p>

            {selectedIncident.photo && (
              <div className="mb-4">
                <h4 className="text-sm font-medium mb-2 text-gray-700">Photo Evidence</h4>
                <div className="relative rounded-lg overflow-hidden shadow-md border border-gray-200">
                  <img
                    src={selectedIncident.photo || "/placeholder.svg"}
                    alt="Incident photo evidence"
                    className="w-full h-48 object-cover hover:scale-105 transition-transform duration-200"
                  />
                  <div className="absolute top-2 right-2 bg-black/50 text-white text-xs px-2 py-1 rounded">
                    Evidence Photo
                  </div>
                </div>
              </div>
            )}

            {userRole === "authority" && (
              <div className="mt-3 pt-3 border-t border-border/50 bg-blue-50 rounded-lg p-3">
                <div className="text-xs text-blue-700 space-y-1">
                  <div>
                    <strong>Location:</strong> {selectedIncident.location.lat.toFixed(6)},{" "}
                    {selectedIncident.location.lng.toFixed(6)}
                  </div>
                  <div>
                    <strong>Report ID:</strong> {selectedIncident.id}
                  </div>
                </div>
              </div>
            )}
          </div>
        </Card>
      )}
    </div>
  )
}
