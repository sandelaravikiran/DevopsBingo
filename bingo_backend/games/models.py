from django.db import models
from django.contrib.auth.models import User
import json

class Board(models.Model):
    """Represents a 5x5 BINGO board"""
    player = models.ForeignKey(User, on_delete=models.CASCADE, null=True, blank=True)
    board_data = models.JSONField()  # 5x5 grid with numbers 1-25
    created_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        ordering = ['-created_at']
    
    def __str__(self):
        return f"Board - {self.player.username if self.player else 'Anonymous'}"
    
    def get_board_array(self):
        """Convert board_data to 2D array"""
        return self.board_data


class Game(models.Model):
    """Represents a single game instance"""
    GAME_MODES = [
        ('single', 'Single Player'),
        ('vs_computer', 'VS Computer'),
        ('multiplayer', 'Multiplayer'),
    ]
    
    DIFFICULTY = [
        ('easy', 'Easy'),
        ('medium', 'Medium'),
        ('hard', 'Hard'),
    ]
    
    game_id = models.CharField(max_length=100, unique=True)
    mode = models.CharField(max_length=20, choices=GAME_MODES)
    player_board = models.ForeignKey(Board, on_delete=models.CASCADE, related_name='player_games')
    opponent_board = models.ForeignKey(Board, on_delete=models.CASCADE, related_name='opponent_games', null=True, blank=True)
    difficulty = models.CharField(max_length=10, choices=DIFFICULTY, null=True, blank=True)
    started_at = models.DateTimeField(auto_now_add=True)
    completed_at = models.DateTimeField(null=True, blank=True)
    winner = models.CharField(max_length=50, null=True, blank=True)  # 'player', 'opponent', 'tie'
    is_active = models.BooleanField(default=True)
    
    class Meta:
        ordering = ['-started_at']
    
    def __str__(self):
        return f"Game {self.game_id} - {self.mode}"


class GameState(models.Model):
    """Represents current state of a game"""
    game = models.OneToOneField(Game, on_delete=models.CASCADE, related_name='state')
    board = models.ForeignKey(Board, on_delete=models.CASCADE)
    called_numbers = models.JSONField(default=list)  # Numbers called so far
    marked_cells = models.JSONField(default=dict)  # {row-col: marked}
    bingo_count = models.IntegerField(default=0)  # How many lines completed (0-5)
    completed_lines = models.JSONField(default=list)  # ["row_0", "col_1", "diag_main"]
    has_won = models.BooleanField(default=False)
    
    # Opponent state (only for vs_computer)
    opponent_marked_cells = models.JSONField(default=dict)
    opponent_bingo_count = models.IntegerField(default=0)
    opponent_completed_lines = models.JSONField(default=list)
    opponent_has_won = models.BooleanField(default=False)
    
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        verbose_name_plural = "Game States"
    
    def __str__(self):
        return f"State for Game {self.game.game_id}"


class PlayerStats(models.Model):
    """Track player statistics"""
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name='stats')
    total_games = models.IntegerField(default=0)
    wins = models.IntegerField(default=0)
    losses = models.IntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        verbose_name_plural = "Player Stats"
    
    def __str__(self):
        return f"Stats for {self.user.username}"


class MultiplayerRoom(models.Model):
    room_id = models.CharField(max_length=50, unique=True)
    name = models.CharField(max_length=100)
    host = models.ForeignKey(User, on_delete=models.CASCADE, related_name='hosted_rooms')
    is_private = models.BooleanField(default=False)
    status = models.CharField(
        max_length=20,
        choices=[
            ('waiting', 'Waiting'),
            ('playing', 'Playing'),
            ('finished', 'Finished')
        ],
        default='waiting'
    )
    game = models.ForeignKey(Game, on_delete=models.SET_NULL, null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        ordering = ['-created_at']
        
    def __str__(self):
        return f"Room {self.room_id} - {self.name}"

class RoomPlayer(models.Model):
    room = models.ForeignKey(MultiplayerRoom, on_delete=models.CASCADE, related_name='players')
    player = models.ForeignKey(User, on_delete=models.CASCADE)
    joined_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        unique_together = ('room', 'player')
        
    def __str__(self):
        return f"{self.player.username} in {self.room.room_id}"
