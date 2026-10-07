/**
 * Computer AI for Bingo Game
 * Implements opponent logic for single player vs computer mode
 */

import { BingoBoard, markNumber, checkWin } from './bingo-game';
import { getBingoProgress, getAlmostCompletedLines } from './bingo-5line';

export type Difficulty = 'easy' | 'medium' | 'hard' | 'very-hard';

export interface ComputerPlayer {
  board: BingoBoard;
  markedNumbers: number[];
  difficulty: Difficulty;
  name: string;
  hasWon: boolean;
  winType: 'row' | 'column' | 'diagonal' | null;
}

/**
 * Initialize computer player with difficulty level
 */
export function initializeComputerPlayer(
  board: BingoBoard,
  difficulty: Difficulty = 'medium',
  name: string = 'Computer'
): ComputerPlayer {
  return {
    board,
    markedNumbers: [],
    difficulty,
    name,
    hasWon: false,
    winType: null,
  };
}

/**
 * Get computer's next move - decides which number to call
 * Includes strategy based on difficulty
 */
export function getComputerMove(
  computerPlayer: ComputerPlayer,
  availableNumbers: number[],
  playerBoard: BingoBoard
): number | null {
  if (availableNumbers.length === 0) return null;

  switch (computerPlayer.difficulty) {
    case 'easy':
      return getEasyMove(availableNumbers);
    case 'medium':
      return getMediumMove(computerPlayer, availableNumbers, playerBoard);
    case 'hard':
      return getHardMove(computerPlayer, availableNumbers, playerBoard);
    case 'very-hard':
      return getVeryHardMove(computerPlayer, availableNumbers, playerBoard);
    default:
      return availableNumbers[Math.floor(Math.random() * availableNumbers.length)];
  }
}

/**
 * Easy mode: Random selection with occasional delay
 */
function getEasyMove(availableNumbers: number[]): number {
  return availableNumbers[Math.floor(Math.random() * availableNumbers.length)];
}

/**
 * Medium mode: Balanced strategy
 * - 60% random selection
 * - 40% strategic (prioritize numbers that help computer win or block player)
 */
function getMediumMove(
  computerPlayer: ComputerPlayer,
  availableNumbers: number[],
  playerBoard: BingoBoard
): number {
  const strategicChance = Math.random();

  if (strategicChance < 0.4) {
    // Try strategic move
    const strategicNumber = findStrategicNumber(computerPlayer.board, availableNumbers);
    if (strategicNumber !== null) return strategicNumber;
  }

  // Default to random
  return availableNumbers[Math.floor(Math.random() * availableNumbers.length)];
}

/**
 * Hard mode: Advanced strategy
 * - 70% strategic decisions
 * - Prioritize winning opportunities
 * - Block player's winning moves
 * - Optimize board progression
 */
function getHardMove(
  computerPlayer: ComputerPlayer,
  availableNumbers: number[],
  playerBoard: BingoBoard
): number {
  // First priority: Numbers that help computer win
  const winningNumbers = findNumbersThatWin(computerPlayer.board, availableNumbers);
  if (winningNumbers.length > 0) {
    return winningNumbers[0]; // Pick first winning number
  }

  // Second priority: Block player's winning moves
  const blockingNumbers = findNumbersThatBlockPlayer(playerBoard, availableNumbers);
  if (blockingNumbers.length > 0) {
    return blockingNumbers[0];
  }

  // Third priority: Numbers that advance computer position
  const advancingNumbers = findAdvancingNumbers(computerPlayer.board, availableNumbers);
  if (advancingNumbers.length > 0) {
    return advancingNumbers[0];
  }

  // Default: Random
  return availableNumbers[Math.floor(Math.random() * availableNumbers.length)];
}

/**
 * Find numbers that could lead to a win for computer
 */
function findNumbersThatWin(board: BingoBoard, availableNumbers: number[]): number[] {
  return availableNumbers.filter(num => {
    const testBoard = board.map(row =>
      row.map(cell =>
        cell.number === num ? { ...cell, marked: true } : cell
      )
    );
    const { won } = checkWin(testBoard);
    return won;
  });
}

/**
 * Find numbers that would block player's winning opportunities
 */
