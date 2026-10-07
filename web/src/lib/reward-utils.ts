/**
 * Reward Utilities for awarding points to user's active account wallet
 */

export interface BankAccount {
  holderName: string;
  bankName: string;
  accountNumber: string;
  ifsc: string;
  verified: boolean;
  linkedAt?: string;
}

export interface WalletTransaction {
  id: string;
  activity: string;
  points: number;
  rewardValue: number;
  date: string;
  type: 'EARN' | 'REDEEM' | 'DEPOSIT' | 'WITHDRAWAL';
  referenceId?: string;
  status?: 'COMPLETED' | 'PENDING' | 'FAILED';
}

export const POINT_TO_RUPEE_RATE = 0.0005; // 10,000 Pts = ₹5 (or ₹1 = 2,000 Pts)
export const RUPEE_TO_POINTS_RATE = 2000;  // ₹1 = 2,000 Pts

export function awardGamePoints(activity: string, pts: number, rewardValueRupees?: number): { totalPoints: number; pointsEarned: number; transactions: WalletTransaction[] } {
  try {
    const sessionStr = localStorage.getItem('userSession');
    const user = sessionStr ? JSON.parse(sessionStr) : null;
    const userKey = user?.username || user?.email || 'default';
    const storageKey = `bingo_wallet_${userKey}`;

    const calculatedReward = rewardValueRupees ?? (pts * POINT_TO_RUPEE_RATE);

    const savedWallet = localStorage.getItem(storageKey) || localStorage.getItem('bingo_wallet');
    let wallet = {
      version: 2,
      totalPoints: 10000,
      lifetimeEarnings: 10000,
      redeemedPoints: 0,
      transactions: [] as WalletTransaction[]
    };

    if (savedWallet) {
      try {
        const parsed = JSON.parse(savedWallet);
        wallet = {
          version: 2,
          totalPoints: parsed.totalPoints ?? 10000,
          lifetimeEarnings: parsed.lifetimeEarnings ?? 10000,
          redeemedPoints: parsed.redeemedPoints ?? 0,
          transactions: parsed.transactions || []
        };
      } catch (e) {
        console.error('Error parsing wallet storage', e);
      }
    }

    const newTx: WalletTransaction = {
      id: `tx_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      activity: activity,
      points: pts,
      rewardValue: calculatedReward,
      date: new Date().toLocaleString(),
      type: 'EARN'
    };

    wallet.totalPoints = (wallet.totalPoints || 0) + pts;
    wallet.lifetimeEarnings = (wallet.lifetimeEarnings || 0) + pts;
    wallet.transactions = [newTx, ...wallet.transactions];

    localStorage.setItem(storageKey, JSON.stringify(wallet));
    localStorage.setItem('bingo_wallet', JSON.stringify(wallet));

    return {
      totalPoints: wallet.totalPoints,
      pointsEarned: pts,
      transactions: wallet.transactions
    };
  } catch (e) {
    console.error('Failed to award game points:', e);
    return { totalPoints: 0, pointsEarned: 0, transactions: [] };
  }
}

export function deductGamePoints(
  activity: string,
  ptsToDeduct: number,
  penaltyValueRupees?: number
): { totalPoints: number; pointsDeducted: number; transactions: WalletTransaction[] } {
  try {
    const sessionStr = localStorage.getItem('userSession');
    const user = sessionStr ? JSON.parse(sessionStr) : null;
    const userKey = user?.username || user?.email || 'default';
    const storageKey = `bingo_wallet_${userKey}`;

    const calculatedPenalty = penaltyValueRupees ?? (ptsToDeduct * POINT_TO_RUPEE_RATE);

    const savedWallet = localStorage.getItem(storageKey) || localStorage.getItem('bingo_wallet');
    let wallet = {
      version: 2,
      totalPoints: 10000,
      lifetimeEarnings: 10000,
      redeemedPoints: 0,
      transactions: [] as WalletTransaction[]
    };

    if (savedWallet) {
      try {
        const parsed = JSON.parse(savedWallet);
        wallet = {
          version: 2,
          totalPoints: parsed.totalPoints ?? 10000,
          lifetimeEarnings: parsed.lifetimeEarnings ?? 10000,
          redeemedPoints: parsed.redeemedPoints ?? 0,
          transactions: parsed.transactions || []
        };
      } catch (e) {
        console.error('Error parsing wallet storage', e);
      }
    }

    // Points can floor at 0
    const actualDeduction = Math.min(wallet.totalPoints, ptsToDeduct);
    wallet.totalPoints = Math.max(0, wallet.totalPoints - actualDeduction);

    const newTx: WalletTransaction = {
      id: `tx_loss_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      activity: activity,
      points: -actualDeduction,
      rewardValue: -calculatedPenalty,
      date: new Date().toLocaleString(),
      type: 'REDEEM'
    };

    wallet.transactions = [newTx, ...wallet.transactions];

    localStorage.setItem(storageKey, JSON.stringify(wallet));
    localStorage.setItem('bingo_wallet', JSON.stringify(wallet));

    return {
      totalPoints: wallet.totalPoints,
      pointsDeducted: actualDeduction,
      transactions: wallet.transactions
    };
  } catch (e) {
    console.error('Failed to deduct game points:', e);
    return { totalPoints: 0, pointsDeducted: 0, transactions: [] };
  }
}

export function getSavedBankAccount(userKey?: string): BankAccount | null {
  if (typeof window === 'undefined') return null;
  try {
    const key = userKey || 'default';
    const raw = localStorage.getItem(`bingo_bank_account_${key}`);
    if (raw) return JSON.parse(raw);
  } catch (e) {
    console.error('Error reading saved bank account:', e);
  }
  return null;
}

export function saveBankAccount(account: BankAccount, userKey?: string): void {
  if (typeof window === 'undefined') return;
  try {
    const key = userKey || 'default';
    localStorage.setItem(`bingo_bank_account_${key}`, JSON.stringify(account));
  } catch (e) {
    console.error('Error saving bank account:', e);
  }
}
