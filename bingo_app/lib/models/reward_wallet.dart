import 'package:flutter/foundation.dart';

/// Fixed Conversion Rule: 10,000 Points = ₹5 (0.0005 per point)
const double kPointToRupeeRate = 0.0005;
const int kMinimumRedemptionPoints = 200000; // ₹100

class RewardWalletModel {
  final int totalPoints;
  final int lifetimeEarningsPoints;
  final int redeemedPoints;
  final DateTime? updatedAt;

  RewardWalletModel({
    required this.totalPoints,
    required this.lifetimeEarningsPoints,
    required this.redeemedPoints,
    this.updatedAt,
  });

  /// Total Reward Value in ₹
  double get totalRewardValue => totalPoints * kPointToRupeeRate;

  /// Lifetime Earnings in ₹
  double get lifetimeEarningsRupees => lifetimeEarningsPoints * kPointToRupeeRate;

  /// Redeemed Amount in ₹
  double get redeemedRupees => redeemedPoints * kPointToRupeeRate;

  /// Remaining Balance in ₹ (Same as totalRewardValue)
  double get remainingBalanceRupees => totalPoints * kPointToRupeeRate;

  /// Progress ratio towards minimum redemption milestone (200,000 pts / ₹100)
  double get redemptionProgress {
    if (totalPoints >= kMinimumRedemptionPoints) return 1.0;
    return totalPoints / kMinimumRedemptionPoints;
  }

  /// Check if eligible to redeem minimum payout
  bool get isEligibleForRedemption => totalPoints >= kMinimumRedemptionPoints;

  /// Points needed until next redemption threshold
  int get pointsNeededForRedemption {
    if (totalPoints >= kMinimumRedemptionPoints) return 0;
    return kMinimumRedemptionPoints - totalPoints;
  }

  /// Rupee amount needed until next redemption threshold
  double get rupeesNeededForRedemption => pointsNeededForRedemption * kPointToRupeeRate;

  factory RewardWalletModel.initial() {
    return RewardWalletModel(
      totalPoints: 0,
      lifetimeEarningsPoints: 0,
      redeemedPoints: 0,
      updatedAt: DateTime.now(),
    );
  }

  factory RewardWalletModel.fromMap(Map<String, dynamic> map) {
    return RewardWalletModel(
      totalPoints: (map['totalPoints'] ?? 0) as int,
      lifetimeEarningsPoints: (map['lifetimeEarningsPoints'] ?? 0) as int,
      redeemedPoints: (map['redeemedPoints'] ?? 0) as int,
      updatedAt: map['updatedAt'] != null
          ? DateTime.tryParse(map['updatedAt'].toString())
          : null,
    );
  }

  Map<String, dynamic> toMap() {
    return {
      'totalPoints': totalPoints,
      'lifetimeEarningsPoints': lifetimeEarningsPoints,
      'redeemedPoints': redeemedPoints,
      'updatedAt': updatedAt?.toIso8601String(),
    };
  }

  RewardWalletModel copyWith({
    int? totalPoints,
    int? lifetimeEarningsPoints,
    int? redeemedPoints,
    DateTime? updatedAt,
  }) {
    return RewardWalletModel(
      totalPoints: totalPoints ?? this.totalPoints,
      lifetimeEarningsPoints: lifetimeEarningsPoints ?? this.lifetimeEarningsPoints,
      redeemedPoints: redeemedPoints ?? this.redeemedPoints,
      updatedAt: updatedAt ?? this.updatedAt,
    );
  }
}

enum TransactionType { earn, redeem }

class RewardTransactionModel {
  final String id;
  final String activity;
  final int points;
  final double rewardValue;
  final DateTime createdAt;
  final TransactionType type;

  RewardTransactionModel({
    required this.id,
    required this.activity,
    required this.points,
    required this.rewardValue,
    required this.createdAt,
    required this.type,
  });

  factory RewardTransactionModel.fromMap(Map<String, dynamic> map) {
    final typeStr = (map['type'] ?? 'EARN').toString().toUpperCase();
    return RewardTransactionModel(
      id: map['id'] ?? '',
      activity: map['activity'] ?? 'Game Activity',
      points: (map['points'] ?? 0) as int,
      rewardValue: ((map['rewardValue'] ?? 0) as num).toDouble(),
      createdAt: map['createdAt'] != null
          ? DateTime.tryParse(map['createdAt'].toString()) ?? DateTime.now()
          : DateTime.now(),
      type: typeStr == 'REDEEM' ? TransactionType.redeem : TransactionType.earn,
    );
  }

  Map<String, dynamic> toMap() {
    return {
      'id': id,
      'activity': activity,
      'points': points,
      'rewardValue': rewardValue,
      'createdAt': createdAt.toIso8601String(),
      'type': type == TransactionType.redeem ? 'REDEEM' : 'EARN',
    };
  }
}
