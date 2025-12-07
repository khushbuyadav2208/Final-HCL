"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"
import { AdminSidebar } from "@/components/admin-sidebar"
import { Card } from "@/components/ui/card"
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts"

export default function AnalyticsPage() {
  const router = useRouter()

  useEffect(() => {
    const token = localStorage.getItem("authToken")
    if (!token) {
      router.push("/login")
      return
    }

    try {
      const decoded = JSON.parse(atob(token.split(".")[1]))
      if (decoded.role !== "admin") {
        router.push("/patient/dashboard")
        return
      }
    } catch {
      router.push("/login")
    }
  }, [router])

  const userGrowthData = [
    { month: "Jan", patients: 120, providers: 30, total: 150 },
    { month: "Feb", patients: 150, providers: 35, total: 185 },
    { month: "Mar", patients: 180, providers: 40, total: 220 },
    { month: "Apr", patients: 210, providers: 45, total: 255 },
    { month: "May", patients: 250, providers: 50, total: 300 },
    { month: "Jun", patients: 280, providers: 55, total: 335 },
  ]

  const goalsData = [
    { category: "Exercise", completed: 120, active: 80, abandoned: 20 },
    { category: "Nutrition", completed: 90, active: 110, abandoned: 30 },
    { category: "Sleep", completed: 85, active: 95, abandoned: 25 },
    { category: "Stress", completed: 75, active: 70, abandoned: 15 },
    { category: "Weight", completed: 110, active: 100, abandoned: 35 },
  ]

  return (
    <div className="flex h-screen bg-background">
      <AdminSidebar />

      <main className="flex-1 overflow-auto">
        <div className="p-8">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-foreground">Analytics</h1>
            <p className="text-muted-foreground mt-2">Platform usage and performance metrics</p>
          </div>

          <div className="grid gap-6">
            <Card className="p-6 border border-border">
              <h2 className="text-lg font-semibold mb-4 text-foreground">User Growth</h2>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={userGrowthData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                  <XAxis dataKey="month" stroke="#9ca3af" />
                  <YAxis stroke="#9ca3af" />
                  <Tooltip contentStyle={{ backgroundColor: "#1f2937", border: "none", borderRadius: "8px" }} />
                  <Legend />
                  <Line type="monotone" dataKey="patients" stroke="#3b82f6" strokeWidth={2} />
                  <Line type="monotone" dataKey="providers" stroke="#10b981" strokeWidth={2} />
                  <Line type="monotone" dataKey="total" stroke="#8b5cf6" strokeWidth={2} />
                </LineChart>
              </ResponsiveContainer>
            </Card>

            <Card className="p-6 border border-border">
              <h2 className="text-lg font-semibold mb-4 text-foreground">Goals by Category</h2>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={goalsData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                  <XAxis dataKey="category" stroke="#9ca3af" />
                  <YAxis stroke="#9ca3af" />
                  <Tooltip contentStyle={{ backgroundColor: "#1f2937", border: "none", borderRadius: "8px" }} />
                  <Legend />
                  <Bar dataKey="completed" stackId="a" fill="#10b981" />
                  <Bar dataKey="active" stackId="a" fill="#3b82f6" />
                  <Bar dataKey="abandoned" stackId="a" fill="#ef4444" />
                </BarChart>
              </ResponsiveContainer>
            </Card>

            <div className="grid md:grid-cols-3 gap-6">
              <Card className="p-6 border border-border">
                <h3 className="font-semibold text-foreground mb-2">Avg Goals per Patient</h3>
                <p className="text-3xl font-bold text-accent">2.4</p>
              </Card>
              <Card className="p-6 border border-border">
                <h3 className="font-semibold text-foreground mb-2">Goal Completion Rate</h3>
                <p className="text-3xl font-bold text-accent">64%</p>
              </Card>
              <Card className="p-6 border border-border">
                <h3 className="font-semibold text-foreground mb-2">Platform Engagement</h3>
                <p className="text-3xl font-bold text-accent">78%</p>
              </Card>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
