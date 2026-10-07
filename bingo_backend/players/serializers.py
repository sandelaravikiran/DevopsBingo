from rest_framework import serializers
from django.contrib.auth.models import User
from .models import Friendship

class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ['id', 'username']

class FriendshipSerializer(serializers.ModelSerializer):
    user1 = UserSerializer(read_only=True)
    user2 = UserSerializer(read_only=True)
    
    class Meta:
        model = Friendship
        fields = ['id', 'user1', 'user2', 'status', 'created_at']

class FriendshipCreateSerializer(serializers.ModelSerializer):
    username = serializers.CharField(write_only=True)

    class Meta:
        model = Friendship
        fields = ['id', 'username']

    def create(self, validated_data):
        user2_username = validated_data.pop('username')
        user2 = User.objects.get(username=user2_username)
        user1 = self.context['request'].user
        
        # Check if friendship already exists
        if Friendship.objects.filter(user1=user1, user2=user2).exists() or \
           Friendship.objects.filter(user1=user2, user2=user1).exists():
            raise serializers.ValidationError("Friendship already exists.")
            
        return Friendship.objects.create(user1=user1, user2=user2, status='pending')
