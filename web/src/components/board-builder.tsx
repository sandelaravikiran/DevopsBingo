'use client';

import { useState, useCallback } from 'react';
import { motion } from 'motion/react';
import { AlertCircle, CheckCircle2, Zap } from 'lucide-react';
import { cn } from '@/lib/utils';

interface BoardBuilderProps {
  onBoardComplete: (board: number[][]) => void;
  disabled?: boolean;
}

export function BoardBuilder({ onBoardComplete, disabled = false }: BoardBuilderProps) {
  const [board, setBoard] = useState<(number | null)[][]>(
    Array(5)
      .fill(null)
      .map(() => Array(5).fill(null))
  );
  const [usedNumbers, setUsedNumbers] = useState<Set<number>>(new Set());
  const [errors, setErrors] = useState<{ [key: string]: string }>({});

  // Validate and update cell
  const handleCellChange = useCallback(
    (row: number, col: number, value: string) => {
      const key = `${row}-${col}`;
      const newErrors = { ...errors };
      const newUsedNumbers = new Set(usedNumbers);
      const newBoard = board.map(r => [...r]);

      // Remove old value from used numbers if it existed
      const oldValue = newBoard[row][col];
      if (oldValue !== null) {
        newUsedNumbers.delete(oldValue);
      }

      // Handle empty input
      if (value === '') {
        newBoard[row][col] = null;
        delete newErrors[key];
        setBoard(newBoard);
        setUsedNumbers(newUsedNumbers);
        setErrors(newErrors);
        return;
      }

      // Parse and validate
      const num = parseInt(value, 10);

      // Check if valid number
      if (isNaN(num)) {
        newErrors[key] = 'Only numbers';
        setErrors(newErrors);
        return;
      }

      // Check range
      if (num < 1 || num > 25) {
        newErrors[key] = '1-25 only';
        setErrors(newErrors);
        return;
      }

      // Check for duplicates
      if (newUsedNumbers.has(num)) {
        newErrors[key] = 'Duplicate!';
        setErrors(newErrors);
        return;
      }

      // Valid - clear error and update
      delete newErrors[key];
      newBoard[row][col] = num;
      newUsedNumbers.add(num);

      setBoard(newBoard);
      setUsedNumbers(newUsedNumbers);
      setErrors(newErrors);
    },
    [board, usedNumbers, errors]
  );

  // Check if board is complete
  const isComplete = usedNumbers.size === 25 && Object.keys(errors).length === 0;

  // Convert board to proper format
  const getFormattedBoard = () => {
    return board.map(row =>
      row.map(num => ({
        number: num || 0,
        marked: false,
      }))
    );
  };

  // Fill board with random numbers 1-25
  const handleFillRandom = () => {
    const numbers = Array.from({ length: 25 }, (_, i) => i + 1);
    for (let i = numbers.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [numbers[i], numbers[j]] = [numbers[j], numbers[i]];
    }

    const newBoard: (number | null)[][] = [];
    for (let i = 0; i < 5; i++) {
      newBoard.push(numbers.slice(i * 5, (i + 1) * 5));
    }

    setBoard(newBoard);
    setUsedNumbers(new Set(numbers));
    setErrors({});
  };

  const handleStartGame = () => {
    if (isComplete) {
      // Convert to number array format
      const numberBoard = board.map(row => row.map(n => n || 0));
      onBoardComplete(numberBoard);
    }
  };

  return (
    <div className="space-y-6">
      {/* Progress Indicator */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="p-4 rounded-lg bg-slate-800/50 border border-slate-700"
      >
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-semibold text-slate-300">Numbers Entered</span>
          <span
            className={cn(
              'text-lg font-bold font-display',
              usedNumbers.size === 25
                ? 'text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-blue-400'
                : 'text-slate-400'
            )}
          >
            {usedNumbers.size}/25
          </span>
        </div>
        <div className="w-full bg-slate-700 rounded-full h-2 overflow-hidden">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${(usedNumbers.size / 25) * 100}%` }}
            transition={{ duration: 0.3 }}
            className="h-full bg-gradient-to-r from-emerald-400 to-blue-500"
          />
        </div>
      </motion.div>

      {/* Instructions */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.1 }}
        className="p-4 rounded-lg bg-blue-500/10 border border-blue-500/30"
      >
        <p className="text-sm text-blue-300">
          📝 Enter numbers 1-25 in the grid below. Each number can only be used once. Fill all 25
          cells to start playing!
        </p>
      </motion.div>

      {/* Control Bar */}
      <div className="flex justify-between items-center max-w-[450px] mx-auto mb-1">
        <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Board Grid</span>
        <button
          type="button"
          onClick={handleFillRandom}
          disabled={disabled}
          className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-bold text-white transition-all cursor-pointer active:scale-95 flex items-center gap-1 shadow"
        >
          🎲 Fill Randomly
        </button>
      </div>

      {/* Input Grid */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.2 }}
        className="flex justify-center w-full"
      >
        <div className="grid grid-cols-5 gap-2 md:gap-3 p-4 md:p-6 rounded-2xl bg-gradient-to-br from-slate-800 to-slate-900 border border-slate-700 w-full max-w-[450px]">
          {board.map((row, rowIndex) =>
            row.map((num, colIndex) => {
              const key = `${rowIndex}-${colIndex}`;
              const error = errors[key];
              const isFilled = num !== null;

              return (
                <motion.div
                  key={key}
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: (rowIndex * 5 + colIndex) * 0.02 }}
                >
                  <div className="relative">
                    <input
                      type="number"
                      min="1"
                      max="25"
                      value={num ?? ''}
                      onChange={e => handleCellChange(rowIndex, colIndex, e.target.value)}
                      placeholder="—"
                      disabled={disabled}
                      className={cn(
                        'w-full aspect-square text-center text-lg md:text-2xl font-bold rounded-lg',
                        'border-2 transition-all font-display',
                        'bg-slate-700 text-white placeholder-slate-600',
                        error
                          ? 'border-red-500 focus:border-red-400 focus:ring-2 focus:ring-red-500/50'
                          : isFilled
                            ? 'border-emerald-400 focus:border-emerald-300 focus:ring-2 focus:ring-emerald-500/50'
                            : 'border-slate-600 focus:border-blue-400 focus:ring-2 focus:ring-blue-500/50',
                        disabled && 'opacity-60 cursor-not-allowed'
                      )}
                    />
                    {error && (
                      <motion.div
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="absolute -top-6 left-1/2 transform -translate-x-1/2 whitespace-nowrap text-xs text-red-400 font-semibold"
                      >
                        {error}
                      </motion.div>
                    )}
                    {isFilled && !error && (
                      <motion.div
                        initial={{ opacity: 0, scale: 0 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="absolute -top-2 -right-2"
                      >
                        <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                      </motion.div>
                    )}
                  </div>
                </motion.div>
              );
            })
          )}
        </div>
      </motion.div>

      {/* Error Summary */}
      {Object.keys(errors).length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-4 rounded-lg bg-red-500/10 border border-red-500/30 flex gap-3"
        >
          <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-semibold text-red-300 mb-1">Please fix errors:</p>
            <ul className="text-xs text-red-300 space-y-1">
              {Object.entries(errors).map(([key, error]) => (
                <li key={key}>
                  Cell {key}: {error}
                </li>
              ))}
            </ul>
          </div>
        </motion.div>
      )}

      {/* Start Game Button */}
      <motion.button
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        disabled={!isComplete || disabled}
        onClick={handleStartGame}
        className={cn(
          'w-full py-4 rounded-lg font-bold text-lg transition-all flex items-center justify-center gap-2',
          isComplete
            ? 'bg-gradient-to-r from-emerald-500 to-emerald-600 text-white hover:shadow-lg hover:shadow-emerald-500/50 active:scale-95 cursor-pointer'
            : 'bg-slate-700 text-slate-400 cursor-not-allowed opacity-50'
        )}
      >
        {isComplete ? (
          <>
            <Zap size={20} />
            <span>Start Game!</span>
          </>
        ) : (
          <span>Fill all 25 cells to continue</span>
        )}
      </motion.button>

      {/* Quick Fill Helper (Optional) */}
      <motion.details
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.4 }}
        className="p-4 rounded-lg bg-slate-800/50 border border-slate-700"
      >
        <summary className="cursor-pointer text-sm font-semibold text-slate-300 hover:text-white transition-colors">
          💡 Available numbers: {25 - usedNumbers.size}
        </summary>
        <div className="mt-3 grid grid-cols-5 gap-2">
          {Array.from({ length: 25 }, (_, i) => i + 1).map(num => (
            <div
              key={num}
              className={cn(
                'p-2 rounded text-center text-sm font-semibold transition-all',
                usedNumbers.has(num)
                  ? 'bg-emerald-500/20 text-emerald-400 line-through'
                  : 'bg-slate-700 text-slate-300'
              )}
            >
              {num}
            </div>
          ))}
        </div>
      </motion.details>
    </div>
  );
}
