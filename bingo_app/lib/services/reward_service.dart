import 'dart:async';
import 'package:flutter/foundation.dart';
import '../models/reward_wallet.dart';

/// Reward Activity Enum for Type-Safe Server Calls
enum RewardActivity {
  dailyLogin,
  rowComplete,
  columnComplete,
  diagonalComplete,
  fullBingo,
  winningMatch,
  dailyStreak,
  specialEvent,
  signupBonus,
}

extension RewardActivityExtension on RewardActivity {
  String get code {
    switch (this) {
      case RewardActivity.dailyLogin:
        return 'DAILY_LOGIN';
      case RewardActivity.rowComplete:
        return 'ROW_COMPLETE';
      case RewardActivity.columnComplete:
        return 'COLUMN_COMPLETE';
      case RewardActivity.diagonalComplete:
        return 'DIAGONAL_COMPLETE';
      case RewardActivity.fullBingo:
        return 'FULL_BINGO';
      case RewardActivity.winningMatch:
        return 'WINNING_MATCH';
      case RewardActivity.dailyStreak:
        return 'DAILY_STREAK';
      case RewardActivity.specialEvent:
        return 'SPECIAL_EVENT';
      case RewardActivity.signupBonus:
        return 'SIGNUP_BONUS';
    }
  }

  String get displayName {
    switch (this) {
      case RewardActivity.dailyLogin:
        return 'Daily Login Bonus';
      case RewardActivity.rowComplete:
        return 'Row Completion';
      case RewardActivity.columnComplete:
        return 'Column Completion';
      case RewardActivity.diagonalComplete:
        return 'Diagonal Line Bonus';
      case RewardActivity.fullBingo:
        return 'Full 5-Line BINGO!';
      case RewardActivity.winningMatch:
        return 'Match Victory';
      case RewardActivity.dailyStreak:
        return 'Daily Streak Bonus';
      case RewardActivity.specialEvent:
        return 'Special Event Reward';
      case RewardActivity.signupBonus:
        return 'Signup Bonus (₹5)';
    }
  }

  int get defaultPoints {
    switch (this) {
      case RewardActivity.dailyLogin:
        return 100;
      case RewardActivity.rowComplete:
        return 0;
      case RewardActivity.columnComplete:
        return 0;
      case RewardActivity.diagonalComplete:
        return 0;
      case RewardActivity.fullBingo:
        return 1000;
      case RewardActivity.winningMatch:
        return 1000;
      case RewardActivity.dailyStreak:
        return 1000;
      case RewardActivity.specialEvent:
        return 1500;
      case RewardActivity.signupBonus:
        return 10000;
    }
  }
}

class RewardService {
  static final RewardService _instance = RewardService._internal();
  factory RewardService() => _instance;
  RewardService._internal();

  RewardWalletModel _currentWallet = RewardWalletModel.initial();
  final List<RewardTransactionModel> _transactions = [];
  final Set<String> _processedKeys = {};

  final StreamController<RewardWalletModel> _walletController =
      StreamController<RewardWalletModel>.broadcast();
  final StreamController<List<RewardTransactionModel>> _transactionsController =
      StreamController<List<RewardTransactionModel>>.broadcast();

  Stream<RewardWalletModel> get walletStream => _walletController.stream;
  Stream<List<RewardTransactionModel>> get transactionsStream =>
      _transactionsController.stream;

  RewardWalletModel get currentWallet => _currentWallet;
  List<RewardTransactionModel> get currentTransactions => List.unmodifiable(_transactions);

  /// Initialize service with account-specific initial data for new account
  void initializeNewAccount() {
    _currentWallet = RewardWalletModel(
      totalPoints: 10000,
      lifetimeEarningsPoints: 10000,
      redeemedPoints: 0,
      updatedAt: DateTime.now(),
    );

    _transactions.clear();
    _transactions.add(
      RewardTransactionModel(
        id: 'tx_signup_${DateTime.now().millisecondsSinceEpoch}',
        activity: 'Signup Bonus (₹5)',
        points: 10000,
        rewardValue: 5.00,
        createdAt: DateTime.now(),
        type: TransactionType.earn,
      ),
    );

    _emitUpdates();
  }

