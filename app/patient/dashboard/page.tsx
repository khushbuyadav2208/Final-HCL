"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { PatientSidebar } from "@/components/patient-sidebar"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { BarChart3, Target, Calendar, Heart } from "lucide-react"

export default function PatientDashboard() {
  const router = useRouter()
  const [user, setUser] = useState<any>(null)
  const [goals, setGoals] = useState<any[]>([])
  const [appointments, setAppointments] = useState<any[]>([])
  const [records, setRecords] = useState<any[]>([])

  useEffect(() => {
    const token = localStorage.getItem("authToken")
    if (!token) {
      router.push("/login")
      return
    }

    try {
      const decoded = JSON.parse(atob(token.split(".")[1]))
      setUser(decoded)
    } catch {
      router.push("/login")
      return
    }

    const fetchGoals = async () => {
      try {
        const response = await fetch("/api/goals", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        })

        if (response.ok) {
          const data = await response.json()
          setGoals(data)
        }
      } catch (error) {
        console.error("Error fetching goals:", error)
      }
    }

    const fetchAppointments = async () => {
      try {
        const response = await fetch("/api/appointments", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        })

        if (response.ok) {
          const data = await response.json()
          setAppointments(data)
        }
      } catch (error) {
        console.error("Error fetching appointments:", error)
      }
    }

    const fetchRecords = async () => {
      try {
        const response = await fetch("/api/records", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        })

        if (response.ok) {
          const data = await response.json()
          setRecords(data)
        }
      } catch (error) {
        console.error("Error fetching records:", error)
      }
    }

    fetchGoals()
    fetchAppointments()
    fetchRecords()
  }, [router])

  if (!user) return null

  return (
    <div className="flex h-screen bg-background">
      <PatientSidebar />

      <main className="flex-1 overflow-auto">
        <div className="p-8">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-foreground">Welcome back, {user.email?.split("@")[0]}!</h1>
            <p className="text-muted-foreground mt-2">Here's your health overview</p>
          </div>

          <div className="grid md:grid-cols-4 gap-6 mb-8">
            <Card className="p-6 border border-border">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-muted-foreground text-sm">Active Goals</p>
                  <p className="text-2xl font-bold text-foreground mt-2">{goals.filter((g) => g.status === "active").length}</p>
                </div>
                <Target className="w-8 h-8 text-accent" />
              </div>
            </Card>

            <Card className="p-6 border border-border">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-muted-foreground text-sm">Upcoming Appointments</p>
                  <p className="text-2xl font-bold text-foreground mt-2">{appointments.length}</p>
                </div>
                <Calendar className="w-8 h-8 text-accent" />
              </div>
            </Card>

            <Card className="p-6 border border-border">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-muted-foreground text-sm">Health Records</p>
                  <p className="text-2xl font-bold text-foreground mt-2">{records.length}</p>
                </div>
                <BarChart3 className="w-8 h-8 text-accent" />
              </div>
            </Card>

            <Card className="p-6 border border-border">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-muted-foreground text-sm">Wellness Score</p>
                  <p className="text-2xl font-bold text-foreground mt-2">--</p>
                </div>
                <Heart className="w-8 h-8 text-accent" />
              </div>
            </Card>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            <Card className="p-6 border border-border">
              <h2 className="text-lg font-semibold mb-4 text-foreground">Quick Actions</h2>
              <div className="space-y-2">
                <Button
                  className="w-full justify-start bg-transparent"
                  variant="outline"
                  onClick={() => router.push("/patient/goals")}
                >
                  Create New Health Goal
                </Button>
                <Button
                  className="w-full justify-start bg-transparent"
                  variant="outline"
                  onClick={() => router.push("/patient/appointments")}
                >
                  Schedule Appointment
                </Button>
                <Button
                  className="w-full justify-start bg-transparent"
                  variant="outline"
                  onClick={() => router.push("/patient/records")}
                >
                  Upload Health Record
                </Button>
              </div>
            </Card>

            <Card className="p-6 border border-border">
              <h2 className="text-lg font-semibold mb-4 text-foreground">Recent Activity</h2>
              <p className="text-muted-foreground text-sm">
                No recent activity yet. Get started by setting a health goal!
              </p>
            </Card>
          </div>
        </div>
      </main>
    </div>
  )
}
