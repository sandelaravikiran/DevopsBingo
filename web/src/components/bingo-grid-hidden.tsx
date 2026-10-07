'use client';

import { BingoBoard } from '@/lib/bingo-game';
import { cn } from '@/lib/utils';
import { motion } from 'motion/react';

interface BingoGridHiddenProps {
  board: BingoBoard;
  disabled?: boolean;
  highlightedCells?: Set<string>;
}

/**
 * Secure hidden board - shows only marked/unmarked state
 * Does NOT display opponent's actual numbers
 * Used for opponent boards during active gameplay
 */
export function BingoGridHidden({ board, disabled = false, highlightedCells = new Set() }: BingoGridHiddenProps) {
  return (
    <div className="flex justify-center items-center p-4 w-full">
      <div className="grid grid-cols-5 gap-2 md:gap-3 bg-gradient-to-br from-slate-800 to-slate-900 p-4 md:p-6 rounded-2xl shadow-2xl border border-slate-700 w-full max-w-[450px]">
        {board.map((row, rowIndex) =>
          row.map((cell, colIndex) => {
            const cellKey = `${rowIndex}-${colIndex}`;
            const isHighlighted = highlightedCells.has(cellKey);

            return (
              <motion.div
                key={cellKey}
                className={cn(
                  'w-full aspect-square rounded-lg',
                  'transition-all duration-300 border-2 font-display',
                  'flex items-center justify-center relative overflow-hidden',
                  cell.marked && isHighlighted
                    ? 'bg-gradient-to-br from-yellow-400 to-amber-600 border-yellow-300 shadow-lg shadow-yellow-500/50'
                    : cell.marked
                      ? 'bg-gradient-to-br from-green-400 to-emerald-600 border-green-300 shadow-lg shadow-green-500/50'
                      : 'bg-gradient-to-br from-slate-700 to-slate-800 border-slate-600',
                  disabled && 'cursor-not-allowed opacity-75'
                )}
              >
                {/* Shimmer effect for marked cells in completed lines */}
                {cell.marked && isHighlighted && (
                  <motion.div
                    className="absolute inset-0 bg-gradient-to-r from-transparent via-white to-transparent opacity-0"
                    animate={{ opacity: [0, 0.7, 0] }}
                    transition={{ duration: 1.5, repeat: Infinity }}
                  />
                )}
                {/* Shimmer effect for regular marked cells */}
                {cell.marked && !isHighlighted && (
                  <motion.div
                    className="absolute inset-0 bg-gradient-to-r from-transparent via-white to-transparent opacity-0"
                    animate={{ opacity: [0, 0.5, 0] }}
                    transition={{ duration: 2, repeat: Infinity }}
                  />
                )}

                {/* Display only marked/unmarked indicator */}
                {cell.marked ? (
                  <span className="relative z-10 text-2xl font-black">✓</span>
                ) : (
                  <span className="relative z-10 text-slate-500">•</span>
                )}
              </motion.div>
            );
          })
        )}
      </div>
    </div>
  );
}