  /// Initialize service with initial sample data if empty
  void initializeMockData() {
    if (_transactions.isNotEmpty) return;

    _currentWallet = RewardWalletModel(
      totalPoints: 45000,
      lifetimeEarningsPoints: 65000,
      redeemedPoints: 20000,
      updatedAt: DateTime.now(),
    );

    _transactions.addAll([
      RewardTransactionModel(
        id: 'tx_0',
        activity: 'Signup Bonus (₹5)',
        points: 10000,
        rewardValue: 5.00,
        createdAt: DateTime.now().subtract(const Duration(days: 2)),
        type: TransactionType.earn,
      ),
      RewardTransactionModel(
        id: 'tx_1',
        activity: 'Daily Login Bonus',
        points: 100,
        rewardValue: 0.05,
        createdAt: DateTime.now().subtract(const Duration(hours: 2)),
        type: TransactionType.earn,
      ),
      RewardTransactionModel(
        id: 'tx_2',
        activity: 'Full 5-Line BINGO!',
        points: 1000,
        rewardValue: 0.50,
        createdAt: DateTime.now().subtract(const Duration(hours: 5)),
        type: TransactionType.earn,
      ),
      RewardTransactionModel(
        id: 'tx_3',
        activity: 'Match Victory',
        points: 1000,
        rewardValue: 0.50,
        createdAt: DateTime.now().subtract(const Duration(days: 1)),
        type: TransactionType.earn,
      ),
    ]);

    _emitUpdates();
  }

  /// Award Points securely with Idempotency Key check
  Future<Map<String, dynamic>> awardPoints({
    required RewardActivity activity,
    required String idempotencyKey,
    String? customLabel,
  }) async {
    // Prevent duplicate submission using Idempotency Key
    if (_processedKeys.contains(idempotencyKey)) {
      return {
        'success': false,
        'alreadyProcessed': true,
        'message': 'Reward for this activity has already been collected.',
      };
    }

    _processedKeys.add(idempotencyKey);

    final pointsToEarn = activity.defaultPoints;
    final rewardValueRupees = pointsToEarn * kPointToRupeeRate;
    final activityTitle = customLabel ?? activity.displayName;

    _currentWallet = _currentWallet.copyWith(
      totalPoints: _currentWallet.totalPoints + pointsToEarn,
      lifetimeEarningsPoints: _currentWallet.lifetimeEarningsPoints + pointsToEarn,
      updatedAt: DateTime.now(),
    );

    final tx = RewardTransactionModel(
      id: 'tx_${DateTime.now().millisecondsSinceEpoch}',
      activity: activityTitle,
      points: pointsToEarn,
      rewardValue: rewardValueRupees,
      createdAt: DateTime.now(),
      type: TransactionType.earn,
    );

    _transactions.insert(0, tx);
    _emitUpdates();

    return {
      'success': true,
      'pointsEarned': pointsToEarn,
      'rewardValue': rewardValueRupees,
      'newTotalPoints': _currentWallet.totalPoints,
      'totalRewardValue': _currentWallet.totalRewardValue,
    };
  }

  /// Request Reward Redemption (Validates minimum 200,000 pts / ₹100 threshold)
  Future<Map<String, dynamic>> requestRedemption({
    required int pointsToRedeem,
    required String upiId,
  }) async {
    if (pointsToRedeem < kMinimumRedemptionPoints) {
      return {
        'success': false,
        'message': 'Minimum redemption threshold is 200,000 points (₹100).',
      };
    }

    if (_currentWallet.totalPoints < pointsToRedeem) {
      return {
        'success': false,
        'message': 'Insufficient reward point balance.',
      };
    }

    if (upiId.trim().isEmpty || !upiId.contains('@')) {
      return {
        'success': false,
        'message': 'Please enter a valid UPI ID (e.g. user@upi).',
      };
    }

    final rewardValueRupees = pointsToRedeem * kPointToRupeeRate;

    _currentWallet = _currentWallet.copyWith(
      totalPoints: _currentWallet.totalPoints - pointsToRedeem,
      redeemedPoints: _currentWallet.redeemedPoints + pointsToRedeem,
      updatedAt: DateTime.now(),
    );

    final tx = RewardTransactionModel(
      id: 'tx_red_${DateTime.now().millisecondsSinceEpoch}',
      activity: 'Redemption Payout to $upiId',
      points: -pointsToRedeem,
      rewardValue: -rewardValueRupees,
      createdAt: DateTime.now(),
      type: TransactionType.redeem,
    );

    _transactions.insert(0, tx);
    _emitUpdates();

    return {
      'success': true,
      'message': 'Redemption request submitted! ₹${rewardValueRupees.toStringAsFixed(2)} will be credited to $upiId.',
      'pointsRedeemed': pointsToRedeem,
      'amountInRupees': rewardValueRupees,
      'remainingPoints': _currentWallet.totalPoints,
    };
  }

  void _emitUpdates() {
    _walletController.add(_currentWallet);
    _transactionsController.add(List.unmodifiable(_transactions));
  }

  void dispose() {
    _walletController.close();
    _transactionsController.close();
  }
}
