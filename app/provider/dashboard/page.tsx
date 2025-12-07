"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { ProviderSidebar } from "@/components/provider-sidebar"
import { Card } from "@/components/ui/card"
import { Users, Calendar, FileText, TrendingUp } from "lucide-react"

export default function ProviderDashboard() {
  const router = useRouter()
  const [user, setUser] = useState<any>(null)

  useEffect(() => {
    const token = localStorage.getItem("authToken")
    if (!token) {
      router.push("/login")
      return
    }

    try {
      const decoded = JSON.parse(atob(token.split(".")[1]))
      if (decoded.role !== "provider") {
        router.push("/patient/dashboard")
        return
      }
      setUser(decoded)
    } catch {
      router.push("/login")
    }
  }, [router])

  if (!user) return null

  return (
    <div className="flex h-screen bg-background">
      <ProviderSidebar />

      <main className="flex-1 overflow-auto">
        <div className="p-8">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-foreground">Welcome back, Dr. {user.email?.split("@")[0]}!</h1>
            <p className="text-muted-foreground mt-2">Provider Dashboard Overview</p>
          </div>

          <div className="grid md:grid-cols-4 gap-6 mb-8">
            <Card className="p-6 border border-border">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-muted-foreground text-sm">Total Patients</p>
                  <p className="text-2xl font-bold text-foreground mt-2">0</p>
                </div>
                <Users className="w-8 h-8 text-accent" />
              </div>
            </Card>

            <Card className="p-6 border border-border">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-muted-foreground text-sm">Today's Appointments</p>
                  <p className="text-2xl font-bold text-foreground mt-2">0</p>
                </div>
                <Calendar className="w-8 h-8 text-accent" />
              </div>
            </Card>

            <Card className="p-6 border border-border">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-muted-foreground text-sm">Records Reviewed</p>
                  <p className="text-2xl font-bold text-foreground mt-2">0</p>
                </div>
                <FileText className="w-8 h-8 text-accent" />
              </div>
            </Card>

            <Card className="p-6 border border-border">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-muted-foreground text-sm">Patient Improvement</p>
                  <p className="text-2xl font-bold text-foreground mt-2">--</p>
                </div>
                <TrendingUp className="w-8 h-8 text-accent" />
              </div>
            </Card>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            <Card className="p-6 border border-border">
              <h2 className="text-lg font-semibold mb-4 text-foreground">Recent Patient Updates</h2>
              <p className="text-muted-foreground text-sm">No recent updates available</p>
            </Card>

            <Card className="p-6 border border-border">
              <h2 className="text-lg font-semibold mb-4 text-foreground">Upcoming Appointments</h2>
              <p className="text-muted-foreground text-sm">No appointments scheduled</p>
            </Card>
          </div>
        </div>
      </main>
    </div>
  )
}
