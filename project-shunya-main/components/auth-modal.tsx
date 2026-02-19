"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { UserIcon, Shield, Mail, Lock, Phone, MapPin, Eye, EyeOff } from "lucide-react"

interface AuthModalProps {
  isOpen: boolean
  onClose: () => void
  onLogin: (user: any) => void
}

interface ProjectShunyaUser {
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

export function AuthModal({ isOpen, onClose, onLogin }: AuthModalProps) {
  const [isLogin, setIsLogin] = useState(true)
  const [showPassword, setShowPassword] = useState(false)
  const [userRole, setUserRole] = useState<"citizen" | "authority">("citizen")
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState("")
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    phone: "",
    location: "",
    department: "",
  })

  const validCredentials = {
    citizens: [
      {
        email: "citizen@demo.com",
        password: "citizen123",
        name: "John Citizen",
        phone: "+91 98765 43210",
        location: "Downtown Area",
      },
      {
        email: "user@test.com",
        password: "user123",
        name: "Jane User",
        phone: "+91 87654 32109",
        location: "Uptown District",
      },
    ],
    authorities: [
      {
        email: "admin@authority.com",
        password: "admin123",
        name: "Officer Smith",
        phone: "+91 99999 11111",
        department: "Traffic Control Unit",
      },
      {
        email: "authority@demo.com",
        password: "auth123",
        name: "Inspector Johnson",
        phone: "+91 88888 22222",
        department: "Police Department",
      },
    ],
  }

  const handleInputChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
    if (error) setError("")
  }

  const validateCredentials = (email: string, password: string, role: "citizen" | "authority") => {
    const credentials = role === "citizen" ? validCredentials.citizens : validCredentials.authorities
    return credentials.find((cred) => cred.email === email && cred.password === password)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError("")

    if (!formData.email || !formData.password) {
      setError("Email and password are required")
      setIsLoading(false)
      return
    }

    if (!isLogin && (!formData.name || !formData.phone)) {
      setError("Name and phone are required for signup")
      setIsLoading(false)
      return
    }

    await new Promise((resolve) => setTimeout(resolve, 1000))

    if (isLogin) {
      const validUser = validateCredentials(formData.email, formData.password, userRole)

      if (!validUser) {
        setError("Invalid email or password")
        setIsLoading(false)
        return
      }

      const user: ProjectShunyaUser = {
        id: `user_${Date.now()}`,
        name: validUser.name,
        email: validUser.email,
        phone: validUser.phone,
        role: userRole,
        ...(userRole === "citizen"
          ? {
              level: 2,
              points: 105,
              location: validUser.location,
            }
          : {
              department: validUser.department,
            }),
      }

      localStorage.setItem("project-shunya-user", JSON.stringify(user))
      onLogin(user)
    } else {
      const existingUser = [...validCredentials.citizens, ...validCredentials.authorities].find(
        (cred) => cred.email === formData.email,
      )

      if (existingUser) {
        setError("Email already exists. Please use a different email or sign in.")
        setIsLoading(false)
        return
      }

      const user: ProjectShunyaUser = {
        id: `user_${Date.now()}`,
        name: formData.name,
        email: formData.email,
        phone: formData.phone,
        role: userRole,
        ...(userRole === "citizen"
          ? {
              level: 1,
              points: 0,
              location: formData.location,
            }
          : {
              department: formData.department || "General Department",
            }),
      }

      if (userRole === "citizen") {
        validCredentials.citizens.push({
          email: formData.email,
          password: formData.password,
          name: formData.name,
          phone: formData.phone,
          location: formData.location,
        })
      } else {
        validCredentials.authorities.push({
          email: formData.email,
          password: formData.password,
          name: formData.name,
          phone: formData.phone,
          department: formData.department || "General Department",
        })
      }

      localStorage.setItem("project-shunya-user", JSON.stringify(user))
      onLogin(user)
    }

    setIsLoading(false)
    onClose()
  }

  const resetForm = () => {
    setFormData({
      name: "",
      email: "",
      password: "",
      phone: "",
      location: "",
      department: "",
    })
  }

  const switchMode = () => {
    setIsLogin(!isLogin)
    setError("")
    resetForm()
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-center">
            <div className="flex items-center justify-center space-x-2 mb-2">
              <div className="text-xl font-serif font-bold text-gradient">PROJECT</div>
              <div className="text-xl font-serif font-bold text-foreground bg-primary px-2 py-1 rounded">शून्य</div>
            </div>
            <p className="text-sm text-muted-foreground font-normal">Ground Level Reporting</p>
          </DialogTitle>
        </DialogHeader>

        <div className="bg-muted/20 p-3 rounded-lg text-xs space-y-1">
          <div className="font-medium">Demo Credentials:</div>
          <div>
            <strong>Citizen:</strong> citizen@demo.com / citizen123
          </div>
          <div>
            <strong>Authority:</strong> admin@authority.com / admin123
          </div>
        </div>

        <Tabs value={userRole} onValueChange={(value) => setUserRole(value as "citizen" | "authority")}>
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="citizen" className="flex items-center space-x-2">
              <UserIcon className="h-4 w-4" />
              <span>Citizen</span>
            </TabsTrigger>
            <TabsTrigger value="authority" className="flex items-center space-x-2">
              <Shield className="h-4 w-4" />
              <span>Authority</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="citizen" className="space-y-4">
            <Card className="p-4 bg-primary/5 border-primary/20">
              <div className="flex items-center space-x-2 text-sm">
                <UserIcon className="h-4 w-4 text-primary" />
                <span className="font-medium">Citizen Portal</span>
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                Report incidents, earn points, and help your community
              </p>
            </Card>
          </TabsContent>

          <TabsContent value="authority" className="space-y-4">
            <Card className="p-4 bg-accent/5 border-accent/20">
              <div className="flex items-center space-x-2 text-sm">
                <Shield className="h-4 w-4 text-accent" />
                <span className="font-medium">Authority Portal</span>
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                Manage reports, coordinate responses, and monitor incidents
              </p>
            </Card>
          </TabsContent>
        </Tabs>

        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="bg-destructive/10 border border-destructive/20 text-destructive text-sm p-3 rounded-lg">
              {error}
            </div>
          )}

          {!isLogin && (
            <div className="space-y-2">
              <Label htmlFor="name">Full Name</Label>
              <Input
                id="name"
                type="text"
                placeholder="Enter your full name"
                value={formData.name}
                onChange={(e) => handleInputChange("name", e.target.value)}
                required={!isLogin}
              />
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                id="email"
                type="email"
                placeholder="Enter your email"
                className="pl-10"
                value={formData.email}
                onChange={(e) => handleInputChange("email", e.target.value)}
                required
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="password">Password</Label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                id="password"
                type={showPassword ? "text" : "password"}
                placeholder="Enter your password"
                className="pl-10 pr-10"
                value={formData.password}
                onChange={(e) => handleInputChange("password", e.target.value)}
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-muted-foreground hover:text-foreground"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          {!isLogin && (
            <>
              <div className="space-y-2">
                <Label htmlFor="phone">Phone Number</Label>
                <div className="relative">
                  <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="phone"
                    type="tel"
                    placeholder="+91 98765 43210"
                    className="pl-10"
                    value={formData.phone}
                    onChange={(e) => handleInputChange("phone", e.target.value)}
                    required={!isLogin}
                  />
                </div>
              </div>

              {userRole === "citizen" ? (
                <div className="space-y-2">
                  <Label htmlFor="location">Location</Label>
                  <div className="relative">
                    <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="location"
                      type="text"
                      placeholder="Your area/locality"
                      className="pl-10"
                      value={formData.location}
                      onChange={(e) => handleInputChange("location", e.target.value)}
                    />
                  </div>
                </div>
              ) : (
                <div className="space-y-2">
                  <Label htmlFor="department">Department</Label>
                  <Select value={formData.department} onValueChange={(value) => handleInputChange("department", value)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select your department" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="traffic">Traffic Control Unit</SelectItem>
                      <SelectItem value="medical">Medical Emergency Services</SelectItem>
                      <SelectItem value="fire">Fire Department</SelectItem>
                      <SelectItem value="municipal">Municipal Corporation</SelectItem>
                      <SelectItem value="police">Police Department</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              )}
            </>
          )}

          <Button type="submit" className="w-full bg-primary hover:bg-primary/90" disabled={isLoading}>
            {isLoading ? (
              <div className="flex items-center space-x-2">
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                <span>{isLogin ? "Signing In..." : "Creating Account..."}</span>
              </div>
            ) : (
              <span>{isLogin ? "Sign In" : "Create Account"}</span>
            )}
          </Button>

          <div className="text-center">
            <button
              type="button"
              onClick={switchMode}
              className="text-sm text-primary hover:text-primary/80 transition-colors"
            >
              {isLogin ? "Don't have an account? Sign up" : "Already have an account? Sign in"}
            </button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
