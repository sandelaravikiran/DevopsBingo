import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../config/app_config.dart';
import '../providers/board_provider.dart';
import '../providers/game_provider.dart';
import '../providers/player_provider.dart';

class GameSetupScreen extends StatefulWidget {
  const GameSetupScreen({Key? key}) : super(key: key);

  @override
  State<GameSetupScreen> createState() => _GameSetupScreenState();
}

class _GameSetupScreenState extends State<GameSetupScreen> {
  String selectedDifficulty = 'medium';

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Game Setup'),
        centerTitle: true,
        elevation: 0,
        backgroundColor: AppConfig.surfaceColor,
      ),
      body: Container(
        decoration: BoxDecoration(
          gradient: LinearGradient(
            begin: Alignment.topLeft,
            end: Alignment.bottomRight,
            colors: [AppConfig.backgroundColor, const Color(0xFF1a2744)],
          ),
        ),
        child: Padding(
          padding: const EdgeInsets.all(20),
          child: Column(
            children: [
              const SizedBox(height: 20),
              const Text(
                'Select Difficulty Level',
                style: TextStyle(
                  fontSize: 20,
                  fontWeight: FontWeight.w700,
                  color: AppConfig.textColor,
                ),
              ),
              const SizedBox(height: 30),
              _DifficultyButton(
                difficulty: 'easy',
                label: 'Easy 🎯',
                description: 'Computer plays randomly',
                isSelected: selectedDifficulty == 'easy',
                onTap: () => setState(() => selectedDifficulty = 'easy'),
              ),
              const SizedBox(height: 15),
              _DifficultyButton(
                difficulty: 'medium',
                label: 'Medium ⚖️',
                description: 'Balanced play',
                isSelected: selectedDifficulty == 'medium',
                onTap: () => setState(() => selectedDifficulty = 'medium'),
              ),
              const SizedBox(height: 15),
              _DifficultyButton(
                difficulty: 'hard',
                label: 'Hard 💎',
                description: 'Computer plays smart',
                isSelected: selectedDifficulty == 'hard',
                onTap: () => setState(() => selectedDifficulty = 'hard'),
              ),
              const Spacer(),
              SizedBox(
                width: double.infinity,
                height: 56,
                child: ElevatedButton(
                  onPressed: _startGame,
                  child: const Text(
                    'Start Game →',
                    style: TextStyle(fontSize: 18, fontWeight: FontWeight.w700),
                  ),
                ),
              ),
              const SizedBox(height: 20),
            ],
          ),
        ),
      ),
    );
  }

  void _startGame() async {
    final boardProvider = context.read<BoardProvider>();
    final gameProvider = context.read<GameProvider>();
    final playerProvider = context.read<PlayerProvider>();

    try {
      // Generate board
      await boardProvider.generateRandomBoard();
      if (boardProvider.currentBoard == null) {
        if (mounted) {
          ScaffoldMessenger.of(context).showSnackBar(
            const SnackBar(content: Text('Failed to generate board')),
          );
        }
        return;
      }

      // Start game
      await gameProvider.startGame(
        mode: 'vs_computer',
        playerBoardId: boardProvider.currentBoard!.id!,
        difficulty: selectedDifficulty,
      );

      if (gameProvider.currentGame != null && mounted) {
        Navigator.pushNamedAndRemoveUntil(
          context,
          '/game',
          (route) => route.isFirst,
        );
      }
    } catch (e) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text('Error: $e')),
        );
      }
    }
  }
}

class _DifficultyButton extends StatelessWidget {
  final String difficulty;
  final String label;
  final String description;
  final bool isSelected;
  final VoidCallback onTap;

  const _DifficultyButton({
    required this.difficulty,
    required this.label,
    required this.description,
    required this.isSelected,
    required this.onTap,
  });

  @override
  Widget build(BuildContext context) {
    return Material(
      color: Colors.transparent,
      child: InkWell(
        onTap: onTap,
        borderRadius: BorderRadius.circular(12),
        child: Container(
          decoration: BoxDecoration(
            border: Border.all(
              color: isSelected
                  ? AppConfig.primaryColor
                  : AppConfig.primaryColor.withOpacity(0.3),
              width: 2,
            ),
            borderRadius: BorderRadius.circular(12),
            color: isSelected
                ? AppConfig.primaryColor.withOpacity(0.2)
                : AppConfig.surfaceColor.withOpacity(0.5),
          ),
          padding: const EdgeInsets.all(16),
          child: Row(
            children: [
              Container(
                width: 24,
                height: 24,
                decoration: BoxDecoration(
                  shape: BoxShape.circle,
                  border: Border.all(
                    color: AppConfig.primaryColor,
                    width: 2,
                  ),
                ),
                child: isSelected
                    ? Container(
                        decoration: const BoxDecoration(
                          shape: BoxShape.circle,
                          color: AppConfig.primaryColor,
                        ),
                      )
                    : null,
              ),
              const SizedBox(width: 16),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      label,
                      style: const TextStyle(
                        fontSize: 16,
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
            ],
          ),
        ),
      ),
    );
  }
}
