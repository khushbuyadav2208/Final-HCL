"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { PatientSidebar } from "@/components/patient-sidebar"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { FileText, Calendar, Download, Trash2 } from "lucide-react"
import type React from "react"

export default function HealthRecordsPage() {
  const router = useRouter()
  const [records, setRecords] = useState<any[]>([])
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState({
    recordType: "lab_report",
    title: "",
    description: "",
    recordDate: "",
    fileUrl: "",
  })

  useEffect(() => {
    const token = localStorage.getItem("authToken")
    if (!token) {
      router.push("/login")
      return
    }

    const fetchRecords = async () => {
      try {
        const response = await fetch("/api/records", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        })

        if (response.ok) {
          const data = await response.json()
          setRecords(data)
        }
      } catch (error) {
        console.error("Error fetching records:", error)
      }
    }

    fetchRecords()
  }, [router])

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      const token = localStorage.getItem("authToken")
      const response = await fetch("/api/records", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(formData),
      })

      if (response.ok) {
        const newRecord = await response.json()
        setRecords([newRecord, ...records])
        setFormData({
          recordType: "lab_report",
          title: "",
          description: "",
          recordDate: "",
          fileUrl: "",
        })
        setOpen(false)
      }
    } catch (error) {
      console.error("Error creating record:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (recordId: string) => {
    try {
      const token = localStorage.getItem("authToken")
      const response = await fetch(`/api/records/${recordId}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })

      if (response.ok) {
        setRecords(records.filter((r) => r._id !== recordId))
      }
    } catch (error) {
      console.error("Error deleting record:", error)
    }
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    })
  }

  const getRecordTypeLabel = (type: string) => {
    const labels: { [key: string]: string } = {
      lab_report: "Lab Report",
      prescription: "Prescription",
      imaging: "Imaging",
      vaccination: "Vaccination",
      other: "Other",
    }
    return labels[type] || type
  }

  return (
    <div className="flex h-screen bg-background">
      <PatientSidebar />

      <main className="flex-1 overflow-auto">
        <div className="p-8">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-3xl font-bold text-foreground">Health Records</h1>
              <p className="text-muted-foreground mt-2">View and manage your medical records</p>
            </div>
            <Dialog open={open} onOpenChange={setOpen}>
              <DialogTrigger asChild>
                <Button className="gap-2">
                  <FileText className="w-4 h-4" />
                  Upload Record
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Add Health Record</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <Label htmlFor="recordType">Record Type</Label>
                    <select
                      id="recordType"
                      name="recordType"
                      value={formData.recordType}
                      onChange={handleInputChange}
                      className="w-full mt-1 px-3 py-2 border border-border rounded bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-accent"
                    >
                      <option value="lab_report">Lab Report</option>
                      <option value="prescription">Prescription</option>
                      <option value="imaging">Imaging</option>
                      <option value="vaccination">Vaccination</option>
                      <option value="other">Other</option>
                    </select>
                  </div>

                  <div>
                    <Label htmlFor="title">Title</Label>
                    <Input
                      id="title"
                      name="title"
                      value={formData.title}
                      onChange={handleInputChange}
                      required
                      className="mt-1"
                      placeholder="e.g., Blood Test Results"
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
                      placeholder="Details about the record"
                    />
                  </div>

                  <div>
                    <Label htmlFor="recordDate">Date</Label>
                    <Input
                      id="recordDate"
                      name="recordDate"
                      type="date"
                      value={formData.recordDate}
                      onChange={handleInputChange}
                      required
                      className="mt-1"
                    />
                  </div>

                  <div>
                    <Label htmlFor="fileUrl">File URL or Reference</Label>
                    <Input
                      id="fileUrl"
                      name="fileUrl"
                      value={formData.fileUrl}
                      onChange={handleInputChange}
                      className="mt-1"
                      placeholder="e.g., /documents/blood_test.pdf"
                    />
                  </div>

                  <Button type="submit" disabled={loading} className="w-full">
                    {loading ? "Uploading..." : "Upload Record"}
                  </Button>
                </form>
              </DialogContent>
            </Dialog>
          </div>

          <div className="grid gap-6">
            {records.length === 0 ? (
              <Card className="p-12 border border-border text-center">
                <p className="text-muted-foreground mb-4">No health records yet</p>
                <Dialog open={open} onOpenChange={setOpen}>
                  <DialogTrigger asChild>
                    <Button>Upload Your First Record</Button>
                  </DialogTrigger>
                </Dialog>
              </Card>
            ) : (
              records.map((record) => (
                <Card key={record._id} className="p-6 border border-border">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <FileText className="w-5 h-5 text-accent" />
                        <h3 className="text-lg font-semibold text-foreground">{record.title}</h3>
                      </div>
                      <div className="flex items-center gap-2 text-sm text-muted-foreground mb-3">
                        <span className="inline-block px-2 py-1 bg-accent/20 text-accent rounded text-xs">
                          {getRecordTypeLabel(record.recordType)}
                        </span>
                        <Calendar className="w-4 h-4" />
                        <span>{formatDate(record.recordDate)}</span>
                      </div>
                      {record.description && (
                        <p className="text-sm text-muted-foreground">{record.description}</p>
                      )}
                    </div>
                    <div className="flex gap-2">
                      {record.fileUrl && (
                        <Button size="sm" variant="outline">
                          <Download className="w-4 h-4" />
                        </Button>
                      )}
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleDelete(record._id)}
                        className="text-destructive hover:text-destructive"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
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
