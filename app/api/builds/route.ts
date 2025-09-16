import { type NextRequest, NextResponse } from "next/server"
import jwt from "jsonwebtoken"

// Mock builds data
const builds: any[] = []

function verifyToken(request: NextRequest) {
  const authHeader = request.headers.get("authorization")
  if (!authHeader) {
    throw new Error("No token provided")
  }

  const token = authHeader.split(" ")[1]
  return jwt.verify(token, process.env.JWT_SECRET || "your-secret-key")
}

export async function GET(request: NextRequest) {
  try {
    const user = verifyToken(request)
    const userBuilds = builds.filter((build: any) => build.userId === (user as any).userId)
    return NextResponse.json(userBuilds)
  } catch (error) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = verifyToken(request)
    const buildData = await request.json()

    const newBuild = {
      id: Date.now(),
      userId: (user as any).userId,
      ...buildData,
      createdAt: new Date().toISOString(),
    }

    builds.push(newBuild)

    return NextResponse.json(newBuild, { status: 201 })
  } catch (error) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }
}
