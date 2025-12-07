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
      return NextResponse.json({ error: "Only doctors can delete availability" }, { status: 403 })
    }

    const { db } = await connectToDatabase()
    const slotId = params.id

    const result = await db.collection("doctor_availability").deleteOne({
      _id: new ObjectId(slotId),
      doctorId: new ObjectId(decoded.userId),
      bookedBy: { $exists: false },
    })

    if (result.deletedCount === 0) {
      return NextResponse.json({ error: "Slot not found or cannot be deleted" }, { status: 404 })
    }

    return NextResponse.json({ message: "Slot deleted" })
  } catch (error) {
    console.error("[v0] Error deleting availability:", error)
    return NextResponse.json({ error: "Failed to delete availability" }, { status: 500 })
  }
}
