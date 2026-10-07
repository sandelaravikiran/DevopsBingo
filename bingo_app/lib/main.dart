import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'package:google_fonts/google_fonts.dart';
import 'config/app_config.dart';
import 'providers/game_provider.dart';
import 'providers/board_provider.dart';
import 'providers/player_provider.dart';
import 'providers/reward_provider.dart';
import 'screens/home_screen.dart';
import 'screens/game_setup_screen.dart';
import 'screens/board_creation_screen.dart';
import 'screens/game_screen.dart';
import 'screens/reward_wallet_screen.dart';
import 'screens/lucky_wheel_screen.dart';

void main() {
  runApp(const BingoApp());
}

class BingoApp extends StatelessWidget {
  const BingoApp({Key? key}) : super(key: key);

  @override
  Widget build(BuildContext context) {
    return MultiProvider(
      providers: [
        ChangeNotifierProvider(create: (_) => PlayerProvider()),
        ChangeNotifierProvider(create: (_) => BoardProvider()),
        ChangeNotifierProvider(create: (_) => GameProvider()),
        ChangeNotifierProvider(create: (_) => RewardProvider()),
      ],
      child: MaterialApp(
        title: '🎮 BINGO CHAMPION',
        theme: ThemeData(
          useMaterial3: true,
          brightness: Brightness.dark,
          scaffoldBackgroundColor: const Color(0xFF0b0717),
          colorScheme: ColorScheme.dark(
            primary: const Color(0xFF10b981),
            primaryContainer: const Color(0xFF059669),
            secondary: const Color(0xFF06b6d4),
            secondaryContainer: const Color(0xFF0891b2),
            surface: const Color(0xFF1e293b),
            background: const Color(0xFF0b0717),
          ),
          textTheme: GoogleFonts.poppinsTextTheme(
            Theme.of(context).textTheme.apply(
              bodyColor: const Color(0xFFf1f5f9),
              displayColor: const Color(0xFFf1f5f9),
            ),
          ),
        ),
        home: const HomeScreen(),
        routes: {
          '/game-setup': (context) => const GameSetupScreen(),
          '/board-creation': (context) => const BoardCreationScreen(),
          '/game': (context) => const GameScreen(),
          '/wallet': (context) => const RewardWalletScreen(),
          '/lucky-wheel': (context) => const LuckyWheelScreen(),
        },
      ),
    );
  }
}

