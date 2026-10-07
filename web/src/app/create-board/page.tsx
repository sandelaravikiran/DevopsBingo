'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { GameState } from '@/lib/bingo-game';
import { BoardBuilder } from '@/components/board-builder';
import { motion } from 'motion/react';
import Link from 'next/link';
import { ArrowLeft, Bot, MonitorPlay } from 'lucide-react';

interface BingoCell {
  number: number;
  marked: boolean;
}

export default function CreateBoardPage() {
  const router = useRouter();
  const [playerName, setPlayerName] = useState('');
  const [showModeSelector, setShowModeSelector] = useState(false);
  const [completedBoard, setCompletedBoard] = useState<BingoCell[][] | null>(null);

  useEffect(() => {
    // Get player name from localStorage
    const saved = localStorage.getItem('playerName');
    if (saved) setPlayerName(saved);
  }, []);

  const handleBoardComplete = (numberBoard: number[][]) => {
    // Convert number board to BingoCell format
    const bingoBoard: BingoCell[][] = numberBoard.map(row =>
      row.map(number => ({
        number,
        marked: false,
      }))
    );

    setCompletedBoard(bingoBoard);
    setShowModeSelector(true);
  };

  const handleModeSelect = (mode: 'solo' | 'computer') => {
    if (!completedBoard) return;

    // Save to localStorage for game page to access
    localStorage.setItem('customBoard', JSON.stringify(completedBoard));
    localStorage.setItem('gameMode', 'manual-board');

    if (mode === 'computer') {
      router.push('/vs-computer');
    } else {
      router.push('/game-manual');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-800 text-white py-6 md:py-8">
      {/* Header */}
      <header className="max-w-7xl mx-auto px-4 mb-8">
        <Link
          href="/"
          className="flex items-center gap-2 text-slate-300 hover:text-white transition-colors mb-6"
        >
          <ArrowLeft size={20} />
          <span>Back</span>
        </Link>

        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <h1 className="text-4xl md:text-5xl font-black font-display text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-blue-400 mb-3">
            Create Your Board
          </h1>
          <p className="text-slate-400 text-lg">
            Manually enter or randomize your custom BINGO numbers (1-25)
          </p>
        </motion.div>
      </header>

      {/* Main Content */}
      <main className="max-w-4xl mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-gradient-to-br from-slate-800/50 to-slate-900/50 rounded-2xl border border-slate-700 p-6 md:p-8"
        >
          {/* Player Info */}
          <div className="mb-8 p-4 rounded-lg bg-slate-700/50 border border-slate-600">
            <p className="text-sm text-slate-400">Playing as</p>
            <p className="text-xl font-bold text-white">{playerName || 'Player'}</p>
          </div>

          {/* Board Builder */}
          <BoardBuilder onBoardComplete={handleBoardComplete} />

          {/* Tips Section */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="mt-8 p-6 rounded-lg bg-gradient-to-br from-blue-500/10 to-emerald-500/10 border border-blue-500/30"
          >
            <h3 className="font-bold text-white mb-3">💡 Tips for Strategy</h3>
            <ul className="space-y-2 text-sm text-slate-300">
              <li>✓ Spread numbers across the grid for better chances</li>
              <li>✓ Consider placing important numbers in central positions</li>
              <li>✓ Mix high (13-25) and low (1-12) numbers evenly</li>
              <li>✓ Your custom board will be compared with randomly generated numbers</li>
            </ul>
          </motion.div>
        </motion.div>
      </main>

      {/* Mode Selection Modal */}
      {showModeSelector && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            className="bg-slate-900 border border-slate-700 p-6 md:p-8 rounded-2xl shadow-2xl max-w-md w-full text-center"
          >
            <h2 className="text-2xl md:text-3xl font-black font-display text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-blue-400 mb-4">
              Board Completed! 🎉
            </h2>
            <p className="text-slate-300 mb-8">
              Select your game mode to start playing with your custom board:
            </p>
            <div className="flex flex-col gap-4">
              <button
                onClick={() => handleModeSelect('computer')}
                className="w-full py-4 rounded-xl font-bold bg-gradient-to-r from-purple-500 to-indigo-600 hover:shadow-lg hover:shadow-purple-500/50 text-white transition-all active:scale-95 cursor-pointer flex items-center justify-center gap-2"
              >
                <Bot size={20} />
                <span>Play Against Computer</span>
              </button>
              <button
                onClick={() => handleModeSelect('solo')}
                className="w-full py-4 rounded-xl font-bold bg-gradient-to-r from-emerald-500 to-teal-600 hover:shadow-lg hover:shadow-emerald-500/50 text-white transition-all active:scale-95 cursor-pointer flex items-center justify-center gap-2"
              >
                <MonitorPlay size={20} />
                <span>Play Solo (Direct Play)</span>
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
}
