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
    if (!decoded || decoded.role !== "provider") {
      return NextResponse.json({ error: "Only doctors can post appointments" }, { status: 403 })
    }

    const body = await request.json()
    const { db } = await connectToDatabase()

    const doctorService = {
      doctorId: new ObjectId(decoded.userId),
      doctorEmail: decoded.email,
      appointmentType: body.appointmentType,
      speciality: body.speciality,
      duration: parseInt(body.duration) || 30,
      cost: parseFloat(body.cost) || 0,
      description: body.description || "",
      availability: body.availability || [], // Array of availability slots
      createdAt: new Date(),
      updatedAt: new Date(),
    }

    const result = await db.collection("doctor_services").insertOne(doctorService)

    return NextResponse.json(
      {
        _id: result.insertedId.toString(),
        ...doctorService,
      },
      { status: 201 },
    )
  } catch (error) {
    console.error("[v0] Error creating doctor service:", error)
    return NextResponse.json({ error: "Failed to create service" }, { status: 500 })
  }
}

export async function GET(request: NextRequest) {
  try {
    const token = request.headers.get("Authorization")?.split(" ")[1]
    if (!token) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const decoded = verifyToken(token)
    if (!decoded || decoded.role !== "provider") {
      return NextResponse.json({ error: "Only doctors can view their services" }, { status: 403 })
    }

    const { db } = await connectToDatabase()
    const services = await db
      .collection("doctor_services")
      .find({ doctorId: new ObjectId(decoded.userId) })
      .sort({ createdAt: -1 })
      .toArray()

    return NextResponse.json(services)
  } catch (error) {
    console.error("[v0] Error fetching doctor services:", error)
    return NextResponse.json({ error: "Failed to fetch services" }, { status: 500 })
  }
}
