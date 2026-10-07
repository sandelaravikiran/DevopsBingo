'use client';

import { motion, AnimatePresence } from 'motion/react';
import { BingoGrid } from '@/components/bingo-grid';
import { BingoBoard } from '@/lib/bingo-game';
import { cn } from '@/lib/utils';
import { X } from 'lucide-react';

interface BoardRevealModalProps {
  isOpen: boolean;
  playerBoard: BingoBoard;
  playerName: string;
  opponentBoard?: BingoBoard;
  opponentName?: string;
  winner?: 'player' | 'opponent' | null;
  onClose: () => void;
}

/**
 * Board Reveal Modal
 * Shows full boards with actual numbers AFTER game ends
 * Both players can see the complete picture
 * Used for transparency and verification
 */
export function BoardRevealModal({
  isOpen,
  playerBoard,
  playerName,
  opponentBoard,
  opponentName = 'Opponent',
  winner,
  onClose,
}: BoardRevealModalProps) {
  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          onClick={onClose}
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            onClick={(e) => e.stopPropagation()}
            className="bg-gradient-to-br from-slate-900 to-slate-950 rounded-2xl border border-slate-700 max-w-6xl w-full max-h-[90vh] overflow-y-auto"
          >
            {/* Header */}
            <div className="sticky top-0 bg-gradient-to-r from-slate-900 to-slate-800 border-b border-slate-700 p-6 flex items-center justify-between">
              <motion.h2
                initial={{ x: -20, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                className="text-2xl font-black font-display text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-blue-400"
              >
                🎮 Final Boards Revealed
              </motion.h2>
              <button
                onClick={onClose}
                className="p-2 hover:bg-slate-700 rounded-lg transition-colors"
              >
                <X className="w-6 h-6 text-slate-400" />
              </button>
            </div>

            {/* Content */}
            <div className="p-6 space-y-8">
              {/* Winner Status */}
              {winner && (
                <motion.div
                  initial={{ y: -20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.2 }}
                  className={cn(
                    'p-4 rounded-lg border-2 text-center',
                    winner === 'player'
                      ? 'bg-gradient-to-br from-yellow-500/20 to-amber-600/20 border-yellow-400'
                      : 'bg-gradient-to-br from-slate-800 to-slate-900 border-slate-600'
                  )}
                >
                  <div className="text-sm font-bold text-slate-300 mb-2">GAME RESULT</div>
                  <div
                    className={cn(
                      'text-2xl font-black font-display',
                      winner === 'player'
                        ? 'text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 to-amber-500'
                        : 'text-slate-400'
                    )}
                  >
                    {winner === 'player'
                      ? `🏆 ${playerName} WINS! 🏆`
                      : `${opponentName} Wins`}
                  </div>
                </motion.div>
              )}

              {/* Boards Comparison */}
              <div className="grid md:grid-cols-2 gap-8">
                {/* Player Board */}
                <motion.div
                  initial={{ x: -40, opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  transition={{ delay: 0.3 }}
                >
                  <div className="mb-4">
                    <h3 className="text-lg font-bold text-emerald-400 mb-2">{playerName}'s Board</h3>
                    <p className="text-sm text-slate-400">
                      Complete board with all numbers revealed
                    </p>
                  </div>
                  <BingoGrid board={playerBoard} disabled={true} />
                </motion.div>

                {/* Opponent Board */}
                {opponentBoard && (
                  <motion.div
                    initial={{ x: 40, opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                    transition={{ delay: 0.3 }}
                  >
                    <div className="mb-4">
                      <h3 className="text-lg font-bold text-blue-400 mb-2">
                        {opponentName}'s Board
                      </h3>
                      <p className="text-sm text-slate-400">
                        Complete board with all numbers revealed
                      </p>
                    </div>
                    <BingoGrid board={opponentBoard} disabled={true} />
                  </motion.div>
                )}
              </div>

              {/* Explanation */}
              <motion.div
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.4 }}
                className="p-4 rounded-lg bg-slate-800/50 border border-slate-700"
              >
                <h4 className="font-bold text-slate-300 mb-2">🔒 Board Security Note</h4>
                <p className="text-sm text-slate-400">
                  During active gameplay, opponent boards only show marked/unmarked status
                  (✓ or •) to prevent unfair advantages. Full boards are revealed here after
                  the game ends for transparency and verification.
                </p>
              </motion.div>

              {/* Close Button */}
              <motion.button
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.5 }}
                onClick={onClose}
                className="w-full py-3 rounded-lg bg-gradient-to-r from-emerald-500 to-emerald-600 text-white font-bold hover:shadow-lg hover:shadow-emerald-500/50 transition-all active:scale-95"
              >
                Close & Return to Game
              </motion.button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
