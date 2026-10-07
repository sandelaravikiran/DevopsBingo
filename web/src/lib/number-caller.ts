/**
 * Auto Number Generation System
 * Handles automatic number calling for computer games
 */

export type CallingMode = 'random' | 'sequential';

export interface NumberCaller {
  calledNumbers: number[];
  nextNumber: number | null;
  callingMode: CallingMode;
  isGenerating: boolean;
  lastCalledTime: number;
  callInterval: number; // milliseconds between calls
}

/**
 * Initialize number caller
 */
export function initializeNumberCaller(
  callingMode: CallingMode = 'random',
  callInterval: number = 3000
): NumberCaller {
  return {
    calledNumbers: [],
    nextNumber: null,
    callingMode,
    isGenerating: false,
    lastCalledTime: 0,
    callInterval,
  };
}

/**
 * Get next available number based on calling mode
 */
export function getNextCallNumber(
  caller: NumberCaller,
  callingMode?: CallingMode
): number | null {
  const mode = callingMode || caller.callingMode;
  const availableNumbers = getAvailableNumbers(caller.calledNumbers);

  if (availableNumbers.length === 0) {
    return null;
  }

  if (mode === 'random') {
    return getRandomNumber(availableNumbers);
  } else {
    // Sequential: call numbers in order
    return Math.min(...availableNumbers);
  }
}

/**
 * Get all available numbers (1-25 that haven't been called)
 */
function getAvailableNumbers(calledNumbers: number[]): number[] {
  return Array.from({ length: 25 }, (_, i) => i + 1).filter(
    n => !calledNumbers.includes(n)
  );
}

/**
 * Get random number from available numbers
 */
function getRandomNumber(availableNumbers: number[]): number {
  return availableNumbers[Math.floor(Math.random() * availableNumbers.length)];
}

/**
 * Call a number and add to caller history
 */
export function callNumber(caller: NumberCaller, number: number): NumberCaller {
  return {
    ...caller,
    calledNumbers: [...caller.calledNumbers, number],
    nextNumber: null,
    lastCalledTime: Date.now(),
  };
}

/**
 * Predict next number (for UI preview)
 */
export function predictNextNumber(
  caller: NumberCaller,
  showPrediction: boolean = true
): number | null {
  if (!showPrediction) return null;
  return getNextCallNumber(caller);
}

/**
 * Get game progress as percentage
 */
export function getGameProgress(caller: NumberCaller): number {
  return Math.round((caller.calledNumbers.length / 25) * 100);
}

/**
 * Check if all numbers have been called
 */
export function isGameComplete(caller: NumberCaller): boolean {
  return caller.calledNumbers.length === 25;
}

/**
 * Get statistics about number calling
 */
export function getCallerStats(caller: NumberCaller) {
  const availableCount = 25 - caller.calledNumbers.length;
  const progress = getGameProgress(caller);
  const isComplete = isGameComplete(caller);

  return {
    totalCalled: caller.calledNumbers.length,
    totalAvailable: availableCount,
    progress,
    isComplete,
    callingMode: caller.callingMode,
    estimatedTimeRemaining:
      availableCount > 0 ? availableCount * (caller.callInterval / 1000) : 0,
  };
}

/**
 * Reset caller
 */
export function resetCaller(
  caller: NumberCaller,
  newCallingMode?: CallingMode
): NumberCaller {
  return initializeNumberCaller(newCallingMode || caller.callingMode, caller.callInterval);
}

/**
 * Change calling mode
 */
export function setCallingMode(caller: NumberCaller, mode: CallingMode): NumberCaller {
  return {
    ...caller,
    callingMode: mode,
  };
}

/**
 * Adjust call interval (speed)
 */
export function setCallInterval(caller: NumberCaller, interval: number): NumberCaller {
  return {
    ...caller,
    callInterval: Math.max(500, Math.min(10000, interval)), // Clamp between 0.5s and 10s
  };
}

/**
 * Get called numbers in calling order
 */
export function getCalledNumbersInOrder(caller: NumberCaller): number[] {
  return [...caller.calledNumbers];
}

/**
 * Format called numbers as readable string
 */
export function formatCalledNumbers(caller: NumberCaller, maxDisplay: number = 10): string {
  const recent = caller.calledNumbers.slice(-maxDisplay);
  return recent.join(', ');
}

/**
 * Get estimated time until game complete (in seconds)
 */
export function getEstimatedTimeToComplete(caller: NumberCaller): number {
  const remainingNumbers = 25 - caller.calledNumbers.length;
  return remainingNumbers * (caller.callInterval / 1000);
}

/**
 * Create a number sequence (useful for debugging/testing)
 */
export function createSequence(count: number): number[] {
  return Array.from({ length: Math.min(count, 25) }, (_, i) => i + 1);
}

/**
 * Simulate batch number calling
 */
export function simulateBatchCalls(
  caller: NumberCaller,
  count: number
): NumberCaller {
  let result = caller;
  for (let i = 0; i < count && !isGameComplete(result); i++) {
    const nextNum = getNextCallNumber(result);
    if (nextNum !== null) {
      result = callNumber(result, nextNum);
    }
  }
  return result;
}
