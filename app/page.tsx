"use client"

import { useRouter } from "next/navigation"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Heart, Zap, Target, Calendar, Users, BarChart3 } from "lucide-react"

export default function HomePage() {
  const router = useRouter()

  const handleGetStarted = () => {
    const token = localStorage.getItem("authToken")
    if (token) {
      try {
        // Decode the JWT to get the role
        const decoded = JSON.parse(atob(token.split(".")[1]))
        
        if (decoded.role === "patient") {
          router.push("/patient/dashboard")
        } else if (decoded.role === "provider") {
          router.push("/provider/dashboard")
        } else if (decoded.role === "admin") {
          router.push("/admin/dashboard")
        }
      } catch (error) {
        console.error("Error decoding token:", error)
        // If token is invalid, redirect to register
        router.push("/register")
      }
    } else {
      // No token, redirect to register
      router.push("/register")
    }
  }

  return (
    <main className="min-h-screen bg-background">
      {/* Navigation */}
      <nav className="border-b border-border bg-card">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Heart className="w-6 h-6 text-primary" />
            <span className="text-xl font-bold text-foreground">WellnessHub</span>
          </div>
          <div className="flex gap-4">
            <Link href="/login">
              <Button variant="outline">Login</Button>
            </Link>
            <Link href="/register">
              <Button>Sign Up</Button>
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="bg-gradient-to-br from-primary/10 to-secondary/10 py-20">
        <div className="max-w-6xl mx-auto px-4 text-center">
          <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-6">Take Control of Your Health</h1>
          <p className="text-lg text-muted-foreground mb-8 max-w-2xl mx-auto">
            Your personal wellness platform for tracking health goals, managing appointments, and achieving optimal
            wellbeing.
          </p>
          <div className="flex gap-4 justify-center flex-wrap">
            <Button size="lg" onClick={handleGetStarted}>
              Get Started
            </Button>
            <Button size="lg" variant="outline">
              Learn More
            </Button>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20 bg-background">
        <div className="max-w-6xl mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-16 text-foreground">Key Features</h2>
          <div className="grid md:grid-cols-3 gap-8">
            <Card className="p-6 border border-border">
              <Target className="w-10 h-10 text-accent mb-4" />
              <h3 className="text-xl font-semibold mb-2 text-foreground">Health Goals</h3>
              <p className="text-muted-foreground">
                Set and track personalized health goals with real-time progress monitoring.
              </p>
            </Card>
            <Card className="p-6 border border-border">
              <Calendar className="w-10 h-10 text-accent mb-4" />
              <h3 className="text-xl font-semibold mb-2 text-foreground">Appointments</h3>
              <p className="text-muted-foreground">
                Schedule and manage healthcare appointments with providers easily.
              </p>
            </Card>
            <Card className="p-6 border border-border">
              <BarChart3 className="w-10 h-10 text-accent mb-4" />
              <h3 className="text-xl font-semibold mb-2 text-foreground">Health Records</h3>
              <p className="text-muted-foreground">
                Access your medical history, test results, and health metrics in one place.
              </p>
            </Card>
            <Card className="p-6 border border-border">
              <Heart className="w-10 h-10 text-accent mb-4" />
              <h3 className="text-xl font-semibold mb-2 text-foreground">Preventive Care</h3>
              <p className="text-muted-foreground">
                Receive personalized preventive care reminders based on your profile.
              </p>
            </Card>
            <Card className="p-6 border border-border">
              <Users className="w-10 h-10 text-accent mb-4" />
              <h3 className="text-xl font-semibold mb-2 text-foreground">Provider Network</h3>
              <p className="text-muted-foreground">Connect with qualified healthcare providers in your area.</p>
            </Card>
            <Card className="p-6 border border-border">
              <Zap className="w-10 h-10 text-accent mb-4" />
              <h3 className="text-xl font-semibold mb-2 text-foreground">Smart Insights</h3>
              <p className="text-muted-foreground">Get AI-powered recommendations for better health outcomes.</p>
            </Card>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-card border-t border-border py-12">
        <div className="max-w-6xl mx-auto px-4 text-center text-muted-foreground">
          <p>&copy; 2025 WellnessHub. All rights reserved. Your health, our priority.</p>
        </div>
      </footer>
    </main>
  )
}
