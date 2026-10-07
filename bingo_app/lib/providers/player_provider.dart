import 'package:flutter/foundation.dart';

class PlayerProvider extends ChangeNotifier {
  String playerName = 'Player';
  int totalGames = 0;
  int wins = 0;
  int losses = 0;

  /// Set player name
  void setPlayerName(String name) {
    playerName = name.isEmpty ? 'Player' : name;
    notifyListeners();
  }

  /// Update statistics
  void updateStats({required bool won}) {
    totalGames++;
    if (won) {
      wins++;
    } else {
      losses++;
    }
    notifyListeners();
  }

  /// Get win rate percentage
  double get winRate => totalGames == 0 ? 0 : (wins / totalGames) * 100;

  /// Reset stats
  void resetStats() {
    totalGames = 0;
    wins = 0;
    losses = 0;
    notifyListeners();
  }
}
