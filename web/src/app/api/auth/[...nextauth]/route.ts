import { NextResponse } from "next/server"

// Auth route placeholder - returns empty session
export async function GET() {
  return NextResponse.json({ user: null })
}

export async function POST() {
  return NextResponse.json({ user: null })
}