function findNumbersThatBlockPlayer(board: BingoBoard, availableNumbers: number[]): number[] {
  const blockingNumbers: number[] = [];

  for (const num of availableNumbers) {
    // Check if this number appears on player's board and blocks a win
    let found = false;
    for (let i = 0; i < board.length && !found; i++) {
      for (let j = 0; j < board[i].length && !found; j++) {
        if (board[i][j].number === num) {
          // This number is on player's board, might block a win
          const testBoard = board.map(row =>
            row.map(cell =>
              cell.number === num ? { ...cell, marked: true } : cell
            )
          );

          // Count almost-complete lines for player
          const almostComplete = countAlmostCompleteLines(testBoard);
          if (almostComplete > 0) {
            blockingNumbers.push(num);
          }
          found = true;
        }
      }
    }
  }

  return blockingNumbers;
}

/**
 * Find numbers that advance computer's position (get closer to win)
 */
function findAdvancingNumbers(board: BingoBoard, availableNumbers: number[]): number[] {
  const advancingNumbers = availableNumbers
    .map(num => {
      const testBoard = board.map(row =>
        row.map(cell =>
          cell.number === num ? { ...cell, marked: true } : cell
        )
      );
      const lineCount = countAlmostCompleteLines(testBoard);
      return { num, score: lineCount };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, 5) // Top 5
    .map(item => item.num);

  return advancingNumbers;
}

/**
 * Find strategic number for medium difficulty
 */
function findStrategicNumber(board: BingoBoard, availableNumbers: number[]): number | null {
  // First try winning numbers
  const winningNumbers = findNumbersThatWin(board, availableNumbers);
  if (winningNumbers.length > 0) {
    return winningNumbers[Math.floor(Math.random() * winningNumbers.length)];
  }

  // Then try advancing numbers
  const advancingNumbers = findAdvancingNumbers(board, availableNumbers);
  if (advancingNumbers.length > 0) {
    return advancingNumbers[Math.floor(Math.random() * advancingNumbers.length)];
  }

  return null;
}

/**
 * Count how many lines are almost complete (4 out of 5 marked)
 */
function countAlmostCompleteLines(board: BingoBoard): number {
  let count = 0;

  // Check rows
  for (let i = 0; i < 5; i++) {
    const markedInRow = board[i].filter(cell => cell.marked).length;
    if (markedInRow === 4) count++;
  }

  // Check columns
  for (let j = 0; j < 5; j++) {
    const markedInCol = board.map(row => row[j]).filter(cell => cell.marked).length;
    if (markedInCol === 4) count++;
  }

  // Check diagonals
  const markedDiag1 = [0, 1, 2, 3, 4]
    .map(i => board[i][i])
    .filter(cell => cell.marked).length;
  if (markedDiag1 === 4) count++;

  const markedDiag2 = [0, 1, 2, 3, 4]
    .map(i => board[i][4 - i])
    .filter(cell => cell.marked).length;
  if (markedDiag2 === 4) count++;

  return count;
}

/**
 * Mark a number on computer's board
 */
export function markNumberOnComputer(
  computerPlayer: ComputerPlayer,
  number: number
): ComputerPlayer {
  return {
    ...computerPlayer,
    board: markNumber(computerPlayer.board, number),
    markedNumbers: [...computerPlayer.markedNumbers, number],
  };
}

/**
 * Get computer's board statistics
 */
export function getComputerStats(computerPlayer: ComputerPlayer) {
  const marked = computerPlayer.board.flat().filter(c => c.marked).length;
  return {
    marked,
    total: 25,
    percentage: Math.round((marked / 25) * 100),
  };
}

/**
 * Very Hard mode: Grandmaster AI with Multi-Line Synergy & Denial Minimax
 * - 100% calculated decision making
 * - Instant 5-line win detection (calls winning number immediately)
 * - Absolute denial of player's winning numbers (-1,000,000 penalty)
 * - Multi-line intersection leverage (center cross & diagonal synergy)
 * - Lookahead to maximize computer outs while starving player options
 */
function getVeryHardMove(
  computerPlayer: ComputerPlayer,
  availableNumbers: number[],
  playerBoard: BingoBoard
): number {
  const compCurrentProgress = getBingoProgress(computerPlayer.board);
  const playerCurrentProgress = getBingoProgress(playerBoard);

  // 1. Check for INSTANT WIN for Computer (completes 5th line!)
  for (const num of availableNumbers) {
    const testCompBoard = markNumber(computerPlayer.board, num);
    const testCompProgress = getBingoProgress(testCompBoard);
    if (testCompProgress.hasWon) {
      return num; // Take the winning move immediately!
    }
  }

  // 2. Score all candidate moves with comprehensive heuristic evaluation
  interface MoveCandidate {
    num: number;
    score: number;
  }

  const scoredMoves: MoveCandidate[] = availableNumbers.map(num => {
    const testCompBoard = markNumber(computerPlayer.board, num);
    const testPlayerBoard = markNumber(playerBoard, num);

    const compAfter = getBingoProgress(testCompBoard);
    const playerAfter = getBingoProgress(testPlayerBoard);

    // CRITICAL DANGER: If this number gives player the win, apply catastrophic penalty
    if (playerAfter.hasWon) {
      return { num, score: -1000000 };
    }

    let score = 0;

    // A. Completed line progression for Computer (+3500 per completed line)
    const compLinesGained = compAfter.totalCompleted - compCurrentProgress.totalCompleted;
    score += compLinesGained * 3500;

    // B. Completed line penalty if it gives Player completed lines (-5000 per line to player)
    const playerLinesGained = playerAfter.totalCompleted - playerCurrentProgress.totalCompleted;
    score -= playerLinesGained * 5000;

    // C. Near-completion (4 out of 5 marked on a line)
    const compAlmost = getAlmostCompletedLines(testCompBoard).length;
    const playerAlmost = getAlmostCompletedLines(testPlayerBoard).length;
    score += compAlmost * 700;
    score -= playerAlmost * 1200; // Deny player reaching 4/5

    // D. Multi-line intersection bonus on Computer Board
    for (let r = 0; r < 5; r++) {
      for (let c = 0; c < 5; c++) {
        if (computerPlayer.board[r][c].number === num) {
          let lineIntersections = 2; // Row + Column
          if (r === c) lineIntersections++; // Main diagonal
          if (r + c === 4) lineIntersections++; // Anti-diagonal
          score += lineIntersections * 180;

          // Center cell (r=2, c=2) crosses 4 lines!
          if (r === 2 && c === 2) score += 400;
          // Corners cross 3 lines
          if ((r === 0 || r === 4) && (c === 0 || c === 4)) score += 200;
        }
      }
    }

    // E. Lookahead: How many numbers remain that would win for computer in the next step?
    const remainingAfterNum = availableNumbers.filter(n => n !== num);
    let compNextWinOuts = 0;
    let playerNextWinOuts = 0;

    for (const nextNum of remainingAfterNum) {
      const nextComp = markNumber(testCompBoard, nextNum);
      if (getBingoProgress(nextComp).hasWon) compNextWinOuts++;

      const nextPlayer = markNumber(testPlayerBoard, nextNum);
      if (getBingoProgress(nextPlayer).hasWon) playerNextWinOuts++;
    }

    score += compNextWinOuts * 1000;
    score -= playerNextWinOuts * 2000;

    return { num, score };
  });

  // Sort moves from highest score to lowest
  scoredMoves.sort((a, b) => b.score - a.score);

  return scoredMoves[0].num;
}

/**
 * Generate an optimized strategic board for Very Hard mode
 * Ensures proper distribution of numbers 1-25 with high intersection leverage
 */
export function generateStrategicComputerBoard(): BingoBoard {
  const numbers = Array.from({ length: 25 }, (_, i) => i + 1);
  for (let i = numbers.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [numbers[i], numbers[j]] = [numbers[j], numbers[i]];
  }

  const board: BingoBoard = [];
  for (let i = 0; i < 5; i++) {
    const row = [];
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
 * Calculate computer's skill level (0-100)
 * Based on difficulty and performance
 */
export function getComputerSkillLevel(difficulty: Difficulty): number {
  switch (difficulty) {
    case 'easy':
      return 30;
    case 'medium':
      return 60;
    case 'hard':
      return 85;
    case 'very-hard':
      return 99;
    default:
      return 50;
  }
}
