"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { PatientSidebar } from "@/components/patient-sidebar"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Calendar, Clock, MapPin, User, Stethoscope, DollarSign } from "lucide-react"
import type React from "react"

type DialogStep = "list" | "services" | "availability" | "details"

export default function AppointmentsPage() {
  const router = useRouter()
  const [appointments, setAppointments] = useState<any[]>([])
  const [doctors, setDoctors] = useState<any[]>([])
  const [services, setServices] = useState<any[]>([])
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [dialogStep, setDialogStep] = useState<DialogStep>("services")
  const [selectedService, setSelectedService] = useState<any>(null)
  const [selectedSlotIndex, setSelectedSlotIndex] = useState<number | null>(null)
  const [formData, setFormData] = useState({
    location: "",
    notes: "",
  })

  useEffect(() => {
    const token = localStorage.getItem("authToken")
    if (!token) {
      router.push("/login")
      return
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

    const fetchDoctors = async () => {
      try {
        const response = await fetch("/api/doctors")
        if (response.ok) {
          const data = await response.json()
          setDoctors(data)
        }
      } catch (error) {
        console.error("Error fetching doctors:", error)
      }
    }

    const fetchServices = async () => {
      try {
        const response = await fetch("/api/doctor-services/public")
        if (response.ok) {
          const data = await response.json()
          // Show all services - we'll filter available slots when displaying
          setServices(data)
        }
      } catch (error) {
        console.error("Error fetching services:", error)
      }
    }

    fetchAppointments()
    fetchDoctors()
    fetchServices()
  }, [router])

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  const getAvailableSlots = (service: any) => {
    const availability = service.availability || []
    const now = new Date()
    const today = now.toISOString().split('T')[0] // YYYY-MM-DD format
    
    return availability.filter((slot: any) => {
      // Check if slot is marked as available and not booked
      if (!slot.isAvailable || slot.bookedBy) {
        return false
      }
      
      // Check if date is in the future or today
      const slotDate = slot.date
      if (!slotDate) {
        return false
      }
      
      // Compare dates (YYYY-MM-DD format)
      if (slotDate < today) {
        return false // Past date
      }
      
      // If it's today, check if the time hasn't passed
      if (slotDate === today && slot.startTime) {
        const [hours, minutes] = slot.startTime.split(':').map(Number)
        const slotDateTime = new Date()
        slotDateTime.setHours(hours, minutes, 0, 0)
        if (slotDateTime < now) {
          return false // Time has passed today
        }
      }
      
      return true
    })
  }

  const getUnavailableReason = (slot: any) => {
    if (!slot.isAvailable) {
      return "Slot is marked as unavailable"
    }
    if (slot.bookedBy) {
      return "Slot is already booked"
    }
    const now = new Date()
    const today = now.toISOString().split('T')[0]
    if (slot.date && slot.date < today) {
      return "Date has passed"
    }
    if (slot.date === today && slot.startTime) {
      const [hours, minutes] = slot.startTime.split(':').map(Number)
      const slotDateTime = new Date()
      slotDateTime.setHours(hours, minutes, 0, 0)
      if (slotDateTime < now) {
        return "Time has passed"
      }
    }
    return "Unavailable"
  }

  const handleSelectService = (service: any) => {
    setSelectedService(service)
    setSelectedSlotIndex(null)
    setDialogStep("availability")
  }

  const handleSelectSlot = (slotIndex: number) => {
    setSelectedSlotIndex(slotIndex)
    setDialogStep("details")
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      const token = localStorage.getItem("authToken")
      const response = await fetch("/api/appointments", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          serviceId: selectedService._id,
          slotIndex: selectedSlotIndex,
          location: formData.location,
          notes: formData.notes,
        }),
      })

      if (response.ok) {
        const newAppointment = await response.json()
        setAppointments([newAppointment, ...appointments])
        setFormData({ location: "", notes: "" })
        setSelectedService(null)
        setSelectedSlotIndex(null)
        setDialogStep("services")
        setOpen(false)
        // Refresh services to update availability
        const servicesResponse = await fetch("/api/doctor-services/public")
        if (servicesResponse.ok) {
          const data = await servicesResponse.json()
          setServices(data)
        }
      }
    } catch (error) {
      console.error("Error creating appointment:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleDialogOpenChange = (newOpen: boolean) => {
    if (!newOpen) {
      setDialogStep("services")
      setSelectedService(null)
      setSelectedSlotIndex(null)
      setFormData({ location: "", notes: "" })
    }
    setOpen(newOpen)
  }

  const handleBackStep = () => {
    if (dialogStep === "details") {
      setDialogStep("availability")
      setSelectedSlotIndex(null)
    } else if (dialogStep === "availability") {
      setDialogStep("services")
      setSelectedService(null)
    }
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    })
  }

  return (
    <div className="flex h-screen bg-background">
      <PatientSidebar />

      <main className="flex-1 overflow-auto">
        <div className="p-8">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-3xl font-bold text-foreground">My Appointments</h1>
              <p className="text-muted-foreground mt-2">Manage your healthcare appointments</p>
            </div>
            <Dialog open={open} onOpenChange={handleDialogOpenChange}>
              <DialogTrigger asChild>
                <Button className="gap-2">
                  <Calendar className="w-4 h-4" />
                  Schedule Appointment
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl max-h-96 overflow-y-auto">
                <DialogHeader>
                  <DialogTitle>
                    {dialogStep === "services" && "Available Doctor Services"}
                    {dialogStep === "availability" && `Select Time Slot - ${selectedService?.appointmentType}`}
                    {dialogStep === "details" && "Appointment Details"}
                  </DialogTitle>
                </DialogHeader>

                {dialogStep === "services" && (
                  <div className="space-y-4">
                    {services.length === 0 ? (
                      <p className="text-muted-foreground text-center py-4">No services available</p>
                    ) : (
                      services.map((service) => {
                        const availableSlots = getAvailableSlots(service)
                        const doctor = doctors.find((d) => {
                          const doctorId = d._id?.toString() || d._id
                          const serviceDoctorId = service.doctorId?.toString() || service.doctorId
                          return doctorId === serviceDoctorId
                        })
                        return (
                          <Card
                            key={service._id}
                            className={`p-4 border border-border transition ${
                              availableSlots.length > 0
                                ? "cursor-pointer hover:bg-accent/5"
                                : "opacity-60 cursor-not-allowed"
                            }`}
                            onClick={() => availableSlots.length > 0 && handleSelectService(service)}
                          >
                            <div className="space-y-2">
                              <div className="flex items-start justify-between">
                                <div className="flex-1">
                                  <h3 className="text-base font-semibold text-foreground">
                                    {service.appointmentType}
                                  </h3>
                                  {doctor && (
                                    <p className="text-sm text-muted-foreground">Dr. {doctor.name || doctor.email}</p>
                                  )}
                                </div>
                                <span className="text-lg font-bold text-accent">
                                  ${parseFloat(service.cost).toFixed(2)}
                                </span>
                              </div>
                              <span className="inline-block px-2 py-1 bg-accent/20 text-accent text-xs rounded">
                                {service.speciality}
                              </span>
                              {service.description && (
                                <p className="text-sm text-muted-foreground">{service.description}</p>
                              )}
                              <div className="flex items-center gap-4 text-sm text-muted-foreground">
                                <span className="flex items-center gap-1">
                                  <Clock className="w-4 h-4" />
                                  {service.duration} min
                                </span>
                                <span
                                  className={`flex items-center gap-1 font-medium ${
                                    availableSlots.length > 0 ? "text-accent" : "text-muted-foreground"
                                  }`}
                                >
                                  <Calendar className="w-4 h-4" />
                                  {availableSlots.length > 0
                                    ? `${availableSlots.length} available slots`
                                    : "No available slots"}
                                </span>
                              </div>
                            </div>
                          </Card>
                        )
                      })
                    )}
                  </div>
                )}

                {dialogStep === "availability" && (
                  <div className="space-y-4">
                    {selectedService && (
                      <Card className="p-4 bg-accent/10 border border-accent/20">
                        <div className="space-y-2">
                          <div className="flex items-start justify-between">
                            <div>
                              <h3 className="font-semibold text-foreground">{selectedService.appointmentType}</h3>
                              <p className="text-sm text-muted-foreground">{selectedService.speciality}</p>
                            </div>
                            <span className="text-lg font-bold text-accent">
                              ${parseFloat(selectedService.cost).toFixed(2)}
                            </span>
                          </div>
                          <div className="flex items-center gap-4 text-sm text-muted-foreground">
                            <span className="flex items-center gap-1">
                              <Clock className="w-4 h-4" />
                              {selectedService.duration} min
                            </span>
                          </div>
                        </div>
                      </Card>
                    )}
                    <div>
                      <p className="text-sm font-medium text-muted-foreground mb-3">Select an available time slot:</p>
                      {getAvailableSlots(selectedService).length === 0 ? (
                        <p className="text-muted-foreground text-center py-4">No available slots</p>
                      ) : (
                        selectedService.availability.map((slot: any, index: number) => {
                          if (!slot.isAvailable || slot.bookedBy) return null
                          return (
                            <Card
                              key={index}
                              className="p-4 border border-border cursor-pointer hover:bg-accent/5 transition"
                              onClick={() => handleSelectSlot(index)}
                            >
                              <div className="flex items-center justify-between">
                                <div className="flex items-center gap-4">
                                  <div>
                                    <div className="flex items-center gap-2 mb-1">
                                      <Calendar className="w-4 h-4 text-accent" />
                                      <span className="font-medium">{formatDate(slot.date)}</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                      <Clock className="w-4 h-4 text-accent" />
                                      <span className="text-sm text-muted-foreground">
                                        {slot.startTime} {slot.endTime ? `- ${slot.endTime}` : ""}
                                      </span>
                                    </div>
                                  </div>
                                </div>
                                <Button size="sm">Select</Button>
                              </div>
                            </Card>
                          )
                        }).filter(Boolean)
                      )}
                    </div>
                  </div>
                )}

                {dialogStep === "details" && selectedService && selectedSlotIndex !== null && (
                  <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="bg-accent/10 p-4 rounded-lg mb-4 space-y-3">
                      <div>
                        <p className="text-sm font-medium text-foreground">{selectedService.appointmentType}</p>
                        <p className="text-sm text-muted-foreground">{selectedService.speciality}</p>
                      </div>
                      <div className="pt-2 border-t border-accent/20 space-y-1">
                        {selectedService.availability[selectedSlotIndex] && (
                          <>
                            <p className="text-sm text-muted-foreground flex items-center gap-2">
                              <Calendar className="w-4 h-4" />
                              {formatDate(selectedService.availability[selectedSlotIndex].date)}
                            </p>
                            <p className="text-sm text-muted-foreground flex items-center gap-2">
                              <Clock className="w-4 h-4" />
                              {selectedService.availability[selectedSlotIndex].startTime}
                              {selectedService.availability[selectedSlotIndex].endTime && 
                                ` - ${selectedService.availability[selectedSlotIndex].endTime}`
                              }
                            </p>
                          </>
                        )}
                      </div>
                    </div>

                    <div>
                      <Label htmlFor="location">Location</Label>
                      <Input
                        id="location"
                        name="location"
                        value={formData.location}
                        onChange={handleInputChange}
                        className="mt-1"
                        placeholder="e.g., Clinic Address"
                      />
                    </div>

                    <div>
                      <Label htmlFor="notes">Notes</Label>
                      <Input
                        id="notes"
                        name="notes"
                        value={formData.notes}
                        onChange={handleInputChange}
                        className="mt-1"
                        placeholder="Any additional notes"
                      />
                    </div>

                    <div className="flex gap-2">
                      <Button
                        type="button"
                        variant="outline"
                        onClick={handleBackStep}
                        className="flex-1"
                      >
                        Back
                      </Button>
                      <Button type="submit" disabled={loading} className="flex-1">
                        {loading ? "Booking..." : "Confirm Appointment"}
                      </Button>
                    </div>
                  </form>
                )}
              </DialogContent>
            </Dialog>
          </div>

          <div className="grid gap-6">
            {appointments.length === 0 ? (
              <Card className="p-12 border border-border text-center">
                <p className="text-muted-foreground mb-4">No appointments scheduled yet</p>
                <Dialog open={open} onOpenChange={handleDialogOpenChange}>
                  <DialogTrigger asChild>
                    <Button>Schedule Your First Appointment</Button>
                  </DialogTrigger>
                </Dialog>
              </Card>
            ) : (
              appointments.map((appointment) => (
                <Card key={appointment._id} className="p-6 border border-border">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h3 className="text-lg font-semibold text-foreground flex items-center gap-2">
                        <User className="w-5 h-5 text-accent" />
                        {appointment.title}
                      </h3>
                      <div className="mt-4 space-y-2">
                        <div className="flex items-center gap-2 text-muted-foreground">
                          <Calendar className="w-4 h-4" />
                          <span>{formatDate(appointment.dateTime)}</span>
                        </div>
                        <div className="flex items-center gap-2 text-muted-foreground">
                          <Clock className="w-4 h-4" />
                          <span>{new Date(appointment.dateTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                        </div>
                        {appointment.location && (
                          <div className="flex items-center gap-2 text-muted-foreground">
                            <MapPin className="w-4 h-4" />
                            <span>{appointment.location}</span>
                          </div>
                        )}
                      </div>
                      {appointment.notes && (
                        <p className="text-sm text-muted-foreground mt-3">
                          <strong>Notes:</strong> {appointment.notes}
                        </p>
                      )}
                    </div>
                    <div className="text-right">
                      <span className="inline-block px-3 py-1 bg-accent/20 text-accent text-sm rounded-full">
                        {appointment.status}
                      </span>
                    </div>
                  </div>
                </Card>
              ))
            )}
          </div>
        </div>
      </main>
    </div>
  )
}
