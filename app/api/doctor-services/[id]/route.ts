import { connectToDatabase } from "@/lib/db"
import { verifyToken } from "@/lib/auth"
import { ObjectId } from "mongodb"
import { type NextRequest, NextResponse } from "next/server"

export async function DELETE(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const token = request.headers.get("Authorization")?.split(" ")[1]
    if (!token) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const decoded = verifyToken(token)
    if (!decoded || decoded.role !== "provider") {
      return NextResponse.json({ error: "Only doctors can delete services" }, { status: 403 })
    }

    const { db } = await connectToDatabase()
    const serviceId = params.id

    const result = await db.collection("doctor_services").deleteOne({
      _id: new ObjectId(serviceId),
      doctorId: new ObjectId(decoded.userId),
    })

    if (result.deletedCount === 0) {
      return NextResponse.json({ error: "Service not found" }, { status: 404 })
    }

    return NextResponse.json({ message: "Service deleted" })
  } catch (error) {
    console.error("[v0] Error deleting service:", error)
    return NextResponse.json({ error: "Failed to delete service" }, { status: 500 })
  }
}

export async function PUT(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const token = request.headers.get("Authorization")?.split(" ")[1]
    if (!token) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const decoded = verifyToken(token)
    if (!decoded || decoded.role !== "provider") {
      return NextResponse.json({ error: "Only doctors can update services" }, { status: 403 })
    }

    const body = await request.json()
    const { db } = await connectToDatabase()
    const serviceId = params.id

    const updateData: any = {
      updatedAt: new Date(),
    }

    if (body.appointmentType) updateData.appointmentType = body.appointmentType
    if (body.speciality) updateData.speciality = body.speciality
    if (body.duration) updateData.duration = parseInt(body.duration) || 30
    if (body.cost !== undefined) updateData.cost = parseFloat(body.cost) || 0
    if (body.description !== undefined) updateData.description = body.description || ""
    if (body.availability !== undefined) updateData.availability = body.availability || []

    const result = await db.collection("doctor_services").findOneAndUpdate(
      {
        _id: new ObjectId(serviceId),
        doctorId: new ObjectId(decoded.userId),
      },
      {
        $set: updateData,
      },
      { returnDocument: "after" },
    )

    if (!result || !result.value) {
      return NextResponse.json({ error: "Service not found" }, { status: 404 })
    }

    return NextResponse.json(result.value)
  } catch (error) {
    console.error("[v0] Error updating service:", error)
    return NextResponse.json({ error: "Failed to update service" }, { status: 500 })
  }
}
