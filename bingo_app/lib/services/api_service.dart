import 'package:dio/dio.dart';
import '../config/app_config.dart';

class ApiService {
  late Dio _dio;

  ApiService() {
    _dio = Dio(
      BaseOptions(
        baseUrl: AppConfig.getApiUrl,
        connectTimeout: const Duration(seconds: 10),
        receiveTimeout: const Duration(seconds: 10),
        contentType: Headers.jsonContentType,
      ),
    );
  }

  /// Generate a random BINGO board
  Future<Map<String, dynamic>> generateBoard() async {
    try {
      final response = await _dio.post('/boards/generate/');
      return response.data;
    } catch (e) {
      throw _handleError(e);
    }
  }

  /// Create a manual BINGO board
  Future<Map<String, dynamic>> createManualBoard(List<List<int>> boardData) async {
    try {
      final response = await _dio.post(
        '/boards/manual/',
        data: {'board_data': boardData},
      );
      return response.data;
    } catch (e) {
      throw _handleError(e);
    }
  }

  /// Get board by ID
  Future<Map<String, dynamic>> getBoard(int boardId) async {
    try {
      final response = await _dio.get('/boards/$boardId/');
      return response.data;
    } catch (e) {
      throw _handleError(e);
    }
  }

  /// Start a new game
  Future<Map<String, dynamic>> startGame({
    required String mode,
    required int playerBoardId,
    String difficulty = 'medium',
  }) async {
    try {
      final response = await _dio.post(
        '/games/start/',
        data: {
          'mode': mode,
          'player_board_id': playerBoardId,
          'difficulty': difficulty,
        },
      );
      return response.data;
    } catch (e) {
      throw _handleError(e);
    }
  }

  /// Call a number in the game
  Future<Map<String, dynamic>> callNumber(String gameId) async {
    try {
      final response = await _dio.post('/games/$gameId/call_number/');
      return response.data;
    } catch (e) {
      throw _handleError(e);
    }
  }

  /// Get current game state
  Future<Map<String, dynamic>> getGameState(String gameId) async {
    try {
      final response = await _dio.get('/games/$gameId/state/');
      return response.data;
    } catch (e) {
      throw _handleError(e);
    }
  }

  /// Get computer's next move
  Future<Map<String, dynamic>> getComputerMove(String gameId) async {
    try {
      final response = await _dio.post('/games/$gameId/computer_move/');
      return response.data;
    } catch (e) {
      throw _handleError(e);
    }
  }

  /// Get safe board status (no numbers exposed)
  Future<Map<String, dynamic>> getBoardStatus(String gameId) async {
    try {
      final response = await _dio.get('/games/$gameId/board_status/');
      return response.data;
    } catch (e) {
      throw _handleError(e);
    }
  }

  /// Get game details
  Future<Map<String, dynamic>> getGame(String gameId) async {
    try {
      final response = await _dio.get('/games/$gameId/');
      return response.data;
    } catch (e) {
      throw _handleError(e);
    }
  }

  /// Handle API errors
  String _handleError(dynamic error) {
    if (error is DioException) {
      if (error.response != null) {
        final message = error.response?.data['error'] ?? error.response?.statusMessage;
        return message ?? 'API Error';
      } else if (error.type == DioExceptionType.connectionTimeout) {
        return 'Connection timeout. Please check your internet.';
      } else if (error.type == DioExceptionType.receiveTimeout) {
        return 'Server timeout. Please try again.';
      }
      return error.message ?? 'Network error';
    }
    return error.toString();
  }
}
