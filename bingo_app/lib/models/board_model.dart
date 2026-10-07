class Board {
  final int? id;
  final List<List<int>> boardData;
  final DateTime createdAt;

  Board({
    this.id,
    required this.boardData,
    required this.createdAt,
  });

  factory Board.fromJson(Map<String, dynamic> json) {
    return Board(
      id: json['id'],
      boardData: List<List<int>>.from(
        (json['board_data'] as List).map(
          (row) => List<int>.from(row as List),
        ),
      ),
      createdAt: DateTime.parse(json['created_at'] as String),
    );
  }

  Map<String, dynamic> toJson() => {
    'id': id,
    'board_data': boardData,
    'created_at': createdAt.toIso8601String(),
  };

  /// Get board as flat list for easier access
  List<int> flatten() => boardData.expand((row) => row).toList();

  /// Get number at position
  int getNumber(int row, int col) => boardData[row][col];

  /// Find position of a number
  Map<String, int>? findPosition(int number) {
    for (int row = 0; row < 5; row++) {
      for (int col = 0; col < 5; col++) {
        if (boardData[row][col] == number) {
          return {'row': row, 'col': col};
        }
      }
    }
    return null;
  }
}
