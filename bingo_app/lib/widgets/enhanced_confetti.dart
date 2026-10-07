import 'package:flutter/material.dart';
import 'dart:math' as math;
import '../config/app_config.dart';

class EnhancedConfetti extends StatefulWidget {
  final Duration duration;

  const EnhancedConfetti({
    Key? key,
    this.duration = const Duration(seconds: 3),
  }) : super(key: key);

  @override
  State<EnhancedConfetti> createState() => _EnhancedConfettiState();
}

class _EnhancedConfettiState extends State<EnhancedConfetti>
    with SingleTickerProviderStateMixin {
  late AnimationController _controller;
  late List<_ConfettiPiece> pieces;

  @override
  void initState() {
    super.initState();
    _controller = AnimationController(
      duration: widget.duration,
      vsync: this,
    )..forward();

    pieces = List.generate(
      100,
      (index) => _ConfettiPiece(
        size: math.Random().nextDouble() * 12 + 4,
        initialX: math.Random().nextDouble(),
        initialY: -0.2,
        speed: math.Random().nextDouble() * 2 + 1,
        horizontalSpeed: (math.Random().nextDouble() - 0.5) * 2,
        rotation: math.Random().nextDouble() * 360,
        rotationSpeed: math.Random().nextDouble() * 10 - 5,
        color: [
          AppConfig.primaryColor,
          AppConfig.primaryColor.withOpacity(0.8),
          AppConfig.secondaryColor,
          AppConfig.secondaryColor.withOpacity(0.8),
          Colors.yellow,
          Colors.amber,
        ][math.Random().nextInt(6)],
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
        return CustomPaint(
          painter: _ConfettiPainter(
            pieces: pieces,
            progress: _controller.value,
          ),
          size: Size.infinite,
        );
      },
    );
  }
}

class _ConfettiPiece {
  final double size;
  final double initialX;
  final double initialY;
  final double speed;
  final double horizontalSpeed;
  double rotation;
  final double rotationSpeed;
  final Color color;

  _ConfettiPiece({
    required this.size,
    required this.initialX,
    required this.initialY,
    required this.speed,
    required this.horizontalSpeed,
    required this.rotation,
    required this.rotationSpeed,
    required this.color,
  });
}

class _ConfettiPainter extends CustomPainter {
  final List<_ConfettiPiece> pieces;
  final double progress;

  _ConfettiPainter({required this.pieces, required this.progress});

  @override
  void paint(Canvas canvas, Size size) {
    for (final piece in pieces) {
      // Calculate position
      final y = piece.initialY + (progress * piece.speed);
      final x = piece.initialX + (progress * piece.horizontalSpeed);

      // Skip if out of bounds
      if (y > 1.2 || x < -0.2 || x > 1.2) continue;

      // Calculate rotation
      piece.rotation += piece.rotationSpeed;

      // Calculate scale (shrink as it falls)
      final scale = 1 - (progress * 0.3);

      // Draw confetti piece
      canvas.save();
      canvas.translate(
        x * size.width,
        y * size.height,
      );
      canvas.rotate(piece.rotation * math.pi / 180);
      canvas.scale(scale);

      // Draw rectangle with shadow
      final paint = Paint()
        ..color = piece.color
        ..style = PaintingStyle.fill;

      final shadowPaint = Paint()
        ..color = piece.color.withOpacity(0.4)
        ..style = PaintingStyle.fill
        ..maskFilter = const MaskFilter.blur(BlurStyle.normal, 2);

      // Shadow
      canvas.drawRRect(
        RRect.fromRectAndRadius(
          Rect.fromCenter(
            center: Offset.zero,
            width: piece.size * 2,
            height: piece.size,
          ),
          Radius.circular(piece.size / 4),
        ),
        shadowPaint,
      );

      // Main piece
      canvas.drawRRect(
        RRect.fromRectAndRadius(
          Rect.fromCenter(
            center: Offset.zero,
            width: piece.size * 2,
            height: piece.size,
          ),
          Radius.circular(piece.size / 4),
        ),
        paint,
      );

      // Shine effect
      final shinePaint = Paint()
        ..color = Colors.white.withOpacity(0.3)
        ..style = PaintingStyle.fill;

      canvas.drawRRect(
        RRect.fromRectAndRadius(
          Rect.fromCenter(
            center: Offset(-piece.size * 0.3, -piece.size * 0.2),
            width: piece.size,
            height: piece.size / 2,
          ),
          Radius.circular(piece.size / 8),
        ),
        shinePaint,
      );

      canvas.restore();
    }
  }

  @override
  bool shouldRepaint(_ConfettiPainter oldDelegate) => true;
}
