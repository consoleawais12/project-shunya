"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Shield, Award, MapPin, Phone, Mail, LogOut, Settings, Edit } from "lucide-react"

interface UserMenuProps {
  user: {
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
  onLogout: () => void
}

export function UserMenu({ user, onLogout }: UserMenuProps) {
  const [showProfile, setShowProfile] = useState(false)

  return (
    <>
      <div className="flex items-center space-x-3">
        <Button variant="ghost" size="sm" onClick={() => setShowProfile(true)} className="flex items-center space-x-2">
          <div className={`p-2 rounded-full ${user.role === "citizen" ? "bg-primary/20" : "bg-accent/20"}`}>
            {user.role === "citizen" ? (
              <svg
                className="h-4 w-4 text-primary"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
                <circle cx="12" cy="7" r="4"></circle>
              </svg>
            ) : (
              <Shield className="h-4 w-4 text-accent" />
            )}
          </div>
          <div className="text-left hidden md:block">
            <div className="text-sm font-medium">{user.name}</div>
            <div className="text-xs text-muted-foreground capitalize">{user.role}</div>
          </div>
        </Button>

        {user.role === "citizen" && user.points && (
          <div className="flex items-center space-x-2 text-sm bg-accent/10 px-3 py-1.5 rounded-lg">
            <Award className="h-4 w-4 text-accent" />
            <span className="text-accent font-semibold">{user.points} pts</span>
          </div>
        )}

        <Button variant="ghost" size="sm" onClick={onLogout}>
          <LogOut className="h-4 w-4" />
        </Button>
      </div>

      <Dialog open={showProfile} onOpenChange={setShowProfile}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>User Profile</DialogTitle>
          </DialogHeader>

          <div className="space-y-6">
            {/* Profile Header */}
            <div className="text-center">
              <div
                className={`w-16 h-16 rounded-full mx-auto mb-3 flex items-center justify-center ${
                  user.role === "citizen" ? "bg-primary/20" : "bg-accent/20"
                }`}
              >
                {user.role === "citizen" ? (
                  <svg
                    className="h-8 w-8 text-primary"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
                    <circle cx="12" cy="7" r="4"></circle>
                  </svg>
                ) : (
                  <Shield className="h-8 w-8 text-accent" />
                )}
              </div>
              <h3 className="font-serif font-semibold text-lg">{user.name}</h3>
              <div className="flex items-center justify-center space-x-2 mt-2">
                <Badge variant={user.role === "citizen" ? "default" : "secondary"} className="capitalize">
                  {user.role}
                </Badge>
                {user.role === "citizen" && user.level && <Badge variant="outline">Level {user.level}</Badge>}
              </div>
            </div>

            {/* Profile Details */}
            <Card className="p-4 space-y-3">
              <div className="flex items-center space-x-3">
                <Mail className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm">{user.email}</span>
              </div>

              <div className="flex items-center space-x-3">
                <Phone className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm">{user.phone}</span>
              </div>

              {user.role === "citizen" ? (
                <>
                  {user.location && (
                    <div className="flex items-center space-x-3">
                      <MapPin className="h-4 w-4 text-muted-foreground" />
                      <span className="text-sm">{user.location}</span>
                    </div>
                  )}
                  {user.points && (
                    <div className="flex items-center space-x-3">
                      <Award className="h-4 w-4 text-muted-foreground" />
                      <span className="text-sm">{user.points} Community Points</span>
                    </div>
                  )}
                </>
              ) : (
                user.department && (
                  <div className="flex items-center space-x-3">
                    <Shield className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm">{user.department}</span>
                  </div>
                )
              )}
            </Card>

            {/* Action Buttons */}
            <div className="flex gap-2">
              <Button variant="outline" className="flex-1 bg-transparent">
                <Edit className="mr-2 h-4 w-4" />
                Edit Profile
              </Button>
              <Button variant="outline" className="flex-1 bg-transparent">
                <Settings className="mr-2 h-4 w-4" />
                Settings
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  )
}
