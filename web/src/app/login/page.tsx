'use client';

import { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'motion/react';
import { PasswordStrength } from '@/components/password-strength';
import {
  Mail,
  Lock,
  User,
  Phone,
  ShieldCheck,
  Eye,
  EyeOff,
  ArrowLeft,
  CheckCircle,
  HelpCircle,
  KeyRound,
  AlertCircle
} from 'lucide-react';
import Link from 'next/link';
import { cn } from '@/lib/utils';

type ViewState = 'login' | 'signup' | 'forgot' | 'email-verify' | 'otp-verify';

export default function LoginPage() {
  const router = useRouter();
  const [view, setView] = useState<ViewState>('login');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // Form Fields - Login
  const [loginIdentifier, setLoginIdentifier] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);

  // Form Fields - Signup
  const [fullName, setFullName] = useState('');
  const [signupEmail, setSignupEmail] = useState('');
  const [signupPhone, setSignupPhone] = useState('');
  const [signupPassword, setSignupPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [termsAccepted, setTermsAccepted] = useState(false);

  // Forgot Password Field
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotSuccess, setForgotSuccess] = useState(false);

  // Verification codes
  const [emailCode, setEmailCode] = useState('');
  const [otpCodes, setOtpCodes] = useState<string[]>(Array(6).fill(''));
  const otpRefs = [
    useRef<HTMLInputElement>(null),
    useRef<HTMLInputElement>(null),
    useRef<HTMLInputElement>(null),
    useRef<HTMLInputElement>(null),
    useRef<HTMLInputElement>(null),
    useRef<HTMLInputElement>(null)
  ];

  // Validation & Error States
  const [errors, setErrors] = useState<{ [key: string]: string }>({});

  // Theme support local detection
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');

  useEffect(() => {
    const session = localStorage.getItem('userSession');
    if (session) {
      window.location.href = '/';
      return;
    }
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme === 'light' || savedTheme === 'dark') {
      setTheme(savedTheme);
    }
  }, []);

  // Validation functions
  const validateEmail = (email: string) => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  };

  const validatePhone = (phone: string) => {
    return /^\+?[0-9]{10,14}$/.test(phone);
  };

  // Handle Login Submit
  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newErrors: { [key: string]: string } = {};

    if (!loginIdentifier.trim()) {
      newErrors.loginIdentifier = 'Username or Email is required';
    }
    if (!loginPassword) {
      newErrors.loginPassword = 'Password is required';
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    // Find user in mock database (localStorage)
    const users = JSON.parse(localStorage.getItem('registeredUsers') || '[]');
    const user = users.find((u: any) => 
      u.email === loginIdentifier || u.username === loginIdentifier
    );

    if (!user) {
      setErrors({ loginIdentifier: 'Account not found. Please sign up first.' });
      return;
    }

    if (user.password !== loginPassword) {
      setErrors({ loginPassword: 'Incorrect password.' });
      return;
    }

    // Success Action
    setErrors({});
    localStorage.setItem('playerName', user.username);
    localStorage.setItem('userSession', JSON.stringify({
      username: user.username,
      email: user.email,
      fullName: user.fullName
    }));

    window.location.href = '/';
  };

  // Handle Signup Submit
  const handleSignupSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newErrors: { [key: string]: string } = {};

    if (!fullName.trim()) newErrors.fullName = 'Full Name is required';
    if (!validateEmail(signupEmail)) newErrors.signupEmail = 'Valid Email is required';
    if (signupPassword.length < 8) newErrors.signupPassword = 'Min 8 chars required';
    if (signupPassword !== confirmPassword) newErrors.confirmPassword = 'Passwords do not match';
    if (!termsAccepted) newErrors.terms = 'Please accept Terms & Conditions';

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    // Clear Errors and proceed to Email Verification screen
    setErrors({});
    setView('email-verify');
  };

  // Handle Email Verification Code Submit
  const handleEmailVerifySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (emailCode.length < 4) {
      setErrors({ emailCode: 'Please enter a valid 4-digit code' });
      return;
    }

    const newUser = {
      username: signupEmail.split('@')[0],
      email: signupEmail,
      fullName: fullName,
      password: signupPassword
    };

    const users = JSON.parse(localStorage.getItem('registeredUsers') || '[]');
    
    // Check if email already registered
    if (users.some((u: any) => u.email === signupEmail)) {
       setErrors({ emailCode: 'This email is already registered.' });
       return;
    }

    users.push(newUser);
    localStorage.setItem('registeredUsers', JSON.stringify(users));

    // Complete Registration Action - Grant ₹5 Signup Bonus (10,000 Points)
    setErrors({});
    localStorage.setItem('playerName', fullName);
    localStorage.setItem('userSession', JSON.stringify({
      username: newUser.username,
      email: newUser.email,
      fullName: newUser.fullName
    }));

    const initialWallet = {
      version: 2,
      totalPoints: 10000,
      lifetimeEarnings: 10000,
      redeemedPoints: 0,
      transactions: [
        {
          id: `tx_${Date.now()}`,
          activity: 'Signup Bonus (₹5)',
          points: 10000,
          rewardValue: 5.0,
          date: new Date().toLocaleString(),
          type: 'EARN'
        }
      ]
    };
    if (newUser.username) localStorage.setItem(`bingo_wallet_${newUser.username}`, JSON.stringify(initialWallet));
    if (newUser.email) localStorage.setItem(`bingo_wallet_${newUser.email}`, JSON.stringify(initialWallet));
    localStorage.setItem('bingo_wallet', JSON.stringify(initialWallet));

    window.location.href = '/';
  };

  // OTP autofocus movement
  const handleOtpChange = (index: number, val: string) => {
    if (isNaN(Number(val))) return;
    const newCodes = [...otpCodes];
    newCodes[index] = val.slice(-1); // Keep last digit
    setOtpCodes(newCodes);

    // Auto-advance
    if (val && index < 5) {
      otpRefs[index + 1].current?.focus();
    }
  };

  const handleOtpKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !otpCodes[index] && index > 0) {
      const newCodes = [...otpCodes];
      newCodes[index - 1] = '';
      setOtpCodes(newCodes);
      otpRefs[index - 1].current?.focus();
    }
  };

  // Handle OTP Submission
  const handleOtpVerifySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const joinedCode = otpCodes.join('');
    if (joinedCode.length < 6) {
      setErrors({ otp: 'Please enter complete 6-digit OTP' });
      return;
    }

    const newUser = {
      username: signupEmail.split('@')[0],
      email: signupEmail,
      phone: signupPhone,
      fullName: fullName,
      password: signupPassword
    };

    const users = JSON.parse(localStorage.getItem('registeredUsers') || '[]');
    
    // Check if email already registered
    if (users.some((u: any) => u.email === signupEmail)) {
       setErrors({ otp: 'This email is already registered.' });
       return;
    }

    users.push(newUser);
    localStorage.setItem('registeredUsers', JSON.stringify(users));

    // Complete Registration Action - Grant ₹5 Signup Bonus (10,000 Points)
    setErrors({});
    localStorage.setItem('playerName', fullName);
    localStorage.setItem('userSession', JSON.stringify({
      username: newUser.username,
      email: newUser.email,
      phone: newUser.phone,
      fullName: newUser.fullName
    }));

    const initialWallet = {
      version: 2,
      totalPoints: 10000,
      lifetimeEarnings: 10000,
      redeemedPoints: 0,
      transactions: [
        {
          id: `tx_${Date.now()}`,
          activity: 'Signup Bonus (₹5)',
          points: 10000,
          rewardValue: 5.0,
          date: new Date().toLocaleString(),
          type: 'EARN'
        }
      ]
    };
    if (newUser.username) localStorage.setItem(`bingo_wallet_${newUser.username}`, JSON.stringify(initialWallet));
    if (newUser.email) localStorage.setItem(`bingo_wallet_${newUser.email}`, JSON.stringify(initialWallet));
    localStorage.setItem('bingo_wallet', JSON.stringify(initialWallet));

    window.location.href = '/';
  };

  // Handle Forgot Password Submit
  const handleForgotSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateEmail(forgotEmail)) {
      setErrors({ forgotEmail: 'Enter a valid email address' });
      return;
    }
    setErrors({});
    setForgotSuccess(true);
    setTimeout(() => {
      setForgotSuccess(false);
      setView('login');
    }, 3000);
  };



  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-800 text-white flex flex-col justify-center items-center p-4">
      {/* Background Decorative Blobs */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
        <div className="absolute top-[20%] left-[10%] w-[30vw] h-[30vw] bg-emerald-500 rounded-full mix-blend-screen filter blur-[100px] opacity-10 animate-pulse" />
        <div className="absolute bottom-[20%] right-[10%] w-[30vw] h-[30vw] bg-blue-500 rounded-full mix-blend-screen filter blur-[100px] opacity-10 animate-pulse" />
      </div>

      <div className="relative z-10 w-full max-w-lg">
        {/* Logo Header */}
        <div className="text-center mb-6">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-slate-400 hover:text-white transition-colors mb-4 text-sm"
          >
            <ArrowLeft size={16} />
            <span>Back to Game Lobby</span>
          </Link>
          <h1 className="text-4xl md:text-5xl font-black font-display text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 via-blue-400 to-purple-400 tracking-tight">
            🎮 BINGO GAME
          </h1>
        </div>

        {/* Card Panel (Glassmorphic) */}
        <div className="w-full backdrop-blur-xl bg-slate-900/60 border border-slate-700/50 rounded-2xl shadow-2xl p-6 md:p-8">
          <AnimatePresence mode="wait">
            {/* 1. LOGIN VIEW */}
            {view === 'login' && (
              <motion.div
                key="login"
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 10 }}
                transition={{ duration: 0.2 }}
              >
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-2xl font-bold text-white">Login</h2>
                  <button
                    onClick={() => {
                      setView('signup');
                      setErrors({});
                    }}
                    className="text-sm font-semibold text-emerald-400 hover:text-emerald-300 transition-colors"
                  >
                    Need an account? Sign up
                  </button>
                </div>

                <form onSubmit={handleLoginSubmit} className="space-y-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase tracking-wider">
                      Email or Username
                    </label>
                    <div className="relative">
                      <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500 w-5 h-5" />
                      <input
                        type="text"
                        value={loginIdentifier}
                        onChange={e => setLoginIdentifier(e.target.value)}
                        placeholder="gamer@example.com"
                        className={cn(
                          'w-full pl-11 pr-4 py-3 rounded-lg bg-slate-800/80 border border-slate-700 focus:border-emerald-400 focus:ring-1 focus:ring-emerald-400 focus:outline-none text-white transition-all text-sm',
                          errors.loginIdentifier && 'border-red-500 focus:border-red-500'
                        )}
                      />
                    </div>
                    {errors.loginIdentifier && (
                      <p className="text-red-400 text-xs mt-1 flex items-center gap-1">
                        <AlertCircle size={12} /> {errors.loginIdentifier}
                      </p>
                    )}
                  </div>

                  <div>
                    <div className="flex justify-between items-center mb-1.5">
                      <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                        Password
                      </label>
                      <button
                        type="button"
                        onClick={() => setView('forgot')}
                        className="text-xs font-semibold text-blue-400 hover:text-blue-300 transition-colors"
                      >
                        Forgot Password?
                      </button>
                    </div>
                    <div className="relative">
                      <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500 w-5 h-5" />
                      <input
                        type={showPassword ? 'text' : 'password'}
                        value={loginPassword}
                        onChange={e => setLoginPassword(e.target.value)}
                        placeholder="••••••••"
                        className={cn(
                          'w-full pl-11 pr-11 py-3 rounded-lg bg-slate-800/80 border border-slate-700 focus:border-emerald-400 focus:ring-1 focus:ring-emerald-400 focus:outline-none text-white transition-all text-sm',
                          errors.loginPassword && 'border-red-500 focus:border-red-500'
                        )}
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 transition-colors"
                      >
                        {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                      </button>
                    </div>
                    {errors.loginPassword && (
                      <p className="text-red-400 text-xs mt-1 flex items-center gap-1">
                        <AlertCircle size={12} /> {errors.loginPassword}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center justify-between py-1">
                    <label className="flex items-center gap-2 cursor-pointer group">
                      <input
                        type="checkbox"
                        checked={rememberMe}
                        onChange={e => setRememberMe(e.target.checked)}
                        className="w-4 h-4 rounded bg-slate-800 border-slate-700 text-emerald-500 focus:ring-emerald-500/50"
                      />
                      <span className="text-xs text-slate-400 group-hover:text-slate-300 transition-colors">
                        Remember me on this device
                      </span>
                    </label>
                  </div>

                  <button
                    type="submit"
                    className="w-full py-3.5 bg-gradient-to-r from-emerald-500 to-blue-500 hover:from-emerald-400 hover:to-blue-400 rounded-lg text-white font-bold tracking-wide transition-all shadow-lg active:scale-95 cursor-pointer mt-2"
                  >
                    LOGIN
                  </button>
                </form>


              </motion.div>
            )}

            {/* 2. SIGNUP VIEW */}
            {view === 'signup' && (
              <motion.div
                key="signup"
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 10 }}
                transition={{ duration: 0.2 }}
              >
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-2xl font-bold text-white">Create Account</h2>
                  <button
                    onClick={() => {
                      setView('login');
                      setErrors({});
                    }}
                    className="text-sm font-semibold text-emerald-400 hover:text-emerald-300 transition-colors"
                  >
                    Already registered? Log in
                  </button>
                </div>

                <form onSubmit={handleSignupSubmit} className="space-y-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase tracking-wider">
                      Full Name
                    </label>
                    <div className="relative">
                      <User className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500 w-5 h-5" />
                      <input
                        type="text"
                        value={fullName}
                        onChange={e => setFullName(e.target.value)}
                        placeholder="John Doe"
                        className={cn(
                          'w-full pl-11 pr-4 py-3 rounded-lg bg-slate-800/80 border border-slate-700 focus:border-emerald-400 focus:ring-1 focus:ring-emerald-400 focus:outline-none text-white transition-all text-sm',
                          errors.fullName && 'border-red-500 focus:border-red-500'
                        )}
                      />
                    </div>
                    {errors.fullName && (
                      <p className="text-red-400 text-xs mt-1 flex items-center gap-1">
                        <AlertCircle size={12} /> {errors.fullName}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase tracking-wider">
                      Email Address
                    </label>
                    <div className="relative">
                      <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500 w-5 h-5" />
                      <input
                        type="email"
                        value={signupEmail}
                        onChange={e => setSignupEmail(e.target.value)}
                        placeholder="gamer@example.com"
                        className={cn(
                          'w-full pl-11 pr-4 py-3 rounded-lg bg-slate-800/80 border border-slate-700 focus:border-emerald-400 focus:ring-1 focus:ring-emerald-400 focus:outline-none text-white transition-all text-sm',
                          errors.signupEmail && 'border-red-500 focus:border-red-500'
                        )}
                      />
                    </div>
                    {errors.signupEmail && (
                      <p className="text-red-400 text-xs mt-1 flex items-center gap-1">
                        <AlertCircle size={12} /> {errors.signupEmail}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase tracking-wider">
                      Password
                    </label>
                    <div className="relative">
                      <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500 w-5 h-5" />
                      <input
                        type={showPassword ? 'text' : 'password'}
                        value={signupPassword}
                        onChange={e => setSignupPassword(e.target.value)}
                        placeholder="••••••••"
                        className={cn(
                          'w-full pl-11 pr-11 py-3 rounded-lg bg-slate-800/80 border border-slate-700 focus:border-emerald-400 focus:ring-1 focus:ring-emerald-400 focus:outline-none text-white transition-all text-sm',
                          errors.signupPassword && 'border-red-500 focus:border-red-500'
                        )}
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 transition-colors"
                      >
                        {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                      </button>
                    </div>
                    <PasswordStrength password={signupPassword} />
                    {errors.signupPassword && (
                      <p className="text-red-400 text-xs mt-1 flex items-center gap-1">
                        <AlertCircle size={12} /> {errors.signupPassword}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase tracking-wider">
                      Confirm Password
                    </label>
                    <div className="relative">
                      <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500 w-5 h-5" />
                      <input
                        type={showConfirmPassword ? 'text' : 'password'}
                        value={confirmPassword}
                        onChange={e => setConfirmPassword(e.target.value)}
                        placeholder="••••••••"
                        className={cn(
                          'w-full pl-11 pr-11 py-3 rounded-lg bg-slate-800/80 border border-slate-700 focus:border-emerald-400 focus:ring-1 focus:ring-emerald-400 focus:outline-none text-white transition-all text-sm',
                          errors.confirmPassword && 'border-red-500 focus:border-red-500'
                        )}
                      />
                      <button
                        type="button"
                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                        className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 transition-colors"
                      >
                        {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                      </button>
                    </div>
                    {errors.confirmPassword && (
                      <p className="text-red-400 text-xs mt-1 flex items-center gap-1">
                        <AlertCircle size={12} /> {errors.confirmPassword}
                      </p>
                    )}
                  </div>

                  <div className="py-1">
                    <label className="flex items-start gap-2 cursor-pointer group">
                      <input
                        type="checkbox"
                        checked={termsAccepted}
                        onChange={e => setTermsAccepted(e.target.checked)}
                        className="w-4 h-4 mt-0.5 rounded bg-slate-800 border-slate-700 text-emerald-500 focus:ring-emerald-500/50"
                      />
                      <span className="text-xs text-slate-400 group-hover:text-slate-300 transition-colors leading-relaxed">
                        I accept the{' '}
                        <span className="text-emerald-400 hover:underline">Terms & Conditions</span> and{' '}
                        <span className="text-emerald-400 hover:underline">Privacy Policy</span>.
                      </span>
                    </label>
                    {errors.terms && (
                      <p className="text-red-400 text-xs mt-1 flex items-center gap-1">
                        <AlertCircle size={12} /> {errors.terms}
                      </p>
                    )}
                  </div>

                  <button
                    type="submit"
                    className="w-full py-3.5 bg-gradient-to-r from-emerald-500 to-blue-500 hover:from-emerald-400 hover:to-blue-400 rounded-lg text-white font-bold tracking-wide transition-all shadow-lg active:scale-95 cursor-pointer mt-2"
                  >
                    REGISTER
                  </button>
                </form>
              </motion.div>
            )}

            {/* 3. FORGOT PASSWORD VIEW */}
            {view === 'forgot' && (
              <motion.div
                key="forgot"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.2 }}
                className="text-center"
              >
                <div className="flex justify-start mb-4">
                  <button
                    onClick={() => {
                      setView('login');
                      setErrors({});
                      setForgotSuccess(false);
                    }}
                    className="flex items-center gap-1 text-slate-400 hover:text-white transition-colors text-xs font-semibold"
                  >
                    <ArrowLeft size={16} /> Back to Login
                  </button>
                </div>

                <div className="inline-flex p-3 bg-blue-500/20 border border-blue-500/30 rounded-full mb-4">
                  <KeyRound className="w-8 h-8 text-blue-400" />
                </div>
                <h2 className="text-2xl font-bold text-white mb-2">Reset Password</h2>
                <p className="text-sm text-slate-400 mb-6">
                  Enter your email address and we'll send you instructions to reset your password.
                </p>

                {forgotSuccess ? (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="p-4 rounded-lg bg-emerald-500/20 border border-emerald-500/50 text-emerald-300 text-sm font-semibold flex items-center justify-center gap-2"
                  >
                    <CheckCircle className="text-emerald-400" size={20} />
                    <span>Reset email sent successfully!</span>
                  </motion.div>
                ) : (
                  <form onSubmit={handleForgotSubmit} className="space-y-4 text-left">
                    <div>
                      <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase tracking-wider">
                        Email Address
                      </label>
                      <div className="relative">
                        <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500 w-5 h-5" />
                        <input
                          type="email"
                          value={forgotEmail}
                          onChange={e => setForgotEmail(e.target.value)}
                          placeholder="gamer@example.com"
                          className={cn(
                            'w-full pl-11 pr-4 py-3 rounded-lg bg-slate-800/80 border border-slate-700 focus:border-emerald-400 focus:ring-1 focus:ring-emerald-400 focus:outline-none text-white transition-all text-sm',
                            errors.forgotEmail && 'border-red-500 focus:border-red-500'
                          )}
                        />
                      </div>
                      {errors.forgotEmail && (
                        <p className="text-red-400 text-xs mt-1 flex items-center gap-1">
                          <AlertCircle size={12} /> {errors.forgotEmail}
                        </p>
                      )}
                    </div>

                    <button
                      type="submit"
                      className="w-full py-3.5 bg-gradient-to-r from-emerald-500 to-blue-500 hover:from-emerald-400 hover:to-blue-400 rounded-lg text-white font-bold tracking-wide transition-all shadow-lg active:scale-95 cursor-pointer mt-2"
                    >
                      SEND RESET EMAIL
                    </button>
                  </form>
                )}
              </motion.div>
            )}

            {/* 4. EMAIL VERIFICATION SCREEN */}
            {view === 'email-verify' && (
              <motion.div
                key="email-verify"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.2 }}
                className="text-center"
              >
                <div className="flex justify-start mb-4">
                  <button
                    onClick={() => {
                      setView('signup');
                      setErrors({});
                    }}
                    className="flex items-center gap-1 text-slate-400 hover:text-white transition-colors text-xs font-semibold"
                  >
                    <ArrowLeft size={16} /> Back to Sign Up
                  </button>
                </div>

                <div className="inline-flex p-3 bg-emerald-500/20 border border-emerald-500/30 rounded-full mb-4">
                  <Mail className="w-8 h-8 text-emerald-400 animate-bounce" />
                </div>
                <h2 className="text-2xl font-bold text-white mb-2">Verify your Email</h2>
                <p className="text-sm text-slate-400 mb-6">
                  We've sent a 4-digit verification code to <span className="text-slate-200 font-bold">{signupEmail}</span>. Enter it below to proceed.
                </p>

                <form onSubmit={handleEmailVerifySubmit} className="space-y-4 text-left">
                  <div>
                    <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase tracking-wider">
                      Verification Code (mock: 1234)
                    </label>
                    <div className="relative">
                      <ShieldCheck className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500 w-5 h-5" />
                      <input
                        type="text"
                        maxLength={4}
                        value={emailCode}
                        onChange={e => setEmailCode(e.target.value.replace(/[^0-9]/g, ''))}
                        placeholder="1234"
                        className={cn(
                          'w-full pl-11 pr-4 py-3 rounded-lg bg-slate-800/80 border border-slate-700 focus:border-emerald-400 focus:ring-1 focus:ring-emerald-400 focus:outline-none text-white transition-all text-sm text-center tracking-widest font-black font-display text-lg',
                          errors.emailCode && 'border-red-500 focus:border-red-500'
                        )}
                      />
                    </div>
                    {errors.emailCode && (
                      <p className="text-red-400 text-xs mt-1 flex items-center gap-1 justify-center">
                        <AlertCircle size={12} /> {errors.emailCode}
                      </p>
                    )}
                  </div>

                  <button
                    type="submit"
                    className="w-full py-3.5 bg-gradient-to-r from-emerald-500 to-blue-500 hover:from-emerald-400 hover:to-blue-400 rounded-lg text-white font-bold tracking-wide transition-all shadow-lg active:scale-95 cursor-pointer mt-2"
                  >
                    VERIFY & CONTINUE
                  </button>

                  <div className="text-center pt-2">
                    <button
                      type="button"
                      onClick={() => alert('Code resent!')}
                      className="text-xs text-emerald-400 hover:text-emerald-300 font-semibold hover:underline"
                    >
                      Resend Code
                    </button>
                  </div>
                </form>
              </motion.div>
            )}

            {/* 5. OTP SMS VERIFICATION SCREEN */}
            {view === 'otp-verify' && (
              <motion.div
                key="otp-verify"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.2 }}
                className="text-center"
              >
                <div className="flex justify-start mb-4">
                  <button
                    onClick={() => {
                      setView('email-verify');
                      setErrors({});
                    }}
                    className="flex items-center gap-1 text-slate-400 hover:text-white transition-colors text-xs font-semibold"
                  >
                    <ArrowLeft size={16} /> Back to Email
                  </button>
                </div>

                <div className="inline-flex p-3 bg-purple-500/20 border border-purple-500/30 rounded-full mb-4">
                  <KeyRound className="w-8 h-8 text-purple-400" />
                </div>
                <h2 className="text-2xl font-bold text-white mb-2">2FA Mobile OTP Verification</h2>
                <p className="text-sm text-slate-400 mb-6">
                  Enter the 6-digit passcode sent to <span className="text-slate-200 font-bold">{signupPhone}</span>.
                </p>

                <form onSubmit={handleOtpVerifySubmit} className="space-y-6">
                  {/* 6 Digit Box Layout */}
                  <div className="flex justify-center gap-2 md:gap-3">
                    {otpCodes.map((code, idx) => (
                      <input
                        key={idx}
                        ref={otpRefs[idx]}
                        type="text"
                        maxLength={1}
                        value={code}
                        onChange={e => handleOtpChange(idx, e.target.value)}
                        onKeyDown={e => handleOtpKeyDown(idx, e)}
                        className={cn(
                          'w-10 h-12 md:w-12 md:h-14 text-center text-xl font-bold rounded-lg border border-slate-700 bg-slate-800/80 focus:border-emerald-400 focus:outline-none transition-all text-white font-display',
                          errors.otp && 'border-red-500'
                        )}
                      />
                    ))}
                  </div>
                  {errors.otp && (
                    <p className="text-red-400 text-xs flex items-center gap-1 justify-center">
                      <AlertCircle size={12} /> {errors.otp}
                    </p>
                  )}

                  <button
                    type="submit"
                    className="w-full py-3.5 bg-gradient-to-r from-emerald-500 to-blue-500 hover:from-emerald-400 hover:to-blue-400 rounded-lg text-white font-bold tracking-wide transition-all shadow-lg active:scale-95 cursor-pointer"
                  >
                    COMPLETE REGISTRATION
                  </button>

                  <div className="text-center">
                    <button
                      type="button"
                      onClick={() => alert('OTP resent!')}
                      className="text-xs text-purple-400 hover:text-purple-300 font-semibold hover:underline"
                    >
                      Resend OTP Code
                    </button>
                  </div>
                </form>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
