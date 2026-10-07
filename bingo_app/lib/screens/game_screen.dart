import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'package:flutter_animate/flutter_animate.dart';
import '../config/app_config.dart';
import '../models/board_model.dart';
import '../providers/game_provider.dart';
import '../providers/board_provider.dart';
import '../widgets/bingo_grid.dart';
import '../widgets/bingo_counter.dart';

class GameScreen extends StatefulWidget {
  const GameScreen({Key? key}) : super(key: key);

  @override
  State<GameScreen> createState() => _GameScreenState();
}

class _GameScreenState extends State<GameScreen> {
  bool _isComputerThinking = false;

  @override
  void initState() {
    super.initState();
    _initializeGame();
  }

  void _initializeGame() {
    // Game is already initialized via provider
  }

  @override
  Widget build(BuildContext context) {
    return WillPopScope(
      onWillPop: () async {
        final confirmed = await showDialog<bool>(
          context: context,
          builder: (context) => AlertDialog(
            title: const Text('Quit Game?'),
            content: const Text('Are you sure you want to quit?'),
            actions: [
              TextButton(
                onPressed: () => Navigator.pop(context, false),
                child: const Text('Cancel'),
              ),
              TextButton(
                onPressed: () => Navigator.pop(context, true),
                child: const Text('Quit'),
              ),
            ],
          ),
        );
        return confirmed ?? false;
      },
      child: Scaffold(
        appBar: AppBar(
          title: const Text('🎮 BINGO'),
          centerTitle: true,
          elevation: 0,
          backgroundColor: AppConfig.surfaceColor,
          actions: [
            TextButton.icon(
              onPressed: () {
                context.read<GameProvider>().resetGame();
                Navigator.pop(context);
              },
              icon: const Icon(Icons.close),
              label: const Text('Quit'),
            ),
          ],
        ),
        body: Container(
          decoration: BoxDecoration(
            gradient: LinearGradient(
              begin: Alignment.topLeft,
              end: Alignment.bottomRight,
              colors: [AppConfig.backgroundColor, const Color(0xFF1a2744)],
            ),
          ),
          child: Consumer3<GameProvider, BoardProvider, GameProvider>(
            builder: (context, gameProvider, boardProvider, _, __) {
              if (gameProvider.currentGame == null || gameProvider.currentGameState == null) {
                return const Center(
                  child: CircularProgressIndicator(),
                );
              }

              final game = gameProvider.currentGame!;
              final state = gameProvider.currentGameState!;
              final playerBoard = boardProvider.currentBoard;

              if (playerBoard == null) {
                return const Center(
                  child: Text('Error loading board'),
                );
              }

              // Check for win
              WidgetsBinding.instance.addPostFrameCallback((_) {
                if (state.hasWon && !state.opponentHasWon) {
                  _showWinDialog(context, 'You Won!', '🎉 Congratulations!');
                } else if (state.opponentHasWon && !state.hasWon) {
                  _showWinDialog(context, 'You Lost!', '😢 Computer won!');
                } else if (state.hasWon && state.opponentHasWon) {
                  _showWinDialog(context, 'Tie Game!', '⚖️ Both reached 5 lines!');
                }
              });

              return SingleChildScrollView(
                child: Padding(
                  padding: const EdgeInsets.all(16),
                  child: Column(
                    children: [
                      // Your board section
                      const Text(
                        'Your Board',
                        style: TextStyle(
                          fontSize: 18,
                          fontWeight: FontWeight.w700,
                          color: AppConfig.textColor,
                        ),
                      ),
                      const SizedBox(height: 12),
                      BingoCounter(
                        bingoCount: state.bingoCount,
                        totalLines: 5,
                        completedLines: state.completedLines,
                      ),
                      const SizedBox(height: 12),
                      BingoGrid(
                        board: playerBoard,
                        markedCells: state.markedCells,
                        isOpponent: false,
                      ),
                      const SizedBox(height: 24),

                      // Opponent board (if VS Computer)
                      if (game.mode == 'vs_computer') ...[
                        const Text(
                          'Computer Board',
                          style: TextStyle(
                            fontSize: 18,
                            fontWeight: FontWeight.w700,
                            color: AppConfig.textColor,
                          ),
                        ),
                        const SizedBox(height: 12),
                        BingoCounter(
                          bingoCount: state.opponentBingoCount,
                          totalLines: 5,
                          completedLines: state.opponentCompletedLines,
                        ),
                        const SizedBox(height: 12),
                        if (game.opponentBoardId != null)
                          FutureBuilder<Board?>(
                            future: _getOpponentBoard(game.opponentBoardId!),
                            builder: (context, snapshot) {
                              if (!snapshot.hasData) {
                                return const SizedBox(
                                  height: 300,
                                  child: Center(child: CircularProgressIndicator()),
                                );
                              }
                              return BingoGrid(
                                board: snapshot.data!,
                                markedCells: state.opponentMarkedCells,
                                isOpponent: true,
                              );
                            },
                          ),
                        const SizedBox(height: 24),
                      ],

                      // Called numbers
                      Container(
                        decoration: BoxDecoration(
                          borderRadius: BorderRadius.circular(12),
                          border: Border.all(color: AppConfig.primaryColor.withOpacity(0.3)),
                          color: AppConfig.surfaceColor.withOpacity(0.5),
                        ),
                        padding: const EdgeInsets.all(12),
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Text(
                              'Numbers Called (${state.calledNumbers.length}/25)',
                              style: const TextStyle(
                                fontSize: 14,
                                fontWeight: FontWeight.w600,
                                color: AppConfig.textColor,
                              ),
                            ),
                            const SizedBox(height: 12),
                            Wrap(
                              spacing: 8,
                              runSpacing: 8,
                              children: state.calledNumbers
                                  .map((num) => Container(
                                        decoration: BoxDecoration(
                                          color: AppConfig.primaryColor,
                                          borderRadius: BorderRadius.circular(8),
                                        ),
                                        padding: const EdgeInsets.symmetric(
                                          horizontal: 12,
                                          vertical: 6,
                                        ),
                                        child: Text(
                                          num.toString(),
                                          style: const TextStyle(
                                            color: Colors.white,
                                            fontWeight: FontWeight.w700,
                                          ),
                                        ),
                                      ))
                                  .toList(),
                            ),
                          ],
                        ),
                      ),
                      const SizedBox(height: 24),

                      // Action buttons
                      SizedBox(
                        width: double.infinity,
                        height: 56,
                        child: ElevatedButton(
                          onPressed: _isComputerThinking ? null : _callNumber,
                          child: _isComputerThinking
                              ? const SizedBox(
                                  width: 24,
                                  height: 24,
                                  child: CircularProgressIndicator(
                                    strokeWidth: 2,
                                    valueColor: AlwaysStoppedAnimation<Color>(Colors.white),
                                  ),
                                )
                              : const Text(
                                  '📢 Call Number',
                                  style: TextStyle(fontSize: 18, fontWeight: FontWeight.w700),
                                ),
                        ),
                      ),
                      const SizedBox(height: 20),
                    ],
                  ),
                ),
              );
            },
          ),
        ),
      ),
    );
  }

  void _callNumber() async {
    setState(() => _isComputerThinking = true);

    final gameProvider = context.read<GameProvider>();
    await gameProvider.callNumber();

    if (gameProvider.currentGame?.mode == 'vs_computer') {
      // Delay before computer move
      await Future.delayed(const Duration(seconds: 1));
      await gameProvider.getComputerMove();
      await gameProvider.callNumber();
    }

    setState(() => _isComputerThinking = false);
  }

  Future<Board?> _getOpponentBoard(int boardId) async {
    try {
      final boardProvider = context.read<BoardProvider>();
      final response = await boardProvider._apiService.getBoard(boardId);
      return Board.fromJson(response);
    } catch (e) {
      return null;
    }
  }

  bool _hasAwarded = false;

  void _showWinDialog(BuildContext context, String title, String message) {
    if (!_hasAwarded && title.contains('Won')) {
      _hasAwarded = true;
      context.read<RewardProvider>().claimReward(
        activity: RewardActivity.matchVictory,
        idempotencyKey: 'win_${DateTime.now().millisecondsSinceEpoch}',
        customLabel: 'Match Victory (+1,000 Pts)',
      );
    }

    showDialog(
      context: context,
      barrierDismissible: false,
      builder: (context) => AlertDialog(
        backgroundColor: const Color(0xFF1e293b),
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
        title: Text(
          title,
          style: const TextStyle(fontWeight: FontWeight.bold, color: Colors.white),
        ),
        content: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            Text(
              message,
              style: const TextStyle(color: Color(0xFFcbd5e1)),
            ),
            if (title.contains('Won')) ...[
              const SizedBox(height: 12),
              Container(
                padding: const EdgeInsets.all(10),
                decoration: BoxDecoration(
                  color: const Color(0xFF10b981).withOpacity(0.2),
                  borderRadius: BorderRadius.circular(12),
                  border: Border.all(color: const Color(0xFF10b981).withOpacity(0.4)),
                ),
                child: const Row(
                  mainAxisAlignment: MainAxisAlignment.center,
                  children: [
                    Icon(Icons.stars, color: Color(0xFF34d399), size: 20),
                    SizedBox(width: 8),
                    Text(
                      '+1,000 Points Added to Wallet!',
                      style: TextStyle(
                        fontWeight: FontWeight.bold,
                        color: Color(0xFF34d399),
                        fontSize: 13,
                      ),
                    ),
                  ],
                ),
              ),
            ],
          ],
        ),
        actions: [
          TextButton(
            onPressed: () {
              Navigator.pop(context);
              Navigator.pop(context);
            },
            child: const Text('Go Home', style: TextStyle(color: Color(0xFF94a3b8))),
          ),
          TextButton(
            onPressed: () {
              _hasAwarded = false;
              Navigator.pop(context);
              context.read<GameProvider>().resetGame();
              Navigator.pop(context);
              Navigator.pushNamed(context, '/');
            },
            child: const Text('Play Again', style: TextStyle(color: Color(0xFF34d399), fontWeight: FontWeight.bold)),
          ),
        ],
      ),
    );
  }
}
