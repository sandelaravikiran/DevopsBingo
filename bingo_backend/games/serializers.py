from rest_framework import serializers
from .models import Board, Game, GameState, PlayerStats, MultiplayerRoom, RoomPlayer


class BoardSerializer(serializers.ModelSerializer):
    class Meta:
        model = Board
        fields = ['id', 'board_data', 'created_at']


class ManualBoardSerializer(serializers.Serializer):
    """Validate manual board creation"""
    board_data = serializers.ListField(
        child=serializers.ListField(
            child=serializers.IntegerField(min_value=1, max_value=25)
        )
    )
    
    def validate_board_data(self, value):
        """Validate board data"""
        # Check dimensions
        if len(value) != 5:
            raise serializers.ValidationError("Board must have 5 rows")
        
        flat = []
        for i, row in enumerate(value):
            if len(row) != 5:
                raise serializers.ValidationError(f"Row {i+1} must have exactly 5 numbers")
            flat.extend(row)
        
        # Check for duplicates
        if len(set(flat)) != 25:
            raise serializers.ValidationError("No duplicate numbers allowed")
        
        # Check range
        if sorted(flat) != list(range(1, 26)):
            raise serializers.ValidationError("Board must contain all numbers 1-25 exactly once")
        
        return value


class GameStateSerializer(serializers.ModelSerializer):
    class Meta:
        model = GameState
        fields = [
            'called_numbers', 
            'marked_cells', 
            'bingo_count', 
            'completed_lines',
            'has_won',
            'opponent_marked_cells',
            'opponent_bingo_count',
            'opponent_completed_lines',
            'opponent_has_won',
        ]


class GameSerializer(serializers.ModelSerializer):
    state = GameStateSerializer(read_only=True)
    
    class Meta:
        model = Game
        fields = [
            'id',
            'game_id',
            'mode',
            'difficulty',
            'started_at',
            'completed_at',
            'winner',
            'is_active',
            'state',
        ]


class PlayerStatsSerializer(serializers.ModelSerializer):
    class Meta:
        model = PlayerStats
        fields = ['total_games', 'wins', 'losses', 'updated_at']

class RoomPlayerSerializer(serializers.ModelSerializer):
    username = serializers.CharField(source='player.username', read_only=True)
    
    class Meta:
        model = RoomPlayer
        fields = ['player', 'username', 'joined_at']


class MultiplayerRoomSerializer(serializers.ModelSerializer):
    host_username = serializers.CharField(source='host.username', read_only=True)
    players = RoomPlayerSerializer(many=True, read_only=True)
    player_count = serializers.SerializerMethodField()
    
    class Meta:
        model = MultiplayerRoom
        fields = ['id', 'room_id', 'name', 'host', 'host_username', 'is_private', 'status', 'game', 'created_at', 'players', 'player_count']

    def get_player_count(self, obj):
        return obj.players.count()

