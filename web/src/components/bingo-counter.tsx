'use client';

import { motion } from 'motion/react';
import { cn } from '@/lib/utils';
import { Trophy, Zap } from 'lucide-react';

interface BingoCounterProps {
  count: number;
  maxCount?: number;
  completedLines?: string[];
  isWinning?: boolean;
  animated?: boolean;
}

export function BingoCounter({
  count,
  maxCount = 5,
  completedLines = [],
  isWinning = false,
  animated = true,
}: BingoCounterProps) {
  const percentage = Math.round((count / maxCount) * 100);
  const isNearWin = count >= 4;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="w-full space-y-4"
    >
      {/* Main Counter Display */}
      <div
        className={cn(
          'p-6 rounded-xl border-2 transition-all',
          isWinning
            ? 'bg-gradient-to-br from-yellow-500/30 to-amber-600/30 border-yellow-400 shadow-lg shadow-yellow-500/50'
            : isNearWin
              ? 'bg-gradient-to-br from-orange-500/20 to-red-600/20 border-orange-400 shadow-md shadow-orange-500/30'
              : 'bg-gradient-to-br from-slate-800 to-slate-900 border-slate-700'
        )}
      >
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            {isWinning && <Trophy className="w-6 h-6 text-yellow-400 animate-bounce" />}
            {isNearWin && !isWinning && <Zap className="w-6 h-6 text-orange-400" />}
            <h3 className="text-lg font-bold text-white">
              {isWinning ? '🎉 BINGO WINNER!' : 'BINGO COUNT'}
            </h3>
          </div>
          <motion.div
            animate={animated && isWinning ? { scale: [1, 1.1, 1] } : {}}
            transition={{ duration: 0.5, repeat: isWinning ? Infinity : 0 }}
            className="text-4xl font-black font-display text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-blue-400"
          >
            {count}/{maxCount}
          </motion.div>
        </div>

        {/* B-I-N-G-O Letter Badges */}
        <div className="grid grid-cols-5 gap-2 mb-4">
          {['B', 'I', 'N', 'G', 'O'].map((letter, idx) => {
            const isCompleted = count > idx;
            return (
              <motion.div
                key={letter}
                initial={false}
                animate={isCompleted ? { scale: [1, 1.15, 1] } : { scale: 1 }}
                transition={{ duration: 0.4 }}
                className={cn(
                  'h-11 rounded-xl flex items-center justify-center font-black text-lg border transition-all duration-300 shadow-md',
                  isCompleted
                    ? 'bg-gradient-to-br from-emerald-400 to-emerald-600 border-emerald-300 text-slate-950 shadow-emerald-500/40 shadow-lg scale-105'
                    : 'bg-slate-800/80 border-slate-700 text-slate-500'
                )}
              >
                {letter}
              </motion.div>
            );
          })}
        </div>

        {/* Progress Bar */}
        <div className="space-y-2">
          <div className="flex justify-between text-xs text-slate-400 mb-2">
            <span>Progress</span>
            <span>{percentage}%</span>
          </div>
          <motion.div
            className="h-3 rounded-full bg-slate-700/50 overflow-hidden border border-slate-600"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${percentage}%` }}
              transition={{ duration: 0.8, ease: 'easeOut' }}
              className={cn(
                'h-full rounded-full transition-all',
                isWinning
                  ? 'bg-gradient-to-r from-yellow-400 to-amber-500 shadow-lg shadow-yellow-500/50'
                  : isNearWin
                    ? 'bg-gradient-to-r from-orange-400 to-red-500 shadow-md shadow-orange-500/30'
                    : 'bg-gradient-to-r from-emerald-400 to-blue-500'
              )}
            />
          </motion.div>
        </div>
      </div>

      {/* Completed Lines List */}
      {completedLines.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="p-4 rounded-lg bg-slate-800/50 border border-slate-700"
        >
          <div className="text-xs font-bold text-slate-300 mb-3 uppercase tracking-wide">
            Completed Lines ({completedLines.length})
          </div>
          <div className="flex flex-wrap gap-2">
            {completedLines.map((line, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: i * 0.1 }}
                className="px-3 py-1 bg-gradient-to-r from-emerald-500/20 to-blue-500/20 border border-emerald-500/50 rounded-full text-xs font-semibold text-emerald-300"
              >
                ✓ {line}
              </motion.div>
            ))}
          </div>
        </motion.div>
      )}

      {/* Status Messages */}
      {!isWinning && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-center text-sm text-slate-400"
        >
          {count === 0 && <p>🎯 Complete 5 lines to win!</p>}
          {count === 1 && <p>🔥 Great start! {maxCount - count} more to go!</p>}
          {count === 2 && <p>⚡ You're making progress! {maxCount - count} more to go!</p>}
          {count === 3 && <p>🌟 Almost there! {maxCount - count} more to go!</p>}
          {count === 4 && <p>🚀 So close! Just 1 more line needed!</p>}
        </motion.div>
      )}

      {isWinning && (
        <motion.div
          initial={{ opacity: 0, scale: 0.5 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.3 }}
          className="text-center text-sm font-bold text-yellow-300 p-3 bg-yellow-500/20 border border-yellow-500/50 rounded-lg"
        >
          ✨ You completed all 5 Bingo lines! Celebration time! ✨
        </motion.div>
      )}
    </motion.div>
  );
}

/**
 * Compact Bingo Counter - For header/sidebar
 */
interface CompactBingoCounterProps {
  count: number;
  maxCount?: number;
  size?: 'sm' | 'md' | 'lg';
}

export function CompactBingoCounter({
  count,
  maxCount = 5,
  size = 'md',
}: CompactBingoCounterProps) {
  const sizeClasses = {
    sm: 'text-xl',
    md: 'text-2xl',
    lg: 'text-3xl',
  };

  return (
    <motion.div
      animate={{ scale: count > 0 ? [1, 1.05, 1] : 1 }}
      transition={{ duration: 0.5 }}
      className={cn(
        'px-4 py-2 rounded-lg bg-gradient-to-r from-emerald-500/20 to-blue-500/20 border border-emerald-500/50 text-center',
        'font-bold font-display',
        sizeClasses[size]
      )}
    >
      <div className="text-xs text-slate-400 mb-1">BINGO</div>
      <div className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-blue-400">
        {count}/{maxCount}
      </div>
    </motion.div>
  );
}
