import { connectToDatabase } from "@/lib/db"
import { verifyToken } from "@/lib/auth"
import { ObjectId } from "mongodb"
import { type NextRequest, NextResponse } from "next/server"

export async function POST(request: NextRequest) {
  try {
    const token = request.headers.get("Authorization")?.split(" ")[1]
    if (!token) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const decoded = verifyToken(token)
    if (!decoded) {
      return NextResponse.json({ error: "Invalid token" }, { status: 401 })
    }

    const body = await request.json()
    const { db } = await connectToDatabase()

    // If serviceId and slotIndex are provided, book from doctor service availability
    if (body.serviceId && body.slotIndex !== undefined) {
      const service = await db.collection("doctor_services").findOne({
        _id: new ObjectId(body.serviceId),
      })

      if (!service) {
        return NextResponse.json({ error: "Service not found" }, { status: 404 })
      }

      const availability = service.availability || []
      const slot = availability[body.slotIndex]

      if (!slot || !slot.isAvailable || slot.bookedBy) {
        return NextResponse.json({ error: "Slot not available" }, { status: 400 })
      }

      // Mark slot as booked
      availability[body.slotIndex] = {
        ...slot,
        isAvailable: false,
        bookedBy: decoded.userId,
        bookedByEmail: decoded.email,
      }

      await db.collection("doctor_services").updateOne(
        { _id: new ObjectId(body.serviceId) },
        { $set: { availability, updatedAt: new Date() } }
      )

      // Create appointment
      const appointmentDate = new Date(slot.date)
      const [hours, minutes] = slot.startTime.split(":").map(Number)
      appointmentDate.setHours(hours, minutes, 0, 0)

      const appointment = {
        patientId: new ObjectId(decoded.userId),
        providerId: service.doctorId,
        serviceId: body.serviceId,
        title: service.appointmentType,
        description: service.description || "",
        dateTime: appointmentDate,
        duration: service.duration || 30,
        status: "scheduled" as const,
        notes: body.notes || "",
        location: body.location || "",
        createdAt: new Date(),
        updatedAt: new Date(),
      }

      const result = await db.collection("appointments").insertOne(appointment)

      return NextResponse.json(
        {
          _id: result.insertedId.toString(),
          ...appointment,
        },
        { status: 201 },
      )
    } else if (body.availabilityId) {
      // Legacy support for old availability system
      const availabilityResult = await db
        .collection("doctor_availability")
        .findOneAndUpdate(
          {
            _id: new ObjectId(body.availabilityId),
            bookedBy: { $exists: false },
          },
          {
            $set: {
              bookedBy: new ObjectId(decoded.userId),
              bookedByEmail: decoded.email,
              updatedAt: new Date(),
            },
          },
          { returnDocument: "after" },
        )

      if (!availabilityResult || !availabilityResult.value) {
        return NextResponse.json({ error: "Slot not available" }, { status: 400 })
      }

      const availability = availabilityResult.value as any

      const appointmentDate = new Date(availability.date)
      const [hours, minutes] = availability.startTime.split(":").map(Number)
      appointmentDate.setHours(hours, minutes, 0, 0)

      const appointment = {
        patientId: new ObjectId(decoded.userId),
        providerId: availability.doctorId,
        title: body.providerName || "Appointment",
        description: "",
        dateTime: appointmentDate,
        duration: 30,
        status: "scheduled" as const,
        notes: body.notes || "",
        location: body.location || "",
        createdAt: new Date(),
        updatedAt: new Date(),
      }

      const result = await db.collection("appointments").insertOne(appointment)

      return NextResponse.json(
        {
          _id: result.insertedId.toString(),
          ...appointment,
        },
        { status: 201 },
      )
    } else {
      // Manual appointment creation
      const appointmentDate = body.dateTime ? new Date(body.dateTime) : new Date()
      
      const appointment = {
        patientId: new ObjectId(decoded.userId),
        providerId: body.providerId ? new ObjectId(body.providerId) : undefined,
        title: body.title || "Appointment",
        description: body.description || "",
        dateTime: appointmentDate,
        duration: body.duration || 30,
        status: "scheduled" as const,
        notes: body.notes || "",
        location: body.location || "",
        createdAt: new Date(),
        updatedAt: new Date(),
      }

      const result = await db.collection("appointments").insertOne(appointment)

      return NextResponse.json(
        {
          _id: result.insertedId.toString(),
          ...appointment,
        },
        { status: 201 },
      )
    }
  } catch (error) {
    console.error("[v0] Error creating appointment:", error)
    return NextResponse.json({ error: "Failed to create appointment" }, { status: 500 })
  }
}

export async function GET(request: NextRequest) {
  try {
    const token = request.headers.get("Authorization")?.split(" ")[1]
    if (!token) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const decoded = verifyToken(token)
    if (!decoded) {
      return NextResponse.json({ error: "Invalid token" }, { status: 401 })
    }

    const { db } = await connectToDatabase()
    
    // Get appointments based on user role
    let query: any = {}
    if (decoded.role === "patient") {
      query.patientId = new ObjectId(decoded.userId)
    } else if (decoded.role === "provider") {
      query.providerId = new ObjectId(decoded.userId)
    } else {
      // Admin can see all
      query = {}
    }

    const appointments = await db
      .collection("appointments")
      .find(query)
      .sort({ dateTime: -1 })
      .toArray()

    return NextResponse.json(appointments)
  } catch (error) {
    console.error("[v0] Error fetching appointments:", error)
    return NextResponse.json({ error: "Failed to fetch appointments" }, { status: 500 })
  }
}
