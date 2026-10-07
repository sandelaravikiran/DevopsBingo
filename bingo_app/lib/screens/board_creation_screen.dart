import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../config/app_config.dart';
import '../providers/board_provider.dart';
import '../providers/game_provider.dart';

class BoardCreationScreen extends StatefulWidget {
  const BoardCreationScreen({Key? key}) : super(key: key);

  @override
  State<BoardCreationScreen> createState() => _BoardCreationScreenState();
}

class _BoardCreationScreenState extends State<BoardCreationScreen> {
  late List<TextEditingController> _controllers;
  late Set<int> _usedNumbers;

  @override
  void initState() {
    super.initState();
    _controllers = List.generate(25, (_) => TextEditingController());
    _usedNumbers = {};
  }

  @override
  void dispose() {
    for (var controller in _controllers) {
      controller.dispose();
    }
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Create Your Board'),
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
        child: SingleChildScrollView(
          child: Padding(
            padding: const EdgeInsets.all(16),
            child: Column(
              children: [
                const Text(
                  'Enter numbers 1-25 (each exactly once)',
                  style: TextStyle(
                    fontSize: 14,
                    color: AppConfig.mutedTextColor,
                  ),
                ),
                const SizedBox(height: 16),
                // Numbers used indicator
                _buildProgressIndicator(),
                const SizedBox(height: 20),
                // Grid of input fields
                GridView.builder(
                  shrinkWrap: true,
                  physics: const NeverScrollableScrollPhysics(),
                  gridDelegate: const SliverGridDelegateWithFixedCrossAxisCount(
                    crossAxisCount: 5,
                    crossAxisSpacing: 8,
                    mainAxisSpacing: 8,
                  ),
                  itemCount: 25,
                  itemBuilder: (context, index) => _buildNumberInput(index),
                ),
                const SizedBox(height: 20),
                // Buttons
                Row(
                  children: [
                    Expanded(
                      child: OutlinedButton.icon(
                        onPressed: _clearBoard,
                        icon: const Icon(Icons.clear),
                        label: const Text('Clear'),
                      ),
                    ),
                    const SizedBox(width: 12),
                    Expanded(
                      child: OutlinedButton.icon(
                        onPressed: _generateRandom,
                        icon: const Icon(Icons.shuffle),
                        label: const Text('Random'),
                      ),
                    ),
                  ],
                ),
                const SizedBox(height: 16),
                SizedBox(
                  width: double.infinity,
                  height: 56,
                  child: ElevatedButton(
                    onPressed: _usedNumbers.length == 25 ? _createBoard : null,
                    child: const Text(
                      'Create Board',
                      style: TextStyle(fontSize: 18, fontWeight: FontWeight.w700),
                    ),
                  ),
                ),
                const SizedBox(height: 20),
              ],
            ),
          ),
        ),
      ),
    );
  }

  Widget _buildProgressIndicator() {
    return Container(
      decoration: BoxDecoration(
        borderRadius: BorderRadius.circular(12),
        border: Border.all(color: AppConfig.primaryColor.withOpacity(0.3)),
        color: AppConfig.surfaceColor.withOpacity(0.5),
      ),
      padding: const EdgeInsets.all(16),
      child: Column(
        children: [
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              Text(
                'Numbers used: ${_usedNumbers.length}/25',
                style: const TextStyle(
                  fontSize: 14,
                  fontWeight: FontWeight.w600,
                  color: AppConfig.textColor,
                ),
              ),
              Text(
                _usedNumbers.length == 25 ? '✓ Ready!' : '',
                style: const TextStyle(
                  fontSize: 14,
                  fontWeight: FontWeight.w600,
                  color: AppConfig.successColor,
                ),
              ),
            ],
          ),
          const SizedBox(height: 12),
          ClipRRect(
            borderRadius: BorderRadius.circular(4),
            child: LinearProgressIndicator(
              value: _usedNumbers.length / 25,
              minHeight: 8,
              backgroundColor: AppConfig.border.withOpacity(0.3),
              valueColor: AlwaysStoppedAnimation<Color>(
                _usedNumbers.length == 25
                    ? AppConfig.successColor
                    : AppConfig.primaryColor,
              ),
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildNumberInput(int index) {
    return TextField(
      controller: _controllers[index],
      keyboardType: TextInputType.number,
      textAlign: TextAlign.center,
      maxLength: 2,
      decoration: InputDecoration(
        counterText: '',
        border: OutlineInputBorder(
          borderRadius: BorderRadius.circular(12),
        ),
        contentPadding: EdgeInsets.zero,
        filled: true,
        fillColor: AppConfig.surfaceColor.withOpacity(0.5),
        enabledBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(12),
          borderSide: BorderSide(
            color: AppConfig.primaryColor.withOpacity(0.3),
          ),
        ),
      ),
      onChanged: (_) => _updateUsedNumbers(),
      style: const TextStyle(
        fontSize: 18,
        fontWeight: FontWeight.w700,
        color: AppConfig.textColor,
      ),
    );
  }

  void _updateUsedNumbers() {
    _usedNumbers.clear();
    for (var controller in _controllers) {
      if (controller.text.isNotEmpty) {
        final num = int.tryParse(controller.text);
        if (num != null && num >= 1 && num <= 25) {
          _usedNumbers.add(num);
        }
      }
    }
    setState(() {});
  }

  void _clearBoard() {
    for (var controller in _controllers) {
      controller.clear();
    }
    _usedNumbers.clear();
    setState(() {});
  }

  void _generateRandom() {
    final numbers = List.generate(25, (i) => i + 1);
    numbers.shuffle();
    for (int i = 0; i < 25; i++) {
      _controllers[i].text = numbers[i].toString();
    }
    _updateUsedNumbers();
  }

  void _createBoard() async {
    final boardProvider = context.read<BoardProvider>();
    final gameProvider = context.read<GameProvider>();

    // Build board data
    final boardData = <List<int>>[];
    for (int i = 0; i < 5; i++) {
      final row = <int>[];
      for (int j = 0; j < 5; j++) {
        row.add(int.parse(_controllers[i * 5 + j].text));
      }
      boardData.add(row);
    }

    try {
      final success = await boardProvider.createManualBoard(boardData);
      if (success && boardProvider.currentBoard != null && mounted) {
        // Start single player game
        await gameProvider.startGame(
          mode: 'single',
          playerBoardId: boardProvider.currentBoard!.id!,
        );

        if (gameProvider.currentGame != null && mounted) {
          Navigator.pushNamedAndRemoveUntil(
            context,
            '/game',
            (route) => route.isFirst,
          );
        }
      } else if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text(boardProvider.errorMessage ?? 'Error creating board')),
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
