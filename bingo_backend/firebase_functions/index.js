/**
 * Firebase Cloud Functions for 5x5 Bingo Reward Points & Wallet System
 * Handles secure point allocation, idempotency checks, and reward redemptions.
 */

const functions = require('firebase-functions');
const admin = require('firebase-admin');
admin.initializeApp();

const db = admin.firestore();

// Fixed Conversion Rule: 10,000 Points = ₹5 (0.0005 per point)
const POINT_TO_RUPEE_CONVERSION_RATE = 0.0005;
const MINIMUM_REDEMPTION_POINTS = 200000; // ₹100

// Activity Point Values (Server Enforced)
const REWARD_RULES = {
  DAILY_LOGIN: 100,
  ROW_COMPLETE: 0,
  COLUMN_COMPLETE: 0,
  DIAGONAL_COMPLETE: 0,
  FULL_BINGO: 1000,
  WINNING_MATCH: 1000,
  DAILY_STREAK: 1000,
  SPECIAL_EVENT: 1500,
  SIGNUP_BONUS: 10000 // ₹5 Signup Points
};

/**
 * Award Points to User with Idempotency & Transaction Safety
 * Prevents client-side point manipulation & duplicate reward payouts.
 */
exports.awardPoints = functions.https.onCall(async (data, context) => {
  if (!context.auth) {
    throw new functions.https.HttpsError('unauthenticated', 'User must be authenticated');
  }

  const userId = context.auth.uid;
  const { activityType, idempotencyKey, customActivityLabel } = data;

  if (!activityType || !REWARD_RULES[activityType]) {
    throw new functions.https.HttpsError('invalid-argument', 'Invalid activity type');
  }

  if (!idempotencyKey) {
    throw new functions.https.HttpsError('invalid-argument', 'Idempotency key is required');
  }

  const idempotencyRef = db.collection('idempotency_keys').doc(`${userId}_${idempotencyKey}`);
  const userRef = db.collection('users').doc(userId);
  const transactionRef = db.collection('users').doc(userId).collection('transactions').doc();

  const pointsToEarn = REWARD_RULES[activityType];
  const rewardValueRupees = pointsToEarn * POINT_TO_RUPEE_CONVERSION_RATE;
  const activityLabel = customActivityLabel || activityType.replace(/_/g, ' ');

  try {
    return await db.runTransaction(async (transaction) => {
      // 1. Check for Duplicate Execution (Idempotency)
      const idempotencyDoc = await transaction.get(idempotencyRef);
      if (idempotencyDoc.exists) {
        return {
          success: false,
          alreadyProcessed: true,
          message: 'Points for this activity have already been claimed.'
        };
      }

      // 2. Fetch User Record
      const userDoc = await transaction.get(userRef);
      const userData = userDoc.data() || {
        totalPoints: 10000, // ₹5 Signup Bonus
        lifetimeEarningsPoints: 10000,
        redeemedPoints: 0
      };

      const newTotalPoints = (userData.totalPoints || 0) + pointsToEarn;
      const newLifetimePoints = (userData.lifetimeEarningsPoints || 0) + pointsToEarn;

      // 3. Update User Document
      transaction.set(userRef, {
        totalPoints: newTotalPoints,
        lifetimeEarningsPoints: newLifetimePoints,
        redeemedPoints: userData.redeemedPoints || 0,
        updatedAt: admin.firestore.FieldValue.serverTimestamp()
      }, { merge: true });

      // 4. Create Transaction Record
      transaction.set(transactionRef, {
        id: transactionRef.id,
        userId: userId,
        type: 'EARN',
        activity: activityLabel,
        activityType: activityType,
        points: pointsToEarn,
        rewardValue: rewardValueRupees,
        createdAt: admin.firestore.FieldValue.serverTimestamp()
      });

      // 5. Save Idempotency Record
      transaction.set(idempotencyRef, {
        userId: userId,
        activityType: activityType,
        pointsAwarded: pointsToEarn,
        createdAt: admin.firestore.FieldValue.serverTimestamp()
      });

      return {
        success: true,
        pointsEarned: pointsToEarn,
        rewardValue: rewardValueRupees,
        newTotalPoints: newTotalPoints,
        totalRewardValue: newTotalPoints * POINT_TO_RUPEE_CONVERSION_RATE
      };
    });
  } catch (error) {
    console.error('Error awarding points:', error);
    throw new functions.https.HttpsError('internal', 'Transaction failed to process points');
  }
});

