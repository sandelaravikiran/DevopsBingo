/**
 * Core Bingo Game Logic
 * Handles board generation, number marking, and win condition checking
 */

export type BingoNumber = number;
export type BoardCell = {
  number: BingoNumber;
  marked: boolean;
};

export type BingoBoard = BoardCell[][];

export interface GameState {
  id: string;
  board: BingoBoard;
  calledNumbers: BingoNumber[];
  hasWon: boolean;
  winType: 'row' | 'column' | 'diagonal' | null;
}

/**
 * Generate a random shuffled board with numbers 1-25
 */
export function generateBoard(): BingoBoard {
  const numbers = Array.from({ length: 25 }, (_, i) => i + 1);
  
  // Fisher-Yates shuffle
  for (let i = numbers.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [numbers[i], numbers[j]] = [numbers[j], numbers[i]];
  }

  const board: BingoBoard = [];
  for (let i = 0; i < 5; i++) {
    const row: BoardCell[] = [];
    for (let j = 0; j < 5; j++) {
      row.push({
        number: numbers[i * 5 + j],
        marked: false,
      });
    }
    board.push(row);
  }

  return board;
}

/**
 * Mark a number on the board if it exists
 */
export function markNumber(board: BingoBoard, number: BingoNumber): BingoBoard {
  const newBoard = board.map(row =>
    row.map(cell =>
      cell.number === number ? { ...cell, marked: true } : cell
    )
  );
  return newBoard;
}

/**
 * Check if a row is complete (all marked)
 */
function isRowComplete(row: BoardCell[]): boolean {
  return row.every(cell => cell.marked);
}

/**
 * Check if a column is complete (all marked)
 */
function isColumnComplete(board: BingoBoard, colIndex: number): boolean {
  return board.every(row => row[colIndex].marked);
}

/**
 * Check if diagonal (top-left to bottom-right) is complete
 */
function isDiagonalLeftComplete(board: BingoBoard): boolean {
  for (let i = 0; i < 5; i++) {
    if (!board[i][i].marked) return false;
  }
  return true;
}

/**
 * Check if diagonal (top-right to bottom-left) is complete
 */
function isDiagonalRightComplete(board: BingoBoard): boolean {
  for (let i = 0; i < 5; i++) {
    if (!board[i][4 - i].marked) return false;
  }
  return true;
}

/**
 * Check win condition - Complete ANY 5 (any row, column, or diagonal)
 * Win when you complete ANY LINE of 5 like traditional BINGO!
 */
export function checkWin(board: BingoBoard): { won: boolean; type: 'row' | 'column' | 'diagonal' | null } {
  // Check rows
  for (let i = 0; i < 5; i++) {
    if (isRowComplete(board[i])) {
      return { won: true, type: 'row' };
    }
  }

  // Check columns
  for (let i = 0; i < 5; i++) {
    if (isColumnComplete(board, i)) {
      return { won: true, type: 'column' };
    }
  }

  // Check diagonals
  if (isDiagonalLeftComplete(board)) {
    return { won: true, type: 'diagonal' };
  }

  if (isDiagonalRightComplete(board)) {
    return { won: true, type: 'diagonal' };
  }

  return { won: false, type: null };
}

/**
 * Initialize a new game state
 */
export function initializeGameState(id: string): GameState {
  return {
    id,
    board: generateBoard(),
    calledNumbers: [],
    hasWon: false,
    winType: null,
  };
}

/**
 * Generate next number to call (1-25, never duplicate)
 */
export function getNextNumber(calledNumbers: BingoNumber[]): BingoNumber | null {
  const available = Array.from({ length: 25 }, (_, i) => i + 1).filter(
    n => !calledNumbers.includes(n)
  );

  if (available.length === 0) return null;

  return available[Math.floor(Math.random() * available.length)];
}

/**
 * Get board statistics
 */
export function getBoardStats(board: BingoBoard) {
  let marked = 0;
  let total = 0;

  board.forEach(row => {
    row.forEach(cell => {
      total++;
      if (cell.marked) marked++;
    });
  });

  return {
    marked,
    total,
    percentage: Math.round((marked / total) * 100),
  };
}
