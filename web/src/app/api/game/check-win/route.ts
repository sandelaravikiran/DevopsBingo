import { NextRequest, NextResponse } from 'next/server';
import { checkWin } from '@/lib/bingo-game';

/**
 * POST /api/game/check-win
 * Checks if the current board has won
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { board } = body;

    if (!board) {
      return NextResponse.json(
        { error: 'board is required' },
        { status: 400 }
      );
    }

    const { won, type } = checkWin(board);

    return NextResponse.json({
      success: true,
      data: { won, winType: type },
    });
  } catch (error) {
    console.error('Error checking win:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
