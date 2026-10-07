'use client';

import { useState, useEffect, useCallback } from 'react';
import { BingoGrid } from '@/components/bingo-grid';
import { BingoGridHidden } from '@/components/bingo-grid-hidden';
import { WinModal } from '@/components/win-modal';
import { ConfettiExplosion } from '@/components/confetti-explosion';
import {
  initializeGameState,
  markNumber,
  getNextNumber,
  BingoBoard,
  GameState,
  generateBoard,
} from '@/lib/bingo-game';
import {
  initializeComputerPlayer,
  markNumberOnComputer,
  getComputerMove,
  getComputerStats,
  generateStrategicComputerBoard,
  ComputerPlayer,
  Difficulty,
} from '@/lib/computer-ai';
import { getBingoProgress, formatCompletedLines, getCompletedLineCells } from '@/lib/bingo-5line';
import { awardGamePoints, deductGamePoints } from '@/lib/reward-utils';
import { BingoCounter } from '@/components/bingo-counter';
import { motion, AnimatePresence } from 'motion/react';
import Link from 'next/link';
import {
  ArrowLeft,
  Zap,
  Brain,
  Flame,
  Skull,
  Trophy,
  AlertTriangle,
  RotateCcw,
  ShieldAlert,
  Activity,
  ChevronRight,
  TrendingDown,
  Coins,
  Eye,
  X
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface TierStakes {
  winPts: number;
  lossPts: number; // Exactly 75% of winning points
  winVal: number;
  lossVal: number;
  name: string;
  skill: string;
  badgeColor: string;
}

export default function VsComputerPage() {
  const [gameState, setGameState] = useState<GameState | null>(null);
  const [computerPlayer, setComputerPlayer] = useState<ComputerPlayer | null>(null);
  const [difficulty, setDifficulty] = useState<Difficulty>('medium');
  const [showDifficultySelect, setShowDifficultySelect] = useState(true);
  const [showWinModal, setShowWinModal] = useState(false);
  const [showDefeatModal, setShowDefeatModal] = useState(false);
  const [winner, setWinner] = useState<'player' | 'computer' | null>(null);
  const [playerName, setPlayerName] = useState('Player');
  const [isComputerThinking, setIsComputerThinking] = useState(false);

  // Defeat Penalty State
  const [lossPenalty, setLossPenalty] = useState<{
    pts: number;
    value: number;
    remainingPts: number;
    aiName: string;
  } | null>(null);


  // Initialize game
  useEffect(() => {
    const savedName = localStorage.getItem('playerName');
    if (savedName) setPlayerName(savedName);
  }, []);

  // 75% Loss Penalty Stakes Helper
  const getTierStakes = useCallback((diff: Difficulty): TierStakes => {
    switch (diff) {
      case 'very-hard':
        return {
          winPts: 5000,
          lossPts: 3750, // 75% of 5,000
          winVal: 2.50,
          lossVal: 1.88,
          name: 'Grandmaster Minimax Core',
          skill: '99%',
          badgeColor: 'rose'
        };
      case 'hard':
        return {
          winPts: 2000,
          lossPts: 1500, // 75% of 2,000
          winVal: 1.00,
          lossVal: 0.75,
          name: 'Elite Neural AI',
          skill: '85%',
          badgeColor: 'amber'
        };
      case 'medium':
        return {
          winPts: 1000,
          lossPts: 750, // 75% of 1,000
          winVal: 0.50,
          lossVal: 0.38,
          name: 'Tactical Defense Bot',
          skill: '60%',
          badgeColor: 'emerald'
        };
      case 'easy':
      default:
        return {
          winPts: 100,
          lossPts: 50, // 75% of 500
          winVal: 0.25,
          lossVal: 0.19,
          name: 'Novice Bot',
          skill: '30%',
          badgeColor: 'blue'
        };
    }
  }, []);

  // Handle Player Win
  const handlePlayerWin = useCallback((diff: Difficulty) => {
    setWinner('player');
    const stakes = getTierStakes(diff);
    awardGamePoints(`Victory vs ${stakes.name}`, stakes.winPts, stakes.winVal);
    setShowWinModal(true);
    setIsComputerThinking(false);
  }, [getTierStakes]);

  // Handle Computer Win (Deducts 75% of winning points)
  const handleComputerWin = useCallback((comp: ComputerPlayer) => {
    setWinner('computer');
    const stakes = getTierStakes(comp.difficulty);
    const result = deductGamePoints(
      `Defeat vs ${stakes.name} (-75% Penalty)`,
      stakes.lossPts,
      stakes.lossVal
    );
    setLossPenalty({
      pts: stakes.lossPts,
      value: stakes.lossVal,
      remainingPts: result.totalPoints,
      aiName: stakes.name
    });
    setShowDefeatModal(true);
    setIsComputerThinking(false);
  }, [getTierStakes]);

  // Start game
  const startGame = useCallback((selectedDifficulty: Difficulty) => {
    setDifficulty(selectedDifficulty);
    setShowDefeatModal(false);
    setShowWinModal(false);
    setLossPenalty(null);

    // Check for custom board
    const savedBoard = localStorage.getItem('customBoard');
    const savedMode = localStorage.getItem('gameMode');
    let playerBoard: BingoBoard;

    if (savedBoard && savedMode === 'manual-board') {
      playerBoard = JSON.parse(savedBoard);
      localStorage.removeItem('customBoard');
      localStorage.removeItem('gameMode');
    } else {
      playerBoard = generateBoard();
    }

    const playerGameState: GameState = {
      id: Math.random().toString(36).slice(2),
      board: playerBoard,
      calledNumbers: [],
      hasWon: false,
      winType: null,
    };

    const computerBoard =
      selectedDifficulty === 'very-hard'
        ? generateStrategicComputerBoard()
        : initializeGameState(Math.random().toString(36).slice(2)).board;
    const computer = initializeComputerPlayer(computerBoard, selectedDifficulty);

    setGameState(playerGameState);
    setComputerPlayer(computer);
    setShowDifficultySelect(false);

  }, []);

  // Make computer move
  const makeComputerMove = useCallback(
    (currentGameState: GameState, computer: ComputerPlayer) => {
      setIsComputerThinking(true);
      const thinkingDelay = computer.difficulty === 'very-hard' ? 750 : 1100;

      setTimeout(() => {
        const availableNumbers = Array.from({ length: 25 }, (_, i) => i + 1).filter(
          n => !currentGameState.calledNumbers.includes(n)
        );

        if (availableNumbers.length === 0) {
          setIsComputerThinking(false);
          return;
        }

        const computerNumber = getComputerMove(computer, availableNumbers, currentGameState.board);
        if (computerNumber === null) {
          setIsComputerThinking(false);
          return;
        }

        // Mark on computer board
        const newComputerBoard = markNumber(computer.board, computerNumber);
        const computerProgress = getBingoProgress(newComputerBoard);

        const newComputer = {
          ...computer,
          board: newComputerBoard,
          hasWon: computerProgress.hasWon,
          winType: null as any,
        };

        // Mark on player board too
        const newPlayerBoard = markNumber(currentGameState.board, computerNumber);
        const playerProgress = getBingoProgress(newPlayerBoard);

        const updatedGameState = {
          ...currentGameState,
          board: newPlayerBoard,
          calledNumbers: [...currentGameState.calledNumbers, computerNumber],
          hasWon: playerProgress.hasWon,
          winType: null as any,
        };

        setComputerPlayer(newComputer);
        setGameState(updatedGameState);

        if (computerProgress.hasWon) {
          handleComputerWin(newComputer);
          return;
        } else if (playerProgress.hasWon) {
          handlePlayerWin(computer.difficulty);
          return;
        }

        setIsComputerThinking(false);
      }, thinkingDelay);
    },
    [handleComputerWin, handlePlayerWin]
  );

  // Handle player cell click
  const handleCellClick = useCallback(
    (number: number) => {
      if (!gameState || !computerPlayer || isComputerThinking) return;

      setIsComputerThinking(true);

      const newPlayerBoard = markNumber(gameState.board, number);
      const newComputer = markNumberOnComputer(computerPlayer, number);

      const playerProgress = getBingoProgress(newPlayerBoard);
      const computerProgress = getBingoProgress(newComputer.board);

      const newGameState = {
        ...gameState,
        board: newPlayerBoard,
        calledNumbers: [...gameState.calledNumbers, number],
        hasWon: playerProgress.hasWon,
        winType: null as any,
      };

      const updatedComputer = {
        ...newComputer,
        hasWon: computerProgress.hasWon,
      };

      setGameState(newGameState);
      setComputerPlayer(updatedComputer);

      if (playerProgress.hasWon) {
        handlePlayerWin(difficulty);
        return;
      } else if (computerProgress.hasWon) {
        handleComputerWin(updatedComputer);
        return;
      }

      // Computer's turn after brief pause
      setTimeout(() => {
        makeComputerMove(newGameState, updatedComputer);
      }, 1300);
    },
    [gameState, computerPlayer, isComputerThinking, difficulty, handlePlayerWin, handleComputerWin, makeComputerMove]
  );

  // Handle auto call number
  const handleCallNumber = useCallback(() => {
    if (!gameState || !computerPlayer || isComputerThinking) return;

    const nextNumber = getNextNumber(gameState.calledNumbers);
    if (nextNumber === null) return;

    const newPlayerBoard = markNumber(gameState.board, nextNumber);
    const newComputerBoard = markNumber(computerPlayer.board, nextNumber);

    const playerProgress = getBingoProgress(newPlayerBoard);
    const computerProgress = getBingoProgress(newComputerBoard);

    const newGameState = {
      ...gameState,
      board: newPlayerBoard,
      calledNumbers: [...gameState.calledNumbers, nextNumber],
      hasWon: playerProgress.hasWon,
      winType: null as any,
    };

    const newComputer = {
      ...computerPlayer,
      board: newComputerBoard,
      hasWon: computerProgress.hasWon,
      winType: null as any,
    };

    setGameState(newGameState);
    setComputerPlayer(newComputer);

    if (playerProgress.hasWon) {
      handlePlayerWin(difficulty);
    } else if (computerProgress.hasWon) {
      handleComputerWin(newComputer);
    }
  }, [gameState, computerPlayer, isComputerThinking, difficulty, handlePlayerWin, handleComputerWin]);

  // Reset game
  const handleReset = useCallback(() => {
    setShowDifficultySelect(true);
    setGameState(null);
    setComputerPlayer(null);
    setShowWinModal(false);
    setShowDefeatModal(false);
    setWinner(null);
    setLossPenalty(null);
  }, []);

  // -----------------------------------------------------------------
  // 1. DIFFICULTY SELECTION SCREEN (Cyber AI Stakes HUD)
  // -----------------------------------------------------------------
  if (!gameState || !computerPlayer) {
    if (showDifficultySelect) {
      return (
        <div className="min-h-screen bg-gradient-to-br from-slate-950 via-[#0d0a1a] to-slate-950 text-white py-6 md:py-8 font-sans selection:bg-rose-500 selection:text-white">
          <header className="max-w-7xl mx-auto px-4 mb-6">
            <Link
              href="/"
              className="inline-flex items-center gap-2 text-slate-400 hover:text-white transition-colors mb-4 text-sm font-semibold"
            >
              <ArrowLeft size={18} />
              <span>Back to Lobby</span>
            </Link>

            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-white/10 pb-5">
              <div>
                <motion.h1
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="text-3xl md:text-5xl font-black font-display text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 via-blue-400 to-purple-400 mb-1 tracking-tight"
                >
                  🤖 PLAY VS AI OPPONENT
                </motion.h1>
                <p className="text-slate-400 text-sm">
                  Complete 5 horizontal, vertical, or diagonal lines of BINGO to defeat the AI and claim rewards!
                </p>
              </div>
            </div>
          </header>

          <main className="max-w-7xl mx-auto px-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-5 max-w-6xl mx-auto">

              {/* Card 1: Easy */}
              <motion.button
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                onClick={() => startGame('easy')}
                className="p-5 rounded-2xl bg-slate-900/90 border border-blue-500/30 hover:border-blue-400 text-left transition-all active:scale-95 cursor-pointer flex flex-col justify-between group hover:shadow-xl hover:shadow-blue-500/15"
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <div className="w-11 h-11 rounded-xl bg-blue-500/20 border border-blue-400/40 flex items-center justify-center text-2xl group-hover:scale-110 transition-transform">
                      🎮
                    </div>
                    <span className="text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-blue-500/20 text-blue-300 border border-blue-500/30">
                      Skill: 30%
                    </span>
                  </div>
                  <h3 className="text-lg font-black text-white group-hover:text-blue-300 transition-colors">
                    Novice Bot
                  </h3>
                  <p className="text-xs text-slate-400 mt-0.5 mb-4">Random move selector with basic line pursuit.</p>
                </div>

                {/* Reward HUD */}
                <div className="pt-3 border-t border-slate-800 text-xs font-mono">
                  <div className="flex justify-between items-center p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20">
                    <span className="text-emerald-300 font-bold">🟢 REWARD:</span>
                    <span className="text-emerald-400 font-black">+100 PTS</span>
                  </div>
                </div>
              </motion.button>

              {/* Card 2: Medium */}
              <motion.button
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                onClick={() => startGame('medium')}
                className="p-5 rounded-2xl bg-slate-900/90 border border-emerald-500/30 hover:border-emerald-400 text-left transition-all active:scale-95 cursor-pointer flex flex-col justify-between group hover:shadow-xl hover:shadow-emerald-500/15"
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <div className="w-11 h-11 rounded-xl bg-emerald-500/20 border border-emerald-400/40 flex items-center justify-center text-2xl group-hover:scale-110 transition-transform">
                      🤖
                    </div>
                    <span className="text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                      Skill: 60%
                    </span>
                  </div>
                  <h3 className="text-lg font-black text-white group-hover:text-emerald-300 transition-colors">
                    Tactical Bot
                  </h3>
                  <p className="text-xs text-slate-400 mt-0.5 mb-4">Balanced strategy with line blocking tactics.</p>
                </div>

                {/* Reward HUD */}
                <div className="pt-3 border-t border-slate-800 text-xs font-mono">
                  <div className="flex justify-between items-center p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20">
                    <span className="text-emerald-300 font-bold">🟢 REWARD:</span>
                    <span className="text-emerald-400 font-black">+500 PTS</span>
                  </div>
                </div>
              </motion.button>

              {/* Card 3: Hard */}
              <motion.button
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                onClick={() => startGame('hard')}
                className="p-5 rounded-2xl bg-slate-900/90 border border-amber-500/30 hover:border-amber-400 text-left transition-all active:scale-95 cursor-pointer flex flex-col justify-between group hover:shadow-xl hover:shadow-amber-500/15"
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <div className="w-11 h-11 rounded-xl bg-amber-500/20 border border-amber-400/40 flex items-center justify-center text-2xl group-hover:scale-110 transition-transform">
                      🧠
                    </div>
                    <span className="text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30">
                      Skill: 85%
                    </span>
                  </div>
                  <h3 className="text-lg font-black text-white group-hover:text-amber-300 transition-colors">
                    Elite Neural AI
                  </h3>
                  <p className="text-xs text-slate-400 mt-0.5 mb-4">Aggressive line completion & advance planning.</p>
                </div>

                {/* Reward HUD */}
                <div className="pt-3 border-t border-slate-800 text-xs font-mono">
                  <div className="flex justify-between items-center p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20">
                    <span className="text-emerald-300 font-bold">🟢 REWARD:</span>
                    <span className="text-emerald-400 font-black">+2,000 PTS</span>
                  </div>
                </div>
              </motion.button>

              {/* Card 4: Very Hard (Grandmaster AI) */}
              <motion.button
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
                onClick={() => startGame('very-hard')}
                className="p-5 rounded-2xl bg-gradient-to-br from-rose-950/40 via-red-950/20 to-slate-900 border-2 border-rose-500/80 hover:border-rose-400 text-left transition-all active:scale-95 cursor-pointer flex flex-col justify-between relative overflow-hidden group shadow-xl shadow-rose-950/50 ring-1 ring-rose-500/40"
              >
                <div className="absolute top-2 right-2 bg-gradient-to-r from-rose-500 to-amber-500 text-slate-950 font-black text-[9px] uppercase px-2 py-0.5 rounded-full shadow-md animate-pulse">
                  LETHAL
                </div>

                <div>
                  <div className="flex items-center justify-between mb-3">
                    <div className="w-11 h-11 rounded-xl bg-rose-500/20 border border-rose-400/50 flex items-center justify-center text-2xl group-hover:scale-110 transition-transform">
                      🔥
                    </div>
                    <span className="text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-rose-500/25 text-rose-300 border border-rose-500/40 mr-14">
                      Skill: 99%
                    </span>
                  </div>
                  <h3 className="text-lg font-black text-rose-300 group-hover:text-rose-200 transition-colors">
                    Grandmaster Core
                  </h3>
                  <p className="text-xs text-rose-200/70 mt-0.5 mb-4">Minimax line-denial engine with zero mercy.</p>
                </div>

                {/* Reward HUD */}
                <div className="pt-3 border-t border-rose-900/50 text-xs font-mono">
                  <div className="flex justify-between items-center p-2.5 rounded-xl bg-emerald-500/15 border border-emerald-500/30">
                    <span className="text-emerald-300 font-bold">🟢 REWARD:</span>
                    <span className="text-emerald-400 font-black">+5,000 PTS</span>
                  </div>
                </div>
              </motion.button>
            </div>
          </main>
        </div>
      );
    }

    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-800 flex items-center justify-center">
        <div className="text-center space-y-3">
          <Zap className="w-10 h-10 text-emerald-400 animate-pulse mx-auto" />
          <p className="text-slate-300 font-bold tracking-wide">Syncing AI Matrix...</p>
        </div>
      </div>
    );
  }

  const currentStakes = getTierStakes(difficulty);
  const difficultyDisplay =
    difficulty === 'very-hard'
      ? '🔥 Very Hard (Grandmaster)'
      : difficulty.charAt(0).toUpperCase() + difficulty.slice(1);
  const isGameOver = Boolean(winner || gameState.hasWon || computerPlayer?.hasWon);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-800 text-white py-6 md:py-8">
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
              <span>Back</span>
            </Link>
            <h1 className="text-3xl font-black font-display text-transparent bg-clip-text bg-gradient-to-r from-brain to-blue-400">
              vs Computer
            </h1>
            <button
              onClick={handleReset}
              className="text-sm text-slate-400 hover:text-white transition-colors cursor-pointer"
            >
              Change Difficulty
            </button>
          </div>

          {/* Stats Row */}
          <div className="grid grid-cols-2 gap-3">
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="bg-slate-800/50 rounded-lg p-3 border border-slate-700 text-center"
            >
              <div className="text-xs text-slate-400">Difficulty</div>
              <div className="text-lg font-bold">{difficultyDisplay}</div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="bg-slate-800/50 rounded-lg p-3 border border-slate-700 text-center"
            >
              <div className="text-xs text-slate-400">Called</div>
              <div className="text-lg font-bold">{gameState.calledNumbers.length}/25</div>
            </motion.div>
          </div>

          {/* Post-Game Notice Banner */}
          {isGameOver && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              className={cn(
                "mt-4 p-3.5 rounded-xl border flex flex-col sm:flex-row items-center justify-between gap-3 shadow-lg",
                winner === 'player'
                  ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
                  : 'bg-rose-500/15 border-rose-500/40 text-rose-300'
              )}
            >
              <div className="flex items-center gap-2 font-bold text-xs md:text-sm">
                <span>{winner === 'player' ? '🏆' : '💀'}</span>
                <span>
                  {winner === 'player'
                    ? 'Game Finished — You Won!'
                    : 'Game Finished — Computer Won!'}
                </span>
                <span className="text-xs font-normal text-slate-300 hidden sm:inline">
                  • Both boards are revealed for inspection.
                </span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => (winner === 'player' ? setShowWinModal(true) : setShowDefeatModal(true))}
                  className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold border border-slate-600 transition-colors cursor-pointer flex items-center gap-1.5"
                >
                  <Trophy size={14} className="text-amber-400" />
                  <span>View Results</span>
                </button>
                <button
                  onClick={() => startGame(difficulty)}
                  className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition-colors cursor-pointer flex items-center gap-1.5"
                >
                  <RotateCcw size={14} />
                  <span>Play Again</span>
                </button>
              </div>
            </motion.div>
          )}
        </div>
      </header>

      {/* Main Game Layout */}
      <div className="max-w-7xl mx-auto px-4">
        <div className="grid lg:grid-cols-3 gap-6 lg:gap-8">
          {/* Your Board + Counter */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
            className="lg:col-span-1 space-y-4"
          >
            <div>
              <div className="mb-3">
                <h2 className="text-lg font-bold text-emerald-400">Your Board</h2>
                <p className="text-sm text-slate-400">{playerName}</p>
              </div>
              <BingoGrid
                board={gameState.board}
                onCellClick={handleCellClick}
                disabled={gameState.hasWon || isComputerThinking}
                highlightedCells={getCompletedLineCells(gameState.board)}
              />
            </div>

            {/* Your Bingo Counter */}
            <BingoCounter
              count={getBingoProgress(gameState.board).totalCompleted}
              maxCount={5}
              completedLines={formatCompletedLines(getBingoProgress(gameState.board).completedLines)}
              isWinning={gameState.hasWon}
            />
          </motion.div>

          {/* Center Controls */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="lg:col-span-1 flex flex-col gap-6"
          >
            {/* VS Indicator */}
            <div className="h-32 rounded-lg bg-gradient-to-br from-slate-800 to-slate-900 border border-slate-700 flex items-center justify-center">
              <div className="text-center">
                <div className="text-5xl mb-2">{difficulty === 'very-hard' ? '🔥' : '⚔️'}</div>
                <p className="text-sm text-slate-300">VS</p>
                <p className="text-xs text-slate-500 mt-2">{difficultyDisplay}</p>
              </div>
            </div>

            {/* In-Game or Game-Over Center Section */}
            {isGameOver ? (
              <div className="rounded-2xl bg-slate-800/80 border border-slate-700 p-5 text-center space-y-3.5 shadow-xl">
                <div className="text-4xl">
                  {winner === 'player' ? '🏆' : '💀'}
                </div>
                <div>
                  <h3 className="text-lg font-black text-white">
                    {winner === 'player' ? 'Match Finished: Victory!' : 'Match Finished: Defeat'}
                  </h3>
                  <p className="text-xs text-slate-400 mt-1">
                    You can examine both boards and completed lines.
                  </p>
                </div>

                <div className="flex flex-col gap-2.5 pt-1">
                  <button
                    onClick={() => (winner === 'player' ? setShowWinModal(true) : setShowDefeatModal(true))}
                    className="w-full py-2.5 px-4 rounded-xl bg-slate-700 hover:bg-slate-650 text-white font-bold text-xs flex items-center justify-center gap-2 border border-slate-600 transition-all cursor-pointer shadow-md"
                  >
                    <Trophy size={15} className={winner === 'player' ? 'text-amber-400' : 'text-rose-400'} />
                    <span>View Results Modal</span>
                  </button>

                  <button
                    onClick={() => startGame(difficulty)}
                    className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-emerald-500 to-blue-500 hover:from-emerald-400 hover:to-blue-400 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-lg transition-all active:scale-95 cursor-pointer"
                  >
                    <RotateCcw size={15} />
                    <span>Play Again (New Game)</span>
                  </button>

                  <button
                    onClick={handleReset}
                    className="w-full py-2.5 px-4 rounded-xl bg-slate-800 hover:bg-slate-750 text-slate-300 font-semibold text-xs border border-slate-700 transition-all cursor-pointer"
                  >
                    Change Difficulty
                  </button>
                </div>
              </div>
            ) : (
              <>
                {/* Computer Status */}
                <div className="rounded-lg bg-slate-800/50 border border-slate-700 p-4 text-center">
                  <div className="flex items-center justify-center gap-2 mb-3">
                    <Brain size={20} className="text-blue-400" />
                    <span className="text-sm font-semibold text-slate-300">Computer</span>
                  </div>
                  {isComputerThinking ? (
                    <motion.div
                      animate={{ opacity: [0.5, 1, 0.5] }}
                      transition={{ duration: 1.5, repeat: Infinity }}
                      className="text-sm text-blue-300"
                    >
                      Thinking...
                    </motion.div>
                  ) : (
                    <p className="text-xs text-slate-400">Waiting for your move</p>
                  )}
                </div>

                {/* Call Number Button */}
                <button
                  onClick={handleCallNumber}
                  disabled={gameState.hasWon || isComputerThinking}
                  className={cn(
                    'py-4 rounded-lg font-semibold text-white transition-all',
                    gameState.hasWon || isComputerThinking
                      ? 'bg-slate-700 text-slate-500 cursor-not-allowed'
                      : 'bg-gradient-to-r from-emerald-500 to-blue-500 hover:from-emerald-600 hover:to-blue-600 active:scale-95 cursor-pointer'
                  )}
                >
                  🎲 Auto Call Random Number
                </button>
              </>
            )}
          </motion.div>

          {/* Computer Board + Counter */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="lg:col-span-1 space-y-4"
          >
            <div>
              <div className="mb-3 flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-bold text-rose-400">Computer's Board</h2>
                  <p className="text-sm text-slate-400">AI Opponent</p>
                </div>
                {isGameOver && (
                  <span className="text-[11px] font-bold text-amber-300 bg-amber-500/15 border border-amber-500/30 px-2.5 py-1 rounded-full flex items-center gap-1">
                    <Eye size={12} />
                    <span>Revealed</span>
                  </span>
                )}
              </div>

              {isGameOver ? (
                <div>
                  <BingoGrid
                    board={computerPlayer.board}
                    disabled={true}
                    highlightedCells={getCompletedLineCells(computerPlayer.board)}
                  />
                </div>
              ) : (
                <BingoGridHidden
                  board={computerPlayer.board}
                  disabled={true}
                  highlightedCells={getCompletedLineCells(computerPlayer.board)}
                />
              )}
            </div>

            {/* Computer Bingo Counter */}
            <BingoCounter
              count={getBingoProgress(computerPlayer.board).totalCompleted}
              maxCount={5}
              completedLines={formatCompletedLines(getBingoProgress(computerPlayer.board).completedLines)}
              isWinning={computerPlayer.hasWon}
            />
          </motion.div>
        </div>
      </div>

      {/* ============================================================= */}
      {/* 2. VICTORY MODAL                                              */}
      {/* ============================================================= */}
      <WinModal
        isOpen={showWinModal}
        winType={gameState.winType}
        playerName={playerName}
        pointsEarned={currentStakes.winPts}
        onClose={() => setShowWinModal(false)}
        onPlayAgain={handleReset}
      />

      {/* ============================================================= */}
      {/* 3. CYBER AI DEFEAT MODAL (75% Loss Penalty Applied)            */}
      {/* ============================================================= */}
      <AnimatePresence>
        {showDefeatModal && lossPenalty && (
          <div
            onClick={() => setShowDefeatModal(false)}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md cursor-pointer"
          >
            <motion.div
              onClick={e => e.stopPropagation()}
              initial={{ opacity: 0, scale: 0.88, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.88, y: 20 }}
              className="w-full max-w-md bg-slate-900 border-2 border-rose-500/60 p-6 md:p-8 rounded-3xl shadow-2xl shadow-rose-950/50 space-y-5 text-center relative overflow-hidden cursor-default"
            >
              {/* Close Button */}
              <button
                onClick={() => setShowDefeatModal(false)}
                className="absolute top-4 right-4 p-2 text-slate-400 hover:text-white rounded-full bg-slate-800/80 hover:bg-slate-700 transition-colors cursor-pointer"
                title="Close and view board"
              >
                <X size={18} />
              </button>

              {/* Top ambient glow */}
              <div className="absolute top-0 left-1/2 -translate-x-1/2 w-48 h-24 bg-rose-600/20 rounded-full filter blur-2xl pointer-events-none" />

              {/* Skull Icon */}
              <div className="w-18 h-18 rounded-2xl bg-rose-500/20 border-2 border-rose-500/50 flex items-center justify-center mx-auto text-rose-400 shadow-lg shadow-rose-500/20">
                <Skull size={40} className="animate-pulse" />
              </div>

              <div>
                <div className="text-[11px] font-black font-mono tracking-widest text-rose-400 uppercase mb-1">
                  MATCH OVER • LOSS RECORDED
                </div>
                <h3 className="text-2xl font-black text-white">
                  DEFEATED BY {lossPenalty.aiName.toUpperCase()}
                </h3>
                <p className="text-slate-400 text-xs mt-1">
                  The AI completed 5 lines of BINGO before you. A 75% stake penalty has been deducted.
                </p>
              </div>

              {/* Penalty Highlight Box */}
              <div className="p-4 rounded-2xl bg-rose-950/40 border border-rose-500/40 space-y-1">
                <div className="text-xs text-rose-300 font-bold uppercase tracking-wider">
                  75% STAKES PENALTY DEDUCTED
                </div>
                <div className="text-4xl font-black font-display text-rose-400">
                  -{lossPenalty.pts.toLocaleString()} PTS
                </div>
                <div className="text-xs font-semibold text-rose-300/80">
                  Equivalent Value: -₹{lossPenalty.value.toFixed(2)}
                </div>
              </div>

              {/* Remaining Balance Tracker */}
              <div className="p-3 rounded-xl bg-slate-800/80 border border-slate-700 flex justify-between items-center text-xs">
                <span className="text-slate-400 flex items-center gap-1.5">
                  <Coins size={14} className="text-amber-400" />
                  <span>Remaining Balance:</span>
                </span>
                <span className="font-extrabold text-white font-mono text-sm">
                  {lossPenalty.remainingPts.toLocaleString()} Pts
                </span>
              </div>

              {/* Action Buttons */}
              <div className="grid grid-cols-3 gap-2 pt-2">
                <button
                  onClick={() => startGame(difficulty)}
                  className="py-3 px-2 rounded-xl bg-gradient-to-r from-rose-600 to-red-600 hover:from-rose-500 hover:to-red-500 text-white font-black text-xs uppercase tracking-wider shadow-lg shadow-rose-600/30 transition-all active:scale-95 cursor-pointer flex items-center justify-center gap-1"
                >
                  <RotateCcw size={14} />
                  <span>Rematch</span>
                </button>

                <button
                  onClick={() => setShowDefeatModal(false)}
                  className="py-3 px-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs uppercase tracking-wider transition-all border border-slate-600 cursor-pointer flex items-center justify-center gap-1"
                >
                  <Eye size={14} />
                  <span>View Board</span>
                </button>

                <button
                  onClick={handleReset}
                  className="py-3 px-2 rounded-xl bg-slate-800 hover:bg-slate-750 text-slate-300 font-bold text-xs uppercase tracking-wider transition-all border border-slate-700 cursor-pointer flex items-center justify-center"
                >
                  Change Level
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
