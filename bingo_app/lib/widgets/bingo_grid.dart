import 'package:flutter/material.dart';
import '../config/app_config.dart';
import '../models/board_model.dart';

class BingoGrid extends StatelessWidget {
  final Board board;
  final Map<String, bool> markedCells;
  final bool isOpponent;
  final Function(int, int)? onCellTap;

  const BingoGrid({
    Key? key,
    required this.board,
    required this.markedCells,
    required this.isOpponent,
    this.onCellTap,
  }) : super(key: key);

  @override
  Widget build(BuildContext context) {
    return Container(
      decoration: BoxDecoration(
        borderRadius: BorderRadius.circular(16),
        border: Border.all(color: AppConfig.primaryColor.withOpacity(0.3)),
        color: AppConfig.surfaceColor.withOpacity(0.5),
      ),
      padding: const EdgeInsets.all(8),
      child: GridView.builder(
        shrinkWrap: true,
        physics: const NeverScrollableScrollPhysics(),
        gridDelegate: const SliverGridDelegateWithFixedCrossAxisCount(
          crossAxisCount: 5,
          crossAxisSpacing: 6,
          mainAxisSpacing: 6,
        ),
        itemCount: 25,
        itemBuilder: (context, index) {
          final row = index ~/ 5;
          final col = index % 5;
          final number = board.boardData[row][col];
          final key = '$row-$col';
          final isMarked = markedCells[key] ?? false;

          return GestureDetector(
            onTap: isOpponent ? null : () => onCellTap?.call(row, col),
            child: Container(
              decoration: BoxDecoration(
                borderRadius: BorderRadius.circular(8),
                color: isOpponent
                    ? (isMarked ? AppConfig.secondaryColor : AppConfig.surfaceColor)
                    : (isMarked ? AppConfig.primaryColor : AppConfig.surfaceColor),
                border: Border.all(
                  color: isMarked ? Colors.transparent : AppConfig.primaryColor.withOpacity(0.3),
                  width: 2,
                ),
                boxShadow: isMarked
                    ? [
                        BoxShadow(
                          color: AppConfig.primaryColor.withOpacity(0.5),
                          blurRadius: 8,
                          spreadRadius: 1,
                        ),
                      ]
                    : null,
              ),
              child: Center(
                child: Column(
                  mainAxisAlignment: MainAxisAlignment.center,
                  children: [
                    if (isOpponent && isMarked)
                      const Text(
                        '✓',
                        style: TextStyle(
                          fontSize: 28,
                          color: Colors.white,
                          fontWeight: FontWeight.w900,
                        ),
                      )
                    else if (isOpponent)
                      const Text(
                        '•',
                        style: TextStyle(
                          fontSize: 24,
                          color: AppConfig.mutedTextColor,
                          fontWeight: FontWeight.w900,
                        ),
                      )
                    else
                      Text(
                        number.toString(),
                        style: TextStyle(
                          fontSize: 24,
                          color: isMarked ? Colors.white : AppConfig.textColor,
                          fontWeight: FontWeight.w900,
                        ),
                      ),
                    if (!isOpponent && isMarked)
                      Padding(
                        padding: const EdgeInsets.only(top: 4),
                        child: SizedBox(
                          width: 16,
                          height: 16,
                          child: Image.asset('assets/icons/check.png', color: Colors.white),
                        ),
                      ),
                  ],
                ),
              ),
            ),
          );
        },
      ),
    );
  }
}
