import 'dart:math';
import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'package:google_fonts/google_fonts.dart';
import '../providers/reward_provider.dart';
import '../providers/player_provider.dart';

class LuckyWheelScreen extends StatefulWidget {
  const LuckyWheelScreen({Key? key}) : super(key: key);

  @override
  State<LuckyWheelScreen> createState() => _LuckyWheelScreenState();
}

class _LuckyWheelScreenState extends State<LuckyWheelScreen> with SingleTickerProviderStateMixin {
  late AnimationController _controller;
  late Animation<double> _animation;
  
  bool _isSpinning = false;
  double _currentAngle = 0.0;
  String? _resultMessage;
  String? _errorMessage;

  // Exact Requested Rewards: 100, Better Luck Next Time, 200, 300, 500, Better Luck Next Time
  final List<WheelSegment> _segments = [
    WheelSegment('100 Pts', 100, const Color(0xFF10b981)),
    WheelSegment('Better Luck\nNext Time', 0, const Color(0xFF475569)),
    WheelSegment('200 Pts', 200, const Color(0xFF3b82f6)),
    WheelSegment('300 Pts', 300, const Color(0xFF8b5cf6)),
    WheelSegment('500 Pts', 500, const Color(0xFFf59e0b)),
    WheelSegment('Better Luck\nNext Time', 0, const Color(0xFF475569)),
  ];

  @override
  void initState() {
    super.initState();
    _controller = AnimationController(
      vsync: this,
      duration: const Duration(seconds: 4),
    );
  }

  @override
  void dispose() {
    _controller.dispose();
    super.dispose();
  }

  void _spinWheel() {
    if (_isSpinning) return;
    
    final rewardProvider = context.read<RewardProvider>();
    final playerProvider = context.read<PlayerProvider>();

    if (playerProvider.playerName.isEmpty || playerProvider.playerName == 'Player') {
      _showLoginDialog();
      return;
    }

    // Rule 1: Max 2 spins per day
    if (rewardProvider.dailySpinsCount >= 2) {
      setState(() {
        _errorMessage = 'Daily spin limit reached! Maximum 2 spins allowed per day (2/2 used).';
        _resultMessage = null;
      });
      return;
    }

    // Rule 2: 50 Pts Spin Fee
    if (rewardProvider.totalPoints < 50) {
      setState(() {
        _errorMessage = 'Insufficient points! Spinning costs 50 Reward Points. Play games to earn points.';
        _resultMessage = null;
      });
      return;
    }

    setState(() {
      _isSpinning = true;
      _errorMessage = null;
      _resultMessage = null;
    });

    // Deduct 50 pts fee
    rewardProvider.deductPoints(50, 'Lucky Wheel Spin Fee (-50 Pts)');

    final random = Random();
    final selectedIndex = random.nextInt(_segments.length);
    final targetSegment = _segments[selectedIndex];

    // Segment calculation
    final segmentAngle = (2 * pi) / _segments.length;
    final targetAngle = (5 * 2 * pi) + ((_segments.length - selectedIndex) * segmentAngle - (segmentAngle / 2));

    _animation = Tween<double>(
      begin: _currentAngle,
      end: _currentAngle + targetAngle,
    ).animate(CurvedAnimation(
      parent: _controller,
      curve: Curves.decelerate,
    ));

    _controller.forward(from: 0.0).then((_) {
      _currentAngle = _animation.value % (2 * pi);
      setState(() {
        _isSpinning = false;
        if (targetSegment.points > 0) {
          _resultMessage = '🎉 You Won +${targetSegment.points} Points!';
          rewardProvider.claimReward(
            activity: RewardActivity.luckyWheel,
            customLabel: 'Lucky Wheel Win (+${targetSegment.points} Pts)',
            idempotencyKey: 'wheel_${DateTime.now().millisecondsSinceEpoch}',
          );
        } else {
          _resultMessage = '😢 Better Luck Next Time!';
        }
      });
      rewardProvider.incrementSpinCount();
    });
  }

