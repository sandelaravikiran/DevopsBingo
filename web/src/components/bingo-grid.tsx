'use client';

import { BingoBoard } from '@/lib/bingo-game';
import { cn } from '@/lib/utils';
import { motion } from 'motion/react';

interface BingoGridProps {
  board: BingoBoard;
  onCellClick?: (number: number, rowIndex: number, colIndex: number) => void;
  disabled?: boolean;
  highlightedCells?: Set<string>; // Format: "row-col"
}

export function BingoGrid({ board, onCellClick, disabled = false, highlightedCells = new Set() }: BingoGridProps) {
  return (
    <div className="flex justify-center items-center p-4 w-full">
      <div className="grid grid-cols-5 gap-2 md:gap-3 bg-gradient-to-br from-slate-800 to-slate-900 p-4 md:p-6 rounded-2xl shadow-2xl border border-slate-700 w-full max-w-[450px]">
        {board.map((row, rowIndex) =>
          row.map((cell, colIndex) => {
            const cellKey = `${rowIndex}-${colIndex}`;
            const isHighlighted = highlightedCells.has(cellKey);

            return (
              <motion.button
                key={cellKey}
                whileHover={!disabled ? { scale: 1.05 } : {}}
                whileTap={!disabled ? { scale: 0.95 } : {}}
                onClick={() => !disabled && onCellClick?.(cell.number, rowIndex, colIndex)}
                disabled={disabled || cell.marked}
                className={cn(
                  'w-full aspect-square text-lg md:text-2xl font-bold rounded-lg',
                  'transition-all duration-300 border-2 font-display',
                  'flex items-center justify-center cursor-pointer relative overflow-hidden',
                  cell.marked && isHighlighted
                    ? 'bg-gradient-to-br from-yellow-400 to-amber-600 text-white border-yellow-300 shadow-lg shadow-yellow-500/50'
                    : cell.marked
                      ? 'bg-gradient-to-br from-green-400 to-emerald-600 text-white border-green-300 shadow-lg shadow-green-500/50'
                      : 'bg-gradient-to-br from-slate-700 to-slate-800 text-slate-100 border-slate-600 hover:border-slate-500 hover:shadow-md',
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
                <span className="relative z-10">{cell.number}</span>
              </motion.button>
            );
          })
        )}
      </div>
    </div>
  );
}
