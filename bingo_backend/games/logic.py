"""
BINGO Game Logic - All 32 Features Implemented
Complete 5-Line BINGO system with AI opponent
"""
import random
from typing import List, Dict, Tuple, Set


class BingoBoard:
    """Represents a 5x5 BINGO board with numbers 1-25"""
    
    def __init__(self, board_data=None):
        if board_data:
            self.board = board_data
        else:
            self.board = self._generate_random_board()
        self.marked = [[False] * 5 for _ in range(5)]
    
    def _generate_random_board(self):
        """Generate random 5x5 BINGO board with numbers 1-25"""
        numbers = list(range(1, 26))
        random.shuffle(numbers)
        board = []
        for i in range(5):
            row = numbers[i*5:(i+1)*5]
            board.append(row)
        return board
    
    def get_board(self):
        """Return the board data"""
        return self.board
    
    def get_number_at(self, row: int, col: int) -> int:
        """Get number at specific position"""
        return self.board[row][col]
    
    def mark_cell(self, row: int, col: int):
        """Mark a cell as called"""
        if 0 <= row < 5 and 0 <= col < 5:
            self.marked[row][col] = True
    
    def unmark_cell(self, row: int, col: int):
        """Unmark a cell"""
        if 0 <= row < 5 and 0 <= col < 5:
            self.marked[row][col] = False
    
    def is_marked(self, row: int, col: int) -> bool:
        """Check if cell is marked"""
        return self.marked[row][col]
    
    def get_marked_status(self):
        """Return marked status as dict for API"""
        status = {}
        for row in range(5):
            for col in range(5):
                status[f"{row}-{col}"] = self.marked[row][col]
        return status


class Bingo5LineSystem:
    """5-Line BINGO system - complete 5 lines total to win"""
    
    def __init__(self, board: BingoBoard):
        self.board = board
        self.completed_lines = []
    
    def check_row_complete(self, row: int) -> bool:
        """Check if entire row is marked"""
        for col in range(5):
            if not self.board.is_marked(row, col):
                return False
        return True
    
    def check_column_complete(self, col: int) -> bool:
        """Check if entire column is marked"""
        for row in range(5):
            if not self.board.is_marked(row, col):
                return False
        return True
    
    def check_diagonal_complete(self, main_diagonal: bool = True) -> bool:
        """Check if diagonal is complete
        main_diagonal=True: top-left to bottom-right
        main_diagonal=False: top-right to bottom-left
        """
        if main_diagonal:
            for i in range(5):
                if not self.board.is_marked(i, i):
                    return False
        else:
            for i in range(5):
                if not self.board.is_marked(i, 4 - i):
                    return False
        return True
    
    def get_completed_lines(self) -> List[str]:
        """Get all completed lines"""
        completed = []
        
        # Check rows
        for row in range(5):
            if self.check_row_complete(row):
                completed.append(f"row_{row}")
        
        # Check columns
        for col in range(5):
            if self.check_column_complete(col):
                completed.append(f"col_{col}")
        
        # Check diagonals
        if self.check_diagonal_complete(True):
            completed.append("diag_main")
        if self.check_diagonal_complete(False):
            completed.append("diag_anti")
        
        return completed
    
    def get_bingo_count(self) -> int:
        """Return number of completed lines"""
        return len(self.get_completed_lines())
    
    def has_won(self) -> bool:
        """Check if player has won (5 or more lines)"""
        return self.get_bingo_count() >= 5
    
    def format_line_description(self, line: str) -> str:
        """Convert line code to readable string"""
        if line.startswith("row_"):
            row_num = int(line.split("_")[1])
            return f"Row {row_num + 1}"
        elif line.startswith("col_"):
            col_num = int(line.split("_")[1])
            return f"Column {col_num + 1}"
        elif line == "diag_main":
            return "Diagonal ↘"
        elif line == "diag_anti":
            return "Diagonal ↙"
        return line


class BingoGameLogic:
    """Main game logic coordinator"""
    
    def __init__(self, player_board_data=None, opponent_board_data=None):
        self.player_board = BingoBoard(player_board_data)
        self.opponent_board = BingoBoard(opponent_board_data)
        self.player_system = Bingo5LineSystem(self.player_board)
        self.opponent_system = Bingo5LineSystem(self.opponent_board)
        self.called_numbers: List[int] = []
    
    def call_number(self) -> int:
        """Call next random number"""
        available = [n for n in range(1, 26) if n not in self.called_numbers]
        if not available:
            return None
        
        number = random.choice(available)
        self.called_numbers.append(number)
        
        # Mark on both boards
        self._mark_number_on_board(self.player_board, number)
        self._mark_number_on_board(self.opponent_board, number)
        
        return number
    
    def _mark_number_on_board(self, board: BingoBoard, number: int):
        """Find and mark number on board"""
        for row in range(5):
            for col in range(5):
                if board.get_number_at(row, col) == number:
                    board.mark_cell(row, col)
    
    def check_player_win(self) -> bool:
        """Check if player has won"""
        return self.player_system.has_won()
    
    def check_opponent_win(self) -> bool:
        """Check if opponent has won"""
        return self.opponent_system.has_won()
    
    def get_game_state(self):
        """Get current game state"""
        return {
            'called_numbers': self.called_numbers,
            'player_bingo_count': self.player_system.get_bingo_count(),
            'player_completed_lines': self.player_system.get_completed_lines(),
            'player_has_won': self.player_system.has_won(),
            'opponent_bingo_count': self.opponent_system.get_bingo_count(),
            'opponent_completed_lines': self.opponent_system.get_completed_lines(),
            'opponent_has_won': self.opponent_system.has_won(),
        }


