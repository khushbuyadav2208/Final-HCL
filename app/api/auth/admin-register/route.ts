import { connectToDatabase } from "@/lib/db"
import { hashPassword, generateToken } from "@/lib/auth"
import { type NextRequest, NextResponse } from "next/server"

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { email, password, firstName, lastName, adminKey } = body

    // Verify admin key
    if (adminKey !== process.env.ADMIN_REGISTRATION_KEY) {
      return NextResponse.json({ error: "Invalid admin key" }, { status: 403 })
    }

    if (!email || !password || !firstName || !lastName) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    const { db } = await connectToDatabase()
    const usersCollection = db.collection("users")

    const existingUser = await usersCollection.findOne({ email })
    if (existingUser) {
      return NextResponse.json({ error: "User already exists" }, { status: 409 })
    }

    const hashedPassword = await hashPassword(password)
    const newAdmin = {
      email,
      password: hashedPassword,
      firstName,
      lastName,
      role: "admin",
      createdAt: new Date(),
      updatedAt: new Date(),
    }

    const result = await usersCollection.insertOne(newAdmin)
    const token = generateToken({
      userId: result.insertedId.toString(),
      email,
      role: "admin",
    })

    return NextResponse.json(
      {
        message: "Admin created successfully",
        token,
        user: {
          id: result.insertedId.toString(),
          email,
          firstName,
          lastName,
          role: "admin",
        },
      },
      { status: 201 },
    )
  } catch (error) {
    console.error("[v0] Admin registration error:", error)
    return NextResponse.json({ error: "Admin registration failed" }, { status: 500 })
  }
}
