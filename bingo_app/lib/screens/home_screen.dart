import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'package:google_fonts/google_fonts.dart';
import '../config/app_config.dart';
import '../providers/player_provider.dart';
import '../providers/reward_provider.dart';

class HomeScreen extends StatefulWidget {
  const HomeScreen({Key? key}) : super(key: key);

  @override
  State<HomeScreen> createState() => _HomeScreenState();
}

class _HomeScreenState extends State<HomeScreen> with SingleTickerProviderStateMixin {
  late AnimationController _pulseController;

  @override
  void initState() {
    super.initState();
    _pulseController = AnimationController(
      vsync: this,
      duration: const Duration(seconds: 2),
    )..repeat(reverse: true);

    WidgetsBinding.instance.addPostFrameCallback((_) {
      final playerProvider = context.read<PlayerProvider>();
      final rewardProvider = context.read<RewardProvider>();
      final isLoggedIn = playerProvider.playerName.isNotEmpty && playerProvider.playerName != 'Player';
      if (isLoggedIn && rewardProvider.dailySpinsCount < 2) {
        Navigator.pushNamed(context, '/lucky-wheel');
      }
    });
  }

  @override
  void dispose() {
    _pulseController.dispose();
    super.dispose();
  }

  void _handlePlayNowClick() {
    final playerProvider = context.read<PlayerProvider>();
    if (playerProvider.playerName.isEmpty || playerProvider.playerName == 'Player') {
      _showLoginDialog();
    } else {
      Navigator.pushNamed(context, '/game-setup');
    }
  }

