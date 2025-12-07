"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { ProviderSidebar } from "@/components/provider-sidebar"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Calendar, Clock, DollarSign, Stethoscope, Plus, Trash2, Edit2 } from "lucide-react"
import type React from "react"

export default function DoctorAppointmentsPage() {
  const router = useRouter()
  const [services, setServices] = useState<any[]>([])
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [formData, setFormData] = useState({
    appointmentType: "",
    speciality: "",
    duration: "30",
    cost: "",
    description: "",
    maxSlots: "5",
    date: "",
  })
  const [availability, setAvailability] = useState<Array<{ date: string; startTime: string; endTime: string; isAvailable: boolean }>>([])
  const [newSlot, setNewSlot] = useState({ date: "", startTime: "", endTime: "" })

  useEffect(() => {
    const token = localStorage.getItem("authToken")
    if (!token) {
      router.push("/login")
      return
    }

    const fetchServices = async () => {
      try {
        const response = await fetch("/api/doctor-services", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        })

        if (response.ok) {
          const data = await response.json()
          setServices(data)
        }
      } catch (error) {
        console.error("Error fetching services:", error)
      }
    }

    fetchServices()
  }, [router])

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  const resetForm = () => {
    setFormData({
      appointmentType: "",
      speciality: "",
      duration: "30",
      cost: "",
      description: "",
      maxSlots: "5",
      date: "",
    })
    setAvailability([])
    setNewSlot({ date: "", startTime: "", endTime: "" })
    setEditingId(null)
  }

  const handleOpenChange = (newOpen: boolean) => {
    if (!newOpen) {
      resetForm()
    }
    setOpen(newOpen)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      const token = localStorage.getItem("authToken")

      const serviceData = {
        ...formData,
        availability: availability.map(slot => ({
          ...slot,
          isAvailable: true,
        })),
      }

      if (editingId) {
        // Update existing service
        const response = await fetch(`/api/doctor-services/${editingId}`, {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(serviceData),
        })

        if (response.ok) {
          const updatedService = await response.json()
          setServices(services.map((s) => (s._id === editingId ? updatedService : s)))
          resetForm()
          setOpen(false)
        }
      } else {
        // Create new service
        const response = await fetch("/api/doctor-services", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(serviceData),
        })

        if (response.ok) {
          const newService = await response.json()
          setServices([newService, ...services])
          resetForm()
          setOpen(false)
        }
      }
    } catch (error) {
      console.error("Error saving service:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleEdit = (service: any) => {
    setFormData({
      appointmentType: service.appointmentType,
      speciality: service.speciality,
      duration: service.duration?.toString() || "30",
      cost: service.cost?.toString() || "",
      description: service.description,
      maxSlots: service.maxSlots?.toString() || "5",
      date: service.date || "",
    })
    setAvailability(service.availability || [])
    setEditingId(service._id)
    setOpen(true)
  }

  const handleAddAvailability = () => {
    if (newSlot.date && newSlot.startTime && newSlot.endTime) {
      setAvailability([...availability, { ...newSlot, isAvailable: true }])
      setNewSlot({ date: "", startTime: "", endTime: "" })
    }
  }

  const handleRemoveAvailability = (index: number) => {
    setAvailability(availability.filter((_, i) => i !== index))
  }

  const handleDelete = async (serviceId: string) => {
    try {
      const token = localStorage.getItem("authToken")
      const response = await fetch(`/api/doctor-services/${serviceId}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })

      if (response.ok) {
        setServices(services.filter((s) => s._id !== serviceId))
      }
    } catch (error) {
      console.error("Error deleting service:", error)
    }
  }

  return (
    <div className="flex h-screen bg-background">
      <ProviderSidebar />

      <main className="flex-1 overflow-auto">
        <div className="p-8">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-3xl font-bold text-foreground">My Appointments</h1>
              <p className="text-muted-foreground mt-2">Manage your appointment services and pricing</p>
            </div>
            <Dialog open={open} onOpenChange={handleOpenChange}>
              <DialogTrigger asChild>
                <Button className="gap-2">
                  <Plus className="w-4 h-4" />
                  Add Appointment Service
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-md">
                <DialogHeader>
                  <DialogTitle>{editingId ? "Edit Service" : "Create Appointment Service"}</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <Label htmlFor="appointmentType">Appointment Type</Label>
                    <Input
                      id="appointmentType"
                      name="appointmentType"
                      value={formData.appointmentType}
                      onChange={handleInputChange}
                      required
                      className="mt-1"
                      placeholder="e.g., General Consultation"
                    />
                  </div>

                  <div>
                    <Label htmlFor="speciality">Speciality</Label>
                    <select
                      id="speciality"
                      name="speciality"
                      value={formData.speciality}
                      onChange={handleInputChange}
                      required
                      className="w-full mt-1 px-3 py-2 border border-border rounded bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-accent"
                    >
                      <option value="">Select Speciality</option>
                      <option value="cardiology">Cardiology</option>
                      <option value="dermatology">Dermatology</option>
                      <option value="orthopedics">Orthopedics</option>
                      <option value="neurology">Neurology</option>
                      <option value="pediatrics">Pediatrics</option>
                      <option value="psychiatry">Psychiatry</option>
                      <option value="dentistry">Dentistry</option>
                      <option value="general">General Medicine</option>
                      <option value="other">Other</option>
                    </select>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="duration">Duration (minutes)</Label>
                      <Input
                        id="duration"
                        name="duration"
                        type="number"
                        min="15"
                        step="15"
                        value={formData.duration}
                        onChange={handleInputChange}
                        className="mt-1"
                      />
                    </div>
                    <div>
                      <Label htmlFor="cost">Cost ($)</Label>
                      <Input
                        id="cost"
                        name="cost"
                        type="number"
                        min="0"
                        step="0.01"
                        value={formData.cost}
                        onChange={handleInputChange}
                        required
                        className="mt-1"
                        placeholder="0.00"
                      />
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="maxSlots">Max Slots per Day</Label>
                    <Input
                      id="maxSlots"
                      name="maxSlots"
                      type="number"
                      min="1"
                      value={formData.maxSlots}
                      onChange={handleInputChange}
                      className="mt-1"
                    />
                  </div>

                  <div>
                    <Label htmlFor="description">Description</Label>
                    <Input
                      id="description"
                      name="description"
                      value={formData.description}
                      onChange={handleInputChange}
                      className="mt-1"
                      placeholder="Brief description of this service"
                    />
                  </div>

                  <div>
                    <Label htmlFor="date">Service Date</Label>
                    <Input
                      id="date"
                      name="date"
                      type="date"
                      value={formData.date}
                      onChange={handleInputChange}
                      className="mt-1"
                    />
                  </div>

                  <div className="border-t pt-4 space-y-4">
                    <div>
                      <Label className="text-base font-semibold">Availability Slots</Label>
                      <p className="text-sm text-muted-foreground mb-3">Add time slots when this service is available</p>
                    </div>

                    <div className="grid grid-cols-3 gap-2">
                      <Input
                        type="date"
                        placeholder="Date"
                        value={newSlot.date}
                        onChange={(e) => setNewSlot({ ...newSlot, date: e.target.value })}
                      />
                      <Input
                        type="time"
                        placeholder="Start Time"
                        value={newSlot.startTime}
                        onChange={(e) => setNewSlot({ ...newSlot, startTime: e.target.value })}
                      />
                      <div className="flex gap-2">
                        <Input
                          type="time"
                          placeholder="End Time"
                          value={newSlot.endTime}
                          onChange={(e) => setNewSlot({ ...newSlot, endTime: e.target.value })}
                        />
                        <Button type="button" onClick={handleAddAvailability} size="sm">
                          Add
                        </Button>
                      </div>
                    </div>

                    {availability.length > 0 && (
                      <div className="space-y-2 max-h-40 overflow-y-auto">
                        {availability.map((slot, index) => (
                          <div key={index} className="flex items-center justify-between p-2 bg-accent/10 rounded text-sm">
                            <span>
                              {new Date(slot.date).toLocaleDateString()} - {slot.startTime} to {slot.endTime}
                            </span>
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              onClick={() => handleRemoveAvailability(index)}
                              className="text-destructive hover:text-destructive"
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="flex gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => handleOpenChange(false)}
                      className="flex-1"
                    >
                      Cancel
                    </Button>
                    <Button type="submit" disabled={loading} className="flex-1">
                      {loading ? "Saving..." : editingId ? "Update" : "Create"}
                    </Button>
                  </div>
                </form>
              </DialogContent>
            </Dialog>
          </div>

          <div className="grid gap-6">
            {services.length === 0 ? (
              <Card className="p-12 border border-border text-center">
                <p className="text-muted-foreground mb-4">No appointment services yet</p>
                <Dialog open={open} onOpenChange={handleOpenChange}>
                  <DialogTrigger asChild>
                    <Button>Create Your First Service</Button>
                  </DialogTrigger>
                </Dialog>
              </Card>
            ) : (
              services.map((service) => (
                <Card key={service._id} className="p-6 border border-border">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex-1">
                      <h3 className="text-lg font-semibold text-foreground flex items-center gap-2 mb-2">
                        <Stethoscope className="w-5 h-5 text-accent" />
                        {service.appointmentType}
                      </h3>
                      <span className="inline-block px-2 py-1 bg-accent/20 text-accent text-xs rounded mb-3">
                        {service.speciality}
                      </span>
                    </div>
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleEdit(service)}
                      >
                        <Edit2 className="w-4 h-4" />
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleDelete(service._id)}
                        className="text-destructive hover:text-destructive"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>

                  {service.description && (
                    <p className="text-sm text-muted-foreground mb-4">{service.description}</p>
                  )}

                  <div className="grid grid-cols-3 gap-4">
                    <div className="bg-accent/10 p-3 rounded">
                      <div className="flex items-center gap-2 text-muted-foreground text-sm mb-1">
                        <Clock className="w-4 h-4" />
                        Duration
                      </div>
                      <p className="text-lg font-semibold text-foreground">{service.duration} min</p>
                    </div>
                    <div className="bg-accent/10 p-3 rounded">
                      <div className="flex items-center gap-2 text-muted-foreground text-sm mb-1">
                        <DollarSign className="w-4 h-4" />
                        Cost
                      </div>
                      <p className="text-lg font-semibold text-foreground">${parseFloat(service.cost).toFixed(2)}</p>
                    </div>
                    <div className="bg-accent/10 p-3 rounded">
                      <div className="flex items-center gap-2 text-muted-foreground text-sm mb-1">
                        <Calendar className="w-4 h-4" />
                        Max Slots
                      </div>
                      <p className="text-lg font-semibold text-foreground">{service.maxSlots}</p>
                    </div>
                  </div>

                  {service.availability && service.availability.length > 0 && (
                    <div className="mt-4 pt-4 border-t border-border">
                      <p className="text-sm font-medium text-foreground mb-2">Availability Slots:</p>
                      <div className="space-y-2">
                        {service.availability.map((slot: any, index: number) => (
                          <div
                            key={index}
                            className={`p-2 rounded text-sm ${
                              slot.isAvailable && !slot.bookedBy
                                ? "bg-green-500/10 text-green-700 dark:text-green-400"
                                : "bg-muted text-muted-foreground"
                            }`}
                          >
                            <div className="flex items-center justify-between">
                              <span>
                                {new Date(slot.date).toLocaleDateString()} - {slot.startTime}
                                {slot.endTime ? ` to ${slot.endTime}` : ""}
                              </span>
                              <span className="text-xs">
                                {slot.isAvailable && !slot.bookedBy ? "Available" : "Booked"}
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </Card>
              ))
            )}
          </div>
        </div>
      </main>
    </div>
  )
}
