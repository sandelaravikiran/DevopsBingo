import { NextResponse } from 'next/server';

/**
 * GET /api/health
 * Health check endpoint
 */
export async function GET() {
  return NextResponse.json({
    success: true,
    status: 'API is running',
    timestamp: new Date().toISOString(),
  });
}
