"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { AdminSidebar } from "@/components/admin-sidebar"
import { Card } from "@/components/ui/card"
import { Users, Activity, Target, Zap } from "lucide-react"

export default function AdminDashboard() {
  const router = useRouter()
  const [stats, setStats] = useState<any>(null)
  const [loading, setLoading] = useState(true)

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
      return
    }

    fetchStats()
  }, [router])

  const fetchStats = async () => {
    try {
      const token = localStorage.getItem("authToken")
      const response = await fetch("/api/admin/stats", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })

      if (response.ok) {
        const data = await response.json()
        setStats(data)
      }
    } catch (error) {
      console.error("[v0] Error fetching stats:", error)
    } finally {
      setLoading(false)
    }
  }

  if (loading || !stats) return null

  return (
    <div className="flex h-screen bg-background">
      <AdminSidebar />

      <main className="flex-1 overflow-auto">
        <div className="p-8">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-foreground">Admin Dashboard</h1>
            <p className="text-muted-foreground mt-2">Platform overview and management</p>
          </div>

          <div className="grid md:grid-cols-4 gap-6 mb-8">
            <Card className="p-6 border border-border">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-muted-foreground text-sm">Total Users</p>
                  <p className="text-3xl font-bold text-foreground mt-2">{stats.totalUsers}</p>
                </div>
                <Users className="w-8 h-8 text-accent" />
              </div>
            </Card>

            <Card className="p-6 border border-border">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-muted-foreground text-sm">Patients</p>
                  <p className="text-3xl font-bold text-foreground mt-2">{stats.patients}</p>
                </div>
                <Activity className="w-8 h-8 text-accent" />
              </div>
            </Card>

            <Card className="p-6 border border-border">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-muted-foreground text-sm">Providers</p>
                  <p className="text-3xl font-bold text-foreground mt-2">{stats.providers}</p>
                </div>
                <Zap className="w-8 h-8 text-accent" />
              </div>
            </Card>

            <Card className="p-6 border border-border">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-muted-foreground text-sm">Active Goals</p>
                  <p className="text-3xl font-bold text-foreground mt-2">{stats.activeGoals}</p>
                </div>
                <Target className="w-8 h-8 text-accent" />
              </div>
            </Card>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            <Card className="p-6 border border-border">
              <h2 className="text-lg font-semibold mb-4 text-foreground">System Health</h2>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Database Status</span>
                  <span className="text-xs bg-green-500/20 text-green-700 px-2 py-1 rounded">Connected</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">API Status</span>
                  <span className="text-xs bg-green-500/20 text-green-700 px-2 py-1 rounded">Operational</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Auth Service</span>
                  <span className="text-xs bg-green-500/20 text-green-700 px-2 py-1 rounded">Active</span>
                </div>
              </div>
            </Card>

            <Card className="p-6 border border-border">
              <h2 className="text-lg font-semibold mb-4 text-foreground">Quick Actions</h2>
              <div className="space-y-2">
                <button className="w-full text-left text-sm px-3 py-2 hover:bg-muted rounded transition-colors text-foreground">
                  Generate System Report
                </button>
                <button className="w-full text-left text-sm px-3 py-2 hover:bg-muted rounded transition-colors text-foreground">
                  Backup Database
                </button>
                <button className="w-full text-left text-sm px-3 py-2 hover:bg-muted rounded transition-colors text-foreground">
                  Send System Alert
                </button>
              </div>
            </Card>
          </div>
        </div>
      </main>
    </div>
  )
}
