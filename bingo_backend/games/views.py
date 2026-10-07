from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from django.utils import timezone
from django.shortcuts import get_object_or_404
import uuid
import json

from .models import Board, Game, GameState, PlayerStats, MultiplayerRoom, RoomPlayer
from .serializers import BoardSerializer, GameSerializer, GameStateSerializer, ManualBoardSerializer, MultiplayerRoomSerializer, RoomPlayerSerializer
from .logic import (
    BingoBoard, Bingo5LineSystem, BingoGameLogic, ComputerAI,
    generate_random_board, validate_manual_board
)


class BoardViewSet(viewsets.ModelViewSet):
    queryset = Board.objects.all()
    serializer_class = BoardSerializer
    
    @action(detail=False, methods=['post'])
    def generate(self, request):
        """Generate a random BINGO board"""
        try:
            board_data = generate_random_board()
            board = Board.objects.create(board_data=board_data)
            serializer = self.get_serializer(board)
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        except Exception as e:
            return Response({'error': str(e)}, status=status.HTTP_400_BAD_REQUEST)
    
    @action(detail=False, methods=['post'])
    def manual(self, request):
        """Create a manual BINGO board"""
        serializer = ManualBoardSerializer(data=request.data)
        if serializer.is_valid():
            board_data = serializer.validated_data['board_data']
            board = Board.objects.create(board_data=board_data)
            return Response(
                BoardSerializer(board).data,
                status=status.HTTP_201_CREATED
            )
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class GameViewSet(viewsets.ModelViewSet):
    queryset = Game.objects.all()
    serializer_class = GameSerializer
    lookup_field = 'game_id'
    
    @action(detail=False, methods=['post'])
    def start(self, request):
        """Start a new game"""
        try:
            mode = request.data.get('mode')  # 'single' or 'vs_computer'
            difficulty = request.data.get('difficulty', 'medium')
            player_board_id = request.data.get('player_board_id')
            
            if not mode or not player_board_id:
                return Response(
                    {'error': 'mode and player_board_id required'},
                    status=status.HTTP_400_BAD_REQUEST
                )
            
            # Get player board
            player_board = get_object_or_404(Board, id=player_board_id)
            
            # Create opponent board (for vs_computer)
            opponent_board = None
            if mode == 'vs_computer':
                opponent_board = Board.objects.create(
                    board_data=generate_random_board()
                )
            
            # Create game
            game_id = str(uuid.uuid4())
            game = Game.objects.create(
                game_id=game_id,
                mode=mode,
                player_board=player_board,
                opponent_board=opponent_board,
                difficulty=difficulty if mode == 'vs_computer' else None,
            )
            
            # Create game state
            GameState.objects.create(game=game, board=player_board)
            
            serializer = self.get_serializer(game)
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        
        except Exception as e:
            return Response({'error': str(e)}, status=status.HTTP_400_BAD_REQUEST)
    
    @action(detail=True, methods=['post'])
    def call_number(self, request):
        """Call next number in the game"""
        try:
            game = self.get_object()
            state = game.state
            
            available = [n for n in range(1, 26) if n not in state.called_numbers]
            if not available:
                return Response(
                    {'error': 'All numbers have been called'},
                    status=status.HTTP_400_BAD_REQUEST
                )
            
            # Get game logic
            logic = BingoGameLogic(
                game.player_board.board_data,
                game.opponent_board.board_data if game.opponent_board else None
            )
            logic.called_numbers = state.called_numbers
            
            # Restore marked cells
            player_board = logic.player_board
            for key, marked in state.marked_cells.items():
                row, col = map(int, key.split('-'))
                if marked:
                    player_board.mark_cell(row, col)
            
            if game.opponent_board:
                opponent_board = logic.opponent_board
                for key, marked in state.opponent_marked_cells.items():
                    row, col = map(int, key.split('-'))
                    if marked:
                        opponent_board.mark_cell(row, col)
            
            # Call number
            number = logic.call_number()
            
            # Update state
            state.called_numbers = logic.called_numbers
            state.marked_cells = player_board.get_marked_status()
            
            player_system = Bingo5LineSystem(player_board)
            state.bingo_count = player_system.get_bingo_count()
            state.completed_lines = player_system.get_completed_lines()
            state.has_won = player_system.has_won()
            
            if game.opponent_board:
                opponent_board = logic.opponent_board
                state.opponent_marked_cells = opponent_board.get_marked_status()
                opponent_system = Bingo5LineSystem(opponent_board)
                state.opponent_bingo_count = opponent_system.get_bingo_count()
                state.opponent_completed_lines = opponent_system.get_completed_lines()
                state.opponent_has_won = opponent_system.has_won()
            
            state.save()
            
            # Check win conditions
            if state.has_won and not state.opponent_has_won:
                game.winner = 'player'
                game.is_active = False
                game.completed_at = timezone.now()
                game.save()
            elif state.opponent_has_won and not state.has_won:
                game.winner = 'opponent'
                game.is_active = False
                game.completed_at = timezone.now()
                game.save()
            elif state.has_won and state.opponent_has_won:
                game.winner = 'tie'
                game.is_active = False
                game.completed_at = timezone.now()
                game.save()
            
            return Response({
                'called_number': number,
                'game': GameSerializer(game).data
            })
        
        except Exception as e:
            return Response({'error': str(e)}, status=status.HTTP_400_BAD_REQUEST)
    
    @action(detail=True, methods=['get'])
    def state(self, request):
        """Get current game state"""
        try:
            game = self.get_object()
            state = game.state
            
            # Don't expose opponent board numbers if game is active
            response_data = GameStateSerializer(state).data
            
            if game.is_active and game.opponent_board:
                # Hide opponent board numbers - only show marked status
                response_data['opponent_board_hidden'] = True
            
            return Response(response_data)
        except Exception as e:
            return Response({'error': str(e)}, status=status.HTTP_400_BAD_REQUEST)
    
    @action(detail=True, methods=['post'])
    def computer_move(self, request):
        """Get computer's next move (vs_computer mode)"""
        try:
            game = self.get_object()
            
            if game.mode != 'vs_computer':
                return Response(
                    {'error': 'Computer move only available in vs_computer mode'},
                    status=status.HTTP_400_BAD_REQUEST
                )
            
            state = game.state
            available = [n for n in range(1, 26) if n not in state.called_numbers]
            
            if not available:
                return Response({'move': None})
            
            # Get AI move
            player_board = BingoBoard(game.player_board.board_data)
            opponent_board = BingoBoard(game.opponent_board.board_data)
            
            # Restore marked cells
            for key, marked in state.marked_cells.items():
                row, col = map(int, key.split('-'))
                if marked:
                    player_board.mark_cell(row, col)
            
            for key, marked in state.opponent_marked_cells.items():
                row, col = map(int, key.split('-'))
                if marked:
                    opponent_board.mark_cell(row, col)
            
            ai = ComputerAI(opponent_board, player_board, game.difficulty)
            move = ai.get_next_move(available, state.called_numbers)
            
            return Response({'move': move})
        
        except Exception as e:
            return Response({'error': str(e)}, status=status.HTTP_400_BAD_REQUEST)
    
    @action(detail=True, methods=['get'])
    def board_status(self, request):
        """Get safe board status (no numbers exposed)"""
        try:
            game = self.get_object()
            state = game.state
            
            return Response({
                'player_bingo_count': state.bingo_count,
                'player_completed_lines': state.completed_lines,
                'opponent_bingo_count': state.opponent_bingo_count,
                'opponent_completed_lines': state.opponent_completed_lines,
                'called_numbers': state.called_numbers,
            })
        except Exception as e:
            return Response({'error': str(e)}, status=status.HTTP_400_BAD_REQUEST)

