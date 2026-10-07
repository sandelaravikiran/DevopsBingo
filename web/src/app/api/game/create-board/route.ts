import { NextRequest, NextResponse } from 'next/server';
import { generateBoard, initializeGameState } from '@/lib/bingo-game';

/**
 * POST /api/game/create-board
 * Creates a new game board for a player
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { playerId, playerName } = body;

    if (!playerId) {
      return NextResponse.json(
        { error: 'playerId is required' },
        { status: 400 }
      );
    }

    const gameState = initializeGameState(playerId);

    return NextResponse.json({
      success: true,
      data: {
        gameId: gameState.id,
        board: gameState.board,
        playerId,
        playerName: playerName || 'Anonymous',
        createdAt: new Date().toISOString(),
      },
    });
  } catch (error) {
    console.error('Error creating board:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
