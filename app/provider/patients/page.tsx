"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { ProviderSidebar } from "@/components/provider-sidebar"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Calendar, Clock, MapPin, User, Mail } from "lucide-react"

export default function PatientsPage() {
  const router = useRouter()
  const [appointments, setAppointments] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const token = localStorage.getItem("authToken")
    if (!token) {
      router.push("/login")
      return
    }

    const fetchAppointments = async () => {
      try {
        const response = await fetch("/api/appointments/provider", {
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
      } finally {
        setLoading(false)
      }
    }

    fetchAppointments()
  }, [router])

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    })
  }

  if (loading) {
    return (
      <div className="flex h-screen bg-background">
        <ProviderSidebar />
        <main className="flex-1 flex items-center justify-center">
          <p className="text-muted-foreground">Loading patients...</p>
        </main>
      </div>
    )
  }

  return (
    <div className="flex h-screen bg-background">
      <ProviderSidebar />

      <main className="flex-1 overflow-auto">
        <div className="p-8">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-foreground">My Patients</h1>
            <p className="text-muted-foreground mt-2">View patients who have booked appointments with you</p>
          </div>

          <div className="grid gap-6">
            {appointments.length === 0 ? (
              <Card className="p-12 border border-border text-center">
                <p className="text-muted-foreground mb-4">No patients have booked appointments yet</p>
                <p className="text-sm text-muted-foreground">Patients will appear here once they schedule appointments with you</p>
              </Card>
            ) : (
              appointments.map((appointment) => (
                <Card key={appointment._id} className="p-6 border border-border">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h3 className="text-lg font-semibold text-foreground flex items-center gap-2 mb-2">
                        <User className="w-5 h-5 text-accent" />
                        {appointment.patient?.name || "Unknown Patient"}
                      </h3>
                      {appointment.patient?.email && (
                        <div className="flex items-center gap-2 text-sm text-muted-foreground mb-4">
                          <Mail className="w-4 h-4" />
                          {appointment.patient.email}
                        </div>
                      )}

                      <div className="space-y-2">
                        <div className="flex items-center gap-2 text-muted-foreground">
                          <Calendar className="w-4 h-4" />
                          <span>{formatDate(appointment.appointmentDate)}</span>
                        </div>
                        <div className="flex items-center gap-2 text-muted-foreground">
                          <Clock className="w-4 h-4" />
                          <span>{appointment.appointmentTime}</span>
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