  void _showLoginDialog() {
    showDialog(
      context: context,
      builder: (context) => AlertDialog(
        backgroundColor: const Color(0xFF1e1b4b),
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(20)),
        title: Row(
          children: const [
            Icon(Icons.lock, color: Color(0xFF10b981)),
            SizedBox(width: 10),
            Text('Account Required', style: TextStyle(color: Colors.white, fontWeight: FontWeight.bold)),
          ],
        ),
        content: const Text(
          'Please log in or create an account to launch games, earn reward points, and redeem cash rewards.',
          style: TextStyle(color: Color(0xFFcbd5e1), fontSize: 14),
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(context),
            child: const Text('Cancel', style: TextStyle(color: Color(0xFF94a3b8))),
          ),
          ElevatedButton(
            onPressed: () {
              Navigator.pop(context);
              Navigator.pushNamed(context, '/wallet');
            },
            style: ElevatedButton.styleFrom(
              backgroundColor: const Color(0xFF10b981),
              foregroundColor: Colors.white,
            ),
            child: const Text('Login / Sign Up'),
          ),
        ],
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final playerProvider = context.watch<PlayerProvider>();
    final rewardProvider = context.watch<RewardProvider>();
    final isLoggedIn = playerProvider.playerName.isNotEmpty && playerProvider.playerName != 'Player';

    return Scaffold(
      backgroundColor: const Color(0xFF0b0717),
      // Navigation Drawer (Hamburger Menu)
      drawer: Drawer(
        backgroundColor: const Color(0xFF130924),
        child: Column(
          children: [
            // Drawer Header
            UserAccountsDrawerHeader(
              decoration: const BoxDecoration(
                gradient: LinearGradient(
                  colors: [Color(0xFF1e1b4b), Color(0xFF0b0717)],
                ),
              ),
              currentAccountPicture: CircleAvatar(
                backgroundColor: const Color(0xFF10b981).withOpacity(0.2),
                child: const Icon(Icons.gamepad, color: Color(0xFF34d399), size: 36),
              ),
              accountName: Text(
                isLoggedIn ? playerProvider.playerName : 'Guest Player',
                style: GoogleFonts.poppins(fontWeight: FontWeight.bold, fontSize: 16),
              ),
              accountEmail: Text(
                isLoggedIn ? 'Active Account (${rewardProvider.totalPoints} Pts)' : 'Not Logged In',
                style: const TextStyle(color: Color(0xFF94a3b8), fontSize: 12),
              ),
            ),

            // Menu Items
            ListTile(
              leading: const Icon(Icons.person, color: Color(0xFF10b981)),
              title: Text(isLoggedIn ? 'Account Profile' : 'Login / Sign Up', style: const TextStyle(color: Colors.white)),
              onTap: () {
                Navigator.pop(context);
                Navigator.pushNamed(context, '/wallet');
              },
            ),
            ListTile(
              leading: const Icon(Icons.account_balance_wallet, color: Color(0xFF3b82f6)),
              title: const Text('Wallet', style: TextStyle(color: Colors.white)),
              onTap: () {
                Navigator.pop(context);
                Navigator.pushNamed(context, '/wallet');
              },
            ),
            ListTile(
              leading: const Icon(Icons.rotate_right, color: Color(0xFFf59e0b)),
              title: const Text('Lucky Wheel', style: TextStyle(color: Colors.white)),
              onTap: () {
                Navigator.pop(context);
                Navigator.pushNamed(context, '/lucky-wheel');
              },
            ),
            const Divider(color: Colors.white10),
            ListTile(
              leading: const Icon(Icons.contact_support, color: Color(0xFF8b5cf6)),
              title: const Text('Contact Us', style: TextStyle(color: Colors.white)),
              onTap: () {
                Navigator.pop(context);
                ScaffoldMessenger.of(context).showSnackBar(const SnackBar(content: Text('Support Email: support@bingochampion.com')));
              },
            ),
            ListTile(
              leading: const Icon(Icons.privacy_tip, color: Color(0xFF06b6d4)),
              title: const Text('Privacy Policy', style: TextStyle(color: Colors.white)),
              onTap: () => Navigator.pop(context),
            ),
            ListTile(
              leading: const Icon(Icons.description, color: Color(0xFFec4899)),
              title: const Text('Terms & Conditions', style: TextStyle(color: Colors.white)),
              onTap: () => Navigator.pop(context),
            ),
          ],
        ),
      ),

      // Top App Bar
      appBar: AppBar(
        backgroundColor: const Color(0xFF0b0717),
        elevation: 0,
        leading: Builder(
          builder: (context) => IconButton(
            icon: const Icon(Icons.menu, color: Colors.white, size: 28),
            onPressed: () => Scaffold.of(context).openDrawer(),
          ),
        ),
        title: Text(
          'BINGO CHAMPION',
          style: GoogleFonts.poppins(fontWeight: FontWeight.black, fontSize: 18, color: Colors.white),
        ),
        actions: [
          // Animated Top Right Play Now Button
          Padding(
            padding: const EdgeInsets.only(right: 12, top: 8, bottom: 8),
            child: AnimatedBuilder(
              animation: _pulseController,
              builder: (context, child) {
                return Container(
                  decoration: BoxDecoration(
                    borderRadius: BorderRadius.circular(12),
                    boxShadow: [
                      BoxShadow(
                        color: const Color(0xFF10b981).withOpacity(0.3 + (_pulseController.value * 0.3)),
                        blurRadius: 10,
                        spreadRadius: 2,
                      ),
                    ],
                  ),
                  child: ElevatedButton(
                    onPressed: _handlePlayNowClick,
                    style: ElevatedButton.styleFrom(
                      backgroundColor: const Color(0xFF10b981),
                      padding: const EdgeInsets.symmetric(horizontal: 16),
                      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
                    ),
                    child: const Text('Play Now', style: TextStyle(fontWeight: FontWeight.bold, fontSize: 12)),
                  ),
                );
              },
            ),
          ),
        ],
      ),

      body: SingleChildScrollView(
        child: Padding(
          padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 20),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.center,
            children: [
              const SizedBox(height: 10),

              // Large Premium Game Logo
              Container(
                width: 110,
                height: 110,
                decoration: BoxDecoration(
                  shape: BoxShape.circle,
                  gradient: const LinearGradient(
                    colors: [Color(0xFF10b981), Color(0xFF3b82f6), Color(0xFF8b5cf6)],
                    begin: Alignment.topLeft,
                    end: Alignment.bottomRight,
                  ),
                  boxShadow: [
                    BoxShadow(
                      color: const Color(0xFF10b981).withOpacity(0.4),
                      blurRadius: 30,
                      spreadRadius: 5,
                    ),
                  ],
                ),
                child: Padding(
                  padding: const EdgeInsets.all(4),
                  child: Container(
                    decoration: const BoxDecoration(
                      shape: BoxShape.circle,
                      color: Color(0xFF0b0717),
                    ),
                    child: const Center(
                      child: Text('🎮', style: TextStyle(fontSize: 48)),
                    ),
                  ),
                ),
              ),
              const SizedBox(height: 20),

              // Game Name
              Text(
                'BINGO CHAMPION',
                style: GoogleFonts.poppins(
                  fontSize: 28,
                  fontWeight: FontWeight.w900,
                  color: Colors.white,
                  letterSpacing: 1.5,
                ),
              ),
              const SizedBox(height: 6),

              // Tagline
              const Text(
                'Play Bingo • Earn Reward Points • Win Exciting Rewards',
                textAlign: TextAlign.center,
                style: TextStyle(
                  fontSize: 13,
                  fontWeight: FontWeight.bold,
                  color: Color(0xFF34d399),
                ),
              ),
              const SizedBox(height: 14),

              // Short Game Description
              const Text(
                'Enjoy exciting Bingo games, complete challenges, collect reward points, spin the Lucky Wheel every day, climb the leaderboard, and redeem exciting rewards.',
                textAlign: TextAlign.center,
                style: TextStyle(
                  fontSize: 13,
                  color: Color(0xFFcbd5e1),
                  height: 1.5,
                ),
              ),
              const SizedBox(height: 28),

              // Action Buttons
              Row(
                children: [
                  Expanded(
                    child: SizedBox(
                      height: 52,
                      child: ElevatedButton.icon(
                        onPressed: _handlePlayNowClick,
                        icon: const Icon(Icons.play_arrow, color: Color(0xFF0b0717)),
                        label: const Text('🎮 Play Now', style: TextStyle(fontWeight: FontWeight.black, fontSize: 14, color: Color(0xFF0b0717))),
                        style: ElevatedButton.styleFrom(
                          backgroundColor: const Color(0xFF34d399),
                          shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
                        ),
                      ),
                    ),
                  ),
                  const SizedBox(width: 12),
                  Expanded(
                    child: SizedBox(
                      height: 52,
                      child: ElevatedButton.icon(
                        onPressed: () {
                          if (!isLoggedIn) {
                            _showLoginDialog();
                          } else {
                            Navigator.pushNamed(context, '/lucky-wheel');
                          }
                        },
                        icon: const Icon(Icons.rotate_right, color: Color(0xFF0b0717)),
                        label: const Text('🎡 Lucky Wheel', style: TextStyle(fontWeight: FontWeight.black, fontSize: 13, color: Color(0xFF0b0717))),
                        style: ElevatedButton.styleFrom(
                          backgroundColor: const Color(0xFFf59e0b),
                          shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
                        ),
                      ),
                    ),
                  ),
                ],
              ),
              const SizedBox(height: 36),

              // Expandable Cards Section
              // Card 1: How to Play
              Container(
                decoration: BoxDecoration(
                  color: const Color(0xFF1e1b4b).withOpacity(0.6),
                  borderRadius: BorderRadius.circular(20),
                  border: Border.all(color: const Color(0xFF10b981).withOpacity(0.3)),
                ),
                child: Theme(
                  data: Theme.of(context).copyWith(dividerColor: Colors.transparent),
                  child: ExpansionTile(
                    leading: const Text('🎮', style: TextStyle(fontSize: 22)),
                    title: Text(
                      'How to Play',
                      style: GoogleFonts.poppins(fontWeight: FontWeight.bold, color: Colors.white, fontSize: 16),
                    ),
                    childrenPadding: const EdgeInsets.all(16),
                    children: [
                      _buildStepItem(1, 'Create an account.', Icons.person_add),
                      _buildStepItem(2, 'Join a Bingo game.', Icons.gamepad),
                      _buildStepItem(3, 'Mark the called numbers.', Icons.touch_app),
                      _buildStepItem(4, 'Complete rows, columns or full Bingo.', Icons.grid_on),
                      _buildStepItem(5, 'Earn Reward Points.', Icons.stars),
                      _buildStepItem(6, 'Redeem rewards after reaching required points.', Icons.card_giftcard),
                    ],
                  ),
                ),
              ),
              const SizedBox(height: 16),

              // Card 2: About the Game
              Container(
                decoration: BoxDecoration(
                  color: const Color(0xFF1e1b4b).withOpacity(0.6),
                  borderRadius: BorderRadius.circular(20),
                  border: Border.all(color: const Color(0xFF3b82f6).withOpacity(0.3)),
                ),
                child: Theme(
                  data: Theme.of(context).copyWith(dividerColor: Colors.transparent),
                  child: ExpansionTile(
                    leading: const Text('ℹ️', style: TextStyle(fontSize: 22)),
                    title: Text(
                      'About the Game',
                      style: GoogleFonts.poppins(fontWeight: FontWeight.bold, color: Colors.white, fontSize: 16),
                    ),
                    childrenPadding: const EdgeInsets.all(16),
                    children: [
                      _buildAboutItem('What is Bingo?', 'A classic 5x5 skill-based number matching game.'),
                      _buildAboutItem('Why play this game?', 'Fun line matching with real reward point redemptions.'),
                      _buildAboutItem('Daily rewards', 'Claim login streak points and spin bonuses.'),
                      _buildAboutItem('Lucky Wheel', 'Spin daily for bonus point multipliers.'),
                      _buildAboutItem('Leaderboards', 'Compete with global players for trophy ranks.'),
                      _buildAboutItem('Secure reward system', 'Account-isolated transactions & UPI redemptions.'),
                      _buildAboutItem('Fair play', 'RNG-certified number calls and transparent rules.'),
                      _buildAboutItem('Community features', 'Multiplayer rooms and friend challenges.'),
                    ],
                  ),
                ),
              ),
              const SizedBox(height: 30),
            ],
          ),
        ),
      ),
    );
  }

  Widget _buildStepItem(int step, String text, IconData icon) {
    return Padding(
      padding: const EdgeInsets.only(bottom: 12),
      child: Row(
        children: [
          Container(
            width: 28,
            height: 28,
            decoration: const BoxDecoration(
              shape: BoxShape.circle,
              color: Color(0xFF10b981),
            ),
            child: Center(
              child: Text(
                '$step',
                style: const TextStyle(fontWeight: FontWeight.bold, color: Color(0xFF0b0717), fontSize: 12),
              ),
            ),
          ),
          const SizedBox(width: 12),
          Icon(icon, color: const Color(0xFF34d399), size: 18),
          const SizedBox(width: 10),
          Expanded(
            child: Text(
              text,
              style: const TextStyle(color: Color(0xFFe2e8f0), fontSize: 13, fontWeight: FontWeight.w500),
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildAboutItem(String title, String desc) {
    return Padding(
      padding: const EdgeInsets.only(bottom: 10),
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          const Icon(Icons.check_circle, color: Color(0xFF60a5fa), size: 18),
          const SizedBox(width: 10),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(title, style: const TextStyle(fontWeight: FontWeight.bold, color: Colors.white, fontSize: 13)),
                Text(desc, style: const TextStyle(color: Color(0xFF94a3b8), fontSize: 12)),
              ],
            ),
          ),
        ],
      ),
    );
  }
}
