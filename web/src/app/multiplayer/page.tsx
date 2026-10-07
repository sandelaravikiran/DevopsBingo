'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import Link from 'next/link';
import { ArrowLeft, Plus, Users, Zap, UserPlus, Gamepad2, Search, Lock, Unlock } from 'lucide-react';
import { cn } from '@/lib/utils';

interface GameRoom {
  id: string;
  name: string;
  players: number;
  maxPlayers: number;
  status: 'waiting' | 'playing' | 'finished';
  createdAt: string;
  isPrivate?: boolean;
}

interface Friend {
  id: string;
  username: string;
  status: 'online' | 'offline' | 'in-game';
}

export default function MultiplayerPage() {
  const [activeTab, setActiveTab] = useState<'rooms' | 'friends'>('rooms');
  const [rooms, setRooms] = useState<GameRoom[]>([]);
  const [friends, setFriends] = useState<Friend[]>([]);
  const [showCreateRoom, setShowCreateRoom] = useState(false);
  const [roomName, setRoomName] = useState('');
  const [isPrivateRoom, setIsPrivateRoom] = useState(false);
  const [playerName, setPlayerName] = useState('');

  // Friend feature states
  const [showAddFriend, setShowAddFriend] = useState(false);
  const [newFriendUsername, setNewFriendUsername] = useState('');

  useEffect(() => {
    const saved = localStorage.getItem('playerName');
    if (saved) setPlayerName(saved);

    const fetchRooms = async () => {
      try {
        const res = await fetch('http://localhost:8000/api/rooms/');
        if (res.ok) {
          const data = await res.json();
          // Transform Django API response to match GameRoom interface
          setRooms(data.map((r: any) => ({
            id: r.room_id || r.id,
            name: r.name,
            players: r.player_count || (Array.isArray(r.players) ? r.players.length : 0),
            maxPlayers: 4,
            status: r.status,
            createdAt: r.created_at,
            isPrivate: r.is_private,
          })));
        } else {
          throw new Error('Failed to fetch rooms');
        }
      } catch (e) {
        console.error(e);
        // Fallback mock data
        setRooms([
          { id: '2', name: 'Quick Game', players: 2, maxPlayers: 4, status: 'waiting', createdAt: new Date().toISOString(), isPrivate: false },
          { id: '3', name: 'Championship', players: 4, maxPlayers: 4, status: 'playing', createdAt: new Date().toISOString(), isPrivate: false },
        ]);
      }
    };

    const fetchFriends = async () => {
      try {
        const res = await fetch('http://localhost:8000/api/friends/');
        if (res.ok) {
          const data = await res.json();
          // Transform Django API response to Friend interface if needed
          setFriends(data.map((f: any) => ({
            id: f.id,
            username: f.user2.username,
            status: f.status === 'accepted' ? 'online' : 'offline'
          })));
        } else {
          throw new Error('Failed to fetch friends');
        }
      } catch (e) {
        console.error(e);
        // Fallback mock data
        setFriends([
          { id: 'f1', username: 'BingoMaster99', status: 'online' },
          { id: 'f2', username: 'SarahWin', status: 'in-game' },
          { id: 'f3', username: 'AlexTheGreat', status: 'offline' },
        ]);
      }
    };

    fetchRooms();
    fetchFriends();
  }, []);

  const handleCreateRoom = async () => {
    if (roomName.trim()) {
      try {
        const res = await fetch('http://localhost:8000/api/rooms/', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name: roomName, is_private: isPrivateRoom, status: 'waiting' })
        });
        if (res.ok) {
          const r = await res.json();
          setRooms([...rooms, {
            id: r.room_id || r.id,
            name: r.name,
            players: r.player_count || (Array.isArray(r.players) ? r.players.length : 0),
            maxPlayers: 4,
            status: r.status,
            createdAt: r.created_at,
            isPrivate: r.is_private,
          }]);
        } else {
          throw new Error('Failed to create room');
        }
      } catch (e) {
        console.error(e);
        // Fallback mock
        const newRoom: GameRoom = {
          id: Math.random().toString(36).slice(2),
          name: roomName,
          players: 1,
          maxPlayers: 4,
          status: 'waiting',
          createdAt: new Date().toISOString(),
          isPrivate: isPrivateRoom,
        };
        setRooms([...rooms, newRoom]);
      }
      setRoomName('');
      setIsPrivateRoom(false);
      setShowCreateRoom(false);
    }
  };

  const handleAddFriend = async () => {
    if (newFriendUsername.trim()) {
      try {
        const res = await fetch('http://localhost:8000/api/friends/', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ username: newFriendUsername })
        });
        if (res.ok) {
          const newFriend = await res.json();
          setFriends([...friends, {
            id: newFriend.id,
            username: newFriend.user2?.username || newFriendUsername,
            status: 'offline'
          }]);
        } else {
          throw new Error('Failed to add friend');
        }
      } catch (e) {
        console.error(e);
        // Fallback mock
        const newFriend: Friend = {
          id: Math.random().toString(36).slice(2),
          username: newFriendUsername,
          status: 'offline',
        };
        setFriends([...friends, newFriend]);
      }
      setNewFriendUsername('');
      setShowAddFriend(false);
    }
  };

  const handleChallenge = async (friend: Friend) => {
    const challengeRoomName = `${playerName || 'You'} vs ${friend.username}`;
    try {
      const res = await fetch('http://localhost:8000/api/rooms/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: challengeRoomName, is_private: true, status: 'waiting' })
      });
      if (res.ok) {
        const r = await res.json();
        setRooms([...rooms, {
          id: r.room_id || r.id,
          name: r.name,
          players: r.player_count || (Array.isArray(r.players) ? r.players.length : 0),
          maxPlayers: 2, // 1v1 challenge
          status: r.status,
          createdAt: r.created_at,
          isPrivate: r.is_private,
        }]);
      } else {
        throw new Error('Failed to challenge friend');
      }
    } catch (e) {
      console.error(e);
      // Fallback mock
      const newRoom: GameRoom = {
        id: Math.random().toString(36).slice(2),
        name: challengeRoomName,
        players: 1,
        maxPlayers: 2,
        status: 'waiting',
        createdAt: new Date().toISOString(),
        isPrivate: true,
      };
      setRooms([...rooms, newRoom]);
    }
    setActiveTab('rooms');
    alert(`Challenge sent to ${friend.username}! Private room created.`);
  };

  const statusColors = {
    waiting: 'bg-yellow-500/20 text-yellow-300 border-yellow-500/30',
    playing: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30',
    finished: 'bg-slate-500/20 text-slate-300 border-slate-500/30',
  };

  const friendStatusColors = {
    online: 'bg-emerald-500',
    offline: 'bg-slate-500',
    'in-game': 'bg-amber-500',
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-800 text-white py-6 md:py-8">
      {/* Header */}
      <header className="max-w-7xl mx-auto px-4 mb-8">
        <Link
          href="/"
          className="flex items-center gap-2 text-slate-300 hover:text-white transition-colors mb-6 w-fit"
        >
          <ArrowLeft size={20} />
          <span>Back</span>
        </Link>

        <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
          <motion.h1
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="text-4xl font-black font-display text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-blue-400"
          >
            Multiplayer
          </motion.h1>

          {/* Tabs */}
          <div className="flex p-1 bg-slate-800/80 rounded-xl border border-slate-700/50 backdrop-blur-sm self-start md:self-auto">
            <button
              onClick={() => setActiveTab('rooms')}
              className={cn(
                "flex items-center gap-2 px-6 py-2.5 rounded-lg text-sm font-semibold transition-all",
                activeTab === 'rooms'
                  ? "bg-slate-700 text-white shadow-md"
                  : "text-slate-400 hover:text-slate-200 hover:bg-slate-700/50"
              )}
            >
              <Gamepad2 size={18} />
              Rooms
            </button>
            <button
              onClick={() => setActiveTab('friends')}
              className={cn(
                "flex items-center gap-2 px-6 py-2.5 rounded-lg text-sm font-semibold transition-all",
                activeTab === 'friends'
                  ? "bg-slate-700 text-white shadow-md"
                  : "text-slate-400 hover:text-slate-200 hover:bg-slate-700/50"
              )}
            >
              <Users size={18} />
              Friends
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="max-w-7xl mx-auto px-4">
        <AnimatePresence mode="wait">
          {activeTab === 'rooms' ? (
            <motion.div
              key="rooms-view"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-white">Active Rooms</h2>
                <button
                  onClick={() => setShowCreateRoom(!showCreateRoom)}
                  className="flex items-center gap-2 px-4 py-2 rounded-lg bg-gradient-to-r from-emerald-500 to-emerald-600 hover:shadow-lg hover:shadow-emerald-500/50 transition-all active:scale-95"
                >
                  <Plus size={20} />
                  <span className="hidden sm:inline">Create Room</span>
                </button>
              </div>

              {/* Create Room Form */}
              <AnimatePresence>
                {showCreateRoom && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="overflow-hidden mb-6"
                  >
                    <div className="p-5 rounded-xl bg-slate-800/80 border border-slate-700 backdrop-blur-sm">
                      <h3 className="text-lg font-semibold mb-4 text-slate-200">Create New Room</h3>
                      <div className="flex flex-col md:flex-row gap-4">
                        <div className="flex-1">
                          <input
                            type="text"
                            value={roomName}
                            onChange={e => setRoomName(e.target.value)}
                            placeholder="Room name..."
                            className="w-full px-4 py-3 rounded-lg bg-slate-900 border border-slate-600 focus:border-emerald-400 focus:outline-none focus:ring-1 focus:ring-emerald-400 text-white placeholder-slate-400"
                            onKeyPress={e => {
                              if (e.key === 'Enter') handleCreateRoom();
                            }}
                          />
                        </div>
                        <div className="flex items-center gap-4">
                          <button
                            onClick={() => setIsPrivateRoom(!isPrivateRoom)}
                            className={cn(
                              "flex items-center gap-2 px-4 py-3 rounded-lg border transition-colors",
                              isPrivateRoom
                                ? "bg-indigo-500/20 border-indigo-500/50 text-indigo-300"
                                : "bg-slate-900 border-slate-600 text-slate-400 hover:bg-slate-800"
                            )}
                          >
                            {isPrivateRoom ? <Lock size={18} /> : <Unlock size={18} />}
                            <span className="text-sm font-medium">{isPrivateRoom ? 'Private' : 'Public'}</span>
                          </button>
                          <button
                            onClick={handleCreateRoom}
                            className="px-6 py-3 rounded-lg bg-emerald-500 hover:bg-emerald-600 text-white font-semibold transition-colors shadow-lg shadow-emerald-500/20"
                          >
                            Create
                          </button>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Rooms Grid */}
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
                {rooms.map((room, index) => (
                  <motion.div
                    key={room.id}
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: index * 0.05 }}
                    className="p-6 rounded-2xl bg-gradient-to-br from-slate-800 to-slate-900 border border-slate-700 hover:border-slate-500 transition-all hover:shadow-xl group"
                  >
                    {/* Header */}
                    <div className="flex items-start justify-between mb-4">
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <h3 className="text-xl font-bold text-white group-hover:text-emerald-400 transition-colors">{room.name}</h3>
                          {room.isPrivate && <Lock size={14} className="text-slate-400" />}
                        </div>
                        <div
                          className={cn(
                            'inline-block px-3 py-1 rounded-full text-xs font-semibold border',
                            statusColors[room.status]
                          )}
                        >
                          {room.status.charAt(0).toUpperCase() + room.status.slice(1)}
                        </div>
                      </div>
                    </div>

                    {/* Players */}
                    <div className="mb-6 p-4 rounded-xl bg-slate-950/50">
                      <div className="flex items-center justify-between text-slate-300 mb-2">
                        <div className="flex items-center gap-2">
                          <Users size={16} />
                          <span className="text-sm font-medium">Players</span>
                        </div>
                        <span className="text-sm font-bold text-white">{room.players} <span className="text-slate-500">/</span> {room.maxPlayers}</span>
                      </div>
                      <div className="w-full bg-slate-800 rounded-full h-2.5 overflow-hidden">
                        <div
                          className="bg-gradient-to-r from-emerald-400 to-blue-500 h-full rounded-full transition-all duration-500 ease-out"
                          style={{ width: `${(room.players / room.maxPlayers) * 100}%` }}
                        />
                      </div>
                    </div>

                    {/* Action Button */}
                    <button
                      disabled={room.status === 'finished' || room.players === room.maxPlayers}
                      className={cn(
                        'w-full py-3 rounded-xl font-bold transition-all flex items-center justify-center gap-2',
                        room.status === 'finished' || room.players === room.maxPlayers
                          ? 'bg-slate-800 text-slate-500 cursor-not-allowed'
                          : 'bg-slate-700 text-white hover:bg-emerald-500 hover:text-white hover:shadow-lg hover:shadow-emerald-500/25 active:scale-95'
                      )}
                    >
                      {room.status === 'finished' ? 'Room Closed' : 'Join Room'}
                    </button>
                  </motion.div>
                ))}
              </div>

              {rooms.length === 0 && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="flex flex-col items-center justify-center py-20 px-4 text-center rounded-2xl border border-dashed border-slate-700 bg-slate-800/30"
                >
                  <div className="w-16 h-16 rounded-full bg-slate-800 flex items-center justify-center mb-4">
                    <Zap className="w-8 h-8 text-emerald-500" />
                  </div>
                  <h3 className="text-xl font-bold text-slate-200 mb-2">No active rooms</h3>
                  <p className="text-slate-400 max-w-sm">There are no public rooms available right now. Be the first to create one and invite your friends!</p>
                </motion.div>
              )}
            </motion.div>
          ) : (
            <motion.div
              key="friends-view"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-white">Your Friends</h2>
                <button
                  onClick={() => setShowAddFriend(!showAddFriend)}
                  className="flex items-center gap-2 px-4 py-2 rounded-lg bg-gradient-to-r from-blue-500 to-indigo-600 hover:shadow-lg hover:shadow-blue-500/50 transition-all active:scale-95"
                >
                  <UserPlus size={20} />
                  <span className="hidden sm:inline">Add Friend</span>
                </button>
              </div>

              {/* Add Friend Form */}
              <AnimatePresence>
                {showAddFriend && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="overflow-hidden mb-6"
                  >
                    <div className="p-5 rounded-xl bg-slate-800/80 border border-slate-700 backdrop-blur-sm">
                      <h3 className="text-lg font-semibold mb-4 text-slate-200">Add a New Friend</h3>
                      <div className="flex flex-col sm:flex-row gap-3">
                        <div className="relative flex-1">
                          <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                          <input
                            type="text"
                            value={newFriendUsername}
                            onChange={e => setNewFriendUsername(e.target.value)}
                            placeholder="Enter username..."
                            className="w-full pl-10 pr-4 py-3 rounded-lg bg-slate-900 border border-slate-600 focus:border-blue-400 focus:outline-none focus:ring-1 focus:ring-blue-400 text-white placeholder-slate-400"
                            onKeyPress={e => {
                              if (e.key === 'Enter') handleAddFriend();
                            }}
                          />
                        </div>
                        <button
                          onClick={handleAddFriend}
                          className="px-6 py-3 rounded-lg bg-blue-500 hover:bg-blue-600 text-white font-semibold transition-colors shadow-lg shadow-blue-500/20"
                        >
                          Send Request
                        </button>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Friends List */}
              <div className="bg-slate-800/50 rounded-2xl border border-slate-700 overflow-hidden">
                {friends.length > 0 ? (
                  <ul className="divide-y divide-slate-700/50">
                    {friends.map((friend, index) => (
                      <motion.li
                        key={friend.id}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.05 }}
                        className="flex items-center justify-between p-4 hover:bg-slate-800/80 transition-colors"
                      >
                        <div className="flex items-center gap-4">
                          {/* Avatar Placeholder */}
                          <div className="relative">
                            <div className="w-12 h-12 rounded-full bg-slate-700 flex items-center justify-center text-lg font-bold text-slate-300">
                              {friend.username.charAt(0).toUpperCase()}
                            </div>
                            {/* Status Indicator */}
                            <div
                              className={cn(
                                "absolute bottom-0 right-0 w-3.5 h-3.5 rounded-full border-2 border-slate-800",
                                friendStatusColors[friend.status]
                              )}
                              title={`Status: ${friend.status}`}
                            />
                          </div>

                          <div>
                            <h4 className="font-semibold text-slate-200 text-lg">{friend.username}</h4>
                            <p className="text-sm text-slate-400 capitalize">{friend.status}</p>
                          </div>
                        </div>

                        {/* Actions */}
                        <div className="flex items-center gap-2">
                          {friend.status === 'online' && (
                            <button
                              onClick={() => handleChallenge(friend)}
                              className="flex items-center gap-2 px-4 py-2 rounded-lg bg-indigo-500/20 text-indigo-300 hover:bg-indigo-500 hover:text-white transition-all font-medium text-sm"
                            >
                              <Gamepad2 size={16} />
                              <span className="hidden sm:inline">Challenge</span>
                            </button>
                          )}
                        </div>
                      </motion.li>
                    ))}
                  </ul>
                ) : (
                  <div className="p-8 text-center">
                    <Users className="w-12 h-12 text-slate-600 mx-auto mb-4" />
                    <p className="text-slate-400">You haven't added any friends yet.</p>
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}
