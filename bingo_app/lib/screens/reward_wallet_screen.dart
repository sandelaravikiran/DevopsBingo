import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'package:google_fonts/google_fonts.dart';
import '../providers/reward_provider.dart';
import '../providers/player_provider.dart';

class RewardWalletScreen extends StatefulWidget {
  const RewardWalletScreen({Key? key}) : super(key: key);

  @override
  State<RewardWalletScreen> createState() => _RewardWalletScreenState();
}

class _RewardWalletScreenState extends State<RewardWalletScreen> {
  final TextEditingController _loginNameController = TextEditingController();

  void _handleLogin() {
    final name = _loginNameController.text.trim();
    if (name.isNotEmpty) {
      context.read<PlayerProvider>().setPlayerName(name);
      context.read<RewardProvider>().initializeNewAccount(name);
      _loginNameController.clear();
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(content: Text('Logged in as $name! Account wallet initialized.')),
      );
    }
  }

  @override
  Widget build(BuildContext context) {
    final rewardProvider = context.watch<RewardProvider>();
    final playerProvider = context.watch<PlayerProvider>();
    final isLoggedIn = playerProvider.playerName.isNotEmpty && playerProvider.playerName != 'Player';

    return Scaffold(
      backgroundColor: const Color(0xFF0b0717),
      appBar: AppBar(
        backgroundColor: const Color(0xFF0b0717),
        elevation: 0,
        title: Text(
          '💰 Reward Wallet',
          style: GoogleFonts.poppins(fontWeight: FontWeight.bold, color: Colors.white),
        ),
      ),
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(20),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            // Login Card if Not Logged In
            if (!isLoggedIn) ...[
              Container(
                padding: const EdgeInsets.all(20),
                decoration: BoxDecoration(
                  gradient: const LinearGradient(colors: [Color(0xFF1e1b4b), Color(0xFF0b0717)]),
                  borderRadius: BorderRadius.circular(20),
                  border: Border.all(color: const Color(0xFF10b981).withOpacity(0.5)),
                ),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text('🔐 Log In / Create Account', style: GoogleFonts.poppins(fontSize: 16, fontWeight: FontWeight.bold, color: Colors.white)),
                    const SizedBox(height: 6),
                    const Text('Log in to access your personal Reward Wallet and redeem rewards.', style: TextStyle(color: Color(0xFF94a3b8), fontSize: 12)),
                    const SizedBox(height: 14),
                    TextField(
                      controller: _loginNameController,
                      style: const TextStyle(color: Colors.white),
                      decoration: InputDecoration(
                        hintText: 'Enter Username / Email',
                        hintStyle: const TextStyle(color: Color(0xFF64748b)),
                        filled: true,
                        fillColor: const Color(0xFF0b0717),
                        contentPadding: const EdgeInsets.symmetric(horizontal: 16, vertical: 14),
                        border: OutlineInputBorder(borderRadius: BorderRadius.circular(12), borderSide: BorderSide.none),
                      ),
                    ),
                    const SizedBox(height: 12),
                    SizedBox(
                      width: double.infinity,
                      height: 48,
                      child: ElevatedButton(
                        onPressed: _handleLogin,
                        style: ElevatedButton.styleFrom(backgroundColor: const Color(0xFF10b981)),
                        child: const Text('Login / Sign Up Now', style: TextStyle(fontWeight: FontWeight.bold)),
                      ),
                    ),
                  ],
                ),
              ),
              const SizedBox(height: 24),
            ],

            // Active Account Info Card
            if (isLoggedIn) ...[
              Container(
                padding: const EdgeInsets.all(16),
                decoration: BoxDecoration(
                  color: const Color(0xFF1e1b4b).withOpacity(0.8),
                  borderRadius: BorderRadius.circular(16),
                  border: Border.all(color: const Color(0xFF10b981).withOpacity(0.3)),
                ),
                child: Row(
                  children: [
                    CircleAvatar(
                      backgroundColor: const Color(0xFF10b981).withOpacity(0.2),
                      child: const Icon(Icons.person, color: Color(0xFF34d399)),
                    ),
                    const SizedBox(width: 14),
                    Expanded(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(playerProvider.playerName, style: const TextStyle(fontWeight: FontWeight.bold, color: Colors.white, fontSize: 16)),
                          const Text('Active Account Session', style: TextStyle(color: Color(0xFF34d399), fontSize: 12, fontWeight: FontWeight.bold)),
                        ],
                      ),
                    ),
                    TextButton(
                      onPressed: () {
                        playerProvider.setPlayerName('Player');
                        ScaffoldMessenger.of(context).showSnackBar(const SnackBar(content: Text('Logged out.')));
                      },
                      child: const Text('Logout', style: TextStyle(color: Colors.roseAccent)),
                    ),
                  ],
                ),
              ),
              const SizedBox(height: 24),
            ],

            // Wallet Overview Card
            Container(
              width: double.infinity,
              padding: const EdgeInsets.all(24),
              decoration: BoxDecoration(
                gradient: const LinearGradient(
                  colors: [Color(0xFF10b981), Color(0xFF059669), Color(0xFF1e1b4b)],
                  begin: Alignment.topLeft,
                  end: Alignment.bottomRight,
                ),
                borderRadius: BorderRadius.circular(24),
                boxShadow: [
                  BoxShadow(
                    color: const Color(0xFF10b981).withOpacity(0.3),
                    blurRadius: 20,
                    spreadRadius: 2,
                  ),
                ],
              ),
              child: Column(
                children: [
                  const Text('CURRENT REWARD POINTS', style: TextStyle(color: Colors.white70, fontWeight: FontWeight.bold, fontSize: 12, letterSpacing: 1)),
                  const SizedBox(height: 8),
                  Text(
                    '🪙 ${rewardProvider.totalPoints}',
                    style: GoogleFonts.poppins(fontSize: 38, fontWeight: FontWeight.black, color: Colors.white),
                  ),
                  Text(
                    'Reward Value: ₹${rewardProvider.calculatedRewardValue.toStringAsFixed(2)}',
                    style: const TextStyle(fontSize: 16, fontWeight: FontWeight.bold, color: Color(0xFFf59e0b)),
                  ),
                  const SizedBox(height: 20),
                  const Divider(color: Colors.white24),
                  const SizedBox(height: 12),

                  Row(
                    mainAxisAlignment: MainAxisAlignment.spaceAround,
                    children: [
                      _buildBalanceStat('Current Balance', '${rewardProvider.totalPoints} Pts'),
                      _buildBalanceStat('Redeemable', '₹${rewardProvider.calculatedRewardValue.toStringAsFixed(2)}'),
                      _buildBalanceStat('Lifetime Earned', '${rewardProvider.lifetimeEarnings} Pts'),
                    ],
                  ),
                ],
              ),
            ),
            const SizedBox(height: 30),

            // Reward Conversion Chart
            Text('📊 Reward Conversion Rate', style: GoogleFonts.poppins(fontSize: 18, fontWeight: FontWeight.bold, color: Colors.white)),
            const SizedBox(height: 12),
            Container(
              padding: const EdgeInsets.all(16),
              decoration: BoxDecoration(
                color: const Color(0xFF1e1b4b).withOpacity(0.6),
                borderRadius: BorderRadius.circular(20),
                border: Border.all(color: Colors.white10),
              ),
              child: Column(
                children: const [
                  _ConversionRow('10,000 Reward Points', '₹5'),
                  _ConversionRow('20,000 Reward Points', '₹10'),
                  _ConversionRow('50,000 Reward Points', '₹25'),
                  _ConversionRow('100,000 Reward Points', '₹50'),
                  _ConversionRow('200,000 Reward Points', '₹100'),
                ],
              ),
            ),
            const SizedBox(height: 30),

            // How Rewards Work Section
            Text('🎁 How Rewards Work', style: GoogleFonts.poppins(fontSize: 18, fontWeight: FontWeight.bold, color: Colors.white)),
            const SizedBox(height: 12),
            Wrap(
              spacing: 10,
              runSpacing: 10,
              children: const [
                _RewardWorkChip('✔ Daily Login Rewards'),
                _RewardWorkChip('✔ Playing Bingo Games'),
                _RewardWorkChip('✔ Winning Games'),
                _RewardWorkChip('✔ Completing Challenges'),
                _RewardWorkChip('✔ Lucky Wheel Rewards'),
                _RewardWorkChip('✔ Referral Rewards'),
                _RewardWorkChip('✔ Event Rewards'),
              ],
            ),
            const SizedBox(height: 30),

            // How to Redeem Timeline Section
            Text('🚀 How to Redeem Steps', style: GoogleFonts.poppins(fontSize: 18, fontWeight: FontWeight.bold, color: Colors.white)),
            const SizedBox(height: 12),
            Container(
              padding: const EdgeInsets.all(16),
              decoration: BoxDecoration(
                color: const Color(0xFF1e1b4b).withOpacity(0.6),
                borderRadius: BorderRadius.circular(20),
                border: Border.all(color: Colors.white10),
              ),
              child: Column(
                children: const [
                  _RedeemStep(1, 'Earn Reward Points.', Icons.stars),
                  _RedeemStep(2, 'Reach the minimum redemption limit.', Icons.account_balance),
                  _RedeemStep(3, 'Open Wallet.', Icons.account_balance_wallet),
                  _RedeemStep(4, 'Click Redeem.', Icons.touch_app),
                  _RedeemStep(5, 'Select the available reward.', Icons.card_giftcard),
                  _RedeemStep(6, 'Receive the reward after successful verification.', Icons.verified),
                ],
              ),
            ),
            const SizedBox(height: 30),

            // Transaction History
            Text('📜 Transaction History', style: GoogleFonts.poppins(fontSize: 18, fontWeight: FontWeight.bold, color: Colors.white)),
            const SizedBox(height: 12),
            if (rewardProvider.history.isEmpty)
              const Center(
                child: Padding(
                  padding: EdgeInsets.all(20),
                  child: Text('No transactions yet for this account.', style: TextStyle(color: Color(0xFF64748b))),
                ),
              )
            else
              ListView.builder(
                shrinkWrap: true,
                physics: const NeverScrollableScrollPhysics(),
                itemCount: rewardProvider.history.length,
                itemBuilder: (context, index) {
                  final tx = rewardProvider.history[index];
                  return Container(
                    margin: const EdgeInsets.only(bottom: 10),
                    padding: const EdgeInsets.all(14),
                    decoration: BoxDecoration(
                      color: const Color(0xFF1e293b).withOpacity(0.6),
                      borderRadius: BorderRadius.circular(16),
                      border: Border.all(color: Colors.white10),
                    ),
                    child: Row(
                      mainAxisAlignment: MainAxisAlignment.between,
                      children: [
                        Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Text(tx.customLabel ?? tx.activity.name, style: const TextStyle(fontWeight: FontWeight.bold, color: Colors.white, fontSize: 13)),
                            Text(tx.formattedDate, style: const TextStyle(color: Color(0xFF64748b), fontSize: 11)),
                          ],
                        ),
                        Text(
                          '+${tx.pointsEarned} Pts',
                          style: const TextStyle(fontWeight: FontWeight.bold, color: Color(0xFF34d399), fontSize: 14),
                        ),
                      ],
                    ),
                  );
                },
              ),
          ],
        ),
      ),
    );
  }

  Widget _buildBalanceStat(String title, String val) {
    return Column(
      children: [
        Text(title, style: const TextStyle(color: Colors.white60, fontSize: 11)),
        const SizedBox(height: 4),
        Text(val, style: const TextStyle(color: Colors.white, fontWeight: FontWeight.bold, fontSize: 13)),
      ],
    );
  }
}

