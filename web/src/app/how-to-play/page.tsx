'use client';

import { motion } from 'motion/react';
import Link from 'next/link';
import { ArrowLeft, Dices, Users, Trophy } from 'lucide-react';

export default function HowToPlayPage() {
  const steps = [
    {
      number: '1',
      title: 'Enter Your Name',
      description: 'Start by entering your player name on the home page',
      icon: '👤',
    },
    {
      number: '2',
      title: 'Choose Game Mode',
      description: 'Select between Single Player or Multiplayer mode',
      icon: '🎮',
    },
    {
      number: '3',
      title: 'Get Your Board',
      description: 'Receive a unique 5x5 board with shuffled numbers 1-25',
      icon: '📋',
    },
    {
      number: '4',
      title: 'Mark Numbers',
      description: 'Click cells to mark numbers as they are called out',
      icon: '✓',
    },
    {
      number: '5',
      title: 'Complete a Line',
      description: 'Fill any complete row, column, or diagonal',
      icon: '🎯',
    },
    {
      number: '6',
      title: 'Win!',
      description: 'Be the first to complete a line to win the game',
      icon: '🏆',
    },
  ];

  const winConditions = [
    { type: 'Row', description: 'All 5 numbers in any horizontal line marked' },
    { type: 'Column', description: 'All 5 numbers in any vertical line marked' },
    { type: 'Diagonal', description: 'All 5 numbers in either diagonal marked' },
  ];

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
          className="text-4xl font-black font-display text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-blue-400 mb-4"
        >
          How to Play BINGO
        </motion.h1>
        <p className="text-slate-300 text-lg">Learn the rules and start playing today</p>
      </header>

      <main className="max-w-7xl mx-auto px-4">
        {/* Game Steps */}
        <section className="mb-12">
          <h2 className="text-2xl font-bold mb-6">Game Steps</h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {steps.map((step, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                className="p-6 rounded-xl bg-gradient-to-br from-slate-800 to-slate-900 border border-slate-700 hover:border-slate-600 transition-all"
              >
                <div className="flex items-start gap-4">
                  <div className="text-4xl">{step.icon}</div>
                  <div>
                    <div className="text-sm text-emerald-400 font-bold mb-1">Step {step.number}</div>
                    <h3 className="text-lg font-bold text-white mb-2">{step.title}</h3>
                    <p className="text-sm text-slate-400">{step.description}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </section>

        {/* Win Conditions */}
        <section className="mb-12">
          <h2 className="text-2xl font-bold mb-6">Win Conditions</h2>
          <div className="space-y-3">
            {winConditions.map((condition, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.1 }}
                className="p-4 rounded-lg bg-slate-800/50 border border-slate-700 hover:border-slate-600 transition-colors"
              >
                <div className="font-bold text-emerald-400 mb-1">{condition.type}</div>
                <p className="text-slate-300 text-sm">{condition.description}</p>
              </motion.div>
            ))}
          </div>
        </section>

        {/* Tips */}
        <section className="mb-12 p-6 rounded-xl bg-gradient-to-br from-blue-500/20 to-emerald-500/20 border border-blue-500/30">
          <h2 className="text-2xl font-bold mb-4 text-blue-300">💡 Pro Tips</h2>
          <ul className="space-y-2 text-slate-200">
            <li>• Keep track of all called numbers to avoid missing any</li>
            <li>• In multiplayer, race to complete the line first!</li>
            <li>• Your board is unique - numbers are shuffled just for you</li>
            <li>• You can restart the game anytime with the Reset button</li>
            <li>• Confetti celebrates every win - enjoy the moment! 🎉</li>
          </ul>
        </section>

        {/* CTA */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center"
        >
          <Link
            href="/game"
            className="inline-block px-8 py-3 rounded-lg bg-gradient-to-r from-emerald-500 to-emerald-600 text-white font-bold hover:shadow-lg hover:shadow-emerald-500/50 transition-all active:scale-95"
          >
            Start Playing Now
          </Link>
        </motion.div>
      </main>
    </div>
  );
}