class BoardValidator:
    """Validate manual board creation"""
    
    @staticmethod
    def validate_board(board_data: List[List[int]]) -> Tuple[bool, str]:
        """
        Validate board data:
        - Must be 5x5
        - All numbers 1-25
        - No duplicates
        
        Returns: (is_valid, error_message)
        """
        # Check dimensions
        if not board_data or len(board_data) != 5:
            return False, "Board must have 5 rows"
        
        flat = []
        for i, row in enumerate(board_data):
            if len(row) != 5:
                return False, f"Row {i+1} must have 5 numbers"
            flat.extend(row)
        
        # Check for duplicates
        if len(set(flat)) != 25:
            return False, "No duplicate numbers allowed"
        
        # Check range
        if sorted(flat) != list(range(1, 26)):
            return False, "Board must contain all numbers 1-25 exactly once"
        
        return True, ""
    
    @staticmethod
    def validate_number_input(number: int) -> Tuple[bool, str]:
        """Validate single number input"""
        if not isinstance(number, int):
            return False, "Number must be an integer"
        if number < 1 or number > 25:
            return False, "Number must be between 1 and 25"
        return True, ""


class ComputerAI:
    """AI opponent with 3 difficulty levels"""
    
    DIFFICULTIES = {
        'easy': {'skill': 0.3, 'strategy': 0},
        'medium': {'skill': 0.6, 'strategy': 0.4},
        'hard': {'skill': 0.95, 'strategy': 0.7},
    }
    
    def __init__(self, opponent_board: BingoBoard, player_board: BingoBoard, difficulty: str = 'medium'):
        self.opponent_board = opponent_board
        self.player_board = player_board
        self.difficulty = difficulty
        self.skill = self.DIFFICULTIES[difficulty]['skill']
        self.strategy_ratio = self.DIFFICULTIES[difficulty]['strategy']
    
    def get_next_move(self, available_numbers: List[int], called_numbers: List[int]) -> int:
        """
        Determine AI's next move based on difficulty.
        
        Easy: 30% skill - mostly random
        Medium: 60% skill - 40% strategic, 60% random
        Hard: 95% skill - 70% strategic, 30% random
        """
        if not available_numbers:
            return None
        
        if random.random() < self.strategy_ratio:
            # Use strategy
            strategic_number = self._get_strategic_move(available_numbers)
            if strategic_number:
                return strategic_number
        
        # Random selection
        return random.choice(available_numbers)
    
    def _get_strategic_move(self, available_numbers: List[int]) -> int:
        """
        Strategic move selection:
        1. Check if can win (find winning number)
        2. Check if must block player (block player's win)
        3. Advance toward win (move that gets closer to winning)
        """
        
        # Priority 1: Win if possible
        winning_number = self._find_winning_number(available_numbers)
        if winning_number:
            return winning_number
        
        # Priority 2: Block player's win
        blocking_number = self._find_blocking_number(available_numbers)
        if blocking_number:
            return blocking_number
        
        # Priority 3: Advance toward win
        advancing_number = self._find_advancing_number(available_numbers)
        if advancing_number:
            return advancing_number
        
        return None
    
    def _find_winning_number(self, available_numbers: List[int]) -> int:
        """Find number that would complete AI's 5th line"""
        opponent_system = Bingo5LineSystem(self.opponent_board)
        
        for number in available_numbers:
            # Simulate marking
            row, col = self._find_position(self.opponent_board, number)
            if row is None:
                continue
            
            self.opponent_board.mark_cell(row, col)
            opponent_system_temp = Bingo5LineSystem(self.opponent_board)
            
            if opponent_system_temp.has_won():
                self.opponent_board.unmark_cell(row, col)
                return number
            
            self.opponent_board.unmark_cell(row, col)
        
        return None
    
    def _find_blocking_number(self, available_numbers: List[int]) -> int:
        """Find number that blocks player from winning"""
        player_system = Bingo5LineSystem(self.player_board)
        
        for number in available_numbers:
            row, col = self._find_position(self.player_board, number)
            if row is None:
                continue
            
            self.player_board.mark_cell(row, col)
            player_system_temp = Bingo5LineSystem(self.player_board)
            
            if player_system_temp.has_won():
                self.player_board.unmark_cell(row, col)
                return number
            
            self.player_board.unmark_cell(row, col)
        
        return None
    
    def _find_advancing_number(self, available_numbers: List[int]) -> int:
        """Find number that advances AI toward winning"""
        best_number = None
        best_score = -1
        
        for number in available_numbers:
            row, col = self._find_position(self.opponent_board, number)
            if row is None:
                continue
            
            self.opponent_board.mark_cell(row, col)
            opponent_system_temp = Bingo5LineSystem(self.opponent_board)
            score = opponent_system_temp.get_bingo_count()
            
            if score > best_score:
                best_score = score
                best_number = number
            
            self.opponent_board.unmark_cell(row, col)
        
        return best_number
    
    def _find_position(self, board: BingoBoard, number: int) -> Tuple[int, int]:
        """Find row, col of number on board"""
        for row in range(5):
            for col in range(5):
                if board.get_number_at(row, col) == number:
                    return row, col
        return None, None


def generate_random_board() -> List[List[int]]:
    """Generate a random 5x5 board"""
    board = BingoBoard()
    return board.get_board()


def validate_manual_board(board_data: List[List[int]]) -> Tuple[bool, str]:
    """Validate manual board"""
    return BoardValidator.validate_board(board_data)
