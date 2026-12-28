'use client';
import React, { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { useGameStore } from '@/lib/store';
import type { Room } from '@/lib/supabase';

interface RoomListProps {
  onJoin: (room: Room) => void;
}

const ROOM_ICONS: Record<string, string> = {
  purple_lounge: '🔮',
  beach: '🏖️',
  forest: '🌲',
  city: '🌆',
  cafe: '☕',
};

export default function RoomList({ onJoin }: RoomListProps) {
  const [rooms, setRooms] = useState<Room[]>([]);
  const [loading, setLoading] = useState(true);
  const { username, avatar } = useGameStore();

  useEffect(() => {
    loadRooms();
  }, []);

  const loadRooms = async () => {
    setLoading(true);
    const { data } = await supabase.from('rooms').select('*').order('player_count', { ascending: false });
    if (data) setRooms(data as Room[]);
    setLoading(false);
  };

  return (
    <div
      style={{
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        background: 'linear-gradient(180deg, #1a0a2e 0%, #0d0520 100%)',
      }}
    >
      {/* Header */}
      <div
        style={{
          padding: '20px 20px 12px',
          borderBottom: '1px solid rgba(255,255,255,0.08)',
          background: 'rgba(0,0,0,0.3)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 4 }}>
          <span style={{ fontSize: 24 }}>🌟</span>
          <h1 style={{ fontSize: 22, fontWeight: 800, color: '#E0BBFF', letterSpacing: -0.5 }}>VarRisse</h1>
        </div>
        <p style={{ color: 'rgba(255,255,255,0.4)', fontSize: 13 }}>
          Merhaba, <span style={{ color: '#B388FF', fontWeight: 600 }}>{username}</span>! Bir oda seç 👇
        </p>
      </div>

      {/* Room list */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '12px 16px', display: 'flex', flexDirection: 'column', gap: 10 }}>
        {loading ? (
          <div style={{ textAlign: 'center', color: 'rgba(255,255,255,0.3)', marginTop: 40 }}>
            <div style={{ fontSize: 32, marginBottom: 8 }}>⏳</div>
            Odalar yükleniyor...
          </div>
        ) : rooms.length === 0 ? (
          <div style={{ textAlign: 'center', color: 'rgba(255,255,255,0.3)', marginTop: 40 }}>
            <div style={{ fontSize: 32, marginBottom: 8 }}>🏚️</div>
            Henüz oda yok
          </div>
        ) : (
          rooms.map((room) => (
            <RoomCard key={room.id} room={room} onJoin={onJoin} />
          ))
        )}
      </div>

      {/* Refresh */}
      <div style={{ padding: '12px 16px 20px' }}>
        <button
          onClick={loadRooms}
          style={{
            width: '100%',
            padding: '12px',
            borderRadius: 14,
            background: 'rgba(255,255,255,0.08)',
            border: '1px solid rgba(255,255,255,0.1)',
            color: 'rgba(255,255,255,0.6)',
            cursor: 'pointer',
            fontSize: 14,
          }}
        >
          🔄 Yenile
        </button>
      </div>
    </div>
  );
}

function RoomCard({ room, onJoin }: { room: Room; onJoin: (r: Room) => void }) {
  const icon = ROOM_ICONS[room.bg_theme] ?? '🏠';
  const isFull = room.player_count >= room.max_players;
  const fillPercent = Math.min((room.player_count / room.max_players) * 100, 100);

  return (
    <div
      style={{
        background: 'rgba(255,255,255,0.05)',
        border: '1px solid rgba(255,255,255,0.1)',
        borderRadius: 16,
        padding: '14px 16px',
        display: 'flex',
        flexDirection: 'column',
        gap: 10,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
          <span style={{ fontSize: 28, lineHeight: 1 }}>{icon}</span>
          <div>
            <p style={{ color: '#E0BBFF', fontWeight: 700, fontSize: 15, marginBottom: 2 }}>{room.name}</p>
            <p style={{ color: 'rgba(255,255,255,0.4)', fontSize: 12 }}>{room.description}</p>
          </div>
        </div>
        <span style={{ color: 'rgba(255,255,255,0.4)', fontSize: 12, whiteSpace: 'nowrap' }}>
          {room.player_count}/{room.max_players}
        </span>
      </div>

      {/* Fill bar */}
      <div style={{ height: 4, background: 'rgba(255,255,255,0.1)', borderRadius: 4, overflow: 'hidden' }}>
        <div
          style={{
            width: `${fillPercent}%`,
            height: '100%',
            background: isFull ? '#EF4444' : 'linear-gradient(90deg, #7C3AED, #9F67FF)',
            borderRadius: 4,
            transition: 'width 0.3s',
          }}
        />
      </div>

      <button
        onClick={() => !isFull && onJoin(room)}
        disabled={isFull}
        style={{
          padding: '10px',
          borderRadius: 12,
          background: isFull ? 'rgba(255,255,255,0.05)' : 'linear-gradient(135deg, #7C3AED, #9F67FF)',
          border: isFull ? '1px solid rgba(255,255,255,0.1)' : 'none',
          color: isFull ? 'rgba(255,255,255,0.3)' : '#fff',
          cursor: isFull ? 'not-allowed' : 'pointer',
          fontSize: 14,
          fontWeight: 600,
        }}
      >
        {isFull ? '🔒 Dolu' : '🚪 Gir'}
      </button>
    </div>
  );
}
