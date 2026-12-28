import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  realtime: { params: { eventsPerSecond: 10 } },
  auth: { persistSession: true, autoRefreshToken: true },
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

export type Profile = {
  id: string;
  username: string;
  display_name: string;
  bio: string;
  avatar_config: AvatarConfig;
  avatar_url: string;
  birth_date: string;
  coins: number;
  diamonds: number;
  current_room_id: string | null;
  is_online: boolean;
  is_admin: boolean;
  instagram: string;
  created_at: string;
};

export type Room = {
  id: string;
  name: string;
  description: string;
  player_count: number;
  max_players: number;
  bg_theme: string;
  is_private: boolean;
};

export type RoomPlayer = {
  id: string;
  user_id: string;
  room_id: string;
  x: number;
  y: number;
  profile?: Profile;
};

export type ChatMessage = {
  id: string;
  user_id: string;
  username: string;
  content: string;
  room_id: string;
  created_at: string;
};

export type Item = {
  id: string;
  name: string;
  description: string;
  category: string;
  rarity: 'common' | 'rare' | 'epic' | 'legendary';
  price_coins: number;
  price_diamonds: number;
  image_url: string;
  config_key: string;
  config_value: string;
  color: string;
  is_active: boolean;
};

export type Idea = {
  id: string;
  user_id: string;
  username: string;
  title: string;
  description: string;
  category: string;
  image_url: string;
  status: 'pending' | 'approved' | 'rejected';
  votes: number;
  admin_note: string;
  created_at: string;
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

export const RARITY_COLORS = {
  common: '#9CA3AF',
  rare: '#3B82F6',
  epic: '#8B5CF6',
  legendary: '#F59E0B',
};

export const RARITY_LABELS = {
  common: 'Yaygın',
  rare: 'Nadir',
  epic: 'Epik',
  legendary: '✨ Efsane',
};