/**
 * Process Reward Redemption Request
 * Ensures minimum 100,000 points balance and atomic points deduction.
 */
exports.requestRedemption = functions.https.onCall(async (data, context) => {
  if (!context.auth) {
    throw new functions.https.HttpsError('unauthenticated', 'User must be authenticated');
  }

  const userId = context.auth.uid;
  const { pointsToRedeem, upiId } = data;

  if (!pointsToRedeem || pointsToRedeem < MINIMUM_REDEMPTION_POINTS) {
    throw new functions.https.HttpsError(
      'invalid-argument',
      `Minimum redemption threshold is ${MINIMUM_REDEMPTION_POINTS} points (₹100)`
    );
  }

  if (!upiId || upiId.trim().length < 5) {
    throw new functions.https.HttpsError('invalid-argument', 'Valid UPI ID is required for payout');
  }

  const userRef = db.collection('users').doc(userId);
  const redemptionRef = db.collection('redemptions').doc();
  const transactionRef = db.collection('users').doc(userId).collection('transactions').doc();

  try {
    return await db.runTransaction(async (transaction) => {
      const userDoc = await transaction.get(userRef);
      if (!userDoc.exists) {
        throw new functions.https.HttpsError('not-found', 'User record not found');
      }

      const userData = userDoc.data();
      const currentPoints = userData.totalPoints || 0;

      if (currentPoints < pointsToRedeem) {
        throw new functions.https.HttpsError(
          'failed-precondition',
          `Insufficient points. Balance: ${currentPoints}, Requested: ${pointsToRedeem}`
        );
      }

      const rewardValueRupees = pointsToRedeem * POINT_TO_RUPEE_CONVERSION_RATE;
      const newTotalPoints = currentPoints - pointsToRedeem;
      const newRedeemedPoints = (userData.redeemedPoints || 0) + pointsToRedeem;

      // 1. Deduct Points & Update User
      transaction.update(userRef, {
        totalPoints: newTotalPoints,
        redeemedPoints: newRedeemedPoints,
        updatedAt: admin.firestore.FieldValue.serverTimestamp()
      });

      // 2. Create Redemption Request Entry
      transaction.set(redemptionRef, {
        id: redemptionRef.id,
        userId: userId,
        pointsRedeemed: pointsToRedeem,
        amountInRupees: rewardValueRupees,
        upiId: upiId,
        status: 'PENDING',
        requestedAt: admin.firestore.FieldValue.serverTimestamp()
      });

      // 3. Create Transaction Log Entry
      transaction.set(transactionRef, {
        id: transactionRef.id,
        userId: userId,
        type: 'REDEEM',
        activity: `Redemption to UPI (${upiId})`,
        points: -pointsToRedeem,
        rewardValue: -rewardValueRupees,
        createdAt: admin.firestore.FieldValue.serverTimestamp()
      });

      return {
        success: true,
        redemptionId: redemptionRef.id,
        pointsRedeemed: pointsToRedeem,
        amountInRupees: rewardValueRupees,
        remainingPoints: newTotalPoints,
        remainingRewardValue: newTotalPoints * POINT_TO_RUPEE_CONVERSION_RATE
      };
    });
  } catch (error) {
    console.error('Error processing redemption:', error);
    throw new functions.https.HttpsError('internal', error.message || 'Redemption request failed');
  }
});