  void _showLoginDialog() {
    showDialog(
      context: context,
      builder: (context) => AlertDialog(
        backgroundColor: const Color(0xFF1e1b4b),
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(20)),
        title: const Text('🔐 Login Required', style: TextStyle(color: Colors.white, fontWeight: FontWeight.bold)),
        content: const Text(
          'You must log in to your account to spin the Lucky Wheel and win real reward points.',
          style: TextStyle(color: Color(0xFFcbd5e1)),
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(context),
            child: const Text('Cancel', style: TextStyle(color: Colors.slate400)),
          ),
          ElevatedButton(
            onPressed: () {
              Navigator.pop(context);
              Navigator.pushNamed(context, '/wallet');
            },
            style: ElevatedButton.styleFrom(backgroundColor: const Color(0xFF10b981)),
            child: const Text('Login Now'),
          ),
        ],
      ),
    );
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
          '🎡 Lucky Wheel',
          style: GoogleFonts.poppins(fontWeight: FontWeight.bold, color: Colors.white),
        ),
        actions: [
          Container(
            margin: const EdgeInsets.only(right: 16),
            padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 6),
            decoration: BoxDecoration(
              color: const Color(0xFF10b981).withOpacity(0.15),
              borderRadius: BorderRadius.circular(12),
              border: Border.all(color: const Color(0xFF10b981).withOpacity(0.4)),
            ),
            child: Row(
              children: [
                const Icon(Icons.stars, color: Color(0xFFf59e0b), size: 16),
                const SizedBox(width: 6),
                Text(
                  '${rewardProvider.totalPoints} Pts',
                  style: const TextStyle(fontWeight: FontWeight.bold, color: Color(0xFF34d399), fontSize: 13),
                ),
              ],
            ),
          ),
        ],
      ),
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(20),
        child: Column(
          children: [
            // Status & Rules Card
            Container(
              padding: const EdgeInsets.all(16),
              decoration: BoxDecoration(
                gradient: const LinearGradient(
                  colors: [Color(0xFF1e1b4b), Color(0xFF1e293b)],
                ),
                borderRadius: BorderRadius.circular(20),
                border: Border.all(color: const Color(0xFFf59e0b).withOpacity(0.4)),
              ),
              child: Row(
                mainAxisAlignment: MainAxisAlignment.spaceAround,
                children: [
                  Column(
                    children: [
                      const Text('Spin Cost', style: TextStyle(color: Color(0xFF94a3b8), fontSize: 12)),
                      const SizedBox(height: 4),
                      const Text('50 Points', style: TextStyle(color: Color(0xFFf59e0b), fontWeight: FontWeight.bold, fontSize: 15)),
                    ],
                  ),
                  Container(height: 30, width: 1, color: Colors.white12),
                  Column(
                    children: [
                      const Text('Daily Limit', style: TextStyle(color: Color(0xFF94a3b8), fontSize: 12)),
                      const SizedBox(height: 4),
                      Text('${rewardProvider.dailySpinsCount}/2 Used Today', style: const TextStyle(color: Color(0xFF34d399), fontWeight: FontWeight.bold, fontSize: 15)),
                    ],
                  ),
                ],
              ),
            ),
            const SizedBox(height: 30),

            // Animated Wheel
            Stack(
              alignment: Alignment.center,
              children: [
                // Wheel Graphic
                AnimatedBuilder(
                  animation: _controller,
                  builder: (context, child) {
                    return Transform.rotate(
                      angle: _animation.value,
                      child: Container(
                        width: 280,
                        height: 280,
                        decoration: BoxDecoration(
                          shape: BoxShape.circle,
                          border: Border.all(color: const Color(0xFFf59e0b), width: 6),
                          boxShadow: [
                            BoxShadow(
                              color: const Color(0xFFf59e0b).withOpacity(0.3),
                              blurRadius: 30,
                              spreadRadius: 5,
                            ),
                          ],
                        ),
                        child: CustomPaint(
                          painter: WheelPainter(_segments),
                        ),
                      ),
                    );
                  },
                ),

                // Center Pin
                Container(
                  width: 50,
                  height: 50,
                  decoration: BoxDecoration(
                    shape: BoxShape.circle,
                    gradient: const LinearGradient(colors: [Color(0xFFf59e0b), Color(0xFFfbbf24)]),
                    border: Border.all(color: const Color(0xFF0b0717), width: 3),
                    boxShadow: const [BoxShadow(color: Colors.black45, blurRadius: 8)],
                  ),
                  child: const Center(
                    child: Text('SPIN', style: TextStyle(fontWeight: FontWeight.black, fontSize: 11, color: Color(0xFF0b0717))),
                  ),
                ),

                // Top Pointer Arrow
                Positioned(
                  top: 0,
                  child: Icon(
                    Icons.arrow_drop_down,
                    size: 45,
                    color: const Color(0xFFf59e0b),
                  ),
                ),
              ],
            ),
            const SizedBox(height: 24),

            // Messages & Alerts
            if (_errorMessage != null) ...[
              Container(
                padding: const EdgeInsets.all(12),
                decoration: BoxDecoration(
                  color: Colors.rose.withOpacity(0.15),
                  borderRadius: BorderRadius.circular(12),
                  border: Border.all(color: Colors.rose.withOpacity(0.4)),
                ),
                child: Text(
                  _errorMessage!,
                  textAlign: TextAlign.center,
                  style: const TextStyle(color: Colors.roseAccent, fontWeight: FontWeight.bold, fontSize: 13),
                ),
              ),
              const SizedBox(height: 16),
            ],

            if (_resultMessage != null) ...[
              Container(
                padding: const EdgeInsets.all(14),
                decoration: BoxDecoration(
                  color: const Color(0xFF10b981).withOpacity(0.2),
                  borderRadius: BorderRadius.circular(16),
                  border: Border.all(color: const Color(0xFF10b981).withOpacity(0.4)),
                ),
                child: Text(
                  _resultMessage!,
                  textAlign: TextAlign.center,
                  style: const TextStyle(color: Color(0xFF34d399), fontWeight: FontWeight.bold, fontSize: 16),
                ),
              ),
              const SizedBox(height: 16),
            ],

            // Action Button
            SizedBox(
              width: double.infinity,
              height: 54,
              child: ElevatedButton(
                onPressed: _isSpinning || rewardProvider.dailySpinsCount >= 2 ? null : _spinWheel,
                style: ElevatedButton.styleFrom(
                  backgroundColor: const Color(0xFFf59e0b),
                  foregroundColor: const Color(0xFF0b0717),
                  shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
                  elevation: 8,
                ),
                child: Text(
                  !isLoggedIn
                      ? 'LOG IN TO SPIN LUCKY WHEEL'
                      : _isSpinning
                          ? 'SPINNING...'
                          : rewardProvider.dailySpinsCount >= 2
                              ? 'DAILY LIMIT REACHED (2/2)'
                              : 'SPIN LUCKY WHEEL (50 PTS)',
                  style: GoogleFonts.poppins(fontWeight: FontWeight.black, fontSize: 14, letterSpacing: 0.5),
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }
}

class WheelSegment {
  final String label;
  final int points;
  final Color color;

  WheelSegment(this.label, this.points, this.color);
}

class WheelPainter extends CustomPainter {
  final List<WheelSegment> segments;

  WheelPainter(this.segments);

  @override
  void paint(Canvas canvas, Size size) {
    final center = Offset(size.width / 2, size.height / 2);
    final radius = size.width / 2;
    final sweepAngle = (2 * pi) / segments.length;

    for (int i = 0; i < segments.length; i++) {
      final startAngle = i * sweepAngle;
      final paint = Paint()
        ..color = segments[i].color
        ..style = PaintingStyle.fill;

      canvas.drawArc(
        Rect.fromCircle(center: center, radius: radius),
        startAngle,
        sweepAngle,
        true,
        paint,
      );

      final borderPaint = Paint()
        ..color = Colors.white12
        ..strokeWidth = 1.5
        ..style = PaintingStyle.stroke;

      canvas.drawArc(
        Rect.fromCircle(center: center, radius: radius),
        startAngle,
        sweepAngle,
        true,
        borderPaint,
      );
    }
  }

  @override
  bool shouldRepaint(covariant CustomPainter oldDelegate) => true;
}
