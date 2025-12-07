"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { PatientSidebar } from "@/components/patient-sidebar"
import { Card } from "@/components/ui/card"
import { Heart } from "lucide-react"

export default function PreventiveCarePage() {
  const router = useRouter()
  const [reminders, setReminders] = useState<any[]>([])

  useEffect(() => {
    const token = localStorage.getItem("authToken")
    if (!token) {
      router.push("/login")
    }
  }, [router])

  return (
    <div className="flex h-screen bg-background">
      <PatientSidebar />

      <main className="flex-1 overflow-auto">
        <div className="p-8">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Preventive Care</h1>
            <p className="text-muted-foreground mt-2">Recommended screenings and check-ups</p>
          </div>

          <div className="mt-8 grid gap-6">
            <Card className="p-6 border border-border">
              <div className="flex items-start gap-4">
                <Heart className="w-6 h-6 text-accent mt-1" />
                <div>
                  <h3 className="font-semibold text-foreground">Annual Physical</h3>
                  <p className="text-sm text-muted-foreground mt-1">Recommended annually for all adults</p>
                  <p className="text-xs text-muted-foreground mt-2">Status: Pending</p>
                </div>
              </div>
            </Card>

            <Card className="p-6 border border-border">
              <div className="flex items-start gap-4">
                <Heart className="w-6 h-6 text-accent mt-1" />
                <div>
                  <h3 className="font-semibold text-foreground">Blood Pressure Check</h3>
                  <p className="text-sm text-muted-foreground mt-1">Recommended every 2 years</p>
                  <p className="text-xs text-muted-foreground mt-2">Status: Pending</p>
                </div>
              </div>
            </Card>
          </div>
        </div>
      </main>
    </div>
  )
}
