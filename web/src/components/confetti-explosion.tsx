'use client';

import { useMemo } from 'react';
import { motion } from 'motion/react';

interface Confetti {
  id: number;
  left: number;
  delay: number;
  duration: number;
  size: number;
  color: string;
  borderRadius: string;
}

// Pure function to generate confetti particles
function generateConfetti(): Confetti[] {
  const colors = ['#10b981', '#3b82f6', '#fbbf24', '#ec4899', '#8b5cf6'];
  return Array.from({ length: 50 }, (_, i) => ({
    id: i,
    left: Math.random() * 100,
    delay: Math.random() * 0.5,
    duration: 2 + Math.random() * 1,
    size: 8 + Math.random() * 12,
    color: colors[Math.floor(Math.random() * colors.length)],
    borderRadius: Math.random() > 0.5 ? '50%' : '0%',
  }));
}

export function ConfettiExplosion() {
  const confetti = useMemo(() => generateConfetti(), []);

  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden">
      {confetti.map(particle => (
        <motion.div
          key={particle.id}
          initial={{
            top: '-10px',
            left: `${particle.left}%`,
            opacity: 1,
            rotate: 0,
          }}
          animate={{
            top: '100vh',
            opacity: 0,
            rotate: 360,
          }}
          transition={{
            duration: particle.duration,
            delay: particle.delay,
            ease: 'easeIn',
          }}
          className="fixed"
          style={{
            width: particle.size,
            height: particle.size,
            backgroundColor: particle.color,
            borderRadius: particle.borderRadius,
          }}
        />
      ))}
    </div>
  );
}
