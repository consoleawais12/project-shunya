"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  BarChart3,
  Clock,
  CheckCircle,
  AlertTriangle,
  Heart,
  Wrench,
  MapPin,
  User,
  Phone,
  Search,
  TrendingUp,
  Users,
  FileText,
  Eye,
  Send,
  X,
  Shield,
  Check,
} from "lucide-react"

interface IncidentReport {
  id: string
  title: string
  description: string
  type: "accident" | "medical" | "civil"
  status: "pending" | "in-progress" | "resolved" | "closed"
  priority: "low" | "medium" | "high" | "critical"
  location: { lat: number; lng: number; address: string }
  reporter: {
    name: string
    phone: string
    level: number
    points: number
  }
  timestamp: Date
  photo?: string
  assignedTo?: string
  estimatedResolution?: Date
  verified: boolean // Added verification status
  verifiedBy?: string // Added verifier information
  verifiedAt?: Date // Added verification timestamp
  updates: {
    timestamp: Date
    message: string
    author: string
    type: "status" | "comment" | "assignment" | "verification" // Added verification update type
  }[]
}

const mockReports: IncidentReport[] = [
  {
    id: "RPT-001",
    title: "Traffic Collision on Main Street",
    description: "Two-vehicle collision blocking the main road. Emergency services needed immediately.",
    type: "accident",
    status: "in-progress",
    priority: "high",
    location: {
      lat: 28.6139,
      lng: 77.209,
      address: "Main Street, Sector 15, New Delhi",
    },
    reporter: {
      name: "Rajesh Kumar",
      phone: "+91 98765 43210",
      level: 3,
      points: 450,
    },
    timestamp: new Date(Date.now() - 30 * 60 * 1000),
    photo: "/accident-scene-red-car.png",
    assignedTo: "Traffic Police Unit 3",
    estimatedResolution: new Date(Date.now() + 2 * 60 * 60 * 1000),
    verified: true, // Added verification status
    verifiedBy: "Inspector Sharma", // Added verifier
    verifiedAt: new Date(Date.now() - 25 * 60 * 1000), // Added verification time
    updates: [
      {
        timestamp: new Date(Date.now() - 25 * 60 * 1000),
        message: "Report verified and emergency services dispatched.",
        author: "Inspector Sharma",
        type: "verification", // Added verification update
      },
      {
        timestamp: new Date(Date.now() - 15 * 60 * 1000),
        message: "Traffic police unit en route. ETA 10 minutes.",
        author: "Traffic Police Unit 3",
        type: "comment",
      },
    ],
  },
  {
    id: "RPT-002",
    title: "Injured Stray Dog",
    description: "Stray dog with visible injuries near the park entrance. Needs immediate medical attention.",
    type: "medical",
    status: "pending",
    priority: "medium",
    location: {
      lat: 28.6129,
      lng: 77.2095,
      address: "Central Park, Sector 12, New Delhi",
    },
    reporter: {
      name: "Priya Sharma",
      phone: "+91 87654 32109",
      level: 2,
      points: 180,
    },
    timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000),
    verified: false, // Added verification status
    updates: [
      {
        timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000),
        message: "New report submitted by community member.",
        author: "System",
        type: "status",
      },
    ],
  },
  {
    id: "RPT-003",
    title: "Broken Street Light",
    description: "Street light pole damaged and hanging dangerously. Safety hazard for pedestrians.",
    type: "civil",
    status: "resolved",
    priority: "low",
    location: {
      lat: 28.6149,
      lng: 77.2085,
      address: "Park Road, Sector 18, New Delhi",
    },
    reporter: {
      name: "Amit Singh",
      phone: "+91 76543 21098",
      level: 4,
      points: 720,
    },
    timestamp: new Date(Date.now() - 24 * 60 * 60 * 1000),
    assignedTo: "Municipal Corporation",
    verified: true, // Added verification status
    verifiedBy: "Municipal Inspector", // Added verifier
    verifiedAt: new Date(Date.now() - 20 * 60 * 60 * 1000), // Added verification time
    updates: [
      {
        timestamp: new Date(Date.now() - 20 * 60 * 60 * 1000),
        message: "Report verified. Work order created for street light repair.",
        author: "Municipal Inspector",
        type: "verification", // Added verification update
      },
      {
        timestamp: new Date(Date.now() - 4 * 60 * 60 * 1000),
        message: "Street light repaired and tested. Issue resolved.",
        author: "Maintenance Team",
        type: "status",
      },
    ],
  },
]

