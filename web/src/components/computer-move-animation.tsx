'use client';

import { motion, AnimatePresence } from 'motion/react';
import { Sparkles, Zap, Target } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ComputerMoveAnimationProps {
  isVisible: boolean;
  number?: number;
  moveType?: 'strategic' | 'random' | 'blocking' | 'winning';
  difficulty?: 'easy' | 'medium' | 'hard' | 'very-hard';
  onAnimationComplete?: () => void;
}

export function ComputerMoveAnimation({
  isVisible,
  number,
  moveType = 'random',
  difficulty = 'medium',
  onAnimationComplete,
}: ComputerMoveAnimationProps) {
  const getMoveIcon = () => {
    switch (moveType) {
      case 'strategic':
        return <Brain size={32} className="text-purple-400" />;
      case 'blocking':
        return <Target size={32} className="text-red-400" />;
      case 'winning':
        return <Sparkles size={32} className="text-yellow-400" />;
      default:
        return <Zap size={32} className="text-blue-400" />;
    }
  };

  const getMoveColor = () => {
    switch (moveType) {
      case 'strategic':
        return 'from-purple-500 to-purple-600';
      case 'blocking':
        return 'from-red-500 to-red-600';
      case 'winning':
        return 'from-yellow-500 to-yellow-600';
      default:
        return 'from-blue-500 to-blue-600';
    }
  };

  const getMoveText = () => {
    switch (moveType) {
      case 'strategic':
        return 'Strategic Move!';
      case 'blocking':
        return 'Blocking Your Move!';
      case 'winning':
        return 'Going for the Win!';
      default:
        return 'Random Selection';
    }
  };

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ opacity: 0, scale: 0.5, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.5, y: -20 }}
          onAnimationComplete={onAnimationComplete}
          transition={{ duration: 0.6 }}
          className="fixed inset-0 flex items-center justify-center pointer-events-none z-50"
        >
          <div className="flex flex-col items-center gap-6">
            {/* Number Display */}
            <motion.div
              animate={{ scale: [1, 1.2, 1], rotate: [0, 5, -5, 0] }}
              transition={{ duration: 0.8, repeat: 1 }}
              className={cn(
                'w-32 h-32 rounded-full bg-gradient-to-br flex items-center justify-center',
                'border-4 border-white shadow-2xl',
                getMoveColor()
              )}
            >
              <span className="text-6xl font-black text-white font-display">{number}</span>
            </motion.div>

            {/* Move Icon */}
            <motion.div
              animate={{ y: [0, -10, 0] }}
              transition={{ duration: 0.6, repeat: 1 }}
            >
              {getMoveIcon()}
            </motion.div>

            {/* Move Type Text */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3 }}
              className="text-center"
            >
              <p className="text-2xl font-bold text-white mb-2">{getMoveText()}</p>
              <p className="text-sm text-slate-300 capitalize">{difficulty} Difficulty</p>
            </motion.div>

            {/* Particles Effect */}
            <Particles moveType={moveType} />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function Particles({ moveType }: { moveType: string }) {
  const particleCount = 12;
  const colors = {
    strategic: '#a78bfa',
    blocking: '#f87171',
    winning: '#fbbf24',
    random: '#60a5fa',
  };

  const color = colors[moveType as keyof typeof colors] || colors.random;

  return (
    <>
      {Array.from({ length: particleCount }).map((_, i) => {
        const angle = (i / particleCount) * Math.PI * 2;
        const distance = 100;
        const x = Math.cos(angle) * distance;
        const y = Math.sin(angle) * distance;

        return (
          <motion.div
            key={i}
            initial={{ x: 0, y: 0, opacity: 1, scale: 1 }}
            animate={{ x, y, opacity: 0, scale: 0 }}
            transition={{ duration: 0.8, ease: 'easeOut' }}
            className="absolute w-2 h-2 rounded-full pointer-events-none"
            style={{ backgroundColor: color }}
          />
        );
      })}
    </>
  );
}

