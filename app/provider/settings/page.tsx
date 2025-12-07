"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"
import { ProviderSidebar } from "@/components/provider-sidebar"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

export default function ProviderSettingsPage() {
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
          <h1 className="text-3xl font-bold text-foreground">Settings</h1>
          <p className="text-muted-foreground mt-2">Manage your provider profile and preferences</p>

          <Card className="p-8 border border-border mt-8 max-w-2xl">
            <h2 className="text-lg font-semibold mb-6 text-foreground">Profile Information</h2>
            <div className="space-y-4">
              <div>
                <Label className="text-foreground">Specialty</Label>
                <Input className="mt-1" placeholder="e.g., General Practice" />
              </div>
              <div>
                <Label className="text-foreground">Phone</Label>
                <Input className="mt-1" placeholder="Your contact number" />
              </div>
              <div>
                <Label className="text-foreground">Office Address</Label>
                <Input className="mt-1" placeholder="Your office location" />
              </div>
              <Button className="mt-6">Save Changes</Button>
            </div>
          </Card>
        </div>
      </main>
    </div>
  )
}
