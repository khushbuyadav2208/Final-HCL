"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { ProviderSidebar } from "@/components/provider-sidebar"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Calendar, Clock, Plus, Trash2 } from "lucide-react"
import type React from "react"

export default function AvailabilityPage() {
  const router = useRouter()
  const [slots, setSlots] = useState<any[]>([])
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState({
    date: "",
    startTime: "",
    endTime: "",
  })

  useEffect(() => {
    const token = localStorage.getItem("authToken")
    if (!token) {
      router.push("/login")
      return
    }

    const fetchAvailability = async () => {
      try {
        const response = await fetch("/api/availability", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        })

        if (response.ok) {
          const data = await response.json()
          setSlots(data)
        }
      } catch (error) {
        console.error("Error fetching availability:", error)
      }
    }

    fetchAvailability()
  }, [router])

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      const token = localStorage.getItem("authToken")
      const response = await fetch("/api/availability", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(formData),
      })

      if (response.ok) {
        const newSlot = await response.json()
        setSlots([newSlot, ...slots])
        setFormData({
          date: "",
          startTime: "",
          endTime: "",
        })
        setOpen(false)
      }
    } catch (error) {
      console.error("Error creating availability:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (slotId: string) => {
    try {
      const token = localStorage.getItem("authToken")
      const response = await fetch(`/api/availability/${slotId}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })

      if (response.ok) {
        setSlots(slots.filter((s) => s._id !== slotId))
      }
    } catch (error) {
      console.error("Error deleting slot:", error)
    }
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    })
  }

  const getDayName = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      weekday: "long",
    })
  }

  const groupedSlots = slots.reduce((acc: { [key: string]: any[] }, slot: any) => {
    const dateKey = slot.date
    if (!acc[dateKey]) {
      acc[dateKey] = []
    }
    acc[dateKey].push(slot)
    return acc
  }, {})

  const sortedDates = Object.keys(groupedSlots).sort()

  return (
    <div className="flex h-screen bg-background">
      <ProviderSidebar />

      <main className="flex-1 overflow-auto">
        <div className="p-8">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-3xl font-bold text-foreground">My Availability</h1>
              <p className="text-muted-foreground mt-2">Manage your appointment slots</p>
            </div>
            <Dialog open={open} onOpenChange={setOpen}>
              <DialogTrigger asChild>
                <Button className="gap-2">
                  <Plus className="w-4 h-4" />
                  Add Availability
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Add Availability Slot</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <Label htmlFor="date">Date</Label>
                    <Input
                      id="date"
                      name="date"
                      type="date"
                      value={formData.date}
                      onChange={handleInputChange}
                      required
                      className="mt-1"
                    />
                  </div>

                  <div>
                    <Label htmlFor="startTime">Start Time</Label>
                    <Input
                      id="startTime"
                      name="startTime"
                      type="time"
                      value={formData.startTime}
                      onChange={handleInputChange}
                      required
                      className="mt-1"
                    />
                  </div>

                  <div>
                    <Label htmlFor="endTime">End Time</Label>
                    <Input
                      id="endTime"
                      name="endTime"
                      type="time"
                      value={formData.endTime}
                      onChange={handleInputChange}
                      required
                      className="mt-1"
                    />
                  </div>

                  <Button type="submit" disabled={loading} className="w-full">
                    {loading ? "Adding..." : "Add Slot"}
                  </Button>
                </form>
              </DialogContent>
            </Dialog>
          </div>

          <div className="grid gap-6">
            {slots.length === 0 ? (
              <Card className="p-12 border border-border text-center">
                <p className="text-muted-foreground mb-4">No availability slots posted yet</p>
                <Dialog open={open} onOpenChange={setOpen}>
                  <DialogTrigger asChild>
                    <Button>Add Your First Slot</Button>
                  </DialogTrigger>
                </Dialog>
              </Card>
            ) : (
              sortedDates.map((dateKey) => (
                <div key={dateKey} className="space-y-3">
                  <div className="flex items-center gap-3 mb-4">
                    <Calendar className="w-5 h-5 text-accent" />
                    <div>
                      <h2 className="text-lg font-semibold text-foreground">{getDayName(dateKey)}</h2>
                      <p className="text-sm text-muted-foreground">{formatDate(dateKey)}</p>
                    </div>
                  </div>
                  <div className="grid gap-3">
                    {groupedSlots[dateKey].map((slot) => (
                      <Card key={slot._id} className="p-4 border border-border">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-4 flex-1">
                            <div className="flex items-center gap-2">
                              <Clock className="w-4 h-4 text-accent" />
                              <span className="font-medium text-foreground">
                                {slot.startTime} - {slot.endTime}
                              </span>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <span
                              className={`inline-block px-3 py-1 text-sm rounded-full ${
                                slot.bookedBy
                                  ? "bg-green-100 text-green-700"
                                  : "bg-accent/20 text-accent"
                              }`}
                            >
                              {slot.bookedBy ? "Booked" : "Available"}
                            </span>
                            {!slot.bookedBy && (
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => handleDelete(slot._id)}
                                className="text-destructive hover:text-destructive"
                              >
                                <Trash2 className="w-4 h-4" />
                              </Button>
                            )}
                          </div>
                        </div>
                      </Card>
                    ))}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </main>
    </div>
  )
}
