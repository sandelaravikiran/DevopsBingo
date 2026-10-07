import 'package:flutter/material.dart';
import '../models/reward_wallet.dart';
import '../services/reward_service.dart';

class RewardProvider extends ChangeNotifier {
  final RewardService _rewardService = RewardService();

  RewardWalletModel _wallet = RewardWalletModel.initial();
  List<RewardTransactionModel> _transactions = [];
  bool _isLoading = false;
  String? _errorMessage;

  RewardWalletModel get wallet => _wallet;
  List<RewardTransactionModel> get transactions => _transactions;
  bool get isLoading => _isLoading;
  String? get errorMessage => _errorMessage;

  RewardProvider() {
    _init();
  }

  void _init() {
    _rewardService.initializeMockData();
    _wallet = _rewardService.currentWallet;
    _transactions = _rewardService.currentTransactions;

    _rewardService.walletStream.listen((updatedWallet) {
      _wallet = updatedWallet;
      notifyListeners();
    });

    _rewardService.transactionsStream.listen((updatedTransactions) {
      _transactions = updatedTransactions;
      notifyListeners();
    });
  }

  /// Initialize transaction history & wallet for a brand new user account
  void initializeNewAccount() {
    _rewardService.initializeNewAccount();
    _wallet = _rewardService.currentWallet;
    _transactions = _rewardService.currentTransactions;
    notifyListeners();
  }

  /// Award Points for an activity with Idempotency Key
  Future<Map<String, dynamic>> claimReward({
    required RewardActivity activity,
    required String idempotencyKey,
    String? customLabel,
  }) async {
    _setLoading(true);
    _clearError();

    try {
      final result = await _rewardService.awardPoints(
        activity: activity,
        idempotencyKey: idempotencyKey,
        customLabel: customLabel,
      );
      _setLoading(false);
      return result;
    } catch (e) {
      _errorMessage = e.toString();
      _setLoading(false);
      return {'success': false, 'message': e.toString()};
    }
  }

  /// Trigger Daily Login Bonus
  Future<Map<String, dynamic>> claimDailyLogin() async {
    final today = DateTime.now().toIso8601String().split('T')[0];
    return claimReward(
      activity: RewardActivity.dailyLogin,
      idempotencyKey: 'daily_login_$today',
    );
  }

  /// Trigger Full Bingo Payout
  Future<Map<String, dynamic>> claimFullBingo(String gameId) async {
    return claimReward(
      activity: RewardActivity.fullBingo,
      idempotencyKey: 'full_bingo_$gameId',
    );
  }

  /// Redeem Reward Points to UPI
  Future<Map<String, dynamic>> redeemPoints({
    required int pointsToRedeem,
    required String upiId,
  }) async {
    _setLoading(true);
    _clearError();

    try {
      final result = await _rewardService.requestRedemption(
        pointsToRedeem: pointsToRedeem,
        upiId: upiId,
      );
      _setLoading(false);
      return result;
    } catch (e) {
      _errorMessage = e.toString();
      _setLoading(false);
      return {'success': false, 'message': e.toString()};
    }
  }

  void _setLoading(bool loading) {
    _isLoading = loading;
    notifyListeners();
  }

  void _clearError() {
    _errorMessage = null;
  }
}
