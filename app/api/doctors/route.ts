import { connectToDatabase } from "@/lib/db"
import { verifyToken } from "@/lib/auth"
import { ObjectId } from "mongodb"
import { type NextRequest, NextResponse } from "next/server"

export async function GET(request: NextRequest) {
  try {
    const { db } = await connectToDatabase()
    const doctors = await db
      .collection("users")
      .find({ role: "provider" })
      .project({
        _id: 1,
        email: 1,
        name: 1,
        specialization: 1,
        location: 1,
        phone: 1,
        bio: 1,
      })
      .toArray()

    return NextResponse.json(doctors)
  } catch (error) {
    console.error("[v0] Error fetching doctors:", error)
    return NextResponse.json({ error: "Failed to fetch doctors" }, { status: 500 })
  }
}
