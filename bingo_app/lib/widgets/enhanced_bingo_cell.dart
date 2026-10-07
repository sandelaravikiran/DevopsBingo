import 'package:flutter/material.dart';
import 'package:flutter_animate/flutter_animate.dart';
import '../config/app_config.dart';

class EnhancedBingoCell extends StatefulWidget {
  final int number;
  final bool isMarked;
  final bool isOpponent;
  final VoidCallback? onTap;

  const EnhancedBingoCell({
    Key? key,
    required this.number,
    required this.isMarked,
    required this.isOpponent,
    this.onTap,
  }) : super(key: key);

  @override
  State<EnhancedBingoCell> createState() => _EnhancedBingoCellState();
}

class _EnhancedBingoCellState extends State<EnhancedBingoCell>
    with SingleTickerProviderStateMixin {
  late AnimationController _glowController;
  bool _isHovered = false;

  @override
  void initState() {
    super.initState();
    _glowController = AnimationController(
      duration: const Duration(milliseconds: 1500),
      vsync: this,
    )..repeat(reverse: true);
  }

  @override
  void dispose() {
    _glowController.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return MouseRegion(
      onEnter: (_) => setState(() => _isHovered = true),
      onExit: (_) => setState(() => _isHovered = false),
      child: GestureDetector(
        onTap: widget.isOpponent ? null : widget.onTap,
        child: Container(
          decoration: BoxDecoration(
            borderRadius: BorderRadius.circular(12),
            boxShadow: [
              if (widget.isMarked)
                BoxShadow(
                  color: AppConfig.primaryColor.withOpacity(0.6),
                  blurRadius: 20,
                  spreadRadius: 2,
                ),
              if (_isHovered && !widget.isOpponent)
                BoxShadow(
                  color: AppConfig.primaryColor.withOpacity(0.4),
                  blurRadius: 15,
                  spreadRadius: 1,
                ),
            ],
          ),
          child: Stack(
            children: [
              // Background gradient
              Container(
                decoration: BoxDecoration(
                  borderRadius: BorderRadius.circular(12),
                  gradient: LinearGradient(
                    begin: Alignment.topLeft,
                    end: Alignment.bottomRight,
                    colors: widget.isMarked
                        ? [
                            AppConfig.primaryColor,
                            AppConfig.primaryColor.withOpacity(0.8),
                          ]
                        : [
                            AppConfig.surfaceColor.withOpacity(0.8),
                            AppConfig.surfaceColor.withOpacity(0.6),
                          ],
                  ),
                ),
              ),

              // Shine effect
              if (!widget.isOpponent)
                Positioned(
                  top: -50,
                  left: -50,
                  child: Container(
                    width: 100,
                    height: 100,
                    decoration: BoxDecoration(
                      shape: BoxShape.circle,
                      gradient: RadialGradient(
                        colors: [
                          Colors.white.withOpacity(0.3),
                          Colors.transparent,
                        ],
                      ),
                    ),
                  ),
                ),

              // Border
              Container(
                decoration: BoxDecoration(
                  borderRadius: BorderRadius.circular(12),
                  border: Border.all(
                    color: widget.isMarked
                        ? AppConfig.primaryColor.withOpacity(0.8)
                        : AppConfig.primaryColor.withOpacity(0.3),
                    width: 2,
                  ),
                ),
              ),

              // Number or mark
              Center(
                child: Column(
                  mainAxisAlignment: MainAxisAlignment.center,
                  children: [
                    if (widget.isOpponent)
                      if (widget.isMarked)
                        const Icon(
                          Icons.check_circle,
                          size: 32,
                          color: Colors.white,
                        )
                            .animate()
                            .scale(duration: 400.ms)
                        else
                          const Icon(
                            Icons.circle_outlined,
                            size: 28,
                            color: AppConfig.mutedTextColor,
                          )
                    else
                      Text(
                        widget.number.toString(),
                        style: TextStyle(
                          fontSize: 28,
                          fontWeight: FontWeight.w900,
                          color: widget.isMarked
                              ? Colors.white
                              : AppConfig.textColor,
                          shadows: widget.isMarked
                              ? [
                                  Shadow(
                                    color: Colors.black.withOpacity(0.3),
                                    blurRadius: 4,
                                  )
                                ]
                              : null,
                        ),
                      )
                          .animate(onPlay: (controller) {
                        if (widget.isMarked) {
                          controller.repeat();
                        }
                      })
                          .scale(duration: 300.ms),
                    if (widget.isMarked && !widget.isOpponent)
                      Padding(
                        padding: const EdgeInsets.only(top: 4),
                        child: Container(
                          padding: const EdgeInsets.all(2),
                          decoration: BoxDecoration(
                            shape: BoxShape.circle,
                            color: Colors.white.withOpacity(0.3),
                          ),
                          child: const Icon(
                            Icons.check,
                            size: 12,
                            color: Colors.white,
                          ),
                        ),
                      ),
                  ],
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}
