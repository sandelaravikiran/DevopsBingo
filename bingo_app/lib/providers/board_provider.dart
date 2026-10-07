import 'package:flutter/foundation.dart';
import '../models/board_model.dart';
import '../services/api_service.dart';

class BoardProvider extends ChangeNotifier {
  final ApiService _apiService = ApiService();

  Board? currentBoard;
  List<Board> boards = [];
  bool isLoading = false;
  String? errorMessage;

  /// Generate a random board
  Future<void> generateRandomBoard() async {
    isLoading = true;
    errorMessage = null;
    notifyListeners();

    try {
      final response = await _apiService.generateBoard();
      currentBoard = Board.fromJson(response);
      isLoading = false;
      notifyListeners();
    } catch (e) {
      errorMessage = e.toString();
      isLoading = false;
      notifyListeners();
    }
  }

  /// Create a manual board
  Future<bool> createManualBoard(List<List<int>> boardData) async {
    isLoading = true;
    errorMessage = null;
    notifyListeners();

    try {
      // Validate board
      final validation = validateBoard(boardData);
      if (!validation['valid']) {
        errorMessage = validation['error'];
        isLoading = false;
        notifyListeners();
        return false;
      }

      final response = await _apiService.createManualBoard(boardData);
      currentBoard = Board.fromJson(response);
      isLoading = false;
      notifyListeners();
      return true;
    } catch (e) {
      errorMessage = e.toString();
      isLoading = false;
      notifyListeners();
      return false;
    }
  }

  /// Validate board data
  Map<String, dynamic> validateBoard(List<List<int>> boardData) {
    // Check dimensions
    if (boardData.length != 5) {
      return {'valid': false, 'error': 'Board must have 5 rows'};
    }

    // Flatten and check
    final flat = <int>[];
    for (int i = 0; i < boardData.length; i++) {
      if (boardData[i].length != 5) {
        return {'valid': false, 'error': 'Row ${i + 1} must have 5 numbers'};
      }
      flat.addAll(boardData[i]);
    }

    // Check for duplicates
    if (flat.toSet().length != 25) {
      return {'valid': false, 'error': 'No duplicate numbers allowed'};
    }

    // Check range
    if (flat.any((n) => n < 1 || n > 25)) {
      return {'valid': false, 'error': 'Numbers must be between 1 and 25'};
    }

    return {'valid': true};
  }

  /// Reset board
  void resetBoard() {
    currentBoard = null;
    errorMessage = null;
    notifyListeners();
  }

  /// Check if cell is marked
  bool isCellMarked(int row, int col) {
    // This would be handled by GameProvider
    return false;
  }
}
