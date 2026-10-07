/// App Configuration
class AppConfig {
  static const String appName = 'BINGO Game';
  static const String appVersion = '1.0.0';

  // API Configuration
  static const String apiBaseUrl = 'http://10.0.2.2:5000/api'; // Android emulator
  static const String apiBaseUrlDebug = 'http://localhost:5000/api'; // Local development

  // Get appropriate API URL based on platform
  static String get getApiUrl {
    // For Android emulator: use 10.0.2.2
    // For iOS simulator: use localhost
    // For physical device: use actual IP
    return apiBaseUrl;
  }

  // Game Configuration
  static const int gridSize = 5;
  static const int totalNumbers = 25;
  static const int minNumber = 1;
  static const int maxNumber = 25;
  static const int linesToWin = 5;

  // Animation Durations
  static const Duration shortAnimation = Duration(milliseconds: 300);
  static const Duration normalAnimation = Duration(milliseconds: 500);
  static const Duration longAnimation = Duration(milliseconds: 1000);

  // Colors
  static const Color primaryColor = Color(0xFF10b981);
  static const Color primaryDark = Color(0xFF059669);
  static const Color secondaryColor = Color(0xFF06b6d4);
  static const Color backgroundColor = Color(0xFF0f172a);
  static const Color surfaceColor = Color(0xFF1e293b);
  static const Color textColor = Color(0xFFf1f5f9);
  static const Color mutedTextColor = Color(0xFFcbd5e1);
  static const Color successColor = Color(0xFF22c55e);
  static const Color dangerColor = Color(0xFFef4444);
}
