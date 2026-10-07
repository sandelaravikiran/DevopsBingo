'use client';

import { motion } from 'motion/react';

export function Loader() {
  return (
    <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-800">
      <motion.div className="flex flex-col items-center gap-6">
        {/* Animated Bingo Logo */}
        <motion.div
          animate={{ scale: [1, 1.1, 1] }}
          transition={{ duration: 2, repeat: Infinity }}
          className="text-6xl font-black font-display text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-blue-400"
        >
          BINGO
        </motion.div>

        {/* Spinning Dots */}
        <div className="flex gap-2">
          {[0, 1, 2].map(i => (
            <motion.div
              key={i}
              animate={{ y: [0, -10, 0] }}
              transition={{
                duration: 0.6,
                delay: i * 0.1,
                repeat: Infinity,
              }}
              className="w-3 h-3 rounded-full bg-gradient-to-r from-emerald-400 to-blue-400"
            />
          ))}
        </div>

        <p className="text-slate-300 text-sm">Loading game...</p>
      </motion.div>
    </div>
  );
}