class _ConversionRow extends StatelessWidget {
  final String pts;
  final String val;

  const _ConversionRow(this.pts, this.val);

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.symmetric(vertical: 8),
      child: Row(
        mainAxisAlignment: MainAxisAlignment.spaceBetween,
        children: [
          Text(pts, style: const TextStyle(color: Color(0xFFe2e8f0), fontWeight: FontWeight.w600, fontSize: 13)),
          Container(
            padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 4),
            decoration: BoxDecoration(
              color: const Color(0xFF10b981).withOpacity(0.2),
              borderRadius: BorderRadius.circular(10),
              border: Border.all(color: const Color(0xFF10b981).withOpacity(0.4)),
            ),
            child: Text(val, style: const TextStyle(color: Color(0xFF34d399), fontWeight: FontWeight.bold, fontSize: 13)),
          ),
        ],
      ),
    );
  }
}

class _RewardWorkChip extends StatelessWidget {
  final String label;

  const _RewardWorkChip(this.label);

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 10),
      decoration: BoxDecoration(
        color: const Color(0xFF1e1b4b).withOpacity(0.6),
        borderRadius: BorderRadius.circular(12),
        border: Border.all(color: const Color(0xFF3b82f6).withOpacity(0.3)),
      ),
      child: Text(label, style: const TextStyle(color: Color(0xFF93c5fd), fontWeight: FontWeight.bold, fontSize: 12)),
    );
  }
}

class _RedeemStep extends StatelessWidget {
  final int step;
  final String title;
  final IconData icon;

  const _RedeemStep(this.step, this.title, this.icon);

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.only(bottom: 12),
      child: Row(
        children: [
          CircleAvatar(
            radius: 14,
            backgroundColor: const Color(0xFFf59e0b),
            child: Text('$step', style: const TextStyle(fontWeight: FontWeight.bold, color: Color(0xFF0b0717), fontSize: 12)),
          ),
          const SizedBox(width: 12),
          Icon(icon, color: const Color(0xFFfbbf24), size: 18),
          const SizedBox(width: 10),
          Expanded(
            child: Text(title, style: const TextStyle(color: Colors.white, fontSize: 13, fontWeight: FontWeight.w500)),
          ),
        ],
      ),
    );
  }
}
