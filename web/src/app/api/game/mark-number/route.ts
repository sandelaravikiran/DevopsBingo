import { NextRequest, NextResponse } from 'next/server';
import { markNumber, checkWin } from '@/lib/bingo-game';

/**
 * POST /api/game/mark-number
 * Marks a number on the player's board and checks for win
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { board, number } = body;

    if (!board || !number) {
      return NextResponse.json(
        { error: 'board and number are required' },
        { status: 400 }
      );
    }

    const newBoard = markNumber(board, number);
    const { won, type } = checkWin(newBoard);

    return NextResponse.json({
      success: true,
      data: {
        board: newBoard,
        marked: newBoard.flat().filter(c => c.marked).length,
        won,
        winType: type,
      },
    });
  } catch (error) {
    console.error('Error marking number:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
