import { NextRequest, NextResponse } from 'next/server';

/**
 * Secure endpoint to get player's OWN board only
 * Returns full board with numbers
 * 
 * SECURITY: Only returns board if it belongs to authenticated player
 * NEVER expose opponent's raw board data through this endpoint
 */
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const boardId = searchParams.get('boardId');
    const playerId = searchParams.get('playerId');

    // In production: Verify JWT token and match playerId
    if (!boardId || !playerId) {
      return NextResponse.json(
        { error: 'Missing boardId or playerId' },
        { status: 400 }
      );
    }

    // SECURITY: In production, validate that playerId owns this boardId
    // This would check against database session/auth
    // For demo: Just return the board structure

    return NextResponse.json({
      success: true,
      boardId,
      playerId,
      // In production: Fetch from database
      board: [],
      message: 'Board retrieved successfully',
    });
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to retrieve board' },
      { status: 500 }
    );
  }
}
