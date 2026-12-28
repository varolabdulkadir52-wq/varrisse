import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  realtime: {
    params: {
      eventsPerSecond: 10,
    },
  },
});

export type AvatarConfig = {
  skinColor: string;
  hairStyle: string;
  hairColor: string;
  topStyle: string;
  topColor: string;
  bottomStyle: string;
  bottomColor: string;
  eyeColor: string;
  accessory: string;
};

export type Player = {
  id: string;
  username: string;
  avatar: AvatarConfig;
  x: number;
  y: number;
  room_id: string;
};

export type ChatMessage = {
  id: string;
  player_id: string;
  username: string;
  content: string;
  room_id: string;
  created_at: string;
};

export type Room = {
  id: string;
  name: string;
  description: string;
  player_count: number;
  max_players: number;
  bg_theme: string;
};

export const DEFAULT_AVATAR: AvatarConfig = {
  skinColor: '#F4C5A0',
  hairStyle: 'long',
  hairColor: '#3D1F00',
  topStyle: 'tshirt',
  topColor: '#7C3AED',
  bottomStyle: 'pants',
  bottomColor: '#1E40AF',
  eyeColor: '#3D1F00',
  accessory: 'none',
};
