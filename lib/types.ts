export interface User {
  _id?: string
  email: string
  password: string
  firstName: string
  lastName: string
  role: "patient" | "provider" | "admin"
  dateOfBirth?: string
  phone?: string
  gender?: string
  address?: string
  city?: string
  state?: string
  zipCode?: string
  medicalHistory?: string
  allergies?: string
  currentMedications?: string
  emergencyContact?: {
    name: string
    phone: string
    relationship: string
  }
  createdAt: Date
  updatedAt: Date
}

export interface HealthGoal {
  _id?: string
  userId: string
  title: string
  description: string
  category: "exercise" | "nutrition" | "sleep" | "stress" | "weight" | "other"
  targetValue: number
  targetUnit: string
  currentValue: number
  startDate: Date
  targetDate: Date
  status: "active" | "completed" | "abandoned"
  progress: Array<{
    date: Date
    value: number
    notes?: string
  }>
  createdAt: Date
  updatedAt: Date
}

export interface Appointment {
  _id?: string
  patientId: string
  providerId: string
  serviceId?: string
  title: string
  description?: string
  dateTime: Date
  duration: number // in minutes
  status: "scheduled" | "completed" | "cancelled"
  notes?: string
  location?: string
  createdAt: Date
  updatedAt: Date
}

export interface DoctorService {
  _id?: string
  doctorId: string
  doctorEmail: string
  appointmentType: string
  speciality: string
  duration: number
  cost: number
  description?: string
  availability?: AvailabilitySlot[]
  createdAt: Date
  updatedAt: Date
}

export interface AvailabilitySlot {
  date: string
  startTime: string
  endTime?: string
  isAvailable: boolean
  bookedBy?: string
}

export interface HealthRecord {
  _id?: string
  userId: string
  type: "vitals" | "lab" | "imaging" | "note"
  title: string
  description: string
  date: Date
  values?: Record<string, any>
  createdAt: Date
  updatedAt: Date
}

export interface PreventiveCareReminder {
  _id?: string
  userId: string
  title: string
  description: string
  category: string
  recommendedAge: number
  lastCompleted?: Date
  nextDue: Date
  status: "pending" | "completed" | "dismissed"
  createdAt: Date
  updatedAt: Date
}
