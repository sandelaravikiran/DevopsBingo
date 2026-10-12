'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'motion/react';
import Link from 'next/link';
import {
  Gamepad2,
  Trophy,
  Coins,
  Sparkles,
  Gift,
  Flame,
  Crown,
  Award,
  RotateCw,
  Play,
  BookOpen,
  ShieldCheck,
  ArrowRight,
  User,
  LogOut,
  Wallet,
  Zap,
  Star,
  CheckCircle2,
  Users,
  Dices,
  Info,
  ExternalLink
} from 'lucide-react';
import { awardGamePoints } from '@/lib/reward-utils';

export default function Home() {
  const router = useRouter();

  // Authentication & Session
  const [playerName, setPlayerName] = useState('Player');
  const [userEmail, setUserEmail] = useState('');
  const [username, setUsername] = useState('');
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);

  // User Wallet State
  const [userPoints, setUserPoints] = useState(10000);
  const [userTransactions, setUserTransactions] = useState<any[]>([]);

  // Modals & UI States
  const [showModeModal, setShowModeModal] = useState(false);
  const [showWheelModal, setShowWheelModal] = useState(false);

  // Lucky Wheel State
  const [isSpinning, setIsSpinning] = useState(false);
  const [wheelRotation, setWheelRotation] = useState(0);
  const [spinResult, setSpinResult] = useState<string | null>(null);
  const [wonPoints, setWonPoints] = useState(0);
  const [spinsToday, setSpinsToday] = useState(0);
  const [wheelError, setWheelError] = useState<string | null>(null);
  const [countdown, setCountdown] = useState<string>('00:00:00');

  // Exact Requested Wheel Segments: 100, Better Luck Next Time, 200, 300, 500, Better Luck Next Time
  const wheelSegments = [
    { label: '100 Pts', points: 100, color: '#10b981' },
    { label: 'Better Luck Next Time', points: 0, color: '#475569' },
    { label: '200 Pts', points: 200, color: '#3b82f6' },
    { label: 'Better Luck Next Time', points: 0, color: '#475569' },
    { label: '300 Pts', points: 300, color: '#f59e0b' },
    { label: 'Better Luck Next Time', points: 0, color: '#475569' },
  ];

  // Countdown timer calculation until next calendar day / 24h reset
  useEffect(() => {
    const updateCountdown = () => {
      const now = new Date();
      const nextReset = new Date();
      nextReset.setHours(24, 0, 0, 0);
      const diff = nextReset.getTime() - now.getTime();
      if (diff > 0) {
        const h = Math.floor(diff / (1000 * 60 * 60));
        const m = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
        const s = Math.floor((diff % (1000 * 60)) / 1000);
        setCountdown(`${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`);
      } else {
        setCountdown('00:00:00');
      }
    };
    updateCountdown();
    const interval = setInterval(updateCountdown, 1000);
    return () => clearInterval(interval);
  }, []);

  // Verify auth session & load user account wallet & daily spin count
  useEffect(() => {
    const sessionStr = localStorage.getItem('userSession');
    if (sessionStr) {
      try {
        const parsed = JSON.parse(sessionStr);
        setPlayerName(parsed.fullName || parsed.username || 'Player');
        setUserEmail(parsed.email || '');
        const uName = parsed.username || parsed.email?.split('@')[0] || 'default';
        setUsername(uName);
        setIsLoggedIn(true);

        const userKey = uName;
        const savedWallet = localStorage.getItem(`bingo_wallet_${userKey}`) || localStorage.getItem('bingo_wallet');
        if (savedWallet) {
          const parsedWallet = JSON.parse(savedWallet);
          setUserPoints(parsedWallet.totalPoints ?? 10000);
          setUserTransactions(parsedWallet.transactions || []);
        } else {
          setUserPoints(10000);
        }

        // Load daily spin count
        const todayStr = new Date().toISOString().split('T')[0];
        const savedSpinsStr = localStorage.getItem(`bingo_wheel_spins_${userKey}_${todayStr}`);
        const currentSpins = savedSpinsStr ? parseInt(savedSpinsStr, 10) : 0;
        setSpinsToday(currentSpins);

        // Auto display Lucky Wheel popup on FIRST login of the day if spins are available
        const autoPopupShown = localStorage.getItem(`bingo_wheel_popup_shown_${userKey}_${todayStr}`);
        if (currentSpins < 2 && !autoPopupShown) {
          setShowWheelModal(true);
          localStorage.setItem(`bingo_wheel_popup_shown_${userKey}_${todayStr}`, 'true');
        }
      } catch (e) {
        setIsLoggedIn(false);
      }
    } else {
      setIsLoggedIn(false);
      setPlayerName('Guest Player');
      setUserPoints(10000);
    }
    setIsCheckingAuth(false);
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('userSession');
    localStorage.removeItem('playerName');
    router.push('/login');
  };

  const handlePlayNowClick = () => {
    if (!isLoggedIn) {
      router.push('/login');
    } else {
      setShowModeModal(true);
    }
  };

  const handleStartGame = (mode: 'single' | 'vs-computer' | 'multiplayer' | 'custom') => {
    setShowModeModal(false);
    if (!isLoggedIn) {
      router.push('/login');
      return;
    }
    if (mode === 'single') router.push('/game');
    else if (mode === 'vs-computer') router.push('/vs-computer');
    else if (mode === 'multiplayer') router.push('/multiplayer');
    else if (mode === 'custom') router.push('/create-board');
  };

  // Lucky Wheel Spin Logic (Requires Login, Costs 50 Pts, Max 2 Spins Per Day)
  const handleSpinWheel = () => {
    if (!isLoggedIn) {
      router.push('/login');
      return;
    }

    if (isSpinning) return;
    setWheelError(null);
    setSpinResult(null);

    const todayStr = new Date().toISOString().split('T')[0];
    const userKey = username || userEmail || 'default';
    const currentSpins = parseInt(localStorage.getItem(`bingo_wheel_spins_${userKey}_${todayStr}`) || '0', 10);

    // Rule 1: Max 2 spins per day
    if (currentSpins >= 2) {
      setWheelError('Daily spin limit reached! Maximum 2 spins allowed per day (2/2 used). Please try again tomorrow.');
      return;
    }

    // Rule 2: 50 points spin cost
    if (userPoints < 50) {
      setWheelError('Insufficient points! Spinning the wheel costs 50 Reward Points. Play games to earn more points.');
      return;
    }

    // Deduct 50 points entry fee
    const feeRes = awardGamePoints('Lucky Wheel Spin Fee (-50 Pts)', -50);
    setUserPoints(feeRes.totalPoints);
    setUserTransactions(feeRes.transactions || []);

    // Update spin count for today
    const newSpins = currentSpins + 1;
    localStorage.setItem(`bingo_wheel_spins_${userKey}_${todayStr}`, newSpins.toString());
    setSpinsToday(newSpins);

    setIsSpinning(true);

    const randomIndex = Math.floor(Math.random() * wheelSegments.length);
    const selected = wheelSegments[randomIndex];
    const segmentAngle = 360 / wheelSegments.length;
    const landingDegree = 360 - (randomIndex * segmentAngle + segmentAngle / 2);

    setWheelRotation(prev => {
      const currentBase = Math.floor(prev / 360) * 360;
      return currentBase + (360 * 5) + landingDegree;
    });

    setTimeout(() => {
      setIsSpinning(false);
      if (selected.points > 0) {
        setSpinResult(`🎉 You Won +${selected.points} Pts!`);
        setWonPoints(selected.points);
        const winRes = awardGamePoints(`Lucky Wheel Win (+${selected.points} Pts)`, selected.points);
        setUserPoints(winRes.totalPoints);
        setUserTransactions(winRes.transactions || []);
      } else {
        setSpinResult('😢 Better Luck Next Time!');
        setWonPoints(0);
      }
    }, 4000);
  };

  if (isCheckingAuth) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#0c0919] via-[#140e2b] to-[#1a1238] flex items-center justify-center text-white">
        <div className="text-center space-y-4">
          <div className="w-14 h-14 border-4 border-emerald-400 border-t-transparent rounded-full animate-spin mx-auto shadow-[0_0_20px_rgba(16,185,129,0.5)]" />
          <p className="text-slate-300 font-bold tracking-wide">Loading Bingo Champion UI...</p>
        </div>
      </div>
    );
  }

  const rupeeValue = userPoints * 0.0005;

  return (
    <div className="min-h-screen bg-[#0b0717] text-white overflow-x-hidden relative font-sans selection:bg-emerald-500 selection:text-slate-950">
      {/* Dynamic Animated Background - Gradient Blobs & Floating Particles */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
        <div className="absolute top-[-10%] left-[-10%] w-[50vw] h-[50vw] bg-purple-700/20 rounded-full mix-blend-screen filter blur-[150px] animate-pulse" />
        <div className="absolute top-[30%] right-[-10%] w-[45vw] h-[45vw] bg-blue-600/20 rounded-full mix-blend-screen filter blur-[140px] animate-pulse" />
        <div className="absolute bottom-[-10%] left-[20%] w-[50vw] h-[50vw] bg-emerald-600/15 rounded-full mix-blend-screen filter blur-[160px] animate-pulse" />

        {/* Floating Bingo Balls Background Elements */}
        <motion.div
          animate={{ y: [0, -30, 0], rotate: [0, 15, 0] }}
          transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute top-[15%] left-[8%] w-16 h-16 rounded-full bg-gradient-to-tr from-amber-400 to-amber-200 text-slate-950 font-black text-2xl flex items-center justify-center shadow-[0_0_30px_rgba(245,158,11,0.4)] opacity-25 border border-amber-300"
        >
          7
        </motion.div>
        <motion.div
          animate={{ y: [0, 40, 0], rotate: [0, -20, 0] }}
          transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute top-[60%] right-[6%] w-20 h-20 rounded-full bg-gradient-to-tr from-emerald-400 to-emerald-200 text-slate-950 font-black text-3xl flex items-center justify-center shadow-[0_0_35px_rgba(16,185,129,0.4)] opacity-25 border border-emerald-300"
        >
          25
        </motion.div>
        <motion.div
          animate={{ y: [0, -35, 0], rotate: [0, 25, 0] }}
          transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute bottom-[20%] left-[5%] w-14 h-14 rounded-full bg-gradient-to-tr from-blue-400 to-blue-200 text-slate-950 font-black text-xl flex items-center justify-center shadow-[0_0_25px_rgba(59,130,246,0.4)] opacity-20 border border-blue-300"
        >
          12
        </motion.div>
      </div>

      <div className="relative z-10">
        {/* Navigation Header */}
        <header className="sticky top-0 z-40 backdrop-blur-xl bg-[#0b0717]/80 border-b border-white/10 shadow-2xl">
          <div className="max-w-7xl mx-auto px-4 md:px-8 py-3.5 flex items-center justify-between">
            {/* Logo */}
            <Link href="/" className="flex items-center gap-3 no-underline group">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-400 via-blue-500 to-purple-600 p-0.5 shadow-[0_0_15px_rgba(16,185,129,0.5)] group-hover:scale-105 transition-transform">
                <div className="w-full h-full bg-[#0b0717] rounded-[10px] flex items-center justify-center">
                  <Gamepad2 className="w-5 h-5 text-emerald-400" />
                </div>
              </div>
              <div>
                <span className="text-xl md:text-2xl font-black font-display tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 via-blue-400 to-amber-300">
                  BINGO CHAMPION
                </span>
                <span className="hidden sm:block text-[10px] uppercase font-bold tracking-widest text-emerald-400">
                  Official Skill Rewards App
                </span>
              </div>
            </Link>

            {/* Header Right Actions */}
            <div className="flex items-center gap-2 md:gap-4">
              {isLoggedIn ? (
                <>
                  {/* Wallet Pill (Shown ONLY after login) */}
                  <Link
                    href="/wallet"
                    className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-gradient-to-r from-emerald-500/15 via-blue-500/15 to-purple-500/15 border border-emerald-500/30 hover:border-emerald-500/60 transition-all no-underline shadow-lg hover:scale-105 active:scale-95"
                  >
                    <Coins className="w-4 h-4 text-amber-400 animate-bounce" />
                    <div className="text-left leading-tight">
                      <div className="text-[10px] uppercase tracking-wider font-extrabold text-slate-400">
                        Wallet Balance
                      </div>
                      <div className="text-xs md:text-sm font-black text-emerald-300">
                        {userPoints.toLocaleString()} Pts <span className="text-[11px] text-amber-400">(₹{rupeeValue.toFixed(2)})</span>
                      </div>
                    </div>
                  </Link>

                  {/* User Profile */}
                  <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-900/80 border border-slate-800">
                    <div className="w-7 h-7 rounded-full bg-emerald-500/20 border border-emerald-400/40 flex items-center justify-center text-emerald-300 font-bold text-xs">
                      <User size={14} />
                    </div>
                    <span className="text-xs font-bold text-slate-200">{playerName}</span>
                  </div>

                  {/* Logout Button */}
                  <button
                    onClick={handleLogout}
                    className="p-2.5 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/20 text-rose-400 transition-all cursor-pointer active:scale-95"
                    title="Logout"
                  >
                    <LogOut size={16} />
                  </button>
                </>
              ) : (
                <Link
                  href="/login"
                  className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-blue-500 hover:from-emerald-400 hover:to-blue-400 text-slate-950 font-black text-xs uppercase tracking-wider transition-all shadow-md hover:scale-105 active:scale-95 no-underline flex items-center gap-1.5"
                >
                  <User size={14} />
                  <span>Login / Sign Up</span>
                </Link>
              )}
            </div>
          </div>
        </header>

        {/* Hero Section */}
        <section className="max-w-5xl mx-auto px-4 md:px-8 pt-8 md:pt-16 pb-12">
          <div className="flex flex-col items-center">
            {/* Hero Content (Centered) */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7 }}
              className="w-full space-y-6 text-center"
            >
              {/* Badge */}
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-gradient-to-r from-emerald-500/20 to-blue-500/20 border border-emerald-500/40 text-emerald-300 text-xs font-extrabold uppercase tracking-wider shadow-lg">
                <ShieldCheck size={14} className="text-emerald-400" />
                <span>100% Skill-Based • Safe & Trustworthy Rewards</span>
              </div>

              {/* Title & Tagline */}
              <div className="space-y-3">
                <h1 className="text-4xl sm:text-6xl md:text-7xl font-black font-display tracking-tight leading-none text-white">
                  PLAY <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 via-amber-300 to-blue-400">BINGO</span>
                  <br />
                  WIN REAL <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-400 to-yellow-200">REWARDS</span>
                </h1>
                <p className="text-base sm:text-xl font-bold text-emerald-300 tracking-wide">
                  Play Bingo • Earn Reward Points • Unlock Rewards Every Day
                </p>
              </div>

              {/* Small Description */}
              <p className="text-slate-300 text-sm sm:text-base leading-relaxed max-w-2xl mx-auto">
                Play exciting Bingo games, complete challenges, spin the Lucky Wheel, collect reward points, climb the leaderboard, and redeem exciting rewards.
              </p>

              {/* CTA Action Buttons */}
              <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-4 pt-2">
                <button
                  onClick={handlePlayNowClick}
                  className="px-6 py-4 rounded-2xl bg-gradient-to-r from-emerald-500 via-emerald-400 to-blue-500 hover:from-emerald-400 hover:to-blue-400 text-slate-950 font-black text-sm uppercase tracking-wider shadow-[0_0_30px_rgba(16,185,129,0.4)] transition-all duration-300 active:scale-95 cursor-pointer flex items-center gap-2.5"
                >
                  <Play className="fill-slate-950" size={18} />
                  <span>🟢 Play Now</span>
                </button>

                <button
                  onClick={() => setShowWheelModal(true)}
                  className="px-6 py-4 rounded-2xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 font-black text-sm uppercase tracking-wider shadow-[0_0_30px_rgba(245,158,11,0.4)] transition-all duration-300 active:scale-95 cursor-pointer flex items-center gap-2.5"
                >
                  <RotateCw size={18} className="animate-spin" />
                  <span>🎡 Spin Lucky Wheel</span>
                </button>

                <Link
                  href="/how-to-play"
                  className="px-5 py-4 rounded-2xl bg-slate-900/90 hover:bg-slate-800 border border-slate-700 text-white font-bold text-sm uppercase tracking-wider transition-all duration-300 active:scale-95 cursor-pointer flex items-center gap-2 no-underline"
                >
                  <BookOpen size={18} className="text-blue-400" />
                  <span>📖 How to Play</span>
                </Link>
              </div>

              {/* Expandable Cards Section directly under Logo & Description */}
              <div className="pt-6 space-y-4 max-w-2xl mx-auto">
                {/* Card 1: How to Play */}
                <details className="group rounded-2xl bg-slate-900/80 border border-emerald-500/30 backdrop-blur-xl shadow-xl overflow-hidden transition-all">
                  <summary className="p-4 flex items-center justify-between cursor-pointer list-none select-none font-black text-sm text-white">
                    <span className="flex items-center gap-2 text-emerald-400">
                      <span>🎮</span> How to Play
                    </span>
                    <span className="transition-transform group-open:rotate-180 text-emerald-400">▼</span>
                  </summary>
                  <div className="p-4 pt-0 space-y-2 text-xs text-slate-300 border-t border-slate-800/80">
                    <div className="flex items-center gap-2 pt-2"><span className="w-5 h-5 rounded-full bg-emerald-500/20 text-emerald-300 font-bold flex items-center justify-center text-[10px]">1</span> Create an account.</div>
                    <div className="flex items-center gap-2"><span className="w-5 h-5 rounded-full bg-emerald-500/20 text-emerald-300 font-bold flex items-center justify-center text-[10px]">2</span> Join a Bingo game.</div>
                    <div className="flex items-center gap-2"><span className="w-5 h-5 rounded-full bg-emerald-500/20 text-emerald-300 font-bold flex items-center justify-center text-[10px]">3</span> Mark the called numbers.</div>
                    <div className="flex items-center gap-2"><span className="w-5 h-5 rounded-full bg-emerald-500/20 text-emerald-300 font-bold flex items-center justify-center text-[10px]">4</span> Complete rows, columns or full Bingo.</div>
                    <div className="flex items-center gap-2"><span className="w-5 h-5 rounded-full bg-emerald-500/20 text-emerald-300 font-bold flex items-center justify-center text-[10px]">5</span> Earn Reward Points.</div>
                    <div className="flex items-center gap-2"><span className="w-5 h-5 rounded-full bg-emerald-500/20 text-emerald-300 font-bold flex items-center justify-center text-[10px]">6</span> Redeem rewards after reaching required points.</div>
                  </div>
                </details>

                {/* Card 2: About the Game */}
                <details className="group rounded-2xl bg-slate-900/80 border border-blue-500/30 backdrop-blur-xl shadow-xl overflow-hidden transition-all">
                  <summary className="p-4 flex items-center justify-between cursor-pointer list-none select-none font-black text-sm text-white">
                    <span className="flex items-center gap-2 text-blue-400">
                      <span>ℹ️</span> About the Game
                    </span>
                    <span className="transition-transform group-open:rotate-180 text-blue-400">▼</span>
                  </summary>
                  <div className="p-4 pt-0 grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-slate-300 border-t border-slate-800/80">
                    <div className="flex items-center gap-1.5 pt-2"><CheckCircle2 size={14} className="text-blue-400" /> What is Bingo?</div>
                    <div className="flex items-center gap-1.5"><CheckCircle2 size={14} className="text-blue-400" /> Why play this game?</div>
                    <div className="flex items-center gap-1.5"><CheckCircle2 size={14} className="text-blue-400" /> Daily rewards</div>
                    <div className="flex items-center gap-1.5"><CheckCircle2 size={14} className="text-blue-400" /> Lucky Wheel</div>
                    <div className="flex items-center gap-1.5"><CheckCircle2 size={14} className="text-blue-400" /> Leaderboards</div>
                    <div className="flex items-center gap-1.5"><CheckCircle2 size={14} className="text-blue-400" /> Secure reward system</div>
                    <div className="flex items-center gap-1.5"><CheckCircle2 size={14} className="text-blue-400" /> Fair play</div>
                    <div className="flex items-center gap-1.5"><CheckCircle2 size={14} className="text-blue-400" /> Community features</div>
                  </div>
                </details>
              </div>

              {/* Trust Indicators */}
              <div className="flex items-center justify-center gap-6 pt-4 text-xs font-semibold text-slate-400 border-t border-white/5">
                <div className="flex items-center gap-1.5">
                  <CheckCircle2 size={16} className="text-emerald-400" />
                  <span>Instant UPI Payouts</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <CheckCircle2 size={16} className="text-emerald-400" />
                  <span>Zero Entry Fee</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <CheckCircle2 size={16} className="text-emerald-400" />
                  <span>24/7 Support</span>
                </div>
              </div>
            </motion.div>
          </div>
        </section>

        {/* Active Account Quick Game Hub (Visible ONLY when logged in) */}
        {isLoggedIn && (
          <section className="max-w-7xl mx-auto px-4 md:px-8 py-6">
            <div className="p-6 sm:p-8 rounded-3xl bg-gradient-to-r from-slate-900/95 via-indigo-950/80 to-slate-900/95 border border-emerald-500/40 backdrop-blur-xl shadow-2xl space-y-6">

              {/* Welcome Banner */}
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-white/10 pb-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-emerald-400 to-blue-500 p-0.5 shadow-lg">
                    <div className="w-full h-full bg-slate-950 rounded-[14px] flex items-center justify-center text-emerald-400 font-bold">
                      <User size={24} />
                    </div>
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h2 className="text-xl sm:text-2xl font-black text-white font-display">
                        Welcome Back, <span className="text-emerald-400">{playerName}</span>!
                      </h2>
                      <span className="text-[10px] font-extrabold px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
                        ACTIVE ACCOUNT
                      </span>
                    </div>
                    <p className="text-xs text-slate-400">Select a game mode below to start playing and earning reward points instantly!</p>
                  </div>
                </div>

                {/* Wallet Balance & Quick Lucky Wheel Status removed as requested */}
              </div>

              {/* 4 Quick Game Action Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {/* Play VS Computer */}
                <button
                  onClick={() => router.push('/vs-computer')}
                  className="p-5 rounded-2xl bg-gradient-to-br from-emerald-900/40 to-slate-900 border border-emerald-500/40 hover:border-emerald-400 transition-all hover:-translate-y-1 text-left cursor-pointer group shadow-lg"
                >
                  <div className="flex items-center justify-between mb-3">
                    <div className="w-10 h-10 rounded-xl bg-emerald-500/20 border border-emerald-400/40 flex items-center justify-center text-emerald-300 text-xl group-hover:scale-110 transition-transform">
                      🤖
                    </div>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                      Practice & Win
                    </span>
                  </div>
                  <h3 className="font-black text-base text-white group-hover:text-emerald-300 transition-colors">
                    Play vs Computer
                  </h3>
                  <p className="text-slate-400 text-xs mt-1">Instant practice game with smart AI bot opponent.</p>
                </button>

                {/* Multiplayer Arena */}
                <button
                  onClick={() => router.push('/multiplayer')}
                  className="p-5 rounded-2xl bg-gradient-to-br from-blue-900/40 to-slate-900 border border-blue-500/40 hover:border-blue-400 transition-all hover:-translate-y-1 text-left cursor-pointer group shadow-lg"
                >
                  <div className="flex items-center justify-between mb-3">
                    <div className="w-10 h-10 rounded-xl bg-blue-500/20 border border-blue-400/40 flex items-center justify-center text-blue-300 text-xl group-hover:scale-110 transition-transform">
                      ⚔️
                    </div>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-500/20 text-blue-300 border border-blue-500/30">
                      Live Battle
                    </span>
                  </div>
                  <h3 className="font-black text-base text-white group-hover:text-blue-300 transition-colors">
                    Multiplayer Room
                  </h3>
                  <p className="text-slate-400 text-xs mt-1">Join or create live room to battle players online.</p>
                </button>

                {/* Classic Single Player */}
                <button
                  onClick={() => router.push('/game')}
                  className="p-5 rounded-2xl bg-gradient-to-br from-purple-900/40 to-slate-900 border border-purple-500/40 hover:border-purple-400 transition-all hover:-translate-y-1 text-left cursor-pointer group shadow-lg"
                >
                  <div className="flex items-center justify-between mb-3">
                    <div className="w-10 h-10 rounded-xl bg-purple-500/20 border border-purple-400/40 flex items-center justify-center text-purple-300 text-xl group-hover:scale-110 transition-transform">
                      🎮
                    </div>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-purple-500/20 text-purple-300 border border-purple-500/30">
                      Classic
                    </span>
                  </div>
                  <h3 className="font-black text-base text-white group-hover:text-purple-300 transition-colors">
                    Classic Solo Game
                  </h3>
                  <p className="text-slate-400 text-xs mt-1">Classic 5x5 line matching with reward points.</p>
                </button>

                {/* Custom Board Builder */}
                <button
                  onClick={() => router.push('/create-board')}
                  className="p-5 rounded-2xl bg-gradient-to-br from-amber-900/40 to-slate-900 border border-amber-500/40 hover:border-amber-400 transition-all hover:-translate-y-1 text-left cursor-pointer group shadow-lg"
                >
                  <div className="flex items-center justify-between mb-3">
                    <div className="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-400/40 flex items-center justify-center text-amber-300 text-xl group-hover:scale-110 transition-transform">
                      🛠️
                    </div>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30">
                      Builder
                    </span>
                  </div>
                  <h3 className="font-black text-base text-white group-hover:text-amber-300 transition-colors">
                    Create Custom Board
                  </h3>
                  <p className="text-slate-400 text-xs mt-1">Build & arrange your custom numbers board.</p>
                </button>
              </div>

            </div>
          </section>
        )}

        {/* Statistics Section */}
        <section className="py-12 bg-gradient-to-b from-[#0b0717] via-[#110b26] to-[#0b0717] border-y border-white/5">
          <div className="max-w-7xl mx-auto px-4 md:px-8">
            <div className="text-center mb-8">
              <h2 className="text-xs uppercase font-extrabold tracking-widest text-emerald-400 mb-1">
                PLATFORM PERFORMANCE
              </h2>
              <p className="text-2xl md:text-3xl font-black text-white">Trusted by Millions of Players</p>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
              {[
                { count: '50K+', label: 'Active Players', icon: Users, color: 'text-emerald-400', border: 'border-emerald-500/30' },
                { count: '10M+', label: 'Games Played', icon: Dices, color: 'text-blue-400', border: 'border-blue-500/30' },
                { count: '₹1L+', label: 'Rewards Distributed', icon: Trophy, color: 'text-amber-400', border: 'border-amber-500/30' },
                { count: '100K+', label: 'Reward Points Redeemed', icon: Coins, color: 'text-purple-400', border: 'border-purple-500/30' },
              ].map((stat, idx) => {
                const IconComponent = stat.icon;
                return (
                  <motion.div
                    key={idx}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.1 }}
                    viewport={{ once: true }}
                    className={`p-6 rounded-2xl bg-slate-900/60 border ${stat.border} backdrop-blur-md text-center hover:scale-105 transition-transform duration-300 shadow-xl`}
                  >
                    <IconComponent className={`w-8 h-8 ${stat.color} mx-auto mb-2`} />
                    <div className="text-3xl md:text-4xl font-black font-display text-white mb-1">
                      {stat.count}
                    </div>
                    <div className="text-xs font-semibold text-slate-400">{stat.label}</div>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section className="max-w-7xl mx-auto px-4 md:px-8 py-16">
          <div className="text-center mb-12 space-y-2">
            <h2 className="text-xs uppercase font-extrabold tracking-widest text-emerald-400">
              EXPLORE GAME FEATURES
            </h2>
            <p className="text-3xl md:text-5xl font-black text-white">Everything You Need to Win</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { title: '🎮 Play Bingo', desc: 'Classic 5x5 skill-based Bingo with real-time line tracking & bonuses.', badge: 'Popular', route: '/game' },
              { title: '🎡 Lucky Wheel', desc: 'Spin the wheel daily for free reward points and instant multipliers.', badge: 'Free Spin', action: () => setShowWheelModal(true) },
              { title: '🏆 Leaderboards', desc: 'Compete globally and climb top player ranks for exclusive trophy titles.', badge: 'Weekly', route: '/stats' },
              { title: '💰 Reward Wallet', desc: 'Track points, lifetime earnings & request instant UPI cash redemptions.', badge: 'Instant Payout', route: '/wallet' },
              { title: '🎁 Daily Rewards', desc: 'Log in every day to claim streak points and multiplier bonuses.', badge: 'Daily', action: () => setShowWheelModal(true) },
              { title: '🔥 Daily Challenges', desc: 'Complete daily objectives and missions for bonus reward points.', badge: 'Missions', route: '/game' },
              { title: '👑 Achievements', desc: 'Unlock skill milestones, trophy badges and reward multipliers.', badge: 'Ranks', route: '/stats' },
              { title: '⭐ Badges', desc: 'Showcase your player status and rank emblems on your account profile.', badge: 'Status', route: '/stats' },
            ].map((feat, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.05 }}
                viewport={{ once: true }}
                onClick={() => {
                  if (feat.action) feat.action();
                  else if (feat.route) router.push(feat.route);
                }}
                className="p-6 rounded-2xl bg-gradient-to-br from-slate-900/90 via-slate-900/60 to-slate-850/90 border border-slate-750 hover:border-emerald-400/60 backdrop-blur-xl transition-all duration-300 hover:-translate-y-1.5 shadow-xl cursor-pointer group relative overflow-hidden"
              >
                <div className="flex justify-between items-start mb-4">
                  <div className="text-3xl p-3 rounded-xl bg-slate-800/80 border border-slate-700 group-hover:scale-110 transition-transform">
                    {feat.title.split(' ')[0]}
                  </div>
                  <span className="text-[10px] uppercase tracking-wider font-extrabold px-2.5 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-300">
                    {feat.badge}
                  </span>
                </div>

                <h3 className="text-lg font-bold text-white mb-2 group-hover:text-emerald-300 transition-colors">
                  {feat.title.substring(2)}
                </h3>
                <p className="text-slate-400 text-xs leading-relaxed">{feat.desc}</p>
              </motion.div>
            ))}
          </div>
        </section>





        {/* Footer */}
        <footer className="border-t border-white/10 bg-[#070410] pt-12 pb-8 text-slate-400 text-xs">
          <div className="max-w-7xl mx-auto px-4 md:px-8 space-y-8">
            <div className="grid grid-cols-2 md:grid-cols-5 gap-8">
              {/* Col 1: Brand Info */}
              <div className="col-span-2 space-y-3">
                <div className="flex items-center gap-2">
                  <Gamepad2 className="w-5 h-5 text-emerald-400" />
                  <span className="text-lg font-black text-white font-display">BINGO CHAMPION</span>
                </div>
                <p className="text-slate-400 text-xs leading-relaxed max-w-sm">
                  The ultimate skill-based 5x5 Bingo platform. Earn reward points, complete daily challenges, spin the wheel, and unlock rewards.
                </p>
              </div>



              {/* Col 3: Legal */}
              <div className="space-y-2">
                <div className="font-bold text-white text-xs uppercase tracking-wider mb-2">Legal & Trust</div>
                <ul className="space-y-2 list-none p-0">
                  <li><span className="hover:text-white transition-colors cursor-pointer">About Us</span></li>
                  <li><span className="hover:text-white transition-colors cursor-pointer">Privacy Policy</span></li>
                  <li><span className="hover:text-white transition-colors cursor-pointer">Terms & Conditions</span></li>
                  <li><span className="hover:text-white transition-colors cursor-pointer">Fair Play Policy</span></li>
                </ul>
              </div>

              {/* Col 4: Support & Version */}
              <div className="space-y-2">
                <div className="font-bold text-white text-xs uppercase tracking-wider mb-2">Support & App</div>
                <ul className="space-y-2 list-none p-0">
                  <li><span className="hover:text-white transition-colors cursor-pointer">24/7 Help Center</span></li>
                  <li><span className="hover:text-white transition-colors cursor-pointer">Support Email</span></li>
                  <li className="pt-1"><span className="text-emerald-400 font-bold">App Version v1.1.0</span></li>
                </ul>
              </div>
            </div>

            <div className="pt-6 border-t border-white/5 flex flex-col sm:flex-row justify-between items-center gap-4 text-center sm:text-left">
              <div>© 2026 BINGO CHAMPION. All Rights Reserved. Skill-based reward gaming app.</div>
              <div className="flex gap-4 text-slate-400">
                <span className="hover:text-white cursor-pointer">Facebook</span>
                <span className="hover:text-white cursor-pointer">Instagram</span>
              </div>
            </div>
          </div>
        </footer>
      </div>

      {/* Mode Selection Modal */}
      <AnimatePresence>
        {showModeModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="w-full max-w-lg bg-slate-900 border border-slate-700 p-6 rounded-3xl shadow-2xl space-y-4"
            >
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <h3 className="text-xl font-bold text-white flex items-center gap-2">
                  <Gamepad2 className="text-emerald-400" size={22} />
                  Select Game Mode
                </h3>
                <button
                  onClick={() => setShowModeModal(false)}
                  className="text-slate-400 hover:text-white font-bold"
                >
                  ✕
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                {[
                  { mode: 'single', title: '🎯 Classic Bingo', desc: 'Play solo 5x5 line matching', badge: 'Solo' },
                  { mode: 'vs-computer', title: '🤖 VS Computer', desc: 'Match lines against AI opponent', badge: 'Popular' },
                  { mode: 'multiplayer', title: '👥 Multiplayer Room', desc: 'Join or create custom rooms', badge: 'Live' },
                  { mode: 'custom', title: '✏️ Board Builder', desc: 'Create your custom 5x5 board', badge: 'Custom' },
                ].map(item => (
                  <button
                    key={item.mode}
                    onClick={() => handleStartGame(item.mode as any)}
                    className="p-4 rounded-2xl bg-slate-800/80 border border-slate-700 hover:border-emerald-400 text-left transition-all hover:scale-102 active:scale-95 cursor-pointer group"
                  >
                    <div className="flex justify-between items-center mb-1">
                      <span className="font-bold text-white group-hover:text-emerald-300 text-sm">
                        {item.title}
                      </span>
                      <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300">
                        {item.badge}
                      </span>
                    </div>
                    <p className="text-slate-400 text-xs">{item.desc}</p>
                  </button>
                ))}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Lucky Wheel Full Modal */}
      <AnimatePresence>
        {showWheelModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="w-full max-w-md bg-slate-900 border border-amber-500/40 p-6 rounded-3xl shadow-2xl space-y-4 text-center relative overflow-hidden"
            >
              <button
                onClick={() => setShowWheelModal(false)}
                className="absolute top-4 right-4 text-slate-400 hover:text-white font-bold z-30"
              >
                ✕
              </button>

              <div className="space-y-1">
                <div className="text-xs font-black uppercase tracking-wider text-amber-400">
                  🎉 Daily Lucky Spin
                </div>
                <h3 className="text-2xl font-black text-white flex items-center justify-center gap-2 font-display">
                  <RotateCw className="text-amber-400" size={24} />
                  Lucky Wheel Rewards
                </h3>
                <p className="text-xs text-slate-400">
                  Welcome back! Claim your free daily reward points.
                </p>
                <div className="flex items-center justify-center gap-4 text-xs text-slate-400 pt-1">
                  <span>Spin Fee: <strong className="text-amber-400">50 Points</strong></span>
                  <span>Spins Used: <strong className="text-amber-300">{spinsToday}/2 Today</strong></span>
                </div>
              </div>

              {/* Wheel Graphic */}
              <div className="relative py-3 flex flex-col items-center justify-center">
                <div className="relative w-64 h-64 rounded-full border-4 border-amber-400 shadow-[0_0_40px_rgba(245,158,11,0.4)] overflow-hidden flex items-center justify-center bg-slate-950">
                  <motion.div
                    animate={{ rotate: wheelRotation }}
                    transition={{ duration: 4, ease: [0.15, 0.9, 0.2, 1] }}
                    className="w-full h-full rounded-full relative overflow-hidden"
                  >
                    {wheelSegments.map((seg, idx) => {
                      const rotateAngle = idx * (360 / wheelSegments.length);
                      return (
                        <div
                          key={idx}
                          className="absolute w-1/2 h-1/2 top-0 right-0 origin-bottom-left flex items-center justify-center"
                          style={{
                            transform: `rotate(${rotateAngle}deg)`,
                            backgroundColor: idx % 2 === 0 ? '#1e1b4b' : '#0f172a',
                            borderLeft: '1px solid rgba(255,255,255,0.1)',
                          }}
                        >
                          <span className="text-[10px] font-black text-amber-300 transform rotate-45 translate-x-3 translate-y-2 text-center max-w-[70px] leading-tight">
                            {seg.label}
                          </span>
                        </div>
                      );
                    })}
                  </motion.div>
                  <div className="absolute w-14 h-14 rounded-full bg-gradient-to-tr from-amber-400 to-yellow-200 border-2 border-slate-950 flex items-center justify-center shadow-lg text-slate-950 font-black text-xs z-10">
                    SPIN
                  </div>
                </div>
                <div className="absolute top-0 left-1/2 -translate-x-1/2 w-0 h-0 border-l-[12px] border-l-transparent border-r-[12px] border-r-transparent border-t-[20px] border-t-amber-400 filter drop-shadow-md z-20" />
              </div>

              {spinsToday >= 2 && (
                <div className="p-2.5 rounded-xl bg-slate-950 border border-slate-800 text-xs font-bold text-amber-300 flex items-center justify-center gap-2">
                  <span>⏱️ Next Free Spin in:</span>
                  <span className="font-mono text-emerald-400 font-black text-sm">{countdown}</span>
                </div>
              )}

              {wheelError && (
                <div className="p-3 rounded-xl bg-rose-500/20 border border-rose-500/40 text-rose-300 font-bold text-xs">
                  {wheelError}
                </div>
              )}

              {spinResult && (
                <div className="space-y-3">
                  <div className="p-3 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 font-bold text-sm">
                    🎉 {spinResult}
                  </div>
                  <button
                    onClick={() => {
                      setSpinResult(null);
                      setShowWheelModal(false);
                    }}
                    className="w-full py-3 rounded-xl bg-gradient-to-r from-emerald-500 to-blue-500 text-slate-950 font-black text-xs uppercase tracking-wider shadow-lg hover:scale-102 cursor-pointer"
                  >
                    Continue to Home Page →
                  </button>
                </div>
              )}

              {isLoggedIn ? (
                <button
                  onClick={handleSpinWheel}
                  disabled={isSpinning || spinsToday >= 2}
                  className="w-full py-4 rounded-2xl bg-gradient-to-r from-amber-500 via-yellow-400 to-amber-500 text-slate-950 font-black text-sm uppercase tracking-wider shadow-xl active:scale-95 cursor-pointer disabled:opacity-50"
                >
                  {isSpinning ? 'SPINNING...' : spinsToday >= 2 ? `DAILY LIMIT REACHED (${countdown})` : 'SPIN NOW (50 PTS)'}
                </button>
              ) : (
                <Link
                  href="/login"
                  onClick={() => setShowWheelModal(false)}
                  className="w-full py-4 rounded-2xl bg-gradient-to-r from-amber-500 via-yellow-400 to-amber-500 text-slate-950 font-black text-sm uppercase tracking-wider text-center transition-all shadow-xl hover:scale-102 active:scale-95 cursor-pointer no-underline block"
                >
                  LOG IN TO SPIN LUCKY WHEEL
                </Link>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
