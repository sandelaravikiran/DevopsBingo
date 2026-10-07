'use client';

import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import Link from 'next/link';
import { ArrowLeft, Trophy, TrendingUp, Clock, RotateCcw } from 'lucide-react';
import { cn } from '@/lib/utils';

interface GameRecord {
  id: string;
  date: string;
  duration: string;
  result: 'won' | 'lost';
  winType?: 'row' | 'column' | 'diagonal';
  opponent?: string;
}

export default function StatsPage() {
  const [stats, setStats] = useState({
    gamesPlayed: 0,
    gamesWon: 0,
    winRate: 0,
    bestTime: '--',
    records: [] as GameRecord[],
  });

  useEffect(() => {
    // Load stats from localStorage
    const savedStats = localStorage.getItem('bingoStats');
    if (savedStats) {
      setStats(JSON.parse(savedStats));
    }
  }, []);

  const calculateStats = () => {
    if (stats.gamesPlayed === 0) return { gamesPlayed: 0, gamesWon: 0, winRate: 0 };
    return {
      gamesPlayed: stats.gamesPlayed,
      gamesWon: stats.gamesWon,
      winRate: Math.round((stats.gamesWon / stats.gamesPlayed) * 100),
    };
  };

  const calculated = calculateStats();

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

        <motion.h1
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="text-4xl font-black font-display text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-blue-400 mb-8"
        >
          Your Statistics
        </motion.h1>

        {/* Stats Grid */}
        <div className="grid md:grid-cols-3 gap-4 mb-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="p-6 rounded-xl bg-gradient-to-br from-slate-800 to-slate-900 border border-slate-700"
          >
            <Trophy className="w-8 h-8 text-yellow-400 mb-3" />
            <div className="text-sm text-slate-400 mb-2">Games Won</div>
            <div className="text-4xl font-bold text-white">{calculated.gamesWon}</div>
            <div className="text-xs text-slate-500 mt-2">of {calculated.gamesPlayed} games</div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="p-6 rounded-xl bg-gradient-to-br from-slate-800 to-slate-900 border border-slate-700"
          >
            <TrendingUp className="w-8 h-8 text-emerald-400 mb-3" />
            <div className="text-sm text-slate-400 mb-2">Win Rate</div>
            <div className="text-4xl font-bold text-white">{calculated.winRate}%</div>
            <div className="text-xs text-slate-500 mt-2">Overall performance</div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="p-6 rounded-xl bg-gradient-to-br from-slate-800 to-slate-900 border border-slate-700"
          >
            <Clock className="w-8 h-8 text-blue-400 mb-3" />
            <div className="text-sm text-slate-400 mb-2">Best Time</div>
            <div className="text-4xl font-bold text-white">{stats.bestTime}</div>
            <div className="text-xs text-slate-500 mt-2">Fastest win</div>
          </motion.div>
        </div>
      </header>

      {/* Recent Games */}
      <main className="max-w-7xl mx-auto px-4">
        <h2 className="text-2xl font-bold mb-4">Recent Games</h2>
        {stats.records.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center py-12 text-slate-400"
          >
            <RotateCcw className="w-12 h-12 mx-auto mb-4 opacity-50" />
            <p>No games played yet. Start playing to see your history!</p>
            <Link
              href="/game"
              className="inline-block mt-4 px-6 py-2 rounded-lg bg-gradient-to-r from-emerald-500 to-emerald-600 text-white font-semibold hover:shadow-lg hover:shadow-emerald-500/50 transition-all"
            >
              Play Now
            </Link>
          </motion.div>
        ) : (
          <div className="space-y-3">
            {stats.records.map((record, i) => (
              <motion.div
                key={record.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                className="p-4 rounded-lg bg-slate-800/50 border border-slate-700 hover:border-slate-600 transition-colors flex items-center justify-between"
              >
                <div>
                  <div className="font-semibold text-white mb-1">{record.date}</div>
                  <div className="text-sm text-slate-400">
                    {record.result === 'won' ? `Won via ${record.winType}` : 'Lost'}
                  </div>
                </div>
                <div className="text-right">
                  <div
                    className={cn(
                      'text-sm font-bold mb-1',
                      record.result === 'won' ? 'text-emerald-400' : 'text-red-400'
                    )}
                  >
                    {record.result.toUpperCase()}
                  </div>
                  <div className="text-xs text-slate-400">{record.duration}</div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
