import 'package:flutter/material.dart';
import 'package:flutter_animate/flutter_animate.dart';
import 'package:provider/provider.dart';
import '../config/app_config.dart';
import '../providers/player_provider.dart';
import 'animated_background.dart';

class EnhancedHomeScreen extends StatefulWidget {
  const EnhancedHomeScreen({Key? key}) : super(key: key);

  @override
  State<EnhancedHomeScreen> createState() => _EnhancedHomeScreenState();
}

class _EnhancedHomeScreenState extends State<EnhancedHomeScreen>
    with SingleTickerProviderStateMixin {
  late TextEditingController _nameController;
  late AnimationController _floatingController;

  @override
  void initState() {
    super.initState();
    _nameController = TextEditingController();
    _floatingController = AnimationController(
      duration: const Duration(seconds: 3),
      vsync: this,
    )..repeat(reverse: true);
  }

  @override
  void dispose() {
    _nameController.dispose();
    _floatingController.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return AnimatedBackground(
      child: Scaffold(
        backgroundColor: Colors.transparent,
        body: SingleChildScrollView(
          child: Padding(
            padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 30),
            child: Column(
              children: [
                const SizedBox(height: 20),
                // Animated Title with glow effect
                _buildAnimatedTitle(),
                const SizedBox(height: 10),
                // Subtitle with fade animation
                _buildSubtitle(),
                const SizedBox(height: 50),
                // Player name input with enhanced styling
                _buildNameInput(),
                const SizedBox(height: 40),
                // Game mode buttons with staggered animation
                _buildGameModeButtons(),
                const SizedBox(height: 50),
                // Enhanced statistics
                _buildEnhancedStats(),
                const SizedBox(height: 40),
              ],
            ),
          ),
        ),
      ),
    );
  }

  Widget _buildAnimatedTitle() {
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 15),
      decoration: BoxDecoration(
        borderRadius: BorderRadius.circular(20),
        border: Border.all(
          color: AppConfig.primaryColor.withOpacity(0.5),
          width: 2,
        ),
        boxShadow: [
          BoxShadow(
            color: AppConfig.primaryColor.withOpacity(0.4),
            blurRadius: 30,
            spreadRadius: 5,
          ),
          BoxShadow(
            color: AppConfig.secondaryColor.withOpacity(0.2),
            blurRadius: 20,
            spreadRadius: 2,
          ),
        ],
      ),
      child: ShaderMask(
        shaderCallback: (bounds) => LinearGradient(
          colors: [
            AppConfig.primaryColor,
            AppConfig.secondaryColor,
            AppConfig.primaryColor,
          ],
          stops: const [0, 0.5, 1],
        ).createShader(bounds),
        child: const Text(
          '🎮 BINGO',
          style: TextStyle(
            fontSize: 60,
            fontWeight: FontWeight.w900,
            color: Colors.white,
            letterSpacing: 4,
          ),
        ),
      ),
    )
        .animate(onPlay: (controller) => controller.repeat())
        .shimmer(duration: 2000.ms)
        .scale(
          duration: 1500.ms,
          begin: const Offset(1, 1),
          end: const Offset(1.05, 1.05),
        );
  }

  Widget _buildSubtitle() {
    return const Text(
      'Complete 5 lines to win!',
      style: TextStyle(
        fontSize: 18,
        color: AppConfig.primaryColor,
        fontWeight: FontWeight.w700,
        letterSpacing: 1.5,
      ),
    )
        .animate()
        .fadeIn(duration: 800.ms)
        .slideY(begin: 0.2, end: 0);
  }

  Widget _buildNameInput() {
    return Container(
      decoration: BoxDecoration(
        borderRadius: BorderRadius.circular(16),
        border: Border.all(
          color: AppConfig.primaryColor.withOpacity(0.4),
          width: 2,
        ),
        boxShadow: [
          BoxShadow(
            color: AppConfig.primaryColor.withOpacity(0.2),
            blurRadius: 20,
          ),
        ],
      ),
      child: TextField(
        controller: _nameController,
        style: const TextStyle(
          color: AppConfig.textColor,
          fontSize: 16,
          fontWeight: FontWeight.w600,
        ),
        decoration: InputDecoration(
          hintText: 'Enter your name',
          hintStyle: const TextStyle(
            color: AppConfig.mutedTextColor,
            fontSize: 14,
          ),
          border: InputBorder.none,
          contentPadding: const EdgeInsets.all(16),
          prefixIcon: const Icon(
            Icons.person,
            color: AppConfig.primaryColor,
            size: 24,
          ),
          filled: true,
          fillColor: AppConfig.surfaceColor.withOpacity(0.5),
        ),
        onChanged: (value) {
          context.read<PlayerProvider>().setPlayerName(value);
        },
      ),
    )
        .animate()
        .fadeIn(duration: 600.ms)
        .slideX(begin: -0.3, end: 0);
  }

  Widget _buildGameModeButtons() {
    final modes = [
      {
        'icon': '🎯',
        'title': 'Single Player',
        'desc': 'Play with random numbers',
        'delay': 0,
      },
      {
        'icon': '🤖',
        'title': 'VS Computer',
        'desc': 'Challenge the AI',
        'delay': 200,
      },
      {
        'icon': '📝',
        'title': 'Create Board',
        'desc': 'Manual number entry',
        'delay': 400,
      },
    ];

    return Column(
      children: [
        const Text(
          'Select Game Mode',
          style: TextStyle(
            fontSize: 20,
            fontWeight: FontWeight.w700,
            color: AppConfig.textColor,
          ),
        ),
        const SizedBox(height: 20),
        ...modes.asMap().entries.map((entry) {
          final index = entry.key;
          final mode = entry.value;
          return Padding(
            padding: const EdgeInsets.only(bottom: 15),
            child: _buildModeButton(
              icon: mode['icon'] as String,
              title: mode['title'] as String,
              desc: mode['desc'] as String,
              delay: Duration(milliseconds: mode['delay'] as int),
            ),
          );
        }).toList(),
      ],
    );
  }

  Widget _buildModeButton({
    required String icon,
    required String title,
    required String desc,
    required Duration delay,
  }) {
    return Container(
      decoration: BoxDecoration(
        borderRadius: BorderRadius.circular(16),
        gradient: LinearGradient(
          begin: Alignment.topLeft,
          end: Alignment.bottomRight,
          colors: [
            AppConfig.primaryColor.withOpacity(0.1),
            AppConfig.secondaryColor.withOpacity(0.05),
          ],
        ),
        border: Border.all(
          color: AppConfig.primaryColor.withOpacity(0.3),
          width: 2,
        ),
        boxShadow: [
          BoxShadow(
            color: AppConfig.primaryColor.withOpacity(0.15),
            blurRadius: 15,
          ),
        ],
      ),
      child: Material(
        color: Colors.transparent,
        child: InkWell(
          borderRadius: BorderRadius.circular(14),
          onTap: () {},
          child: Padding(
            padding: const EdgeInsets.all(18),
            child: Row(
              children: [
                Text(icon, style: const TextStyle(fontSize: 40)),
                const SizedBox(width: 16),
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        title,
                        style: const TextStyle(
                          fontSize: 16,
                          fontWeight: FontWeight.w700,
                          color: AppConfig.textColor,
                        ),
                      ),
                      const SizedBox(height: 4),
                      Text(
                        desc,
                        style: const TextStyle(
                          fontSize: 12,
                          color: AppConfig.mutedTextColor,
                        ),
                      ),
                    ],
                  ),
                ),
                const Icon(
                  Icons.arrow_forward_ios,
                  color: AppConfig.primaryColor,
                  size: 16,
                ),
              ],
            ),
          ),
        ),
      ),
    )
        .animate(delay: delay)
        .fadeIn(duration: 600.ms)
        .slideX(begin: 0.3, end: 0);
  }

  Widget _buildEnhancedStats() {
    return Consumer<PlayerProvider>(
      builder: (context, playerProvider, _) {
        return Container(
          decoration: BoxDecoration(
            borderRadius: BorderRadius.circular(20),
            border: Border.all(
              color: AppConfig.primaryColor.withOpacity(0.3),
              width: 2,
            ),
            gradient: LinearGradient(
              begin: Alignment.topLeft,
              end: Alignment.bottomRight,
              colors: [
                AppConfig.primaryColor.withOpacity(0.05),
                AppConfig.secondaryColor.withOpacity(0.05),
              ],
            ),
            boxShadow: [
              BoxShadow(
                color: AppConfig.primaryColor.withOpacity(0.1),
                blurRadius: 20,
              ),
            ],
          ),
          padding: const EdgeInsets.all(24),
          child: Column(
            children: [
              const Text(
                '📊 STATISTICS',
                style: TextStyle(
                  fontSize: 16,
                  fontWeight: FontWeight.w700,
                  color: AppConfig.textColor,
                  letterSpacing: 2,
                ),
              ),
              const SizedBox(height: 24),
              Row(
                mainAxisAlignment: MainAxisAlignment.spaceAround,
                children: [
                  _buildStatItem(
                    label: 'Games',
                    value: playerProvider.totalGames.toString(),
                    icon: '🎮',
                  ),
                  _buildStatItem(
                    label: 'Wins',
                    value: playerProvider.wins.toString(),
                    icon: '🏆',
                  ),
                  _buildStatItem(
                    label: 'Losses',
                    value: playerProvider.losses.toString(),
                    icon: '📉',
                  ),
                ],
              ),
            ],
          ),
        )
            .animate()
            .fadeIn(duration: 800.ms)
            .slideY(begin: 0.3, end: 0);
      },
    );
  }

  Widget _buildStatItem({
    required String label,
    required String value,
    required String icon,
  }) {
    return Column(
      children: [
        Text(
          icon,
          style: const TextStyle(fontSize: 32),
        ),
        const SizedBox(height: 8),
        Text(
          value,
          style: const TextStyle(
            fontSize: 28,
            fontWeight: FontWeight.w900,
            color: AppConfig.primaryColor,
          ),
        ),
        const SizedBox(height: 4),
        Text(
          label,
          style: const TextStyle(
            fontSize: 12,
            color: AppConfig.mutedTextColor,
            fontWeight: FontWeight.w600,
          ),
        ),
      ],
    );
  }
}
