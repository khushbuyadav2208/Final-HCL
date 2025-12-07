import { connectToDatabase } from "@/lib/db"
import { type NextRequest, NextResponse } from "next/server"

export async function GET(request: NextRequest) {
  try {
    const { db } = await connectToDatabase()
    const services = await db
      .collection("doctor_services")
      .find({})
      .sort({ createdAt: -1 })
      .toArray()

    // Convert ObjectIds to strings for proper JSON serialization
    const serializedServices = services.map((service) => ({
      ...service,
      _id: service._id.toString(),
      doctorId: service.doctorId.toString(),
    }))

    return NextResponse.json(serializedServices)
  } catch (error) {
    console.error("[v0] Error fetching doctor services:", error)
    return NextResponse.json({ error: "Failed to fetch services" }, { status: 500 })
  }
}
