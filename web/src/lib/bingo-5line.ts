/**
 * 5-Line BINGO System
 * Players must complete 5 total Bingo lines (rows + columns + diagonals) to win
 * Not traditional BINGO - need 5 lines total, not just 1!
 */

import { BingoBoard, BingoNumber } from './bingo-game';

export interface BingoLineInfo {
  type: 'row' | 'column' | 'diagonal-left' | 'diagonal-right';
  index: number; // row/column index, or 0 for diagonals
  isCompleted: boolean;
}

export interface BingoProgress {
  completedLines: BingoLineInfo[];
  totalCompleted: number;
  canWin: boolean; // true when totalCompleted >= 5
  hasWon: boolean; // true when totalCompleted === 5
  progressPercentage: number; // 0-100%
}

/**
 * Check if a row is completely marked
 */
function isRowComplete(row: any[]): boolean {
  return row.every(cell => cell.marked);
}

/**
 * Check if a column is completely marked
 */
function isColumnComplete(board: BingoBoard, colIndex: number): boolean {
  return board.every(row => row[colIndex].marked);
}

/**
 * Check if left diagonal (top-left to bottom-right) is complete
 */
function isDiagonalLeftComplete(board: BingoBoard): boolean {
  for (let i = 0; i < 5; i++) {
    if (!board[i][i].marked) return false;
  }
  return true;
}

/**
 * Check if right diagonal (top-right to bottom-left) is complete
 */
function isDiagonalRightComplete(board: BingoBoard): boolean {
  for (let i = 0; i < 5; i++) {
    if (!board[i][4 - i].marked) return false;
  }
  return true;
}

/**
 * Calculate all completed lines on the board
 * Returns array of all completed lines
 */
function getCompletedLines(board: BingoBoard): BingoLineInfo[] {
  const completed: BingoLineInfo[] = [];

  // Check all rows
  for (let i = 0; i < 5; i++) {
    if (isRowComplete(board[i])) {
      completed.push({
        type: 'row',
        index: i,
        isCompleted: true,
      });
    }
  }

  // Check all columns
  for (let j = 0; j < 5; j++) {
    if (isColumnComplete(board, j)) {
      completed.push({
        type: 'column',
        index: j,
        isCompleted: true,
      });
    }
  }

  // Check left diagonal
  if (isDiagonalLeftComplete(board)) {
    completed.push({
      type: 'diagonal-left',
      index: 0,
      isCompleted: true,
    });
  }

  // Check right diagonal
  if (isDiagonalRightComplete(board)) {
    completed.push({
      type: 'diagonal-right',
      index: 0,
      isCompleted: true,
    });
  }

  return completed;
}

/**
 * Get complete BINGO progress for current board
 */
export function getBingoProgress(board: BingoBoard): BingoProgress {
  const completedLines = getCompletedLines(board);
  const totalCompleted = completedLines.length;
  const hasWon = totalCompleted >= 5;

  return {
    completedLines,
    totalCompleted,
    canWin: totalCompleted >= 5,
    hasWon,
    progressPercentage: Math.min(Math.round((totalCompleted / 5) * 100), 100),
  };
}

/**
 * Check if board has won (5+ lines)
 */
export function checkBingoWin(board: BingoBoard): boolean {
  const progress = getBingoProgress(board);
  return progress.hasWon;
}

/**
 * Get cells that are part of completed lines
 * Useful for highlighting completed lines on UI
 */
export function getCompletedLineCells(board: BingoBoard): Set<string> {
  const cells = new Set<string>();
  const lines = getCompletedLines(board);

  lines.forEach(line => {
    if (line.type === 'row') {
      // Add all cells in this row
      for (let j = 0; j < 5; j++) {
        cells.add(`${line.index}-${j}`);
      }
    } else if (line.type === 'column') {
      // Add all cells in this column
      for (let i = 0; i < 5; i++) {
        cells.add(`${i}-${line.index}`);
      }
    } else if (line.type === 'diagonal-left') {
      // Add all cells in left diagonal
      for (let i = 0; i < 5; i++) {
        cells.add(`${i}-${i}`);
      }
    } else if (line.type === 'diagonal-right') {
      // Add all cells in right diagonal
      for (let i = 0; i < 5; i++) {
        cells.add(`${i}-${4 - i}`);
      }
    }
  });

  return cells;
}

/**
 * Get lines that are almost complete (4/5 cells marked)
 * Useful for strategy hints
 */
export function getAlmostCompletedLines(board: BingoBoard): BingoLineInfo[] {
  const almost: BingoLineInfo[] = [];

  // Check rows
  for (let i = 0; i < 5; i++) {
    const marked = board[i].filter(cell => cell.marked).length;
    if (marked === 4) {
      almost.push({
        type: 'row',
        index: i,
        isCompleted: false,
      });
    }
  }

  // Check columns
  for (let j = 0; j < 5; j++) {
    const marked = board.map(row => row[j]).filter(cell => cell.marked).length;
    if (marked === 4) {
      almost.push({
        type: 'column',
        index: j,
        isCompleted: false,
      });
    }
  }

  // Check left diagonal
  let markedDiagLeft = 0;
  for (let i = 0; i < 5; i++) {
    if (board[i][i].marked) markedDiagLeft++;
  }
  if (markedDiagLeft === 4) {
    almost.push({
      type: 'diagonal-left',
      index: 0,
      isCompleted: false,
    });
  }

  // Check right diagonal
  let markedDiagRight = 0;
  for (let i = 0; i < 5; i++) {
    if (board[i][4 - i].marked) markedDiagRight++;
  }
  if (markedDiagRight === 4) {
    almost.push({
      type: 'diagonal-right',
      index: 0,
      isCompleted: false,
    });
  }

  return almost;
}

/**
 * Format line info to readable string
 */
export function formatLineInfo(line: BingoLineInfo): string {
  switch (line.type) {
    case 'row':
      return `Row ${line.index + 1}`;
    case 'column':
      return `Column ${line.index + 1}`;
    case 'diagonal-left':
      return 'Diagonal ↙';
    case 'diagonal-right':
      return 'Diagonal ↖';
    default:
      return 'Unknown Line';
  }
}

/**
 * Convert completed lines to readable strings
 */
export function formatCompletedLines(lines: BingoLineInfo[]): string[] {
  return lines.map(line => formatLineInfo(line));
}

/**
 * Get summary of current progress
 */
export function getProgressSummary(board: BingoBoard): string {
  const progress = getBingoProgress(board);
  const completed = progress.completedLines;

  if (completed.length === 0) {
    return '0/5 Bingo lines - Keep going!';
  }

  const summary = completed.map(line => formatLineInfo(line)).join(', ');
  return `${progress.totalCompleted}/5 Bingo: ${summary}`;
}

/**
 * Get board stats
 */
export function get5LineBoardStats(board: BingoBoard) {
  const progress = getBingoProgress(board);
  const marked = board.flat().filter(c => c.marked).length;

  return {
    markedCells: marked,
    totalCells: 25,
    markedPercentage: Math.round((marked / 25) * 100),
    bingoCount: progress.totalCompleted,
    bingoPercentage: progress.progressPercentage,
    hasWon: progress.hasWon,
    completedLines: progress.completedLines.map(line => formatLineInfo(line)),
  };
}
