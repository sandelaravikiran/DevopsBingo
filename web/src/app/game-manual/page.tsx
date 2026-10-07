'use client';

import { useState, useEffect, useCallback } from 'react';
import { BingoGrid } from '@/components/bingo-grid';
import { NumberCaller } from '@/components/number-caller';
import { WinModal } from '@/components/win-modal';
import { BingoCounter } from '@/components/bingo-counter';
import { ConfettiExplosion } from '@/components/confetti-explosion';
import {
  initializeGameState,
  markNumber,
  getNextNumber,
  BingoBoard,
  GameState,
} from '@/lib/bingo-game';
import { getBingoProgress, getCompletedLineCells, formatCompletedLines } from '@/lib/bingo-5line';
import { motion } from 'motion/react';
import Link from 'next/link';
import { ArrowLeft, Zap } from 'lucide-react';
import { useRouter } from 'next/navigation';

export default function GameManualPage() {
  const router = useRouter();
  const [gameState, setGameState] = useState<GameState | null>(null);
  const [showWinModal, setShowWinModal] = useState(false);
  const [playerName, setPlayerName] = useState('Player');
  const [customBoard, setCustomBoard] = useState<BingoBoard | null>(null);

  // Initialize game with custom board
  useEffect(() => {
    try {
      // Get custom board from localStorage
      const savedBoard = localStorage.getItem('customBoard');
      const savedName = localStorage.getItem('playerName');

      if (savedBoard) {
        const board = JSON.parse(savedBoard);
        setCustomBoard(board);

        // Initialize game state with custom board
        const state: GameState = {
          id: Math.random().toString(36).slice(2),
          board: board,
          hasWon: false,
          winType: null,
          calledNumbers: [],
        };
        setGameState(state);

        // Clean up after loading
        localStorage.removeItem('customBoard');
        localStorage.removeItem('gameMode');
      } else {
        // No custom board - redirect back
        router.push('/');
        return;
      }

      if (savedName) setPlayerName(savedName);
    } catch (error) {
      console.error('Failed to load custom board:', error);
      router.push('/');
    }
  }, [router]);

  // Handle cell click
  const handleCellClick = useCallback(
    (number: number) => {
      if (!gameState) return;

      const newBoard = markNumber(gameState.board, number);
      const bingoProgress = getBingoProgress(newBoard);

      const newGameState = {
        ...gameState,
        board: newBoard,
        hasWon: bingoProgress.hasWon,
        winType: null as any,
      };

      setGameState(newGameState);

      if (bingoProgress.hasWon) {
        setShowWinModal(true);
      }
    },
    [gameState]
  );

  // Handle number call
  const handleCallNumber = useCallback(() => {
    if (!gameState) return;

    const nextNumber = getNextNumber(gameState.calledNumbers);
    if (nextNumber === null) return;

    setGameState(prev => ({
      ...prev!,
      calledNumbers: [...prev!.calledNumbers, nextNumber],
    }));
  }, [gameState]);

  // Handle reset
  const handleReset = useCallback(() => {
    router.push('/');
  }, [router]);

  // Handle play again
  const handlePlayAgain = () => {
    setShowWinModal(false);
    router.push('/create-board');
  };

  if (!gameState) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-800 flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block p-3 bg-emerald-500/20 rounded-full mb-4">
            <Zap className="w-8 h-8 text-emerald-400 animate-pulse" />
          </div>
          <p className="text-slate-300">Loading game...</p>
        </div>
      </div>
    );
  }

  const isAllNumbersCalled = gameState.calledNumbers.length === 25;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-800 text-white py-6 md:py-8">
      {/* Confetti when won */}
      {showWinModal && <ConfettiExplosion />}

      {/* Header */}
      <header className="mb-8">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex items-center justify-between mb-6">
            <Link
              href="/"
              className="flex items-center gap-2 text-slate-300 hover:text-white transition-colors"
            >
              <ArrowLeft size={20} />
              <span className="text-sm md:text-base">Back</span>
            </Link>
            <h1 className="text-3xl md:text-4xl font-black font-display text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-blue-400">
              BINGO - Custom Board
            </h1>
            <div className="w-12" />
          </div>

          {/* Game Stats */}
          <div className="grid grid-cols-3 md:grid-cols-5 gap-2">
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-slate-800/50 rounded-lg p-3 border border-slate-700 text-center"
            >
              <div className="text-xs text-slate-400">Player</div>
              <div className="text-lg font-bold truncate">{playerName}</div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="bg-slate-800/50 rounded-lg p-3 border border-slate-700 text-center"
            >
              <div className="text-xs text-slate-400">Board Type</div>
              <div className="text-lg font-bold">Custom</div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="bg-slate-800/50 rounded-lg p-3 border border-slate-700 text-center"
            >
              <div className="text-xs text-slate-400">Marked</div>
              <div className="text-lg font-bold">
                {gameState.board.flat().filter(c => c.marked).length}/25
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="bg-slate-800/50 rounded-lg p-3 border border-slate-700 text-center col-span-3 md:col-span-1"
            >
              <div className="text-xs text-slate-400">Called</div>
              <div className="text-lg font-bold">{gameState.calledNumbers.length}/25</div>
            </motion.div>
          </div>
        </div>
      </header>

      {/* Main Game Layout */}
      <div className="max-w-7xl mx-auto px-4">
        <div className="grid md:grid-cols-3 gap-6 lg:gap-8">
          {/* Bingo Grid */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
            className="md:col-span-2"
          >
            <BingoGrid
              board={gameState.board}
              onCellClick={handleCellClick}
              disabled={gameState.hasWon}
              highlightedCells={getCompletedLineCells(gameState.board)}
            />
          </motion.div>

          {/* Sidebar - Number Caller + Bingo Counter */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="space-y-6"
          >
            {/* Bingo Counter */}
            <div>
              <BingoCounter
                count={getBingoProgress(gameState.board).totalCompleted}
                maxCount={5}
                completedLines={formatCompletedLines(
                  getBingoProgress(gameState.board).completedLines
                )}
                isWinning={gameState.hasWon}
              />
            </div>

            {/* Number Caller */}
            <NumberCaller
              currentNumber={gameState.calledNumbers[gameState.calledNumbers.length - 1] || null}
              calledNumbers={gameState.calledNumbers}
              onCallNumber={handleCallNumber}
              onReset={handleReset}
              isGameComplete={isAllNumbersCalled}
              disabled={gameState.hasWon}
            />
          </motion.div>
        </div>
      </div>

      {/* Win Modal */}
      <WinModal
        isOpen={showWinModal}
        winType={gameState.winType}
        playerName={playerName}
        onClose={() => setShowWinModal(false)}
        onPlayAgain={handlePlayAgain}
      />
    </div>
  );
}
