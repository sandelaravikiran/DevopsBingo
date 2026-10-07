'use client';

import { motion } from 'motion/react';
import { Trophy, Zap, Clock } from 'lucide-react';

interface GameStatsProps {
  gamesPlayed: number;
  winRate: number;
  bestTime: string;
}

export function GameStats({ gamesPlayed, winRate, bestTime }: GameStatsProps) {
  const stats = [
    {
      icon: Trophy,
      label: 'Games Played',
      value: gamesPlayed.toString(),
      color: 'text-yellow-400',
    },
    {
      icon: Zap,
      label: 'Win Rate',
      value: `${winRate}%`,
      color: 'text-emerald-400',
    },
    {
      icon: Clock,
      label: 'Best Time',
      value: bestTime,
      color: 'text-blue-400',
    },
  ];

  return (
    <div className="grid grid-cols-3 gap-3 md:gap-4">
      {stats.map((stat, i) => {
        const Icon = stat.icon;
        return (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="p-4 rounded-lg bg-slate-800/50 border border-slate-700 hover:border-slate-600 transition-colors"
          >
            <Icon className={`w-5 h-5 ${stat.color} mb-2`} />
            <div className="text-xs text-slate-400 mb-1">{stat.label}</div>
            <div className="text-xl font-bold text-white">{stat.value}</div>
          </motion.div>
        );
      })}
    </div>
  );
}
