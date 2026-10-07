'use client';

import { motion, AnimatePresence } from 'motion/react';
import { Trophy, RotateCcw, Coins, Sparkles, Eye } from 'lucide-react';
import { cn } from '@/lib/utils';

interface WinModalProps {
  isOpen: boolean;
  winType: 'row' | 'column' | 'diagonal' | null;
  playerName?: string;
  pointsEarned?: number;
  onClose: () => void;
  onPlayAgain: () => void;
}

export function WinModal({ isOpen, winType, playerName, pointsEarned = 1000, onClose, onPlayAgain }: WinModalProps) {
  const winMessages = {
    row: '🎉 Row Complete!',
    column: '📍 Column Complete!',
    diagonal: '✨ Diagonal Complete!',
  };

  const bingoLetters = ['B', 'I', 'N', 'G', 'O'];

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/70 backdrop-blur-md z-40"
          />

          {/* Modal */}
          <motion.div
            initial={{ scale: 0.5, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.5, opacity: 0, y: 20 }}
            transition={{ type: 'spring', stiffness: 300, damping: 25 }}
            className="fixed inset-0 flex items-center justify-center z-50 p-4"
          >
            <div className="bg-gradient-to-br from-slate-900 via-slate-900 to-slate-950 rounded-3xl border-2 border-emerald-400 shadow-2xl max-w-sm w-full p-6 text-center overflow-hidden relative">
              {/* Glowing background effect */}
              <div className="absolute inset-0 bg-gradient-to-r from-emerald-500/20 via-blue-500/10 to-purple-500/20 opacity-30 animate-pulse" />

              {/* Content */}
              <div className="relative z-10 space-y-4">
                {/* Trophy Icon */}
                <motion.div
                  animate={{ y: [0, -10, 0], scale: [1, 1.05, 1] }}
                  transition={{ duration: 1.5, repeat: Infinity }}
                  className="flex justify-center"
                >
                  <Trophy className="w-16 h-16 text-yellow-400 drop-shadow-[0_0_15px_rgba(250,204,21,0.6)]" />
                </motion.div>

                {/* B-I-N-G-O 5 Letter Celebration Badges */}
                <div className="flex justify-center gap-1.5 py-1">
                  {bingoLetters.map((letter, idx) => (
                    <motion.div
                      key={letter}
                      initial={{ scale: 0, rotate: -180 }}
                      animate={{ scale: 1, rotate: 0 }}
                      transition={{ delay: 0.1 * idx, type: 'spring' }}
                      className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-400 to-emerald-600 text-slate-950 font-black text-xl flex items-center justify-center shadow-lg shadow-emerald-500/30 border border-emerald-300"
                    >
                      {letter}
                    </motion.div>
                  ))}
                </div>

                {/* BINGO Text */}
                <div>
                  <motion.h2
                    initial={{ scale: 0.8, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ delay: 0.3, duration: 0.5 }}
                    className="text-4xl font-black font-display text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 via-amber-300 to-blue-400 tracking-wider"
                  >
                    BINGO VICTORY!
                  </motion.h2>
                  <p className="text-xs text-emerald-300 font-semibold tracking-wide uppercase mt-0.5">
                    Full 5 Lines Completed!
                  </p>
                </div>

                {/* Win Message */}
                {winType && (
                  <motion.p
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.4 }}
                    className="text-lg font-bold text-emerald-300"
                  >
                    {winMessages[winType]}
                  </motion.p>
                )}

                {/* Player Name */}
                {playerName && (
                  <motion.p
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.4 }}
                    className="text-slate-300 text-sm font-medium"
                  >
                    Congratulations, <span className="font-bold text-white">{playerName}</span>! 🏆
                  </motion.p>
                )}

                {/* Reward Balance Earned Badge */}
                {pointsEarned > 0 && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.5 }}
                    className="p-3.5 rounded-xl bg-gradient-to-r from-emerald-500/20 via-blue-500/20 to-emerald-500/20 border border-emerald-500/40 text-center space-y-1 shadow-lg"
                  >
                    <div className="flex items-center justify-center gap-1.5 text-xs text-emerald-300 font-bold uppercase tracking-wider">
                      <Sparkles size={14} className="text-amber-400 animate-spin" />
                      <span>Reward Added To Wallet</span>
                    </div>
                    <div className="flex items-center justify-center gap-2 text-2xl font-black text-white">
                      <Coins className="text-amber-400" size={24} />
                      <span>+{pointsEarned.toLocaleString()} PTS</span>
                      <span className="text-xs text-emerald-400 font-bold self-end mb-1">
                        (₹{(pointsEarned * 0.0005).toFixed(2)})
                      </span>
                    </div>
                  </motion.div>
                )}

                {/* Buttons */}
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.6 }}
                  className="flex gap-3 pt-2"
                >
                  <button
                    onClick={onPlayAgain}
                    className={cn(
                      'flex-1 py-3 rounded-xl font-bold text-sm text-white transition-all duration-200',
                      'flex items-center justify-center gap-2',
                      'bg-gradient-to-r from-emerald-500 to-blue-500 hover:from-emerald-400 hover:to-blue-400 hover:shadow-lg hover:shadow-emerald-500/30 active:scale-95'
                    )}
                  >
                    <RotateCcw size={16} />
                    <span>Play Again</span>
                  </button>
                  <button
                    onClick={onClose}
                    className={cn(
                      'flex-1 py-3 rounded-xl font-bold text-sm text-slate-300 hover:text-white transition-all duration-200',
                      'bg-slate-800 hover:bg-slate-750 border border-slate-700 active:scale-95 flex items-center justify-center gap-1.5 cursor-pointer'
                    )}
                  >
                    <Eye size={16} />
                    <span>View Board</span>
                  </button>
                </motion.div>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
