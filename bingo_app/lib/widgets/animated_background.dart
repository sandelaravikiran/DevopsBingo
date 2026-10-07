import 'package:flutter/material.dart';
import 'dart:math' as math;
import '../config/app_config.dart';

class AnimatedBackground extends StatefulWidget {
  final Widget child;

  const AnimatedBackground({Key? key, required this.child}) : super(key: key);

  @override
  State<AnimatedBackground> createState() => _AnimatedBackgroundState();
}

class _AnimatedBackgroundState extends State<AnimatedBackground>
    with TickerProviderStateMixin {
  late AnimationController _controller;
  late List<_Particle> particles;

  @override
  void initState() {
    super.initState();
    _controller = AnimationController(
      duration: const Duration(seconds: 30),
      vsync: this,
    )..repeat();

    particles = List.generate(
      50,
      (index) => _Particle(
        size: math.Random().nextDouble() * 3 + 1,
        offset: Offset(
          math.Random().nextDouble() * 1000,
          math.Random().nextDouble() * 2000,
        ),
        speed: math.Random().nextDouble() * 50 + 20,
        angle: math.Random().nextDouble() * 360,
      ),
    );
  }

  @override
  void dispose() {
    _controller.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return AnimatedBuilder(
      animation: _controller,
      builder: (context, child) {
        return Container(
          decoration: BoxDecoration(
            gradient: LinearGradient(
              begin: Alignment.topLeft,
              end: Alignment.bottomRight,
              colors: [
                AppConfig.backgroundColor,
                const Color(0xFF1a2744),
                AppConfig.backgroundColor.withOpacity(0.8),
              ],
            ),
          ),
          child: Stack(
            children: [
              // Animated gradient overlay
              Positioned.fill(
                child: Container(
                  decoration: BoxDecoration(
                    gradient: RadialGradient(
                      center: Alignment(
                        math.sin(_controller.value * 2 * math.pi) * 0.5,
                        math.cos(_controller.value * 2 * math.pi) * 0.5,
                      ),
                      radius: 1.5,
                      colors: [
                        AppConfig.primaryColor.withOpacity(0.1),
                        Colors.transparent,
                      ],
                    ),
                  ),
                ),
              ),

              // Animated particles
              Positioned.fill(
                child: CustomPaint(
                  painter: _ParticlePainter(
                    particles: particles,
                    animation: _controller.value,
                  ),
                ),
              ),

              // Glowing orbs
              ..._buildGlowingOrbs(),

              // Main content
              child ?? const SizedBox(),
            ],
          ),
        );
      },
      child: widget.child,
    );
  }

  List<Widget> _buildGlowingOrbs() {
    return [
      Positioned(
        top: -50 + math.sin(_controller.value * 2 * math.pi) * 30,
        left: -50,
        child: Container(
          width: 300,
          height: 300,
          decoration: BoxDecoration(
            shape: BoxShape.circle,
            boxShadow: [
              BoxShadow(
                color: AppConfig.primaryColor.withOpacity(0.3),
                blurRadius: 100,
                spreadRadius: 50,
              ),
            ],
          ),
        ),
      ),
      Positioned(
        bottom: -100 + math.cos(_controller.value * 2 * math.pi) * 50,
        right: -50,
        child: Container(
          width: 250,
          height: 250,
          decoration: BoxDecoration(
            shape: BoxShape.circle,
            boxShadow: [
              BoxShadow(
                color: AppConfig.secondaryColor.withOpacity(0.2),
                blurRadius: 80,
                spreadRadius: 40,
              ),
            ],
          ),
        ),
      ),
    ];
  }
}

class _Particle {
  final double size;
  final Offset offset;
  final double speed;
  final double angle;

  _Particle({
    required this.size,
    required this.offset,
    required this.speed,
    required this.angle,
  });
}

class _ParticlePainter extends CustomPainter {
  final List<_Particle> particles;
  final double animation;

  _ParticlePainter({required this.particles, required this.animation});

  @override
  void paint(Canvas canvas, Size size) {
    final paint = Paint()
      ..color = AppConfig.primaryColor.withOpacity(0.3)
      ..maskFilter = const MaskFilter.blur(BlurStyle.normal, 1.5);

    for (final particle in particles) {
      final x = (particle.offset.dx + animation * particle.speed) % size.width;
      final y = (particle.offset.dy + animation * particle.speed) % size.height;

      canvas.drawCircle(
        Offset(x, y),
        particle.size,
        paint,
      );
    }
  }

  @override
  bool shouldRepaint(_ParticlePainter oldDelegate) => true;
}
