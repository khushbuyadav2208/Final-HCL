"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"
import { ProviderSidebar } from "@/components/provider-sidebar"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"

export default function ProviderRecordsPage() {
  const router = useRouter()

  useEffect(() => {
    const token = localStorage.getItem("authToken")
    if (!token) {
      router.push("/login")
    }
  }, [router])

  return (
    <div className="flex h-screen bg-background">
      <ProviderSidebar />

      <main className="flex-1 overflow-auto">
        <div className="p-8">
          <h1 className="text-3xl font-bold text-foreground">Medical Records</h1>
          <p className="text-muted-foreground mt-2">View and manage patient medical records</p>

          <Card className="p-12 border border-border text-center mt-8">
            <p className="text-muted-foreground mb-4">No records available</p>
            <Button>View Records</Button>
          </Card>
        </div>
      </main>
    </div>
  )
}
