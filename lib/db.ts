import { MongoClient, type Db } from "mongodb"

let cachedClient: MongoClient | null = null
let cachedDb: Db | null = null

export async function connectToDatabase() {
  if (cachedClient && cachedDb) {
    return { client: cachedClient, db: cachedDb }
  }

  if (!process.env.MONGODB_URI) {
    throw new Error("MONGODB_URI environment variable is not set")
  }

  const client = new MongoClient(process.env.MONGODB_URI)
  await client.connect()

  const db = client.db("healthcare_wellness")

  cachedClient = client
  cachedDb = db

  return { client, db }
}
