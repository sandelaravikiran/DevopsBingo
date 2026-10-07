'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'motion/react';
import Link from 'next/link';
import {
  ArrowLeft,
  Coins,
  CreditCard,
  Gift,
  ShieldCheck,
  TrendingUp,
  History,
  AlertCircle,
  CheckCircle2,
  Lock,
  Sparkles,
  Award,
  User,
  Building2,
  PlusCircle,
  ArrowUpRight,
  Wallet,
  Smartphone,
  Check,
  ChevronRight,
  ExternalLink,
  Info
} from 'lucide-react';
import {
  BankAccount,
  WalletTransaction,
  POINT_TO_RUPEE_RATE,
  RUPEE_TO_POINTS_RATE,
  getSavedBankAccount,
  saveBankAccount
} from '@/lib/reward-utils';

const MINIMUM_REDEMPTION_POINTS = 500000; // ₹100
const POPULAR_BANKS = [
  'State Bank of India (SBI)',
  'HDFC Bank',
  'ICICI Bank',
  'Axis Bank',
  'Punjab National Bank (PNB)',
  'Bank of Baroda',
  'Kotak Mahindra Bank',
  'Other Bank'
];

const UPI_HANDLES = ['@okhdfcbank', '@oksbi', '@paytm', '@ybl', '@icici'];

