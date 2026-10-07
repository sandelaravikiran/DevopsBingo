import 'package:flutter/material.dart';
import '../config/app_config.dart';

class GameModeButton extends StatelessWidget {
  final String icon;
  final String title;
  final String description;
  final VoidCallback onPressed;

  const GameModeButton({
    Key? key,
    required this.icon,
    required this.title,
    required this.description,
    required this.onPressed,
  }) : super(key: key);

  @override
  Widget build(BuildContext context) {
    return Material(
      color: Colors.transparent,
      child: InkWell(
        onTap: onPressed,
        borderRadius: BorderRadius.circular(16),
        child: Container(
          decoration: BoxDecoration(
            border: Border.all(
              color: AppConfig.primaryColor.withOpacity(0.3),
              width: 2,
            ),
            borderRadius: BorderRadius.circular(16),
            color: AppConfig.surfaceColor.withOpacity(0.5),
          ),
          padding: const EdgeInsets.all(20),
          child: Row(
            children: [
              Text(icon, style: const TextStyle(fontSize: 40)),
              const SizedBox(width: 20),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      title,
                      style: const TextStyle(
                        fontSize: 18,
                        fontWeight: FontWeight.w700,
                        color: AppConfig.textColor,
                      ),
                    ),
                    const SizedBox(height: 4),
                    Text(
                      description,
                      style: const TextStyle(
                        fontSize: 13,
                        color: AppConfig.mutedTextColor,
                      ),
                    ),
                  ],
                ),
              ),
              const Icon(
                Icons.arrow_forward,
                color: AppConfig.primaryColor,
              ),
            ],
          ),
        ),
      ),
    );
  }
}
