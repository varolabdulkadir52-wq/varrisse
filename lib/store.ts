'use client';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Profile, Room, ChatMessage, RoomPlayer } from './supabase';

type GameStore = {
  // Auth
  profile: Profile | null;
  setProfile: (p: Profile | null) => void;
  updateProfile: (p: Partial<Profile>) => void;

  // Current room
  currentRoom: Room | null;
  setCurrentRoom: (r: Room | null) => void;

  // Room players
  roomPlayers: RoomPlayer[];
  setRoomPlayers: (p: RoomPlayer[]) => void;
  upsertRoomPlayer: (p: RoomPlayer) => void;
  removeRoomPlayer: (userId: string) => void;

  // Chat
  messages: ChatMessage[];
  addMessage: (m: ChatMessage) => void;
  clearMessages: () => void;

  // UI
  activeTab: 'rooms' | 'room' | 'editor' | 'profile' | 'market' | 'ideas' | 'admin';
  setActiveTab: (t: GameStore['activeTab']) => void;
  viewingProfileId: string | null;
  setViewingProfileId: (id: string | null) => void;
};

export const useGameStore = create<GameStore>()(
  persist(
    (set) => ({
      profile: null,
      setProfile: (p) => set({ profile: p }),
      updateProfile: (p) => set((s) => ({ profile: s.profile ? { ...s.profile, ...p } : null })),

      currentRoom: null,
      setCurrentRoom: (r) => set({ currentRoom: r, messages: [] }),

      roomPlayers: [],
      setRoomPlayers: (p) => set({ roomPlayers: p }),
      upsertRoomPlayer: (p) =>
        set((s) => ({
          roomPlayers: s.roomPlayers.some((x) => x.user_id === p.user_id)
            ? s.roomPlayers.map((x) => (x.user_id === p.user_id ? p : x))
            : [...s.roomPlayers, p],
        })),
      removeRoomPlayer: (userId) =>
        set((s) => ({ roomPlayers: s.roomPlayers.filter((x) => x.user_id !== userId) })),

      messages: [],
      addMessage: (m) => set((s) => ({ messages: [...s.messages.slice(-99), m] })),
      clearMessages: () => set({ messages: [] }),

      activeTab: 'rooms',
      setActiveTab: (t) => set({ activeTab: t }),
      viewingProfileId: null,
      setViewingProfileId: (id) => set({ viewingProfileId: id, activeTab: id ? 'profile' : 'rooms' }),
    }),
    {
      name: 'varrisse-v2',
      partialize: (s) => ({ profile: s.profile }),
    }
  )
);