export default function WalletPage() {
  const router = useRouter();

  // User Session State
  const [currentUser, setCurrentUser] = useState<{
    username?: string;
    email?: string;
    fullName?: string;
  } | null>(null);

  // Wallet State
  const [totalPoints, setTotalPoints] = useState(10000);
  const [lifetimeEarnings, setLifetimeEarnings] = useState(10000);
  const [redeemedPoints, setRedeemedPoints] = useState(0);

  // Transactions State
  const [transactions, setTransactions] = useState<WalletTransaction[]>([]);

  // Bank Account State
  const [linkedBankAccount, setLinkedBankAccount] = useState<BankAccount | null>(null);
  const [bankHolderName, setBankHolderName] = useState('');
  const [bankName, setBankName] = useState(POPULAR_BANKS[0]);
  const [bankAccountNumber, setBankAccountNumber] = useState('');
  const [bankAccountConfirm, setBankAccountConfirm] = useState('');
  const [bankIfsc, setBankIfsc] = useState('');
  const [bankError, setBankError] = useState('');
  const [bankSuccess, setBankSuccess] = useState('');

  // Multi-step Withdrawal Flow State: 'IDLE' | 'ADD_BANK' | 'UPI_WITHDRAW' | 'SUCCESS_RECEIPT'
  const [withdrawalStep, setWithdrawalStep] = useState<'IDLE' | 'ADD_BANK' | 'UPI_WITHDRAW' | 'SUCCESS_RECEIPT'>('IDLE');
  const [withdrawAmountRupees, setWithdrawAmountRupees] = useState(100);
  const [withdrawUpiId, setWithdrawUpiId] = useState('');
  const [withdrawError, setWithdrawError] = useState('');
  const [withdrawSuccess, setWithdrawSuccess] = useState('');
  const [isProcessingWithdrawal, setIsProcessingWithdrawal] = useState(false);
  const [lastReceipt, setLastReceipt] = useState<{
    referenceId: string;
    amount: number;
    upiId: string;
    bankName: string;
    accountEnding: string;
    date: string;
  } | null>(null);

  // Add Cash Modal State
  const [isAddCashOpen, setIsAddCashOpen] = useState(false);
  const [addCashAmount, setAddCashAmount] = useState(100);
  const [customAddCash, setCustomAddCash] = useState('');
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState<'RAZORPAY' | 'PAYTM' | 'PHONEPE' | 'GPAY'>('RAZORPAY');
  const [isProcessingAddCash, setIsProcessingAddCash] = useState(false);
  const [addCashSuccess, setAddCashSuccess] = useState('');

  // Local storage persistence scoped to specific user account
  useEffect(() => {
    const sessionStr = localStorage.getItem('userSession');
    if (!sessionStr) {
      router.push('/login');
      return;
    }

    try {
      const user = JSON.parse(sessionStr);
      setCurrentUser(user);
      const userKey = user.username || user.email || 'default';

      // Pre-fill holder name
      if (user.fullName || user.username) {
        setBankHolderName(user.fullName || user.username);
      }

      // Load saved bank account
      const savedBank = getSavedBankAccount(userKey);
      if (savedBank) {
        setLinkedBankAccount(savedBank);
        setBankHolderName(savedBank.holderName);
        setBankName(savedBank.bankName);
        setBankAccountNumber(savedBank.accountNumber);
        setBankAccountConfirm(savedBank.accountNumber);
        setBankIfsc(savedBank.ifsc);
      }

      const savedWallet = localStorage.getItem(`bingo_wallet_${userKey}`) || localStorage.getItem('bingo_wallet');
      if (savedWallet) {
        const parsed = JSON.parse(savedWallet);
        setTotalPoints(parsed.totalPoints ?? 10000);
        setLifetimeEarnings(parsed.lifetimeEarnings ?? 10000);
        setRedeemedPoints(parsed.redeemedPoints ?? 0);
        setTransactions(parsed.transactions || []);
      } else {
        // Initial state for brand new account
        const initialTx: WalletTransaction = {
          id: `tx_${Date.now()}`,
          activity: 'Signup Bonus (₹5)',
          points: 10000,
          rewardValue: 5.0,
          date: new Date().toLocaleString(),
          type: 'EARN'
        };
        const initialWallet = {
          version: 2,
          totalPoints: 10000,
          lifetimeEarnings: 10000,
          redeemedPoints: 0,
          transactions: [initialTx]
        };
        setTotalPoints(10000);
        setLifetimeEarnings(10000);
        setRedeemedPoints(0);
        setTransactions([initialTx]);
        localStorage.setItem(`bingo_wallet_${userKey}`, JSON.stringify(initialWallet));
      }
    } catch (e) {
      console.error('Failed to parse user session or wallet data');
    }
  }, [router]);

  const saveWalletState = (pts: number, lifetime: number, redeemed: number, txs: WalletTransaction[]) => {
    setTotalPoints(pts);
    setLifetimeEarnings(lifetime);
    setRedeemedPoints(redeemed);
    setTransactions(txs);

    const userKey = currentUser?.username || currentUser?.email || 'default';
    const payload = {
      version: 2,
      totalPoints: pts,
      lifetimeEarnings: lifetime,
      redeemedPoints: redeemed,
      transactions: txs
    };
    localStorage.setItem(`bingo_wallet_${userKey}`, JSON.stringify(payload));
    localStorage.setItem('bingo_wallet', JSON.stringify(payload));
  };

  // Calculations
  const totalRewardValue = totalPoints * POINT_TO_RUPEE_RATE;
  const lifetimeValue = lifetimeEarnings * POINT_TO_RUPEE_RATE;
  const redeemedValue = redeemedPoints * POINT_TO_RUPEE_RATE;
  const progressRatio = Math.min(1, totalPoints / MINIMUM_REDEMPTION_POINTS);
  const isEligible = totalPoints >= MINIMUM_REDEMPTION_POINTS;
  const pointsNeeded = isEligible ? 0 : MINIMUM_REDEMPTION_POINTS - totalPoints;

  // Handler for Daily Bonus
  const handleEarnMockPoints = (activity: string, pts: number) => {
    const newTotal = totalPoints + pts;
    const newLifetime = lifetimeEarnings + pts;
    const newTx: WalletTransaction = {
      id: `tx_${Date.now()}`,
      activity: activity,
      points: pts,
      rewardValue: pts * POINT_TO_RUPEE_RATE,
      date: new Date().toLocaleString(),
      type: 'EARN'
    };
    const updatedTxs = [newTx, ...transactions];
    saveWalletState(newTotal, newLifetime, redeemedPoints, updatedTxs);
  };

  // -------------------------------------------------------------
  // Add Cash Handler
  // -------------------------------------------------------------
  const handleProcessAddCash = () => {
    const amount = customAddCash ? parseFloat(customAddCash) : addCashAmount;
    if (isNaN(amount) || amount <= 0) return;

    setIsProcessingAddCash(true);

    // Simulate Razorpay / Payment Gateway processing
    setTimeout(() => {
      const ptsToAdd = amount * RUPEE_TO_POINTS_RATE; // ₹1 = 2,000 points
      const newTotal = totalPoints + ptsToAdd;
      const newLifetime = lifetimeEarnings + ptsToAdd;

      const methodName =
        selectedPaymentMethod === 'RAZORPAY'
          ? 'Razorpay Gateway'
          : selectedPaymentMethod === 'PAYTM'
            ? 'Paytm Wallet'
            : selectedPaymentMethod === 'PHONEPE'
              ? 'PhonePe UPI'
              : 'Google Pay';

      const newTx: WalletTransaction = {
        id: `tx_dep_${Date.now()}`,
        activity: `Added Cash via ${methodName}`,
        points: ptsToAdd,
        rewardValue: amount,
        date: new Date().toLocaleString(),
        type: 'DEPOSIT',
        referenceId: `RPAY_${Date.now().toString().slice(-7)}`,
        status: 'COMPLETED'
      };

      const updatedTxs = [newTx, ...transactions];
      saveWalletState(newTotal, newLifetime, redeemedPoints, updatedTxs);

      setIsProcessingAddCash(false);
      setAddCashSuccess(`₹${amount.toFixed(2)} added successfully! (+${ptsToAdd.toLocaleString()} Pts)`);

      setTimeout(() => {
        setIsAddCashOpen(false);
        setAddCashSuccess('');
        setCustomAddCash('');
      }, 1400);
    }, 900);
  };

  // -------------------------------------------------------------
  // Withdrawal Click Handler
  // -------------------------------------------------------------
  const handleInitiateWithdrawal = () => {
    // If bank account is not added, user MUST add bank account first
    if (!linkedBankAccount) {
      setWithdrawalStep('ADD_BANK');
    } else {
      // If bank account already exists, proceed to UPI withdrawal page
      setWithdrawalStep('UPI_WITHDRAW');
    }
  };

  // -------------------------------------------------------------
  // Save Bank Account Form Handler
  // -------------------------------------------------------------
  const handleSaveBankAccount = (e: React.FormEvent) => {
    e.preventDefault();
    setBankError('');
    setBankSuccess('');

    if (!bankHolderName.trim()) {
      setBankError('Please enter the Account Holder Name.');
      return;
    }
    if (!bankAccountNumber.trim() || bankAccountNumber.length < 8) {
      setBankError('Please enter a valid Bank Account Number (at least 8 digits).');
      return;
    }
    if (bankAccountNumber.trim() !== bankAccountConfirm.trim()) {
      setBankError('Account numbers do not match. Please verify.');
      return;
    }
    if (!bankIfsc.trim() || bankIfsc.trim().length !== 11) {
      setBankError('Please enter a valid 11-digit IFSC Code (e.g. SBIN0001234).');
      return;
    }

    const newBankAccount: BankAccount = {
      holderName: bankHolderName.trim(),
      bankName: bankName,
      accountNumber: bankAccountNumber.trim(),
      ifsc: bankIfsc.trim().toUpperCase(),
      verified: true,
      linkedAt: new Date().toLocaleDateString()
    };

    const userKey = currentUser?.username || currentUser?.email || 'default';
    saveBankAccount(newBankAccount, userKey);
    setLinkedBankAccount(newBankAccount);
    setBankSuccess('Bank Account verified & saved successfully!');

    // Automatically transition to the UPI withdrawal page
    setTimeout(() => {
      setBankSuccess('');
      setWithdrawalStep('UPI_WITHDRAW');
    }, 1000);
  };

  // -------------------------------------------------------------
  // Process UPI Withdrawal Handler
  // -------------------------------------------------------------
  const handleProcessUPIWithdrawal = (e: React.FormEvent) => {
    e.preventDefault();
    setWithdrawError('');
    setWithdrawSuccess('');

    if (!withdrawUpiId.trim() || !withdrawUpiId.includes('@')) {
      setWithdrawError('Please enter a valid UPI ID (e.g. yourname@okhdfcbank).');
      return;
    }

    if (withdrawAmountRupees <= 0) {
      setWithdrawError('Please select a valid withdrawal amount.');
      return;
    }

    const pointsToDeduct = withdrawAmountRupees * RUPEE_TO_POINTS_RATE;
    if (totalPoints < pointsToDeduct) {
      setWithdrawError(`Insufficient balance. You need ${pointsToDeduct.toLocaleString()} points (₹${withdrawAmountRupees}).`);
      return;
    }

    if (withdrawAmountRupees < 100) {
      setWithdrawError('Minimum withdrawal amount is ₹100.');
      return;
    }

    setIsProcessingWithdrawal(true);

    setTimeout(() => {
      const newTotal = totalPoints - pointsToDeduct;
      const newRedeemed = redeemedPoints + pointsToDeduct;
      const refId = `UPI_WTH_${Date.now().toString().slice(-8)}`;

      const newTx: WalletTransaction = {
        id: `tx_wth_${Date.now()}`,
        activity: `Withdrawal to ${withdrawUpiId}`,
        points: -pointsToDeduct,
        rewardValue: -withdrawAmountRupees,
        date: new Date().toLocaleString(),
        type: 'WITHDRAWAL',
        referenceId: refId,
        status: 'COMPLETED'
      };

      const updatedTxs = [newTx, ...transactions];
      saveWalletState(newTotal, lifetimeEarnings, newRedeemed, updatedTxs);

      const ending4 = linkedBankAccount?.accountNumber
        ? linkedBankAccount.accountNumber.slice(-4)
        : 'XXXX';

      setLastReceipt({
        referenceId: refId,
        amount: withdrawAmountRupees,
        upiId: withdrawUpiId,
        bankName: linkedBankAccount?.bankName || 'Verified Bank',
        accountEnding: ending4,
        date: new Date().toLocaleString()
      });

      setIsProcessingWithdrawal(false);
      setWithdrawalStep('SUCCESS_RECEIPT');
    }, 1200);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-800 text-white p-4 md:p-8">
      {/* Background Decorative Blobs */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
        <div className="absolute top-[10%] left-[20%] w-[35vw] h-[35vw] bg-emerald-500 rounded-full mix-blend-screen filter blur-[120px] opacity-10 animate-pulse" />
        <div className="absolute bottom-[10%] right-[20%] w-[35vw] h-[35vw] bg-blue-500 rounded-full mix-blend-screen filter blur-[120px] opacity-10 animate-pulse" />
      </div>

      <div className="relative z-10 max-w-4xl mx-auto space-y-6">
        {/* Top Header */}
        <div className="flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-slate-400 hover:text-white transition-colors text-sm font-semibold"
          >
            <ArrowLeft size={18} />
            <span>Back to Game Lobby</span>
          </Link>

          <div className="flex items-center gap-2">
            <button
              onClick={() => handleEarnMockPoints('Daily Login Bonus', 100)}
              className="py-2 px-3.5 rounded-lg bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/30 text-emerald-300 text-xs font-bold transition-all active:scale-95 cursor-pointer flex items-center gap-1.5"
            >
              <Gift size={14} />
              <span>+100 Daily Pts</span>
            </button>
          </div>
        </div>

        {/* Title Header */}
        <div className="text-center">
          <h1 className="text-3xl md:text-5xl font-black font-display text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 via-blue-400 to-purple-400">
            💎 REWARD & CASH WALLET
          </h1>
          <p className="text-slate-400 text-sm mt-1">Play Bingo, add funds via Razorpay & withdraw directly to your Bank / UPI</p>
        </div>

        {/* Current Account Info Card */}
        {currentUser && (
          <div className="p-4 rounded-xl bg-slate-900/90 border border-slate-700/60 backdrop-blur-md flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-lg">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400 font-bold">
                <User size={20} />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-bold text-white text-base">
                    {currentUser.fullName || currentUser.username || 'Account Info'}
                  </span>
                  <span className="text-[10px] uppercase tracking-wider font-extrabold px-2.5 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-500/30 text-emerald-300">
                    Active Account
                  </span>
                </div>
                <div className="text-xs text-slate-400">
                  {currentUser.email ? currentUser.email : `@${currentUser.username}`}
                </div>
              </div>
            </div>

            {/* Linked Bank Account Status Badge */}
            <div className="flex items-center gap-2">
              {linkedBankAccount ? (
                <button
                  onClick={() => setWithdrawalStep('ADD_BANK')}
                  className="px-3 py-1.5 rounded-lg bg-blue-500/10 border border-blue-500/30 hover:border-blue-400 text-blue-300 text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer"
                  title="Click to view or edit bank account"
                >
                  <Building2 size={14} className="text-blue-400" />
                  <span>
                    Bank Linked: {linkedBankAccount.bankName.split(' ')[0]} (••••{linkedBankAccount.accountNumber.slice(-4)})
                  </span>
                  <CheckCircle2 size={13} className="text-emerald-400" />
                </button>
              ) : (
                <button
                  onClick={() => setWithdrawalStep('ADD_BANK')}
                  className="px-3 py-1.5 rounded-lg bg-amber-500/10 border border-amber-500/30 hover:border-amber-400 text-amber-300 text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer"
                >
                  <AlertCircle size={14} className="text-amber-400" />
                  <span>Link Bank Account</span>
                </button>
              )}
            </div>
          </div>
        )}

        {/* Conversion Rate Banner */}
        <div className="p-3.5 rounded-xl bg-gradient-to-r from-emerald-500/15 via-blue-500/15 to-purple-500/15 border border-emerald-500/30 flex items-center justify-center gap-2 text-emerald-300 text-xs md:text-sm font-bold shadow-lg">
          <ShieldCheck size={18} className="text-emerald-400" />
          <span>Fixed Rate: 10,000 Points = ₹5.00 (₹1 = 2,000 Pts) | Min Withdrawal: ₹100</span>
        </div>

        {/* Hero Card: Total Balance & Two Primary Action Buttons (Add Cash & Withdrawal) */}
        <div className="p-6 md:p-8 rounded-2xl bg-slate-900/90 border border-slate-700/60 backdrop-blur-xl shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 right-0 p-8 opacity-5">
            <Coins size={180} />
          </div>

          <div className="text-center">
            <div className="text-xs font-extrabold uppercase tracking-widest text-slate-400 mb-2">
              Available Wallet Balance
            </div>

            <div className="flex items-center justify-center gap-2 mb-2">
              <span className="text-3xl md:text-4xl">💰</span>
              <span className="text-4xl md:text-6xl font-black font-display text-emerald-400 tracking-tight">
                ₹{totalRewardValue.toFixed(2)}
              </span>
            </div>

            <div className="text-sm font-semibold text-slate-400 flex items-center justify-center gap-1.5">
              <span>🪙</span>
              <span className="text-white font-bold">{totalPoints.toLocaleString()}</span>
              <span>Reward Points</span>
            </div>
          </div>

          {/* PRIMARY ACTION BUTTONS: ADD CASH & WITHDRAWAL */}
          <div className="mt-6 pt-6 border-t border-slate-800/80 grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-xl mx-auto">
            {/* ADD CASH BUTTON */}
            <button
              onClick={() => setIsAddCashOpen(true)}
              className="py-3.5 px-6 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-white font-bold text-sm tracking-wide uppercase transition-all shadow-lg shadow-emerald-500/20 active:scale-95 flex items-center justify-center gap-2.5 cursor-pointer"
            >
              <PlusCircle size={19} className="text-emerald-100" />
              <span>+ Add Cash</span>
            </button>

            {/* WITHDRAWAL BUTTON */}
            <button
              onClick={handleInitiateWithdrawal}
              className="py-3.5 px-6 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold text-sm tracking-wide uppercase transition-all shadow-lg shadow-blue-500/20 active:scale-95 flex items-center justify-center gap-2.5 cursor-pointer"
            >
              <ArrowUpRight size={19} className="text-blue-100" />
              <span>Withdrawal</span>
            </button>
          </div>
        </div>

        {/* Milestone Progress Card */}
        <div className="p-6 rounded-2xl bg-slate-900/60 border border-slate-700/50 backdrop-blur-lg">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <TrendingUp className="text-blue-400" size={20} />
              <span className="font-bold text-white text-sm">Withdrawal Eligibility Progress</span>
            </div>
            <span
              className={`text-xs font-bold px-3 py-1 rounded-full border ${isEligible
                  ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                  : 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                }`}
            >
              {isEligible ? 'Eligible for Withdrawal (₹100+)' : 'Goal: ₹100 (200,000 Pts)'}
            </span>
          </div>

          <div className="w-full bg-slate-800 h-3.5 rounded-full overflow-hidden mb-3 border border-slate-700">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${progressRatio * 100}%` }}
              transition={{ duration: 0.8 }}
              className={`h-full ${isEligible
                  ? 'bg-gradient-to-r from-emerald-500 to-blue-500'
                  : 'bg-gradient-to-r from-blue-500 to-indigo-500'
                }`}
            />
          </div>

          <div className="flex justify-between items-center text-xs font-semibold">
            <span className="text-slate-400">{(progressRatio * 100).toFixed(1)}% Completed</span>
            <span className={isEligible ? 'text-emerald-400' : 'text-blue-400'}>
              {isEligible ? 'Ready to Withdraw!' : `Need ₹${(pointsNeeded * POINT_TO_RUPEE_RATE).toFixed(0)} (${pointsNeeded.toLocaleString()} pts) more`}
            </span>
          </div>
        </div>

        {/* Breakdown Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Lifetime Earnings */}
          <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800">
            <div className="flex items-center gap-2 text-slate-400 text-xs font-semibold mb-1">
              <Award size={16} className="text-blue-400" />
              <span>Lifetime Earnings</span>
            </div>
            <div className="text-2xl font-bold text-white">₹{lifetimeValue.toFixed(2)}</div>
            <div className="text-xs text-slate-500 mt-1">{lifetimeEarnings.toLocaleString()} Pts</div>
          </div>

          {/* Withdrawn Amount */}
          <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800">
            <div className="flex items-center gap-2 text-slate-400 text-xs font-semibold mb-1">
              <CreditCard size={16} className="text-rose-400" />
              <span>Withdrawn / Redeemed</span>
            </div>
            <div className="text-2xl font-bold text-rose-400">₹{redeemedValue.toFixed(2)}</div>
            <div className="text-xs text-slate-500 mt-1">{redeemedPoints.toLocaleString()} Pts</div>
          </div>

          {/* Current Withdrawable Cash */}
          <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800">
            <div className="flex items-center gap-2 text-slate-400 text-xs font-semibold mb-1">
              <Coins size={16} className="text-emerald-400" />
              <span>Remaining Balance</span>
            </div>
            <div className="text-2xl font-bold text-emerald-400">₹{totalRewardValue.toFixed(2)}</div>
            <div className="text-xs text-slate-500 mt-1">{totalPoints.toLocaleString()} Pts</div>
          </div>
        </div>

        {/* Transaction History */}
        <div className="p-6 rounded-2xl bg-slate-900/60 border border-slate-700/50 backdrop-blur-lg">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <History className="text-emerald-400" size={20} />
              <h3 className="font-bold text-white text-lg">Transaction History</h3>
            </div>
            <div className="text-xs text-slate-400">
              {transactions.length} {transactions.length === 1 ? 'record' : 'records'}
            </div>
          </div>

          <div className="space-y-3 max-h-80 overflow-y-auto pr-1">
            {transactions.length === 0 ? (
              <div className="text-center py-8 text-slate-500 text-sm font-medium">
                No transactions recorded yet for this account.
              </div>
            ) : (
              transactions.map(tx => {
                const isCredit = tx.type === 'EARN' || tx.type === 'DEPOSIT';
                return (
                  <div
                    key={tx.id}
                    className="p-3.5 rounded-xl bg-slate-800/60 border border-slate-750 flex items-center justify-between"
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className={`p-2 rounded-full ${tx.type === 'DEPOSIT'
                            ? 'bg-blue-500/10 text-blue-400'
                            : isCredit
                              ? 'bg-emerald-500/10 text-emerald-400'
                              : 'bg-rose-500/10 text-rose-400'
                          }`}
                      >
                        {tx.type === 'DEPOSIT' ? (
                          <PlusCircle size={18} />
                        ) : isCredit ? (
                          <Coins size={18} />
                        ) : (
                          <CreditCard size={18} />
                        )}
                      </div>
                      <div>
                        <div className="font-semibold text-white text-sm">{tx.activity}</div>
                        <div className="text-xs text-slate-400 flex items-center gap-2">
                          <span>{tx.date}</span>
                          {tx.referenceId && (
                            <span className="font-mono text-[10px] text-slate-500 bg-slate-900/60 px-1.5 py-0.5 rounded">
                              Ref: {tx.referenceId}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="text-right">
                      <div className={`font-bold text-sm ${isCredit ? 'text-emerald-400' : 'text-rose-400'}`}>
                        {isCredit ? '+' : ''}
                        {tx.points.toLocaleString()} pts
                      </div>
                      <div className="text-xs text-slate-400">
                        {isCredit ? '+' : ''}₹{Math.abs(tx.rewardValue).toFixed(2)}
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>

      {/* ============================================================= */}
      {/* 1. ADD CASH MODAL (Razorpay / Wallets / UPI)                  */}
      {/* ============================================================= */}
      <AnimatePresence>
        {isAddCashOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
            <motion.div
              initial={{ opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.92 }}
              className="w-full max-w-md bg-slate-900 border border-slate-700 p-6 rounded-2xl shadow-2xl space-y-5"
            >
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                  <PlusCircle className="text-emerald-400" size={20} />
                  Add Cash to Wallet
                </h3>
                <button
                  onClick={() => setIsAddCashOpen(false)}
                  className="text-slate-400 hover:text-white text-sm font-bold cursor-pointer"
                >
                  ✕
                </button>
              </div>

              {addCashSuccess && (
                <div className="p-3 rounded-lg bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-xs flex items-center gap-2">
                  <CheckCircle2 size={16} />
                  <span>{addCashSuccess}</span>
                </div>
              )}

              {/* Quick Amount Selector */}
              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-2 uppercase">
                  Select Deposit Amount
                </label>
                <div className="grid grid-cols-4 gap-2">
                  {[50, 100, 250, 500].map(amt => (
                    <button
                      type="button"
                      key={amt}
                      onClick={() => {
                        setAddCashAmount(amt);
                        setCustomAddCash('');
                      }}
                      className={`p-2.5 rounded-xl border text-xs font-bold text-center transition-all cursor-pointer ${!customAddCash && addCashAmount === amt
                          ? 'bg-emerald-500/20 border-emerald-400 text-emerald-300 ring-1 ring-emerald-400'
                          : 'bg-slate-800/80 border-slate-700 text-slate-300 hover:border-slate-600'
                        }`}
                    >
                      <div className="text-sm font-extrabold text-white">₹{amt}</div>
                      <div className="text-[10px] text-emerald-400 mt-0.5">+{(amt * 2000).toLocaleString()} pts</div>
                    </button>
                  ))}
                </div>

                {/* Custom Amount Input */}
                <div className="mt-3">
                  <input
                    type="number"
                    value={customAddCash}
                    onChange={e => setCustomAddCash(e.target.value)}
                    placeholder="Or enter custom amount (e.g. ₹200)"
                    min="10"
                    max="10000"
                    className="w-full px-4 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs placeholder:text-slate-500 focus:outline-none focus:border-emerald-400"
                  />
                </div>
              </div>

              {/* Payment Method Selector */}
              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-2 uppercase">
                  Payment Method
                </label>
                <div className="space-y-2">
                  <div
                    onClick={() => setSelectedPaymentMethod('RAZORPAY')}
                    className={`p-3 rounded-xl border flex items-center justify-between cursor-pointer transition-all ${selectedPaymentMethod === 'RAZORPAY'
                        ? 'bg-emerald-500/15 border-emerald-400 text-white'
                        : 'bg-slate-800/60 border-slate-750 text-slate-400 hover:border-slate-700'
                      }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className="p-2 rounded-lg bg-blue-500/20 text-blue-400">
                        <CreditCard size={18} />
                      </div>
                      <div>
                        <div className="text-xs font-bold text-white">Razorpay Checkout</div>
                        <div className="text-[11px] text-slate-400">Wallets (Paytm, PhonePe), Cards & Netbanking</div>
                      </div>
                    </div>
                    <div className={`w-4 h-4 rounded-full border flex items-center justify-center ${selectedPaymentMethod === 'RAZORPAY' ? 'border-emerald-400 bg-emerald-400' : 'border-slate-600'}`}>
                      {selectedPaymentMethod === 'RAZORPAY' && <Check size={11} className="text-slate-950 font-bold" />}
                    </div>
                  </div>

                  <div
                    onClick={() => setSelectedPaymentMethod('PHONEPE')}
                    className={`p-3 rounded-xl border flex items-center justify-between cursor-pointer transition-all ${selectedPaymentMethod === 'PHONEPE'
                        ? 'bg-emerald-500/15 border-emerald-400 text-white'
                        : 'bg-slate-800/60 border-slate-750 text-slate-400 hover:border-slate-700'
                      }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className="p-2 rounded-lg bg-purple-500/20 text-purple-400">
                        <Smartphone size={18} />
                      </div>
                      <div>
                        <div className="text-xs font-bold text-white">PhonePe / UPI</div>
                        <div className="text-[11px] text-slate-400">Instant UPI Direct App Intent</div>
                      </div>
                    </div>
                    <div className={`w-4 h-4 rounded-full border flex items-center justify-center ${selectedPaymentMethod === 'PHONEPE' ? 'border-emerald-400 bg-emerald-400' : 'border-slate-600'}`}>
                      {selectedPaymentMethod === 'PHONEPE' && <Check size={11} className="text-slate-950 font-bold" />}
                    </div>
                  </div>

                  <div
                    onClick={() => setSelectedPaymentMethod('PAYTM')}
                    className={`p-3 rounded-xl border flex items-center justify-between cursor-pointer transition-all ${selectedPaymentMethod === 'PAYTM'
                        ? 'bg-emerald-500/15 border-emerald-400 text-white'
                        : 'bg-slate-800/60 border-slate-750 text-slate-400 hover:border-slate-700'
                      }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className="p-2 rounded-lg bg-sky-500/20 text-sky-400">
                        <Wallet size={18} />
                      </div>
                      <div>
                        <div className="text-xs font-bold text-white">Paytm Wallet & Postpaid</div>
                        <div className="text-[11px] text-slate-400">Pay via linked Paytm Balance</div>
                      </div>
                    </div>
                    <div className={`w-4 h-4 rounded-full border flex items-center justify-center ${selectedPaymentMethod === 'PAYTM' ? 'border-emerald-400 bg-emerald-400' : 'border-slate-600'}`}>
                      {selectedPaymentMethod === 'PAYTM' && <Check size={11} className="text-slate-950 font-bold" />}
                    </div>
                  </div>
                </div>
              </div>

              {/* Amount Summary */}
              <div className="p-3 rounded-xl bg-slate-800/80 border border-slate-750 flex justify-between items-center text-xs">
                <span className="text-slate-400">Net Deposit Amount:</span>
                <span className="text-base font-extrabold text-emerald-400">
                  ₹{customAddCash ? parseFloat(customAddCash || '0').toFixed(2) : addCashAmount.toFixed(2)}
                </span>
              </div>

              {/* Actions */}
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => setIsAddCashOpen(false)}
                  className="w-1/2 py-3 rounded-xl bg-slate-800 hover:bg-slate-750 text-slate-300 text-xs font-bold transition-all cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleProcessAddCash}
                  disabled={isProcessingAddCash}
                  className="w-1/2 py-3 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-white text-xs font-bold transition-all shadow-lg active:scale-95 flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
                >
                  {isProcessingAddCash ? (
                    <span className="animate-pulse">Processing...</span>
                  ) : (
                    <>
                      <span>Pay ₹{customAddCash ? customAddCash : addCashAmount}</span>
                      <ChevronRight size={14} />
                    </>
                  )}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ============================================================= */}
      {/* 2. WITHDRAWAL STEP 1: ADD BANK ACCOUNT MODAL                  */}
      {/* ============================================================= */}
      <AnimatePresence>
        {withdrawalStep === 'ADD_BANK' && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md">
            <motion.div
              initial={{ opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.92 }}
              className="w-full max-w-lg bg-slate-900 border border-slate-700 p-6 rounded-2xl shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto"
            >
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <div>
                  <div className="text-[11px] font-bold text-blue-400 uppercase tracking-wider">
                    Step 1 of 2 • Bank Account Linking
                  </div>
                  <h3 className="text-lg font-bold text-white flex items-center gap-2">
                    <Building2 className="text-blue-400" size={20} />
                    Add Bank Account for Withdrawal
                  </h3>
                </div>
                <button
                  onClick={() => setWithdrawalStep('IDLE')}
                  className="text-slate-400 hover:text-white text-sm font-bold cursor-pointer"
                >
                  ✕
                </button>
              </div>

              <div className="p-3 rounded-xl bg-blue-500/10 border border-blue-500/20 text-blue-300 text-xs flex items-start gap-2">
                <Info size={16} className="shrink-0 mt-0.5" />
                <span>
                  Please enter your verified bank account details. After adding your bank account, you will proceed directly to the UPI withdrawal screen to transfer your funds.
                </span>
              </div>

              {bankError && (
                <div className="p-3 rounded-lg bg-rose-500/20 border border-rose-500/40 text-rose-300 text-xs flex items-center gap-2">
                  <AlertCircle size={16} />
                  <span>{bankError}</span>
                </div>
              )}

              {bankSuccess && (
                <div className="p-3 rounded-lg bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-xs flex items-center gap-2">
                  <CheckCircle2 size={16} />
                  <span>{bankSuccess}</span>
                </div>
              )}

              <form onSubmit={handleSaveBankAccount} className="space-y-3.5">
                {/* Account Holder Name */}
                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1.5">
                    Account Holder Name (as in Bank passbook)
                  </label>
                  <input
                    type="text"
                    value={bankHolderName}
                    onChange={e => setBankHolderName(e.target.value)}
                    placeholder="e.g. Rahul Sharma"
                    className="w-full px-4 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white text-sm placeholder:text-slate-500 focus:outline-none focus:border-blue-400"
                    required
                  />
                </div>

                {/* Bank Name */}
                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1.5">
                    Select Bank Name
                  </label>
                  <select
                    value={bankName}
                    onChange={e => setBankName(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white text-sm focus:outline-none focus:border-blue-400 cursor-pointer"
                  >
                    {POPULAR_BANKS.map(b => (
                      <option key={b} value={b} className="bg-slate-900 text-white">
                        {b}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Account Number */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-400 mb-1.5">
                      Bank Account Number
                    </label>
                    <input
                      type="password"
                      value={bankAccountNumber}
                      onChange={e => setBankAccountNumber(e.target.value)}
                      placeholder="e.g. 123456789012"
                      className="w-full px-4 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white text-sm placeholder:text-slate-500 focus:outline-none focus:border-blue-400 font-mono"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-400 mb-1.5">
                      Re-enter Account Number
                    </label>
                    <input
                      type="text"
                      value={bankAccountConfirm}
                      onChange={e => setBankAccountConfirm(e.target.value)}
                      placeholder="Confirm account number"
                      className="w-full px-4 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white text-sm placeholder:text-slate-500 focus:outline-none focus:border-blue-400 font-mono"
                      required
                    />
                  </div>
                </div>

                {/* IFSC Code */}
                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1.5">
                    Bank IFSC Code
                  </label>
                  <input
                    type="text"
                    value={bankIfsc}
                    onChange={e => setBankIfsc(e.target.value.toUpperCase())}
                    placeholder="e.g. SBIN0001234 / HDFC0000123"
                    maxLength={11}
                    className="w-full px-4 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white text-sm placeholder:text-slate-500 focus:outline-none focus:border-blue-400 font-mono uppercase"
                    required
                  />
                  <span className="text-[11px] text-slate-500 mt-1 block">
                    11-character code found on your cheque or bank app
                  </span>
                </div>

                {/* Actions */}
                <div className="flex gap-3 pt-3">
                  <button
                    type="button"
                    onClick={() => setWithdrawalStep('IDLE')}
                    className="w-1/3 py-3 rounded-xl bg-slate-800 hover:bg-slate-750 text-slate-300 text-xs font-bold transition-all cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="w-2/3 py-3 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white text-xs font-bold transition-all shadow-lg active:scale-95 flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <span>Save & Proceed to UPI</span>
                    <ChevronRight size={15} />
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ============================================================= */}
      {/* 3. WITHDRAWAL STEP 2: UPI WITHDRAWAL PAGE / MODAL            */}
      {/* ============================================================= */}
      <AnimatePresence>
        {withdrawalStep === 'UPI_WITHDRAW' && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md">
            <motion.div
              initial={{ opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.92 }}
              className="w-full max-w-lg bg-slate-900 border border-slate-700 p-6 rounded-2xl shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto"
            >
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <div>
                  <div className="text-[11px] font-bold text-emerald-400 uppercase tracking-wider">
                    Step 2 of 2 • Wallet Withdrawal
                  </div>
                  <h3 className="text-lg font-bold text-white flex items-center gap-2">
                    <Smartphone className="text-emerald-400" size={20} />
                    UPI Withdrawal Payout
                  </h3>
                </div>
                <button
                  onClick={() => setWithdrawalStep('IDLE')}
                  className="text-slate-400 hover:text-white text-sm font-bold cursor-pointer"
                >
                  ✕
                </button>
              </div>

              {/* Linked Bank Account Summary Card */}
              {linkedBankAccount && (
                <div className="p-3.5 rounded-xl bg-slate-800/90 border border-slate-750 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-lg bg-blue-500/20 border border-blue-500/30 flex items-center justify-center text-blue-400">
                      <Building2 size={18} />
                    </div>
                    <div>
                      <div className="text-xs font-bold text-white flex items-center gap-1.5">
                        <span>{linkedBankAccount.bankName}</span>
                        <span className="text-[10px] bg-emerald-500/20 text-emerald-300 px-1.5 py-0.2 rounded font-semibold">
                          Verified
                        </span>
                      </div>
                      <div className="text-[11px] text-slate-400">
                        A/C •••• {linkedBankAccount.accountNumber.slice(-4)} • IFSC: {linkedBankAccount.ifsc}
                      </div>
                    </div>
                  </div>
                  <button
                    onClick={() => setWithdrawalStep('ADD_BANK')}
                    className="text-[11px] font-bold text-blue-400 hover:text-blue-300 underline cursor-pointer"
                  >
                    Change
                  </button>
                </div>
              )}

              {/* Available Balance Box */}
              <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-between">
                <span className="text-xs text-slate-300 font-medium">Available Withdrawable Balance:</span>
                <span className="text-base font-extrabold text-emerald-400">
                  ₹{totalRewardValue.toFixed(2)} ({totalPoints.toLocaleString()} pts)
                </span>
              </div>

              {withdrawError && (
                <div className="p-3 rounded-lg bg-rose-500/20 border border-rose-500/40 text-rose-300 text-xs flex items-center gap-2">
                  <AlertCircle size={16} />
                  <span>{withdrawError}</span>
                </div>
              )}

              <form onSubmit={handleProcessUPIWithdrawal} className="space-y-4">
                {/* Amount Selector */}
                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-2 uppercase">
                    Select Withdrawal Amount (₹)
                  </label>
                  <div className="grid grid-cols-4 gap-2">
                    {[100, 200, 500].map(amt => (
                      <button
                        type="button"
                        key={amt}
                        onClick={() => setWithdrawAmountRupees(amt)}
                        disabled={totalRewardValue < amt}
                        className={`p-2.5 rounded-xl border text-xs font-bold text-center transition-all cursor-pointer ${withdrawAmountRupees === amt
                            ? 'bg-emerald-500/20 border-emerald-400 text-emerald-300 ring-1 ring-emerald-400'
                            : totalRewardValue >= amt
                              ? 'bg-slate-800/80 border-slate-700 text-slate-300 hover:border-slate-600'
                              : 'bg-slate-850 border-slate-800 text-slate-600 cursor-not-allowed'
                          }`}
                      >
                        ₹{amt}
                        <div className="text-[10px] text-slate-400">{(amt * 2000).toLocaleString()} pts</div>
                      </button>
                    ))}
                    <button
                      type="button"
                      onClick={() => setWithdrawAmountRupees(Math.floor(totalRewardValue))}
                      disabled={totalRewardValue < 100}
                      className={`p-2.5 rounded-xl border text-xs font-bold text-center transition-all cursor-pointer ${withdrawAmountRupees === Math.floor(totalRewardValue)
                          ? 'bg-emerald-500/20 border-emerald-400 text-emerald-300 ring-1 ring-emerald-400'
                          : totalRewardValue >= 100
                            ? 'bg-slate-800/80 border-slate-700 text-slate-300 hover:border-slate-600'
                            : 'bg-slate-850 border-slate-800 text-slate-600 cursor-not-allowed'
                        }`}
                    >
                      All (Max)
                      <div className="text-[10px] text-slate-400">₹{totalRewardValue.toFixed(0)}</div>
                    </button>
                  </div>
                </div>

                {/* UPI ID Input */}
                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase">
                    Enter UPI ID for Instant Transfer
                  </label>
                  <input
                    type="text"
                    value={withdrawUpiId}
                    onChange={e => setWithdrawUpiId(e.target.value)}
                    placeholder="e.g. 9876543210@paytm or user@oksbi"
                    className="w-full px-4 py-3 rounded-xl bg-slate-800 border border-slate-700 text-white text-sm placeholder:text-slate-500 focus:outline-none focus:border-emerald-400 font-mono"
                    required
                  />

                  {/* UPI Suffix Quick Chips */}
                  <div className="flex flex-wrap items-center gap-1.5 mt-2">
                    <span className="text-[11px] text-slate-500 mr-1">Quick handle:</span>
                    {UPI_HANDLES.map(handle => (
                      <button
                        type="button"
                        key={handle}
                        onClick={() => {
                          const prefix = withdrawUpiId.split('@')[0] || currentUser?.username || '';
                          setWithdrawUpiId(`${prefix}${handle}`);
                        }}
                        className="text-[11px] px-2 py-0.5 rounded-md bg-slate-800 hover:bg-slate-750 border border-slate-700 text-slate-300 cursor-pointer font-mono"
                      >
                        {handle}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Transfer Breakdown */}
                <div className="p-3.5 rounded-xl bg-slate-850 border border-slate-800 space-y-1.5 text-xs">
                  <div className="flex justify-between text-slate-400">
                    <span>Withdrawal Amount:</span>
                    <span className="text-white font-medium">₹{withdrawAmountRupees.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-slate-400">
                    <span>Processing & Gateway Fee:</span>
                    <span className="text-emerald-400 font-semibold">₹0.00 (FREE)</span>
                  </div>
                  <div className="h-px bg-slate-800 my-1" />
                  <div className="flex justify-between items-center text-sm font-bold">
                    <span className="text-slate-300">Net Credit to UPI:</span>
                    <span className="text-emerald-400 font-extrabold text-base">₹{withdrawAmountRupees.toFixed(2)}</span>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex gap-3 pt-1">
                  <button
                    type="button"
                    onClick={() => setWithdrawalStep('ADD_BANK')}
                    className="w-1/3 py-3 rounded-xl bg-slate-800 hover:bg-slate-750 text-slate-300 text-xs font-bold transition-all cursor-pointer"
                  >
                    ← Bank Details
                  </button>
                  <button
                    type="submit"
                    disabled={isProcessingWithdrawal || totalRewardValue < withdrawAmountRupees}
                    className="w-2/3 py-3 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-white text-xs font-bold transition-all shadow-lg active:scale-95 flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
                  >
                    {isProcessingWithdrawal ? (
                      <span className="animate-pulse">Processing UPI Transfer...</span>
                    ) : (
                      <>
                        <span>Confirm & Transfer ₹{withdrawAmountRupees}</span>
                        <ArrowUpRight size={15} />
                      </>
                    )}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ============================================================= */}
      {/* 4. WITHDRAWAL STEP 3: SUCCESS RECEIPT MODAL                   */}
      {/* ============================================================= */}
      <AnimatePresence>
        {withdrawalStep === 'SUCCESS_RECEIPT' && lastReceipt && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="w-full max-w-md bg-slate-900 border border-slate-700 p-6 rounded-2xl shadow-2xl space-y-5 text-center"
            >
              {/* Success Checkmark Icon */}
              <div className="w-16 h-16 rounded-full bg-emerald-500/20 border-2 border-emerald-500/50 flex items-center justify-center mx-auto text-emerald-400">
                <CheckCircle2 size={36} />
              </div>

              <div>
                <h3 className="text-xl font-black text-white">Withdrawal Successful!</h3>
                <p className="text-slate-400 text-xs mt-1">
                  Payout transfer has been initiated successfully to your UPI ID.
                </p>
              </div>

              {/* Amount Highlight */}
              <div className="py-3 px-4 rounded-xl bg-slate-800/80 border border-slate-750 inline-block">
                <div className="text-xs text-slate-400 uppercase font-bold tracking-wider">Amount Transferred</div>
                <div className="text-3xl font-black text-emerald-400 mt-0.5">₹{lastReceipt.amount.toFixed(2)}</div>
              </div>

              {/* Receipt Details Card */}
              <div className="p-4 rounded-xl bg-slate-850 border border-slate-800 text-xs space-y-2 text-left">
                <div className="flex justify-between">
                  <span className="text-slate-400">Transaction Ref:</span>
                  <span className="font-mono text-white font-bold">{lastReceipt.referenceId}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Destination UPI ID:</span>
                  <span className="text-emerald-400 font-semibold">{lastReceipt.upiId}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Linked Bank:</span>
                  <span className="text-white">{lastReceipt.bankName} (••••{lastReceipt.accountEnding})</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Transfer Mode:</span>
                  <span className="text-blue-400 font-medium">Instant IMPS / UPI</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Date & Time:</span>
                  <span className="text-slate-300">{lastReceipt.date}</span>
                </div>
              </div>

              <button
                onClick={() => setWithdrawalStep('IDLE')}
                className="w-full py-3.5 rounded-xl bg-gradient-to-r from-emerald-500 to-blue-500 hover:from-emerald-400 hover:to-blue-400 text-white font-bold text-xs uppercase tracking-wider transition-all shadow-lg active:scale-95 cursor-pointer"
              >
                Done / Return to Wallet
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
