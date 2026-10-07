"""
URL configuration for bingo_backend project.
"""
from django.contrib import admin
from django.urls import path, include
from rest_framework.routers import DefaultRouter
from games.views import BoardViewSet, GameViewSet, MultiplayerRoomViewSet
from players.views import FriendshipViewSet

router = DefaultRouter()
router.register(r'boards', BoardViewSet)
router.register(r'games', GameViewSet, basename='game')
router.register(r'rooms', MultiplayerRoomViewSet, basename='room')
router.register(r'friends', FriendshipViewSet, basename='friend')

urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/', include(router.urls)),
]
