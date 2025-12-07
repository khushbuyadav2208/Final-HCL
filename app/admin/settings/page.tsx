"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"
import { AdminSidebar } from "@/components/admin-sidebar"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"

export default function AdminSettingsPage() {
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

  return (
    <div className="flex h-screen bg-background">
      <AdminSidebar />

      <main className="flex-1 overflow-auto">
        <div className="p-8">
          <h1 className="text-3xl font-bold text-foreground">Settings</h1>
          <p className="text-muted-foreground mt-2">Configure platform settings and preferences</p>

          <div className="grid gap-8 mt-8 max-w-2xl">
            <Card className="p-6 border border-border">
              <h2 className="text-lg font-semibold mb-6 text-foreground">Platform Configuration</h2>
              <div className="space-y-4">
                <div>
                  <Label className="text-foreground">Platform Name</Label>
                  <Input className="mt-1" defaultValue="WellnessHub" />
                </div>
                <div>
                  <Label className="text-foreground">Support Email</Label>
                  <Input className="mt-1" type="email" defaultValue="support@wellnesshub.com" />
                </div>
                <div>
                  <Label className="text-foreground">Max File Upload Size (MB)</Label>
                  <Input className="mt-1" type="number" defaultValue="50" />
                </div>
              </div>
            </Card>

            <Card className="p-6 border border-border">
              <h2 className="text-lg font-semibold mb-6 text-foreground">Email Notifications</h2>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <Label className="text-foreground">Send Daily Digest</Label>
                  <Switch defaultChecked />
                </div>
                <div className="flex items-center justify-between">
                  <Label className="text-foreground">Alert on High Activity</Label>
                  <Switch defaultChecked />
                </div>
                <div className="flex items-center justify-between">
                  <Label className="text-foreground">Weekly Report</Label>
                  <Switch defaultChecked />
                </div>
              </div>
            </Card>

            <Card className="p-6 border border-border">
              <h2 className="text-lg font-semibold mb-6 text-foreground">Security</h2>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <Label className="text-foreground">Require 2FA for Admins</Label>
                  <Switch defaultChecked />
                </div>
                <div className="flex items-center justify-between">
                  <Label className="text-foreground">IP Whitelisting</Label>
                  <Switch />
                </div>
                <div className="flex items-center justify-between">
                  <Label className="text-foreground">Audit Logging</Label>
                  <Switch defaultChecked />
                </div>
              </div>
            </Card>

            <div className="flex gap-4">
              <Button>Save Settings</Button>
              <Button variant="outline">Reset to Defaults</Button>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
