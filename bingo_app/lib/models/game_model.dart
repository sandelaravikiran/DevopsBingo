class Game {
  final String gameId;
  final String mode; // 'single' or 'vs_computer'
  final int playerBoardId;
  final int? opponentBoardId;
  final String? difficulty; // 'easy', 'medium', 'hard'
  final DateTime startedAt;
  final DateTime? completedAt;
  final String? winner; // 'player', 'opponent', 'tie'
  final bool isActive;

  Game({
    required this.gameId,
    required this.mode,
    required this.playerBoardId,
    this.opponentBoardId,
    this.difficulty,
    required this.startedAt,
    this.completedAt,
    this.winner,
    required this.isActive,
  });

  factory Game.fromJson(Map<String, dynamic> json) {
    return Game(
      gameId: json['game_id'],
      mode: json['mode'],
      playerBoardId: json['player_board']['id'],
      opponentBoardId: json['opponent_board']?['id'],
      difficulty: json['difficulty'],
      startedAt: DateTime.parse(json['started_at']),
      completedAt: json['completed_at'] != null ? DateTime.parse(json['completed_at']) : null,
      winner: json['winner'],
      isActive: json['is_active'],
    );
  }
}

class GameState {
  final List<int> calledNumbers;
  final Map<String, bool> markedCells;
  final int bingoCount;
  final List<String> completedLines;
  final bool hasWon;
  final Map<String, bool> opponentMarkedCells;
  final int opponentBingoCount;
  final List<String> opponentCompletedLines;
  final bool opponentHasWon;

  GameState({
    required this.calledNumbers,
    required this.markedCells,
    required this.bingoCount,
    required this.completedLines,
    required this.hasWon,
    required this.opponentMarkedCells,
    required this.opponentBingoCount,
    required this.opponentCompletedLines,
    required this.opponentHasWon,
  });

  factory GameState.fromJson(Map<String, dynamic> json) {
    return GameState(
      calledNumbers: List<int>.from(json['called_numbers'] as List),
      markedCells: Map<String, bool>.from(json['marked_cells'] as Map),
      bingoCount: json['bingo_count'],
      completedLines: List<String>.from(json['completed_lines'] as List),
      hasWon: json['has_won'],
      opponentMarkedCells: Map<String, bool>.from(json['opponent_marked_cells'] as Map),
      opponentBingoCount: json['opponent_bingo_count'],
      opponentCompletedLines: List<String>.from(json['opponent_completed_lines'] as List),
      opponentHasWon: json['opponent_has_won'],
    );
  }
}