export function AuthorityDashboard() {
  const [selectedReport, setSelectedReport] = useState<IncidentReport | null>(null)
  const [statusFilter, setStatusFilter] = useState<string>("all")
  const [typeFilter, setTypeFilter] = useState<string>("all")
  const [searchQuery, setSearchQuery] = useState("")
  const [newUpdate, setNewUpdate] = useState("")
  const [newStatus, setNewStatus] = useState<string>("")
  const [showVerifiedOnly, setShowVerifiedOnly] = useState(false)
  const [incidents, setIncidents] = useState<IncidentReport[]>([])

  useEffect(() => {
    const loadIncidents = () => {
      try {
        const storedIncidents = localStorage.getItem("project-shunya-incidents")
        if (storedIncidents) {
          const parsedIncidents = JSON.parse(storedIncidents).map((incident: any) => ({
            ...incident,
            timestamp: new Date(incident.timestamp),
            updates:
              incident.updates?.map((update: any) => ({
                ...update,
                timestamp: new Date(update.timestamp),
              })) || [],
            verifiedAt: incident.verifiedAt ? new Date(incident.verifiedAt) : undefined,
            estimatedResolution: incident.estimatedResolution ? new Date(incident.estimatedResolution) : undefined,
          }))
          setIncidents(parsedIncidents)
          console.log("[shunya] Authority Dashboard - Loaded incidents:", parsedIncidents.length)
          console.log("[shunya] Pending reports:", parsedIncidents.filter((r) => r.status === "pending").length)
          console.log(
            "[shunya] High priority reports:",
            parsedIncidents.filter((r) => r.priority === "high" || r.priority === "critical").length,
          )
        } else {
          setIncidents(mockReports)
          console.log("[shunya] Authority Dashboard - Using mock data")
        }
      } catch (error) {
        console.error("[shunya] Error loading incidents:", error)
        setIncidents(mockReports)
      }
    }

    loadIncidents()

    const pollInterval = setInterval(() => {
      console.log("[shunya] Polling for new reports...")
      loadIncidents()
    }, 5000)

    const handleCustomUpdate = () => {
      console.log("[shunya] Custom update event detected - reloading incidents")
      loadIncidents()
    }

    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === "project-shunya-incidents") {
        console.log("[shunya] Storage change detected - reloading incidents")
        loadIncidents()
      }
    }

    const handleVisibilityChange = () => {
      if (!document.hidden) {
        console.log("[shunya] Tab became visible - refreshing data")
        loadIncidents()
      }
    }

    window.addEventListener("storage", handleStorageChange)
    window.addEventListener("shunya-reports-updated", handleCustomUpdate)
    document.addEventListener("visibilitychange", handleVisibilityChange)

    return () => {
      clearInterval(pollInterval)
      window.removeEventListener("storage", handleStorageChange)
      window.removeEventListener("shunya-reports-updated", handleCustomUpdate)
      document.removeEventListener("visibilitychange", handleVisibilityChange)
    }
  }, [])

  const saveIncidents = (updatedIncidents: IncidentReport[]) => {
    try {
      localStorage.setItem("project-shunya-incidents", JSON.stringify(updatedIncidents))
      setIncidents(updatedIncidents)
      console.log("[shunya] Authority Dashboard - Incidents saved:", updatedIncidents.length)
      console.log("[shunya] Current status breakdown:", {
        pending: updatedIncidents.filter((r) => r.status === "pending").length,
        inProgress: updatedIncidents.filter((r) => r.status === "in-progress").length,
        resolved: updatedIncidents.filter((r) => r.status === "resolved").length,
        verified: updatedIncidents.filter((r) => r.verified).length,
      })

      window.dispatchEvent(
        new StorageEvent("storage", {
          key: "project-shunya-incidents",
          newValue: JSON.stringify(updatedIncidents),
        }),
      )

      window.dispatchEvent(
        new CustomEvent("shunya-reports-updated", {
          detail: { incidents: updatedIncidents },
        }),
      )
    } catch (error) {
      console.error("[shunya] Error saving incidents:", error)
    }
  }

  const filteredReports = incidents.filter((report) => {
    const matchesStatus = statusFilter === "all" || report.status === statusFilter
    const matchesType = typeFilter === "all" || report.type === typeFilter
    const matchesVerification = !showVerifiedOnly || report.verified
    const matchesSearch =
      searchQuery === "" ||
      report.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      report.id.toLowerCase().includes(searchQuery.toLowerCase())

    return matchesStatus && matchesType && matchesSearch && matchesVerification
  })

  const stats = {
    total: incidents.length,
    pending: incidents.filter((r) => r.status === "pending").length,
    inProgress: incidents.filter((r) => r.status === "in-progress").length,
    resolved: incidents.filter((r) => r.status === "resolved").length,
    highPriority: incidents.filter((r) => r.priority === "high" || r.priority === "critical").length,
    verified: incidents.filter((r) => r.verified).length,
  }

  const handleVerifyReport = (reportId: string) => {
    console.log("[shunya] ADMIN ACTION - Verifying report:", reportId)
    console.log(
      "[shunya] Report details:",
      incidents.find((r) => r.id === reportId),
    )
    const updatedIncidents = incidents.map((incident) => {
      if (incident.id === reportId) {
        const verifiedIncident = {
          ...incident,
          verified: true,
          verifiedBy: "Current Authority",
          verifiedAt: new Date(),
          updates: [
            ...incident.updates,
            {
              timestamp: new Date(),
              message: "Report verified by authority",
              author: "Current Authority",
              type: "verification" as const,
            },
          ],
        }

        if (selectedReport?.id === reportId) {
          setSelectedReport(verifiedIncident)
        }

        console.log("[shunya] Report verified successfully:", reportId)
        return verifiedIncident
      }
      return incident
    })

    saveIncidents(updatedIncidents)
  }

  const handleResolveReport = (reportId: string) => {
    console.log("[shunya] ADMIN ACTION - Resolving report:", reportId)
    console.log(
      "[shunya] Report being resolved:",
      incidents.find((r) => r.id === reportId),
    )
    const updatedIncidents = incidents.map((incident) => {
      if (incident.id === reportId) {
        const resolvedIncident = {
          ...incident,
          status: "resolved" as const,
          verified: true,
          verifiedBy: "Current Authority",
          verifiedAt: new Date(),
          updates: [
            ...incident.updates,
            {
              timestamp: new Date(),
              message: "Incident marked as resolved by authority",
              author: "Current Authority",
              type: "status" as const,
            },
          ],
        }

        if (selectedReport?.id === reportId) {
          setSelectedReport(resolvedIncident)
        }

        console.log("[shunya] Report resolved successfully:", reportId)
        return resolvedIncident
      }
      return incident
    })

    saveIncidents(updatedIncidents)
  }

  const handleDeleteReport = (reportId: string) => {
    console.log("[shunya] ADMIN ACTION - Deleting report:", reportId)
    console.log(
      "[shunya] Report being deleted:",
      incidents.find((r) => r.id === reportId),
    )
    const updatedIncidents = incidents.filter((incident) => incident.id !== reportId)

    if (selectedReport?.id === reportId) {
      setSelectedReport(null)
    }

    console.log("[shunya] Report deleted successfully:", reportId)
    console.log("[shunya] Remaining reports count:", updatedIncidents.length)
    saveIncidents(updatedIncidents)
  }

  const getStatusColor = (status: IncidentReport["status"]) => {
    switch (status) {
      case "pending":
        return "bg-destructive/20 text-destructive"
      case "in-progress":
        return "bg-accent/20 text-accent"
      case "resolved":
        return "bg-green-500/20 text-green-600"
      case "closed":
        return "bg-muted/20 text-muted-foreground"
    }
  }

  const getPriorityColor = (priority: IncidentReport["priority"]) => {
    switch (priority) {
      case "low":
        return "bg-green-500/20 text-green-600"
      case "medium":
        return "bg-accent/20 text-accent"
      case "high":
        return "bg-destructive/20 text-destructive"
      case "critical":
        return "bg-red-600/20 text-red-600"
    }
  }

  const getTypeIcon = (type: IncidentReport["type"]) => {
    switch (type) {
      case "accident":
        return <AlertTriangle className="h-4 w-4" />
      case "medical":
        return <Heart className="h-4 w-4" />
      case "civil":
        return <Wrench className="h-4 w-4" />
    }
  }

  const formatTimeAgo = (date: Date) => {
    const now = new Date()
    const diffMs = now.getTime() - date.getTime()
    const diffMins = Math.floor(diffMs / 60000)
    const diffHours = Math.floor(diffMs / 3600000)
    const diffDays = Math.floor(diffMs / 86400000)

    if (diffMins < 60) return `${diffMins}m ago`
    if (diffHours < 24) return `${diffHours}h ago`
    return `${diffDays}d ago`
  }

  const handleStatusUpdate = () => {
    if (selectedReport && newStatus) {
      console.log("[shunya] Updating status:", selectedReport.id, "to", newStatus)
      const updatedIncidents = incidents.map((incident) => {
        if (incident.id === selectedReport.id) {
          const updatedIncident = {
            ...incident,
            status: newStatus as IncidentReport["status"],
            updates: [
              ...incident.updates,
              {
                timestamp: new Date(),
                message: `Status changed to ${newStatus}`,
                author: "Current Authority",
                type: "status" as const,
              },
            ],
          }

          setSelectedReport(updatedIncident)
          return updatedIncident
        }
        return incident
      })

      saveIncidents(updatedIncidents)
      setNewStatus("")
    }
  }

  const handleAddUpdate = () => {
    if (selectedReport && newUpdate.trim()) {
      console.log("[shunya] Adding update to:", selectedReport.id, newUpdate)
      const updatedIncidents = incidents.map((incident) => {
        if (incident.id === selectedReport.id) {
          const updatedIncident = {
            ...incident,
            updates: [
              ...incident.updates,
              {
                timestamp: new Date(),
                message: newUpdate.trim(),
                author: "Current Authority",
                type: "comment" as const,
              },
            ],
          }

          setSelectedReport(updatedIncident)
          return updatedIncident
        }
        return incident
      })

      saveIncidents(updatedIncidents)
      setNewUpdate("")
    }
  }

  const pendingReports = incidents
    .filter((report) => report.status === "pending")
    .sort((a, b) => {
      const priorityOrder = { critical: 4, high: 3, medium: 2, low: 1 }
      const priorityDiff = priorityOrder[b.priority] - priorityOrder[a.priority]
      if (priorityDiff !== 0) return priorityDiff
      return new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
    })

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Authority Dashboard</h1>
          <p className="text-muted-foreground">Manage community incident reports</p>
        </div>
        <div className="flex items-center space-x-2">
          <Badge variant="outline" className="text-sm">
            <Users className="h-3 w-3 mr-1" />
            Traffic Control Unit
          </Badge>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-6 gap-4">
        <Card className="p-4">
          <div className="flex items-center space-x-2">
            <FileText className="h-5 w-5 text-primary" />
            <div>
              <div className="text-2xl font-bold">{stats.total}</div>
              <div className="text-sm text-muted-foreground">Total Reports</div>
            </div>
          </div>
        </Card>

        <Card className="p-4">
          <div className="flex items-center space-x-2">
            <Clock className="h-5 w-5 text-destructive" />
            <div>
              <div className="text-2xl font-bold">{stats.pending}</div>
              <div className="text-sm text-muted-foreground">Pending</div>
            </div>
          </div>
        </Card>

        <Card className="p-4">
          <div className="flex items-center space-x-2">
            <TrendingUp className="h-5 w-5 text-accent" />
            <div>
              <div className="text-2xl font-bold">{stats.inProgress}</div>
              <div className="text-sm text-muted-foreground">In Progress</div>
            </div>
          </div>
        </Card>

        <Card className="p-4">
          <div className="flex items-center space-x-2">
            <CheckCircle className="h-5 w-5 text-green-600" />
            <div>
              <div className="text-2xl font-bold">{stats.resolved}</div>
              <div className="text-sm text-muted-foreground">Resolved</div>
            </div>
          </div>
        </Card>

        <Card className="p-4">
          <div className="flex items-center space-x-2">
            <AlertTriangle className="h-5 w-5 text-destructive" />
            <div>
              <div className="text-2xl font-bold">{stats.highPriority}</div>
              <div className="text-sm text-muted-foreground">High Priority</div>
            </div>
          </div>
        </Card>

        <Card className="p-4">
          <div className="flex items-center space-x-2">
            <Shield className="h-5 w-5 text-blue-600" />
            <div>
              <div className="text-2xl font-bold">{stats.verified}</div>
              <div className="text-sm text-muted-foreground">Verified</div>
            </div>
          </div>
        </Card>
      </div>

      <Tabs defaultValue="pending" className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="pending">Pending Reports</TabsTrigger>
          <TabsTrigger value="reports">All Reports</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
          <TabsTrigger value="settings">Settings</TabsTrigger>
        </TabsList>

        <TabsContent value="pending" className="space-y-4">
          <Card className="p-4">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold">Pending Reports - Requires Immediate Action</h3>
              <Badge variant="destructive" className="text-sm">
                {pendingReports.length} Pending
              </Badge>
            </div>

            <div className="text-sm text-muted-foreground mb-4">
              Reports are sorted by priority (Critical → High → Medium → Low) and then by submission time
            </div>

            {pendingReports.length === 0 ? (
              <div className="text-center py-8">
                <CheckCircle className="h-12 w-12 text-green-500 mx-auto mb-4" />
                <h4 className="font-semibold mb-2">All Caught Up!</h4>
                <p className="text-muted-foreground">No pending reports at the moment.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {pendingReports.map((report) => (
                  <Card key={report.id} className="p-4 border-l-4 border-l-destructive">
                    <div className="space-y-3">
                      <div className="flex items-start justify-between">
                        <div className="space-y-1">
                          <div className="flex items-center space-x-2">
                            <Badge variant="outline" className="font-mono text-xs">
                              {report.id}
                            </Badge>
                            <Badge className={getPriorityColor(report.priority)}>{report.priority.toUpperCase()}</Badge>
                            {getTypeIcon(report.type)}
                            <span className="font-medium">{report.title}</span>
                          </div>
                          <p className="text-sm text-muted-foreground">{report.description}</p>
                          <div className="flex items-center space-x-4 text-xs text-muted-foreground">
                            <span>📍 {report.location.address}</span>
                            <span>👤 {report.reporter.name}</span>
                            <span>📞 {report.reporter.phone}</span>
                            <span>⏰ {formatTimeAgo(report.timestamp)}</span>
                          </div>
                        </div>
                      </div>

                      {report.photo && (
                        <div>
                          <img
                            src={report.photo || "/placeholder.svg"}
                            alt="Incident evidence"
                            className="w-32 h-24 object-cover rounded border"
                          />
                        </div>
                      )}

                      <div className="flex gap-2 pt-2 border-t">
                        <Button
                          size="sm"
                          onClick={() => {
                            console.log("[shunya] Quick verify action for:", report.id)
                            handleVerifyReport(report.id)
                          }}
                          className="bg-blue-600 hover:bg-blue-700 text-white"
                        >
                          <Shield className="mr-1 h-3 w-3" />
                          Verify
                        </Button>
                        <Button
                          size="sm"
                          onClick={() => {
                            console.log("[shunya] Quick resolve action for:", report.id)
                            handleResolveReport(report.id)
                          }}
                          className="bg-green-600 hover:bg-green-700 text-white"
                        >
                          <CheckCircle className="mr-1 h-3 w-3" />
                          Resolve
                        </Button>
                        <Button
                          size="sm"
                          variant="destructive"
                          onClick={() => {
                            console.log("[shunya] Quick delete action for:", report.id)
                            if (
                              confirm(
                                `⚠️ DELETE REPORT ${report.id}?\n\nThis action cannot be undone.\n\nReport: ${report.title}`,
                              )
                            ) {
                              handleDeleteReport(report.id)
                            }
                          }}
                          className="bg-red-600 hover:bg-red-700 text-white"
                        >
                          <X className="mr-1 h-3 w-3" />
                          Delete
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            setSelectedReport(report)
                            console.log("[shunya] Viewing details for:", report.id)
                          }}
                        >
                          <Eye className="mr-1 h-3 w-3" />
                          Details
                        </Button>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            )}
          </Card>

          {selectedReport && (
            <Card className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h4 className="font-semibold">Report Details - {selectedReport.id}</h4>
                <Button variant="ghost" size="sm" onClick={() => setSelectedReport(null)}>
                  <X className="h-4 w-4" />
                </Button>
              </div>

              <div className="space-y-4">
                <div className="flex items-center space-x-2">
                  {getTypeIcon(selectedReport.type)}
                  <h5 className="text-lg font-semibold">{selectedReport.title}</h5>
                  {selectedReport.verified && (
                    <Badge className="bg-green-500/20 text-green-600 border-green-200">
                      <Shield className="h-3 w-3 mr-1" />
                      Verified
                    </Badge>
                  )}
                </div>

                {selectedReport.photo && (
                  <div>
                    <h6 className="font-medium mb-2">Photo Evidence</h6>
                    <img
                      src={selectedReport.photo || "/placeholder.svg"}
                      alt="Incident evidence"
                      className="w-full h-48 object-cover rounded-lg"
                    />
                  </div>
                )}

                <div>
                  <h6 className="font-medium mb-2">Description</h6>
                  <p className="text-sm text-muted-foreground">{selectedReport.description}</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4 border-t">
                  <Button
                    onClick={() => handleVerifyReport(selectedReport.id)}
                    className="bg-blue-600 hover:bg-blue-700 text-white h-12"
                    disabled={selectedReport.verified}
                  >
                    <Shield className="mr-2 h-4 w-4" />
                    {selectedReport.verified ? "Already Verified" : "Verify Report"}
                  </Button>
                  <Button
                    onClick={() => handleResolveReport(selectedReport.id)}
                    className="bg-green-600 hover:bg-green-700 text-white h-12"
                    disabled={selectedReport.status === "resolved"}
                  >
                    <CheckCircle className="mr-2 h-4 w-4" />
                    {selectedReport.status === "resolved" ? "Already Resolved" : "Mark Resolved"}
                  </Button>
                  <Button
                    onClick={() => {
                      if (
                        confirm(`⚠️ PERMANENTLY DELETE REPORT ${selectedReport.id}?\n\nThis action cannot be undone.`)
                      ) {
                        handleDeleteReport(selectedReport.id)
                      }
                    }}
                    variant="destructive"
                    className="bg-red-600 hover:bg-red-700 text-white h-12"
                  >
                    <X className="mr-2 h-4 w-4" />
                    Delete Report
                  </Button>
                </div>
              </div>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="reports" className="space-y-4">
          <Card className="p-4">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search reports..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>

              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-full md:w-40">
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="in-progress">In Progress</SelectItem>
                  <SelectItem value="resolved">Resolved</SelectItem>
                  <SelectItem value="closed">Closed</SelectItem>
                </SelectContent>
              </Select>

              <Select value={typeFilter} onValueChange={setTypeFilter}>
                <SelectTrigger className="w-full md:w-40">
                  <SelectValue placeholder="Type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Types</SelectItem>
                  <SelectItem value="accident">Accidents</SelectItem>
                  <SelectItem value="medical">Medical</SelectItem>
                  <SelectItem value="civil">Civil Issues</SelectItem>
                </SelectContent>
              </Select>

              <label className="flex items-center space-x-2 cursor-pointer whitespace-nowrap">
                <input
                  type="checkbox"
                  checked={showVerifiedOnly}
                  onChange={(e) => setShowVerifiedOnly(e.target.checked)}
                  className="rounded"
                />
                <span className="text-sm">Verified Only</span>
              </label>
            </div>
          </Card>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="space-y-4">
              <h3 className="font-semibold">Incident Reports ({filteredReports.length})</h3>

              <div className="space-y-3 max-h-96 overflow-y-auto">
                {filteredReports.map((report) => (
                  <Card
                    key={report.id}
                    className={`p-4 cursor-pointer transition-colors hover:bg-accent/10 ${
                      selectedReport?.id === report.id ? "border-primary bg-primary/5" : ""
                    }`}
                    onClick={() => setSelectedReport(report)}
                  >
                    <div className="space-y-3">
                      <div className="flex items-start justify-between">
                        <div className="flex items-center space-x-2">
                          {getTypeIcon(report.type)}
                          <span className="font-medium">{report.title}</span>
                          {report.verified && (
                            <div className="bg-green-500 rounded-full p-1">
                              <Check className="h-3 w-3 text-white" />
                            </div>
                          )}
                        </div>
                        <Badge className={getPriorityColor(report.priority)}>{report.priority}</Badge>
                      </div>

                      <p className="text-sm text-muted-foreground line-clamp-2">{report.description}</p>

                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-2">
                          <Badge className={getStatusColor(report.status)}>
                            {report.status.replace("-", " ")}
                            {report.status === "resolved" && <CheckCircle className="h-3 w-3 ml-1" />}
                          </Badge>
                          <span className="text-xs text-muted-foreground">{report.id}</span>
                        </div>
                        <span className="text-xs text-muted-foreground">{formatTimeAgo(report.timestamp)}</span>
                      </div>

                      <div className="flex gap-2 pt-2 border-t">
                        {!report.verified && (
                          <Button
                            size="sm"
                            onClick={(e) => {
                              e.stopPropagation()
                              handleVerifyReport(report.id)
                            }}
                            className="bg-blue-600 hover:bg-blue-700 text-white text-xs"
                          >
                            <Shield className="mr-1 h-3 w-3" />
                            Verify
                          </Button>
                        )}
                        {report.status !== "resolved" && (
                          <Button
                            size="sm"
                            onClick={(e) => {
                              e.stopPropagation()
                              handleResolveReport(report.id)
                            }}
                            className="bg-green-600 hover:bg-green-700 text-white text-xs"
                          >
                            <CheckCircle className="mr-1 h-3 w-3" />
                            Resolve
                          </Button>
                        )}
                        <Button
                          size="sm"
                          variant="destructive"
                          onClick={(e) => {
                            e.stopPropagation()
                            if (confirm(`Are you sure you want to delete report ${report.id}?`)) {
                              handleDeleteReport(report.id)
                            }
                          }}
                          className="bg-red-600 hover:bg-red-700 text-white text-xs"
                        >
                          <X className="mr-1 h-3 w-3" />
                          Delete
                        </Button>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            </div>

            <div className="space-y-4">
              {selectedReport ? (
                <>
                  <div className="flex items-center justify-between">
                    <h3 className="font-semibold">Report Details</h3>
                    <Button variant="ghost" size="sm" onClick={() => setSelectedReport(null)}>
                      <X className="h-4 w-4" />
                    </Button>
                  </div>

                  <Card className="p-6 space-y-4">
                    <div className="space-y-2">
                      <div className="flex items-center space-x-2">
                        {getTypeIcon(selectedReport.type)}
                        <h4 className="text-lg font-semibold">{selectedReport.title}</h4>
                        {selectedReport.verified && (
                          <Badge className="bg-green-500/20 text-green-600 border-green-200">
                            <Shield className="h-3 w-3 mr-1" />
                            Verified
                          </Badge>
                        )}
                      </div>
                      <div className="flex items-center space-x-2">
                        <Badge className={getStatusColor(selectedReport.status)}>
                          {selectedReport.status.replace("-", " ")}
                          {selectedReport.status === "resolved" && <CheckCircle className="h-3 w-3 ml-1" />}
                        </Badge>
                        <Badge className={getPriorityColor(selectedReport.priority)}>
                          {selectedReport.priority} priority
                        </Badge>
                      </div>
                    </div>

                    {selectedReport.photo && (
                      <div>
                        <h5 className="font-medium mb-2">Photo Evidence</h5>
                        <img
                          src={selectedReport.photo || "/placeholder.svg"}
                          alt="Incident evidence"
                          className="w-full h-48 object-cover rounded-lg"
                        />
                      </div>
                    )}

                    <div>
                      <h5 className="font-medium mb-2">Description</h5>
                      <p className="text-sm text-muted-foreground">{selectedReport.description}</p>
                    </div>

                    <div>
                      <h5 className="font-medium mb-2">Location</h5>
                      <div className="flex items-center space-x-2 text-sm">
                        <MapPin className="h-4 w-4 text-primary" />
                        <span>{selectedReport.location.address}</span>
                      </div>
                    </div>

                    <div>
                      <h5 className="font-medium mb-2">Reporter Information</h5>
                      <div className="space-y-2 text-sm">
                        <div className="flex items-center space-x-2">
                          <User className="h-4 w-4" />
                          <span>{selectedReport.reporter.name}</span>
                          <Badge variant="outline">Level {selectedReport.reporter.level}</Badge>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Phone className="h-4 w-4" />
                          <span>{selectedReport.reporter.phone}</span>
                        </div>
                      </div>
                    </div>

                    {selectedReport.verified && (
                      <div className="bg-green-50 border border-green-200 rounded-lg p-3">
                        <div className="flex items-center space-x-2 text-green-700">
                          <Shield className="h-4 w-4" />
                          <span className="font-medium">Verified Report</span>
                        </div>
                        <div className="text-sm text-green-600 mt-1">
                          Verified by {selectedReport.verifiedBy} on {selectedReport.verifiedAt?.toLocaleDateString()}
                        </div>
                      </div>
                    )}

                    <div className="space-y-3 pt-4 border-t">
                      <h5 className="font-medium">Actions</h5>
                      <div className="flex gap-2 flex-wrap">
                        {!selectedReport.verified && (
                          <Button
                            onClick={() => handleVerifyReport(selectedReport.id)}
                            className="bg-blue-600 hover:bg-blue-700 text-white"
                          >
                            <Shield className="mr-2 h-4 w-4" />
                            Verify Report
                          </Button>
                        )}
                        {selectedReport.status !== "resolved" && (
                          <Button
                            onClick={() => handleResolveReport(selectedReport.id)}
                            className="bg-green-600 hover:bg-green-700 text-white"
                          >
                            <CheckCircle className="mr-2 h-4 w-4" />
                            Mark Resolved
                          </Button>
                        )}
                        <Button
                          onClick={() => handleDeleteReport(selectedReport.id)}
                          variant="destructive"
                          className="bg-red-600 hover:bg-red-700 text-white"
                        >
                          <X className="mr-2 h-4 w-4" />
                          Delete Report
                        </Button>
                      </div>
                    </div>

                    <div className="space-y-3 pt-4 border-t">
                      <h5 className="font-medium">Quick Actions</h5>
                      <div className="grid grid-cols-1 gap-3">
                        {!selectedReport.verified && (
                          <Button
                            onClick={() => handleVerifyReport(selectedReport.id)}
                            className="bg-blue-600 hover:bg-blue-700 text-white h-12 text-base font-medium"
                          >
                            <Shield className="mr-2 h-5 w-5" />
                            Verify This Report
                          </Button>
                        )}
                        {selectedReport.status !== "resolved" && (
                          <Button
                            onClick={() => handleResolveReport(selectedReport.id)}
                            className="bg-green-600 hover:bg-green-700 text-white h-12 text-base font-medium"
                          >
                            <CheckCircle className="mr-2 h-5 w-5" />
                            Mark as Resolved
                          </Button>
                        )}
                        <Button
                          onClick={() => {
                            if (
                              confirm(
                                `Are you sure you want to permanently delete report ${selectedReport.id}? This action cannot be undone.\n\nReport: ${selectedReport.title}`,
                              )
                            ) {
                              handleDeleteReport(selectedReport.id)
                            }
                          }}
                          variant="destructive"
                          className="bg-red-600 hover:bg-red-700 text-white h-12 text-base font-medium"
                        >
                          <X className="mr-2 h-5 w-5" />
                          Delete Report Permanently
                        </Button>
                      </div>
                    </div>

                    <div className="space-y-3 pt-4 border-t">
                      <h5 className="font-medium">Update Status</h5>
                      <div className="flex gap-2">
                        <Select value={newStatus} onValueChange={setNewStatus}>
                          <SelectTrigger className="flex-1">
                            <SelectValue placeholder="Change status..." />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="pending">Pending</SelectItem>
                            <SelectItem value="in-progress">In Progress</SelectItem>
                            <SelectItem value="resolved">Resolved</SelectItem>
                            <SelectItem value="closed">Closed</SelectItem>
                          </SelectContent>
                        </Select>
                        <Button onClick={handleStatusUpdate} disabled={!newStatus}>
                          Update
                        </Button>
                      </div>
                    </div>

                    <div className="space-y-3">
                      <h5 className="font-medium">Add Update</h5>
                      <Textarea
                        placeholder="Add a comment or update..."
                        value={newUpdate}
                        onChange={(e) => setNewUpdate(e.target.value)}
                        className="min-h-20"
                      />
                      <Button onClick={handleAddUpdate} disabled={!newUpdate.trim()} className="w-full">
                        <Send className="mr-2 h-4 w-4" />
                        Send Update
                      </Button>
                    </div>

                    <div className="space-y-3 pt-4 border-t">
                      <h5 className="font-medium">Updates History</h5>
                      <div className="space-y-3 max-h-48 overflow-y-auto">
                        {selectedReport.updates.map((update, index) => (
                          <div key={index} className="bg-muted/20 rounded-lg p-3">
                            <div className="flex items-center justify-between mb-1">
                              <span className="text-sm font-medium">{update.author}</span>
                              <span className="text-xs text-muted-foreground">{formatTimeAgo(update.timestamp)}</span>
                            </div>
                            <p className="text-sm text-muted-foreground">{update.message}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  </Card>
                </>
              ) : (
                <Card className="p-8 text-center">
                  <Eye className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="font-semibold mb-2">Select a Report</h3>
                  <p className="text-sm text-muted-foreground">
                    Choose a report from the list to view details and manage it
                  </p>
                </Card>
              )}
            </div>
          </div>
        </TabsContent>

        <TabsContent value="analytics" className="space-y-4">
          <Card className="p-6">
            <div className="flex items-center space-x-2 mb-4">
              <BarChart3 className="h-5 w-5 text-primary" />
              <h3 className="font-semibold">Analytics Dashboard</h3>
            </div>
            <div className="text-center py-8">
              <p className="text-muted-foreground">
                Analytics charts and reports would be implemented here with real data visualization
              </p>
            </div>
          </Card>
        </TabsContent>

        <TabsContent value="settings" className="space-y-4">
          <Card className="p-6">
            <h3 className="font-semibold mb-4">Dashboard Settings</h3>
            <div className="space-y-4">
              <div>
                <Label htmlFor="notifications">Email Notifications</Label>
                <Select defaultValue="all">
                  <SelectTrigger className="mt-1">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Reports</SelectItem>
                    <SelectItem value="high">High Priority Only</SelectItem>
                    <SelectItem value="none">None</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="auto-assign">Auto Assignment</Label>
                <Select defaultValue="enabled">
                  <SelectTrigger className="mt-1">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="enabled">Enabled</SelectItem>
                    <SelectItem value="disabled">Disabled</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
