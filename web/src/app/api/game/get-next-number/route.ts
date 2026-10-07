import { NextRequest, NextResponse } from 'next/server';
import { getNextNumber } from '@/lib/bingo-game';

/**
 * POST /api/game/get-next-number
 * Gets the next uncalled number
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { calledNumbers } = body;

    if (!Array.isArray(calledNumbers)) {
      return NextResponse.json(
        { error: 'calledNumbers must be an array' },
        { status: 400 }
      );
    }

    const nextNumber = getNextNumber(calledNumbers);

    return NextResponse.json({
      success: true,
      data: {
        nextNumber,
        totalCalled: calledNumbers.length,
        remaining: 25 - calledNumbers.length,
      },
    });
  } catch (error) {
    console.error('Error getting next number:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