class MultiplayerRoomViewSet(viewsets.ModelViewSet):
    queryset = MultiplayerRoom.objects.all()
    serializer_class = MultiplayerRoomSerializer
    
    def get_queryset(self):
        # Allow filtering by status and privacy
        queryset = super().get_queryset()
        status_param = self.request.query_params.get('status')
        is_private = self.request.query_params.get('is_private')
        
        if status_param:
            queryset = queryset.filter(status=status_param)
        if is_private is not None:
            is_private = is_private.lower() == 'true'
            queryset = queryset.filter(is_private=is_private)
            
        return queryset

    def perform_create(self, serializer):
        room_id = str(uuid.uuid4())[:8]
        room = serializer.save(host=self.request.user, room_id=room_id)
        # Automatically add the host to the room
        RoomPlayer.objects.create(room=room, player=self.request.user)

    @action(detail=True, methods=['post'])
    def join(self, request, pk=None):
        room = self.get_object()
        
        if room.status != 'waiting':
            return Response({'error': 'Room is no longer waiting for players.'}, status=status.HTTP_400_BAD_REQUEST)
            
        if room.players.count() >= 4:
            return Response({'error': 'Room is full.'}, status=status.HTTP_400_BAD_REQUEST)
            
        if RoomPlayer.objects.filter(room=room, player=request.user).exists():
            return Response({'error': 'You are already in this room.'}, status=status.HTTP_400_BAD_REQUEST)
            
        RoomPlayer.objects.create(room=room, player=request.user)
        
        return Response(MultiplayerRoomSerializer(room).data)
