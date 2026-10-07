import { NextRequest, NextResponse } from 'next/server';

/**
 * SECURE endpoint to get game status
 * Returns ONLY:
 * - Marked positions (without numbers)
 * - Bingo count
 * - Win status
 * 
 * SECURITY: NEVER returns actual numbers
 * Safe to share opponent status data
 */
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const boardId = searchParams.get('boardId');
    const playerId = searchParams.get('playerId');

    if (!boardId || !playerId) {
      return NextResponse.json(
        { error: 'Missing boardId or playerId' },
        { status: 400 }
      );
    }

    // SECURITY: In production, verify JWT and validate access permissions
    // This endpoint is safe to call for opponent's status

    return NextResponse.json({
      success: true,
      status: {
        boardId,
        playerId,
        // Array of marked cell positions (row, col) - NO numbers exposed
        markedPositions: [],
        // Count of marked cells
        markedCount: 0,
        // Bingo lines completed
        bingoCount: 0,
        // Is game won
        hasWon: false,
        // Progress percentage
        progressPercentage: 0,
        // Completed lines (type only, no numbers)
        completedLines: [],
      },
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to retrieve status' },
      { status: 500 }
    );
  }
}
