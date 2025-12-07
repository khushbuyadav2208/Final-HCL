"use client"

import type React from "react"

import { useEffect, useState, useRef } from "react"
import { useRouter } from "next/navigation"
import { PatientSidebar } from "@/components/patient-sidebar"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Plus, ChevronDown } from "lucide-react"

export default function HealthGoalsPage() {
  const router = useRouter()
  const [goals, setGoals] = useState<any[]>([])
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [updatingGoalId, setUpdatingGoalId] = useState<string | null>(null)
  const [localValues, setLocalValues] = useState<{ [key: string]: number }>({})
  const debounceTimers = useRef<{ [key: string]: NodeJS.Timeout }>({})
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    category: "exercise",
    targetValue: "",
    targetUnit: "",
    currentValue: "",
  })

  useEffect(() => {
    const token = localStorage.getItem("authToken")
    if (!token) {
      router.push("/login")
      return
    }

    const fetchGoals = async () => {
      try {
        const response = await fetch("/api/goals", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        })

        if (response.ok) {
          const data = await response.json()
          setGoals(data)
          // Initialize local values for debouncing
          const initialValues: { [key: string]: number } = {}
          data.forEach((goal: any) => {
            initialValues[goal._id] = Number(goal.currentValue)
          })
          setLocalValues(initialValues)
        }
      } catch (error) {
        console.error("Error fetching goals:", error)
      }
    }

    fetchGoals()
  }, [router])

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  const handleGoalValueChange = (goalId: string, newValue: number) => {
    // Update local state immediately for real-time UI feedback
    setLocalValues((prev) => ({
      ...prev,
      [goalId]: newValue,
    }))

    // Clear existing timer for this goal
    if (debounceTimers.current[goalId]) {
      clearTimeout(debounceTimers.current[goalId])
    }

    // Set new debounce timer (500ms delay)
    debounceTimers.current[goalId] = setTimeout(async () => {
      setUpdatingGoalId(goalId)
      try {
        const token = localStorage.getItem("authToken")
        const response = await fetch("/api/goals", {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            goalId: goalId,
            currentValue: newValue,
          }),
        })

        if (response.ok) {
          const updatedGoal = await response.json()
          setGoals(goals.map((g) => (g._id === goalId ? updatedGoal : g)))
        }
      } catch (error) {
        console.error("Error updating goal:", error)
      } finally {
        setUpdatingGoalId(null)
      }
    }, 500)
  }

  const handleIncrementGoal = (goal: any) => {
    const newValue = Number(goal.currentValue) + 1
    handleGoalValueChange(goal._id, newValue)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      const token = localStorage.getItem("authToken")
      const response = await fetch("/api/goals", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(formData),
      })

      if (response.ok) {
        const newGoal = await response.json()
        setGoals([...goals, newGoal])
        setFormData({
          title: "",
          description: "",
          category: "exercise",
          targetValue: "",
          targetUnit: "",
          currentValue: "",
        })
        setOpen(false)
      }
    } catch (error) {
      console.error("[v0] Error creating goal:", error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex h-screen bg-background">
      <PatientSidebar />

      <main className="flex-1 overflow-auto">
        <div className="p-8">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-3xl font-bold text-foreground">Health Goals</h1>
              <p className="text-muted-foreground mt-2">Set and track your wellness objectives</p>
            </div>
            <Dialog open={open} onOpenChange={setOpen}>
              <DialogTrigger asChild>
                <Button className="gap-2">
                  <Plus className="w-4 h-4" />
                  New Goal
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Create Health Goal</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <Label htmlFor="title">Goal Title</Label>
                    <Input
                      id="title"
                      name="title"
                      value={formData.title}
                      onChange={handleInputChange}
                      required
                      className="mt-1"
                      placeholder="e.g., Walk 10,000 steps daily"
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
                      placeholder="Details about your goal"
                    />
                  </div>

                  <div>
                    <Label htmlFor="category">Category</Label>
                    <Select
                      value={formData.category}
                      onValueChange={(value) => setFormData({ ...formData, category: value })}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="exercise">Exercise</SelectItem>
                        <SelectItem value="nutrition">Nutrition</SelectItem>
                        <SelectItem value="sleep">Sleep</SelectItem>
                        <SelectItem value="stress">Stress Management</SelectItem>
                        <SelectItem value="weight">Weight</SelectItem>
                        <SelectItem value="other">Other</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="targetValue">Target Value</Label>
                      <Input
                        id="targetValue"
                        name="targetValue"
                        type="number"
                        value={formData.targetValue}
                        onChange={handleInputChange}
                        className="mt-1"
                        placeholder="10000"
                      />
                    </div>
                    <div>
                      <Label htmlFor="targetUnit">Unit</Label>
                      <Input
                        id="targetUnit"
                        name="targetUnit"
                        value={formData.targetUnit}
                        onChange={handleInputChange}
                        className="mt-1"
                        placeholder="steps"
                      />
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="currentValue">Current Value</Label>
                    <Input
                      id="currentValue"
                      name="currentValue"
                      type="number"
                      value={formData.currentValue}
                      onChange={handleInputChange}
                      className="mt-1"
                      placeholder="0"
                    />
                  </div>

                  <Button type="submit" disabled={loading} className="w-full">
                    {loading ? "Creating..." : "Create Goal"}
                  </Button>
                </form>
              </DialogContent>
            </Dialog>
          </div>

          <div className="grid gap-6">
            {goals.length === 0 ? (
              <Card className="p-12 border border-border text-center">
                <p className="text-muted-foreground mb-4">No goals yet. Create one to get started!</p>
                <Dialog open={open} onOpenChange={setOpen}>
                  <DialogTrigger asChild>
                    <Button>Create Your First Goal</Button>
                  </DialogTrigger>
                </Dialog>
              </Card>
            ) : (
              goals.map((goal) => (
                <Card key={goal._id} className="p-6 border border-border">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex-1">
                      <h3 className="text-lg font-semibold text-foreground">{goal.title}</h3>
                      <p className="text-muted-foreground text-sm mt-1">{goal.description}</p>
                    </div>
                  </div>
                  <div className="mt-4 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="flex flex-col items-center gap-1">
                        <input
                          type="number"
                          min="0"
                          max={goal.targetValue}
                          value={localValues[goal._id] ?? goal.currentValue}
                          onChange={(e) => handleGoalValueChange(goal._id, Math.max(0, Number(e.target.value)))}
                          className="w-16 px-2 py-1 text-center border border-border rounded bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-accent"
                        />
                        <span className="text-xs text-muted-foreground">/{goal.targetValue}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm text-muted-foreground">
                        {localValues[goal._id] ?? goal.currentValue} / {goal.targetValue} {goal.targetUnit}
                      </span>
                      <div className="w-40 bg-muted rounded-full h-2">
                        <div
                          className="bg-accent h-2 rounded-full transition-all"
                          style={{ width: `${((localValues[goal._id] ?? goal.currentValue) / goal.targetValue) * 100}%` }}
                        />
                      </div>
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
