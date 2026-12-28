'use client';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { AvatarConfig, Player, ChatMessage, Room } from './supabase';
import { DEFAULT_AVATAR } from './supabase';

type GameStore = {
  // Auth
  playerId: string | null;
  username: string | null;
  setPlayer: (id: string, username: string) => void;
  logout: () => void;

  // Avatar
  avatar: AvatarConfig;
  setAvatar: (avatar: AvatarConfig) => void;

  // Room
  currentRoom: Room | null;
  setCurrentRoom: (room: Room | null) => void;

  // Players in room
  players: Player[];
  setPlayers: (players: Player[]) => void;
  updatePlayer: (player: Player) => void;
  removePlayer: (id: string) => void;

  // Chat
  messages: ChatMessage[];
  addMessage: (msg: ChatMessage) => void;
  clearMessages: () => void;

  // My position
  myX: number;
  myY: number;
  setMyPosition: (x: number, y: number) => void;
};

export const useGameStore = create<GameStore>()(
  persist(
    (set) => ({
      playerId: null,
      username: null,
      setPlayer: (id, username) => set({ playerId: id, username }),
      logout: () => set({ playerId: null, username: null, currentRoom: null }),

      avatar: DEFAULT_AVATAR,
      setAvatar: (avatar) => set({ avatar }),

      currentRoom: null,
      setCurrentRoom: (room) => set({ currentRoom: room, messages: [] }),

      players: [],
      setPlayers: (players) => set({ players }),
      updatePlayer: (player) =>
        set((state) => ({
          players: state.players.some((p) => p.id === player.id)
            ? state.players.map((p) => (p.id === player.id ? player : p))
            : [...state.players, player],
        })),
      removePlayer: (id) =>
        set((state) => ({ players: state.players.filter((p) => p.id !== id) })),

      messages: [],
      addMessage: (msg) =>
        set((state) => ({
          messages: [...state.messages.slice(-99), msg],
        })),
      clearMessages: () => set({ messages: [] }),

      myX: 50,
      myY: 70,
      setMyPosition: (x, y) => set({ myX: x, myY: y }),
    }),
    {
      name: 'varrisse-storage',
      partialize: (state) => ({
        playerId: state.playerId,
        username: state.username,
        avatar: state.avatar,
      }),
    }
  )
);