/**
 * Computer Thinking Animation - Shows while computer is deciding
 */
export function ComputerThinkingAnimation() {
  return (
    <motion.div className="flex items-center gap-2">
      <span className="text-sm font-semibold text-blue-300">Computer thinking</span>
      <motion.div
        animate={{ opacity: [0.5, 1, 0.5] }}
        transition={{ duration: 1.5, repeat: Infinity }}
        className="flex gap-1"
      >
        <div className="w-2 h-2 rounded-full bg-blue-400" />
        <div className="w-2 h-2 rounded-full bg-blue-400" />
        <div className="w-2 h-2 rounded-full bg-blue-400" />
      </motion.div>
    </motion.div>
  );
}

/**
 * Move Feedback Indicator - Shows result of computer's move
 */
interface MoveFeedbackProps {
  feedback: 'marked' | 'blocked' | 'strategic' | null;
  isVisible: boolean;
}

export function MoveFeedback({ feedback, isVisible }: MoveFeedbackProps) {
  const feedbackConfig = {
    marked: {
      icon: <Zap size={24} />,
      text: 'Number marked on computer board!',
      color: 'text-blue-400',
      bg: 'bg-blue-500/20',
      border: 'border-blue-500/50',
    },
    blocked: {
      icon: <Target size={24} />,
      text: 'Computer blocked your move!',
      color: 'text-red-400',
      bg: 'bg-red-500/20',
      border: 'border-red-500/50',
    },
    strategic: {
      icon: <Sparkles size={24} />,
      text: 'Strategic move executed!',
      color: 'text-purple-400',
      bg: 'bg-purple-500/20',
      border: 'border-purple-500/50',
    },
  };

  const config = feedback ? feedbackConfig[feedback] : null;

  if (!config || !isVisible) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      className={cn(
        'flex items-center gap-3 p-4 rounded-lg border',
        config.bg,
        config.border
      )}
    >
      <div className={config.color}>{config.icon}</div>
      <span className={cn('text-sm font-semibold', config.color)}>{config.text}</span>
    </motion.div>
  );
}

/**
 * Board Comparison Indicator - Shows relative board progress
 */
interface BoardComparisonProps {
  playerProgress: number; // 0-100
  computerProgress: number; // 0-100
  isPlayerWinning: boolean;
}

export function BoardComparison({
  playerProgress,
  computerProgress,
  isPlayerWinning,
}: BoardComparisonProps) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-3"
    >
      {/* Player Progress */}
      <div>
        <div className="flex justify-between text-xs text-slate-400 mb-1">
          <span>Your Progress</span>
          <span>{playerProgress}%</span>
        </div>
        <motion.div className="h-2 rounded-full bg-slate-700 overflow-hidden">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${playerProgress}%` }}
            transition={{ duration: 0.8, ease: 'easeOut' }}
            className="h-full bg-gradient-to-r from-emerald-400 to-emerald-500"
          />
        </motion.div>
      </div>

      {/* Computer Progress */}
      <div>
        <div className="flex justify-between text-xs text-slate-400 mb-1">
          <span>Computer Progress</span>
          <span>{computerProgress}%</span>
        </div>
        <motion.div className="h-2 rounded-full bg-slate-700 overflow-hidden">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${computerProgress}%` }}
            transition={{ duration: 0.8, ease: 'easeOut' }}
            className="h-full bg-gradient-to-r from-blue-400 to-blue-500"
          />
        </motion.div>
      </div>

      {/* Status Indicator */}
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className={cn(
          'text-xs font-semibold text-center p-2 rounded',
          isPlayerWinning
            ? 'bg-emerald-500/20 text-emerald-300'
            : 'bg-blue-500/20 text-blue-300'
        )}
      >
        {isPlayerWinning ? '🎯 You are ahead!' : '⚡ Computer is catching up!'}
      </motion.div>
    </motion.div>
  );
}

// Add Brain icon import
import { Brain } from 'lucide-react';
