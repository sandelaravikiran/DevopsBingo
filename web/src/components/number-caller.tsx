'use client';

import { motion } from 'motion/react';
import { Play, RotateCcw } from 'lucide-react';
import { cn } from '@/lib/utils';

interface NumberCallerProps {
  currentNumber: number | null;
  calledNumbers: number[];
  onCallNumber: () => void;
  onReset: () => void;
  isGameComplete: boolean;
  disabled?: boolean;
}

export function NumberCaller({
  currentNumber,
  calledNumbers,
  onCallNumber,
  onReset,
  isGameComplete,
  disabled = false,
}: NumberCallerProps) {
  return (
    <div className="w-full max-w-md mx-auto">
      {/* Current Number Display */}
      <div className="mb-6">
        <div className="text-center text-sm text-slate-400 mb-2">CURRENT NUMBER</div>
        <motion.div
          key={currentNumber}
          initial={{ scale: 0.5, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 300, damping: 20 }}
          className={cn(
            'h-32 md:h-40 rounded-2xl flex items-center justify-center text-6xl md:text-8xl font-bold font-display',
            'bg-gradient-to-br border-2',
            currentNumber
              ? 'from-yellow-400 to-amber-500 text-white border-yellow-300 shadow-2xl shadow-yellow-500/50'
              : 'from-slate-700 to-slate-800 text-slate-400 border-slate-600'
          )}
        >
          {currentNumber || '-'}
        </motion.div>
      </div>

      {/* Action Buttons */}
      <div className="flex gap-3 mb-6">
        <button
          onClick={onCallNumber}
          disabled={disabled || isGameComplete}
          className={cn(
            'flex-1 py-3 md:py-4 rounded-lg font-semibold text-white transition-all duration-200',
            'flex items-center justify-center gap-2',
            disabled || isGameComplete
              ? 'bg-slate-600 cursor-not-allowed opacity-50'
              : 'bg-gradient-to-r from-blue-500 to-blue-600 hover:shadow-lg hover:shadow-blue-500/50 active:scale-95'
          )}
        >
          <Play size={18} />
          <span>Call Number</span>
        </button>

        <button
          onClick={onReset}
          disabled={disabled}
          className={cn(
            'px-4 md:px-6 py-3 md:py-4 rounded-lg font-semibold text-white transition-all duration-200',
            'flex items-center justify-center gap-2',
            disabled
              ? 'bg-slate-600 cursor-not-allowed opacity-50'
              : 'bg-slate-700 hover:bg-slate-600 border border-slate-600 active:scale-95'
          )}
        >
          <RotateCcw size={18} />
          <span className="hidden sm:inline">Reset</span>
        </button>
      </div>

      {/* Called Numbers History */}
      <div className="bg-slate-800/50 rounded-lg p-4 border border-slate-700">
        <div className="text-xs text-slate-400 mb-3 uppercase tracking-wider">
          Called Numbers ({calledNumbers.length}/25)
        </div>
        <div className="grid grid-cols-5 gap-2">
          {Array.from({ length: 25 }, (_, i) => i + 1).map(num => (
            <motion.div
              key={num}
              animate={{
                scale: calledNumbers.includes(num) ? 1 : 0.8,
                opacity: calledNumbers.includes(num) ? 1 : 0.3,
              }}
              className={cn(
                'aspect-square flex items-center justify-center text-sm font-bold rounded',
                'transition-all duration-200',
                calledNumbers.includes(num)
                  ? 'bg-gradient-to-br from-purple-500 to-purple-600 text-white shadow-md shadow-purple-500/50'
                  : 'bg-slate-700 text-slate-500'
              )}
            >
              {num}
            </motion.div>
          ))}
        </div>
      </div>

      {/* Game Status */}
      {isGameComplete && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-4 p-3 bg-orange-500/20 border border-orange-500/50 rounded-lg text-center text-orange-300 text-sm font-semibold"
        >
          All numbers called! 🎲
        </motion.div>
      )}
    </div>
  );
}
