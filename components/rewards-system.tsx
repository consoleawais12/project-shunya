"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  Award,
  Trophy,
  Star,
  Target,
  Users,
  Gift,
  Medal,
  Crown,
  Shield,
  Zap,
  Heart,
  AlertTriangle,
  Wrench,
  TrendingUp,
  Calendar,
  CheckCircle,
} from "lucide-react"

interface Achievement {
  id: string
  title: string
  description: string
  icon: React.ComponentType<any>
  points: number
  progress: number
  maxProgress: number
  unlocked: boolean
  category: "reporting" | "community" | "special"
}

interface UserLevel {
  level: number
  title: string
  minPoints: number
  maxPoints: number
  benefits: string[]
  icon: React.ComponentType<any>
}

interface LeaderboardEntry {
  rank: number
  name: string
  points: number
  reports: number
  level: number
  isCurrentUser?: boolean
}

interface Reward {
  id: string
  title: string
  description: string
  cost: number
  category: "digital" | "physical" | "experience"
  available: boolean
  icon: React.ComponentType<any>
}

const mockAchievements: Achievement[] = [
  {
    id: "first-report",
    title: "First Reporter",
    description: "Submit your first incident report",
    icon: AlertTriangle,
    points: 10,
    progress: 1,
    maxProgress: 1,
    unlocked: true,
    category: "reporting",
  },
  {
    id: "photo-master",
    title: "Photo Master",
    description: "Submit 10 reports with photos",
    icon: Target,
    points: 50,
    progress: 7,
    maxProgress: 10,
    unlocked: false,
    category: "reporting",
  },
  {
    id: "community-hero",
    title: "Community Hero",
    description: "Earn 500 total points",
    icon: Shield,
    points: 100,
    progress: 105,
    maxProgress: 500,
    unlocked: false,
    category: "community",
  },
  {
    id: "streak-master",
    title: "Streak Master",
    description: "Report incidents for 7 consecutive days",
    icon: Zap,
    points: 75,
    progress: 3,
    maxProgress: 7,
    unlocked: false,
    category: "special",
  },
  {
    id: "medical-responder",
    title: "Medical Responder",
    description: "Report 5 medical emergencies",
    icon: Heart,
    points: 40,
    progress: 2,
    maxProgress: 5,
    unlocked: false,
    category: "reporting",
  },
  {
    id: "civic-champion",
    title: "Civic Champion",
    description: "Report 15 civil issues",
    icon: Wrench,
    points: 60,
    progress: 8,
    maxProgress: 15,
    unlocked: false,
    category: "reporting",
  },
]

const userLevels: UserLevel[] = [
  {
    level: 1,
    title: "New Reporter",
    minPoints: 0,
    maxPoints: 49,
    benefits: ["Basic reporting", "Community access"],
    icon: Star,
  },
  {
    level: 2,
    title: "Community Reporter",
    minPoints: 50,
    maxPoints: 149,
    benefits: ["Priority support", "Achievement badges", "Monthly newsletter"],
    icon: Award,
  },
  {
    level: 3,
    title: "Trusted Contributor",
    minPoints: 150,
    maxPoints: 299,
    benefits: ["Report verification", "Community events", "Special rewards"],
    icon: Medal,
  },
  {
    level: 4,
    title: "Community Guardian",
    minPoints: 300,
    maxPoints: 499,
    benefits: ["Authority contact", "Premium features", "Leadership board"],
    icon: Shield,
  },
  {
    level: 5,
    title: "Civic Champion",
    minPoints: 500,
    maxPoints: 999,
    benefits: ["Direct authority line", "Community recognition", "Exclusive events"],
    icon: Trophy,
  },
  {
    level: 6,
    title: "Community Leader",
    minPoints: 1000,
    maxPoints: Number.POSITIVE_INFINITY,
    benefits: ["All benefits", "Leadership council", "City recognition"],
    icon: Crown,
  },
]

const mockLeaderboard: LeaderboardEntry[] = [
  { rank: 1, name: "Rajesh Kumar", points: 1250, reports: 45, level: 6 },
  { rank: 2, name: "Priya Sharma", points: 980, reports: 38, level: 5 },
  { rank: 3, name: "Amit Singh", points: 875, reports: 32, level: 5 },
  { rank: 4, name: "Sneha Patel", points: 720, reports: 28, level: 4 },
  { rank: 5, name: "Vikram Gupta", points: 650, reports: 25, level: 4 },
  { rank: 42, name: "You", points: 105, reports: 17, level: 2, isCurrentUser: true },
]

