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
      return NextResponse.json({ error: "Only doctors can post availability" }, { status: 403 })
    }

    const body = await request.json()
    const { db } = await connectToDatabase()

    const availability = {
      doctorId: new ObjectId(decoded.userId),
      doctorEmail: decoded.email,
      ...body,
      createdAt: new Date(),
      updatedAt: new Date(),
    }

    const result = await db.collection("doctor_availability").insertOne(availability)

    return NextResponse.json(
      {
        _id: result.insertedId.toString(),
        ...availability,
      },
      { status: 201 },
    )
  } catch (error) {
    console.error("[v0] Error creating availability:", error)
    return NextResponse.json({ error: "Failed to create availability" }, { status: 500 })
  }
}

export async function GET(request: NextRequest) {
  try {
    const { db } = await connectToDatabase()
    
    // Get all future availability slots
    const futureDate = new Date()
    const availability = await db
      .collection("doctor_availability")
      .find({
        date: { $gte: futureDate.toISOString().split("T")[0] },
        bookedBy: { $exists: false }, // Only show unbooked slots
      })
      .sort({ date: 1, startTime: 1 })
      .toArray()

    return NextResponse.json(availability)
  } catch (error) {
    console.error("[v0] Error fetching availability:", error)
    return NextResponse.json({ error: "Failed to fetch availability" }, { status: 500 })
  }
}
