import 'package:flutter/material.dart';
import '../config/app_config.dart';

class BingoCounter extends StatelessWidget {
  final int bingoCount;
  final int totalLines;
  final List<String> completedLines;

  const BingoCounter({
    Key? key,
    required this.bingoCount,
    required this.totalLines,
    required this.completedLines,
  }) : super(key: key);

  @override
  Widget build(BuildContext context) {
    final progress = bingoCount / totalLines;
    
    return Container(
      decoration: BoxDecoration(
        gradient: LinearGradient(
          begin: Alignment.topLeft,
          end: Alignment.bottomRight,
          colors: [
            AppConfig.primaryColor.withOpacity(0.1),
            AppConfig.secondaryColor.withOpacity(0.1),
          ],
        ),
        borderRadius: BorderRadius.circular(16),
        border: Border.all(
          color: AppConfig.primaryColor.withOpacity(0.5),
          width: 2,
        ),
        boxShadow: [
          BoxShadow(
            color: AppConfig.primaryColor.withOpacity(0.2),
            blurRadius: 12,
            spreadRadius: 2,
          ),
        ],
      ),
      padding: const EdgeInsets.all(20),
      child: Column(
        children: [
          // Counter Display
          Row(
            mainAxisAlignment: MainAxisAlignment.center,
            children: [
              Text(
                '$bingoCount',
                style: const TextStyle(
                  fontSize: 48,
                  fontWeight: FontWeight.w900,
                  color: AppConfig.primaryColor,
                ),
              ),
              const Text(
                ' / ',
                style: TextStyle(
                  fontSize: 32,
                  color: AppConfig.mutedTextColor,
                  fontWeight: FontWeight.w600,
                ),
              ),
              Text(
                '$totalLines',
                style: const TextStyle(
                  fontSize: 32,
                  fontWeight: FontWeight.w700,
                  color: AppConfig.mutedTextColor,
                ),
              ),
            ],
          ),
          const SizedBox(height: 16),

          // Progress Bar
          Container(
            decoration: BoxDecoration(
              borderRadius: BorderRadius.circular(8),
              border: Border.all(
                color: AppConfig.primaryColor.withOpacity(0.3),
              ),
            ),
            child: ClipRRect(
              borderRadius: BorderRadius.circular(6),
              child: LinearProgressIndicator(
                value: progress.clamp(0, 1),
                minHeight: 16,
                backgroundColor: AppConfig.backgroundColor.withOpacity(0.5),
                valueColor: AlwaysStoppedAnimation<Color>(
                  bingoCount == totalLines
                      ? AppConfig.successColor
                      : AppConfig.primaryColor,
                ),
              ),
            ),
          ),
          const SizedBox(height: 12),

          // Label
          const Text(
            'Lines Completed',
            style: TextStyle(
              fontSize: 12,
              fontWeight: FontWeight.w600,
              color: AppConfig.mutedTextColor,
              letterSpacing: 1,
            ),
          ),

          // Completed Lines
          if (completedLines.isNotEmpty) ...[
            const SizedBox(height: 12),
            Container(
              decoration: BoxDecoration(
                borderRadius: BorderRadius.circular(8),
                color: AppConfig.successColor.withOpacity(0.1),
                border: Border.all(
                  color: AppConfig.successColor.withOpacity(0.3),
                ),
              ),
              padding: const EdgeInsets.all(8),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: completedLines
                    .map((line) => Padding(
                          padding: const EdgeInsets.symmetric(vertical: 2),
                          child: Text(
                            '✓ ${_formatLine(line)}',
                            style: const TextStyle(
                              fontSize: 12,
                              color: AppConfig.successColor,
                              fontWeight: FontWeight.w600,
                            ),
                          ),
                        ))
                    .toList(),
              ),
            ),
          ],
        ],
      ),
    );
  }

  String _formatLine(String line) {
    if (line.startsWith('row_')) {
      final rowNum = int.parse(line.split('_')[1]) + 1;
      return 'Row $rowNum';
    } else if (line.startsWith('col_')) {
      final colNum = int.parse(line.split('_')[1]) + 1;
      return 'Column $colNum';
    } else if (line == 'diag_main') {
      return 'Diagonal ↘';
    } else if (line == 'diag_anti') {
      return 'Diagonal ↙';
    }
    return line;
  }
}