const mockRewards: Reward[] = [
  {
    id: "coffee-voucher",
    title: "Coffee Shop Voucher",
    description: "₹200 voucher for local coffee shops",
    cost: 100,
    category: "physical",
    available: true,
    icon: Gift,
  },
  {
    id: "premium-badge",
    title: "Premium Reporter Badge",
    description: "Special digital badge for your profile",
    cost: 50,
    category: "digital",
    available: true,
    icon: Star,
  },
  {
    id: "city-tour",
    title: "City Safety Tour",
    description: "Guided tour of city safety initiatives",
    cost: 300,
    category: "experience",
    available: true,
    icon: Users,
  },
  {
    id: "authority-meet",
    title: "Meet Local Authorities",
    description: "Exclusive meeting with city officials",
    cost: 500,
    category: "experience",
    available: false,
    icon: Crown,
  },
]

interface RewardsSystemProps {
  userPoints: number
  userReports: number
}

export function RewardsSystem({ userPoints, userReports }: RewardsSystemProps) {
  const [selectedReward, setSelectedReward] = useState<Reward | null>(null)

  // Calculate current user level
  const currentLevel =
    userLevels.find((level) => userPoints >= level.minPoints && userPoints <= level.maxPoints) || userLevels[0]

  const nextLevel = userLevels.find((level) => level.minPoints > userPoints)
  const levelProgress = nextLevel
    ? ((userPoints - currentLevel.minPoints) / (nextLevel.minPoints - currentLevel.minPoints)) * 100
    : 100

  const getCategoryColor = (category: Achievement["category"]) => {
    switch (category) {
      case "reporting":
        return "bg-primary/20 text-primary"
      case "community":
        return "bg-accent/20 text-accent"
      case "special":
        return "bg-secondary/20 text-secondary"
    }
  }

  const handleRewardRedeem = (reward: Reward) => {
    if (userPoints >= reward.cost) {
      setSelectedReward(reward)
      // In a real app, this would process the redemption
      console.log("[shunya] Redeeming reward:", reward.title)
    }
  }

  return (
    <div className="space-y-6">
      {/* User Level Card */}
      <Card className="p-6 bg-gradient-to-br from-primary/10 to-accent/10 border-primary/20">
        <div className="flex items-center space-x-4 mb-4">
          <div className="bg-primary/20 rounded-full p-3">
            <currentLevel.icon className="h-8 w-8 text-primary" />
          </div>
          <div className="flex-1">
            <h3 className="text-xl font-bold">{currentLevel.title}</h3>
            <p className="text-sm text-muted-foreground">Level {currentLevel.level}</p>
          </div>
          <div className="text-right">
            <div className="text-2xl font-bold text-accent">{userPoints}</div>
            <div className="text-sm text-muted-foreground">Points</div>
          </div>
        </div>

        {nextLevel && (
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span>Progress to {nextLevel.title}</span>
              <span>{nextLevel.minPoints - userPoints} points needed</span>
            </div>
            <Progress value={levelProgress} className="h-2" />
          </div>
        )}
      </Card>

      <Tabs defaultValue="achievements" className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="achievements">Achievements</TabsTrigger>
          <TabsTrigger value="leaderboard">Leaderboard</TabsTrigger>
          <TabsTrigger value="rewards">Rewards</TabsTrigger>
          <TabsTrigger value="history">History</TabsTrigger>
        </TabsList>

        <TabsContent value="achievements" className="space-y-4">
          <div className="grid grid-cols-1 gap-4">
            {mockAchievements.map((achievement) => (
              <Card
                key={achievement.id}
                className={`p-4 ${achievement.unlocked ? "bg-green-500/10 border-green-500/20" : ""}`}
              >
                <div className="flex items-start space-x-4">
                  <div className={`rounded-full p-3 ${getCategoryColor(achievement.category)}`}>
                    <achievement.icon className="h-6 w-6" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center space-x-2 mb-1">
                      <h4 className="font-semibold">{achievement.title}</h4>
                      {achievement.unlocked && <CheckCircle className="h-4 w-4 text-green-600" />}
                    </div>
                    <p className="text-sm text-muted-foreground mb-2">{achievement.description}</p>

                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <Progress value={(achievement.progress / achievement.maxProgress) * 100} className="w-24 h-2" />
                        <span className="text-xs text-muted-foreground">
                          {achievement.progress}/{achievement.maxProgress}
                        </span>
                      </div>
                      <Badge variant="secondary" className="text-xs">
                        +{achievement.points} pts
                      </Badge>
                    </div>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="leaderboard" className="space-y-4">
          <Card className="p-4">
            <div className="flex items-center space-x-2 mb-4">
              <TrendingUp className="h-5 w-5 text-primary" />
              <h3 className="font-semibold">Community Leaderboard</h3>
            </div>

            <div className="space-y-3">
              {mockLeaderboard.map((entry) => (
                <div
                  key={entry.rank}
                  className={`flex items-center space-x-4 p-3 rounded-lg ${
                    entry.isCurrentUser ? "bg-primary/10 border border-primary/20" : "bg-muted/20"
                  }`}
                >
                  <div className="flex items-center space-x-2">
                    <div
                      className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${
                        entry.rank <= 3 ? "bg-accent text-accent-foreground" : "bg-muted text-muted-foreground"
                      }`}
                    >
                      {entry.rank <= 3 ? <Trophy className="h-4 w-4" /> : entry.rank}
                    </div>
                  </div>

                  <div className="flex-1">
                    <div className="font-medium">{entry.name}</div>
                    <div className="text-sm text-muted-foreground">
                      Level {entry.level} • {entry.reports} reports
                    </div>
                  </div>

                  <div className="text-right">
                    <div className="font-bold text-accent">{entry.points}</div>
                    <div className="text-xs text-muted-foreground">points</div>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </TabsContent>

        <TabsContent value="rewards" className="space-y-4">
          <div className="grid grid-cols-1 gap-4">
            {mockRewards.map((reward) => (
              <Card key={reward.id} className={`p-4 ${!reward.available ? "opacity-50" : ""}`}>
                <div className="flex items-start space-x-4">
                  <div className="bg-accent/20 rounded-full p-3">
                    <reward.icon className="h-6 w-6 text-accent" />
                  </div>
                  <div className="flex-1">
                    <h4 className="font-semibold mb-1">{reward.title}</h4>
                    <p className="text-sm text-muted-foreground mb-3">{reward.description}</p>

                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <Badge variant="outline" className="text-xs">
                          {reward.category}
                        </Badge>
                        <span className="text-sm font-semibold text-accent">{reward.cost} points</span>
                      </div>

                      <Button
                        size="sm"
                        disabled={userPoints < reward.cost || !reward.available}
                        onClick={() => handleRewardRedeem(reward)}
                        className="bg-primary hover:bg-primary/90"
                      >
                        {userPoints < reward.cost ? "Not enough points" : "Redeem"}
                      </Button>
                    </div>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="history" className="space-y-4">
          <Card className="p-4">
            <div className="flex items-center space-x-2 mb-4">
              <Calendar className="h-5 w-5 text-primary" />
              <h3 className="font-semibold">Points History</h3>
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between p-3 bg-green-500/10 rounded-lg">
                <div className="flex items-center space-x-3">
                  <div className="bg-green-500/20 rounded-full p-2">
                    <AlertTriangle className="h-4 w-4 text-green-600" />
                  </div>
                  <div>
                    <div className="font-medium">Incident Report Submitted</div>
                    <div className="text-sm text-muted-foreground">2 hours ago</div>
                  </div>
                </div>
                <div className="text-green-600 font-semibold">+20</div>
              </div>

              <div className="flex items-center justify-between p-3 bg-green-500/10 rounded-lg">
                <div className="flex items-center space-x-3">
                  <div className="bg-green-500/20 rounded-full p-2">
                    <CheckCircle className="h-4 w-4 text-green-600" />
                  </div>
                  <div>
                    <div className="font-medium">Achievement Unlocked</div>
                    <div className="text-sm text-muted-foreground">Yesterday</div>
                  </div>
                </div>
                <div className="text-green-600 font-semibold">+10</div>
              </div>

              <div className="flex items-center justify-between p-3 bg-red-500/10 rounded-lg">
                <div className="flex items-center space-x-3">
                  <div className="bg-red-500/20 rounded-full p-2">
                    <Gift className="h-4 w-4 text-red-600" />
                  </div>
                  <div>
                    <div className="font-medium">Reward Redeemed</div>
                    <div className="text-sm text-muted-foreground">3 days ago</div>
                  </div>
                </div>
                <div className="text-red-600 font-semibold">-50</div>
              </div>
            </div>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
