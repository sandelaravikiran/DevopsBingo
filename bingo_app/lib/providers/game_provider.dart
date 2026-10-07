import 'package:flutter/foundation.dart';
import '../models/game_model.dart';
import '../services/api_service.dart';

class GameProvider extends ChangeNotifier {
  final ApiService _apiService = ApiService();

  Game? currentGame;
  GameState? currentGameState;
  bool isLoading = false;
  String? errorMessage;

  /// Start a new game
  Future<void> startGame({
    required String mode,
    required int playerBoardId,
    String difficulty = 'medium',
  }) async {
    isLoading = true;
    errorMessage = null;
    notifyListeners();

    try {
      final response = await _apiService.startGame(
        mode: mode,
        playerBoardId: playerBoardId,
        difficulty: difficulty,
      );
      currentGame = Game.fromJson(response);
      await updateGameState();
      isLoading = false;
      notifyListeners();
    } catch (e) {
      errorMessage = e.toString();
      isLoading = false;
      notifyListeners();
    }
  }

  /// Call next number in the game
  Future<void> callNumber() async {
    if (currentGame == null) return;

    try {
      final response = await _apiService.callNumber(currentGame!.gameId);
      currentGame = Game.fromJson(response['game']);
      await updateGameState();
      notifyListeners();
    } catch (e) {
      errorMessage = e.toString();
      notifyListeners();
    }
  }

  /// Get computer's next move
  Future<int?> getComputerMove() async {
    if (currentGame == null) return null;

    try {
      final response = await _apiService.getComputerMove(currentGame!.gameId);
      return response['move'];
    } catch (e) {
      errorMessage = e.toString();
      notifyListeners();
      return null;
    }
  }

  /// Update game state from server
  Future<void> updateGameState() async {
    if (currentGame == null) return;

    try {
      final response = await _apiService.getGameState(currentGame!.gameId);
      currentGameState = GameState.fromJson(response);
      notifyListeners();
    } catch (e) {
      errorMessage = e.toString();
      notifyListeners();
    }
  }

  /// Get full game details
  Future<void> getGameDetails() async {
    if (currentGame == null) return;

    try {
      final response = await _apiService.getGame(currentGame!.gameId);
      currentGame = Game.fromJson(response);
      await updateGameState();
      notifyListeners();
    } catch (e) {
      errorMessage = e.toString();
      notifyListeners();
    }
  }

  /// Reset game
  void resetGame() {
    currentGame = null;
    currentGameState = null;
    errorMessage = null;
    notifyListeners();
  }

  /// Check if player won
  bool get playerWon => currentGameState?.hasWon ?? false;

  /// Check if opponent won
  bool get opponentWon => currentGameState?.opponentHasWon ?? false;

  /// Get player's bingo count
  int get playerBingoCount => currentGameState?.bingoCount ?? 0;

  /// Get opponent's bingo count
  int get opponentBingoCount => currentGameState?.opponentBingoCount ?? 0;

  /// Get called numbers
  List<int> get calledNumbers => currentGameState?.calledNumbers ?? [];

  /// Get player's marked cells
  Map<String, bool> get markedCells => currentGameState?.markedCells ?? {};

  /// Get opponent's marked cells
  Map<String, bool> get opponentMarkedCells => currentGameState?.opponentMarkedCells ?? {};

  /// Get completed lines
  List<String> get completedLines => currentGameState?.completedLines ?? [];

  /// Get opponent's completed lines
  List<String> get opponentCompletedLines => currentGameState?.opponentCompletedLines ?? [];
}
