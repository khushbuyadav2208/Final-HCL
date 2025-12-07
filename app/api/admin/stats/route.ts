import { connectToDatabase } from "@/lib/db"
import { verifyToken } from "@/lib/auth"
import { type NextRequest, NextResponse } from "next/server"

export async function GET(request: NextRequest) {
  try {
    const token = request.headers.get("Authorization")?.split(" ")[1]
    if (!token) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const decoded = verifyToken(token)
    if (!decoded || decoded.role !== "admin") {
      return NextResponse.json({ error: "Admin access required" }, { status: 403 })
    }

    const { db } = await connectToDatabase()

    const totalUsers = await db.collection("users").countDocuments()
    const patients = await db.collection("users").countDocuments({ role: "patient" })
    const providers = await db.collection("users").countDocuments({ role: "provider" })
    const totalGoals = await db.collection("goals").countDocuments()
    const activeGoals = await db.collection("goals").countDocuments({ status: "active" })

    return NextResponse.json({
      totalUsers,
      patients,
      providers,
      totalGoals,
      activeGoals,
    })
  } catch (error) {
    console.error("[v0] Error fetching stats:", error)
    return NextResponse.json({ error: "Failed to fetch statistics" }, { status: 500 })
  }
}
