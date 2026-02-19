"use client"

import { useState, useEffect } from "react"
import { AuthorityDashboard } from "@/components/authority-dashboard"
import { AuthModal } from "@/components/auth-modal"
import { UserMenu } from "@/components/user-menu"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Shield, LogIn } from "lucide-react"

interface User {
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

export default function AuthorityPage() {
  const [user, setUser] = useState<User | null>(null)
  const [showAuthModal, setShowAuthModal] = useState(false)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const savedUser = localStorage.getItem("project-shunya-user")
    if (savedUser) {
      try {
        const userData = JSON.parse(savedUser)
        if (userData.role === "authority") {
          setUser(userData)
          console.log("[shunya] Authority session restored:", userData.name)
        } else {
          console.log("[shunya] Non-authority user detected, showing auth modal")
          setShowAuthModal(true)
        }
      } catch (error) {
        console.error("[shunya] Failed to restore authority session:", error)
        localStorage.removeItem("project-shunya-user")
        setShowAuthModal(true)
      }
    } else {
      console.log("[shunya] No saved session, showing auth modal")
      setShowAuthModal(true)
    }
    setIsLoading(false)
  }, [])

  const handleLogin = (userData: User) => {
    if (userData.role !== "authority") {
      alert("Access denied. Authority credentials required.")
      return
    }
    setUser(userData)
    localStorage.setItem("project-shunya-user", JSON.stringify(userData))
    setShowAuthModal(false)
    console.log("[shunya] Authority logged in:", userData.name)
  }

  const handleLogout = () => {
    setUser(null)
    localStorage.removeItem("project-shunya-user")
    console.log("[shunya] Authority logged out")
    window.location.href = "/"
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background text-foreground flex items-center justify-center">
        <div className="text-center">
          <Shield className="h-12 w-12 text-accent mx-auto mb-4 animate-pulse" />
          <p className="text-muted-foreground">Loading Authority Portal...</p>
        </div>
      </div>
    )
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-background text-foreground flex items-center justify-center">
        <Card className="p-8 max-w-md w-full mx-4 text-center border-accent/20">
          <Shield className="h-16 w-16 text-accent mx-auto mb-4" />
          <h1 className="text-2xl font-serif font-bold mb-2">Authority Portal</h1>
          <p className="text-muted-foreground mb-6">
            Restricted access. Please sign in with your authority credentials.
          </p>
          <Button onClick={() => setShowAuthModal(true)} className="w-full bg-accent hover:bg-accent/90">
            <LogIn className="mr-2 h-4 w-4" />
            Authority Sign In
          </Button>
        </Card>

        <AuthModal isOpen={showAuthModal} onClose={() => (window.location.href = "/")} onLogin={handleLogin} />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Authority Header */}
      <header className="bg-card/80 backdrop-blur-sm border-b border-border/50 p-4 sticky top-0 z-50">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="text-2xl font-serif font-bold text-gradient">PROJECT</div>
            <div className="text-2xl font-serif font-bold text-foreground bg-primary px-3 py-1 rounded-lg shadow-sm">
              शून्य
            </div>
            <div className="text-sm text-muted-foreground ml-2 font-medium">Authority Portal</div>
          </div>

          <UserMenu user={user} onLogout={handleLogout} />
        </div>
      </header>

      {/* Main Dashboard */}
      <main className="p-6">
        <AuthorityDashboard />
      </main>
    </div>
  )
}
