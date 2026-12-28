'use client';
import React, { useEffect, useRef, useCallback } from 'react';
import { supabase } from '@/lib/supabase';
import { useGameStore } from '@/lib/store';
import Avatar2D from './Avatar2D';
import ChatBox from './ChatBox';
import type { Player } from '@/lib/supabase';

interface RoomProps {
  onOpenEditor: () => void;
  onLeave: () => void;
}

const BG_THEMES: Record<string, { bg: string; floor: string; accent: string; label: string }> = {
  purple_lounge: {
    bg: 'linear-gradient(180deg, #1a0a2e 0%, #2d1b4e 60%, #1a0f2e 100%)',
    floor: 'rgba(100,50,200,0.15)',
    accent: '#7C3AED',
    label: 'Mor Lounge',
  },
  beach: {
    bg: 'linear-gradient(180deg, #87CEEB 0%, #98D8E8 50%, #F4A460 80%, #DEB887 100%)',
    floor: 'rgba(222,184,135,0.4)',
    accent: '#FF8C00',
    label: 'Plaj',
  },
  forest: {
    bg: 'linear-gradient(180deg, #1a2a1a 0%, #2d4a2d 50%, #1a3a1a 100%)',
    floor: 'rgba(50,100,50,0.3)',
    accent: '#228B22',
    label: 'Orman',
  },
  city: {
    bg: 'linear-gradient(180deg, #0a0a1a 0%, #1a1a3a 50%, #2a2a4a 100%)',
    floor: 'rgba(50,50,100,0.3)',
    accent: '#4169E1',
    label: 'Şehir',
  },
  cafe: {
    bg: 'linear-gradient(180deg, #2a1a0a 0%, #3d2b1a 50%, #2a1a0a 100%)',
    floor: 'rgba(100,70,30,0.3)',
    accent: '#D2691E',
    label: 'Kafe',
  },
};

export default function Room({ onOpenEditor, onLeave }: RoomProps) {
  const { currentRoom, players, updatePlayer, removePlayer, setPlayers, playerId, username, avatar, myX, myY, setMyPosition } = useGameStore();
  const channelRef = useRef<ReturnType<typeof supabase.channel> | null>(null);
  const positionRef = useRef({ x: myX, y: myY });
  const roomRef = useRef<HTMLDivElement>(null);

  const theme = BG_THEMES[currentRoom?.bg_theme ?? 'purple_lounge'] ?? BG_THEMES.purple_lounge;

  // Join room: broadcast presence
  const joinRoom = useCallback(async () => {
    if (!currentRoom || !playerId) return;

    const myPlayer: Player = {
      id: playerId,
      username: username!,
      avatar,
      x: myX,
      y: myY,
      room_id: currentRoom.id,
    };

    // Upsert player in DB
    await supabase.from('players').upsert(myPlayer);

    // Load all players in room
    const { data } = await supabase.from('players').select('*').eq('room_id', currentRoom.id);
    if (data) setPlayers(data as Player[]);

    // Subscribe realtime
    const channel = supabase
      .channel(`room:${currentRoom.id}`)
      .on('broadcast', { event: 'player_move' }, ({ payload }) => {
        if (payload.id !== playerId) updatePlayer(payload as Player);
      })
      .on('broadcast', { event: 'player_leave' }, ({ payload }) => {
        removePlayer(payload.id);
      })
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'players', filter: `room_id=eq.${currentRoom.id}` },
        ({ new: p }) => updatePlayer(p as Player)
      )
      .on(
        'postgres_changes',
        { event: 'UPDATE', schema: 'public', table: 'players', filter: `room_id=eq.${currentRoom.id}` },
        ({ new: p }) => updatePlayer(p as Player)
      )
      .on(
        'postgres_changes',
        { event: 'DELETE', schema: 'public', table: 'players', filter: `room_id=eq.${currentRoom.id}` },
        ({ old: p }) => removePlayer((p as Player).id)
      )
      .subscribe();

    channelRef.current = channel;
  }, [currentRoom, playerId]);

  useEffect(() => {
    joinRoom();
    return () => {
      leaveRoom();
    };
  }, [currentRoom?.id]);

  const leaveRoom = async () => {
    if (!currentRoom || !playerId) return;
    channelRef.current?.send({ type: 'broadcast', event: 'player_leave', payload: { id: playerId } });
    await supabase.from('players').delete().eq('id', playerId);
    if (channelRef.current) supabase.removeChannel(channelRef.current);
  };

  // Move avatar on tap/click
  const handleRoomTap = useCallback(async (e: React.MouseEvent | React.TouchEvent) => {
    if (!roomRef.current || !currentRoom || !playerId) return;
    const rect = roomRef.current.getBoundingClientRect();

    let clientX: number, clientY: number;
    if ('touches' in e) {
      clientX = e.touches[0]?.clientX ?? e.changedTouches[0].clientX;
      clientY = e.touches[0]?.clientY ?? e.changedTouches[0].clientY;
    } else {
      clientX = e.clientX;
      clientY = e.clientY;
    }

    const x = ((clientX - rect.left) / rect.width) * 100;
    const y = ((clientY - rect.top) / rect.height) * 100;

    // Clamp to walkable area (ground level)
    const clampedX = Math.max(5, Math.min(90, x));
    const clampedY = Math.max(55, Math.min(85, y));

    setMyPosition(clampedX, clampedY);
    positionRef.current = { x: clampedX, y: clampedY };

    const updatedPlayer: Player = {
      id: playerId,
      username: username!,
      avatar,
      x: clampedX,
      y: clampedY,
      room_id: currentRoom.id,
    };

    // Broadcast position to others
    channelRef.current?.send({
      type: 'broadcast',
      event: 'player_move',
      payload: updatedPlayer,
    });

    // Persist to DB (throttled by nature of user action)
    await supabase.from('players').upsert(updatedPlayer);
  }, [currentRoom, playerId, username, avatar]);

  if (!currentRoom) return null;

  return (
    <div
      style={{
        position: 'relative',
        width: '100%',
        height: '100%',
        background: theme.bg,
        overflow: 'hidden',
      }}
    >
      {/* Top bar */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '10px 16px',
          background: 'rgba(0,0,0,0.3)',
          backdropFilter: 'blur(8px)',
          zIndex: 10,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <button
            onClick={() => { leaveRoom(); onLeave(); }}
            style={{ background: 'none', border: 'none', color: 'rgba(255,255,255,0.7)', cursor: 'pointer', fontSize: 20 }}
            aria-label="Çıkış"
          >
            ←
          </button>
          <span style={{ color: '#E0BBFF', fontWeight: 600, fontSize: 15 }}>{currentRoom.name}</span>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <span style={{ color: 'rgba(255,255,255,0.5)', fontSize: 12, alignSelf: 'center' }}>
            👥 {players.length}
          </span>
          <button
            onClick={onOpenEditor}
            style={{
              padding: '6px 14px',
              borderRadius: 20,
              background: 'rgba(124,58,237,0.5)',
              border: '1px solid rgba(159,103,255,0.4)',
              color: '#E0BBFF',
              cursor: 'pointer',
              fontSize: 13,
            }}
          >
            ✏️ Avatar
          </button>
        </div>
      </div>

      {/* Room scene - clickable area */}
      <div
        ref={roomRef}
        onClick={handleRoomTap}
        style={{
          position: 'absolute',
          inset: 0,
          cursor: 'crosshair',
        }}
      >
        {/* Decorative background elements */}
        <RoomDecorations theme={currentRoom.bg_theme} />

        {/* Floor */}
        <div
          style={{
            position: 'absolute',
            bottom: '15%',
            left: 0,
            right: 0,
            height: '30%',
            background: theme.floor,
            borderTop: `2px solid ${theme.accent}22`,
          }}
        />

        {/* Players */}
        {players.map((player) => (
          <div
            key={player.id}
            style={{
              position: 'absolute',
              left: `${player.x}%`,
              top: `${player.y}%`,
              transform: 'translate(-50%, -100%)',
              transition: 'left 0.3s ease, top 0.3s ease',
              zIndex: Math.round(player.y),
              pointerEvents: 'none',
            }}
          >
            <Avatar2D
              config={player.avatar}
              size={70}
              username={player.username}
              showName
              isMe={player.id === playerId}
            />
          </div>
        ))}
      </div>

      {/* Chat */}
      <ChatBox roomId={currentRoom.id} />
    </div>
  );
}

function RoomDecorations({ theme }: { theme: string }) {
  if (theme === 'beach') {
    return (
      <>
        {/* Sun */}
        <div style={{ position: 'absolute', top: 60, right: 60, width: 50, height: 50, background: '#FFD700', borderRadius: '50%', boxShadow: '0 0 30px #FFD700' }} />
        {/* Waves */}
        <svg style={{ position: 'absolute', bottom: '14%', width: '100%' }} height="30" viewBox="0 0 400 30">
          <path d="M0,15 Q50,0 100,15 Q150,30 200,15 Q250,0 300,15 Q350,30 400,15" fill="none" stroke="rgba(135,206,235,0.5)" strokeWidth="3" />
        </svg>
      </>
    );
  }
  if (theme === 'city') {
    return (
      <>
        {/* Buildings */}
        {[20, 50, 70, 85, 10].map((x, i) => (
          <div key={i} style={{
            position: 'absolute',
            bottom: '28%',
            left: `${x}%`,
            width: 40,
            height: [80, 120, 60, 100, 70][i],
            background: `rgba(30,30,80,${0.6 + i * 0.08})`,
            border: '1px solid rgba(100,100,200,0.3)',
          }}>
            {/* Windows */}
            {[0, 1, 2].map((r) => (
              <div key={r} style={{ display: 'flex', gap: 4, padding: 4, justifyContent: 'center' }}>
                {[0, 1].map((c) => (
                  <div key={c} style={{ width: 6, height: 6, background: Math.random() > 0.4 ? '#FFE066' : 'rgba(255,255,255,0.1)', borderRadius: 1 }} />
                ))}
              </div>
            ))}
          </div>
        ))}
        {/* Stars */}
        {Array.from({ length: 20 }).map((_, i) => (
          <div key={i} style={{
            position: 'absolute',
            top: `${Math.random() * 40}%`,
            left: `${Math.random() * 100}%`,
            width: 2,
            height: 2,
            background: '#fff',
            borderRadius: '50%',
            opacity: 0.6 + Math.random() * 0.4,
          }} />
        ))}
      </>
    );
  }
  if (theme === 'forest') {
    return (
      <>
        {[10, 25, 70, 85, 50].map((x, i) => (
          <div key={i} style={{ position: 'absolute', bottom: '28%', left: `${x}%` }}>
            <svg width="60" height="100" viewBox="0 0 60 100">
              <rect x="22" y="70" width="16" height="30" fill="#5D3A1A" />
              <polygon points="30,0 60,70 0,70" fill={`hsl(${130 + i * 10},50%,${25 + i * 3}%)`} />
              <polygon points="30,20 55,75 5,75" fill={`hsl(${135 + i * 10},55%,${30 + i * 3}%)`} />
            </svg>
          </div>
        ))}
      </>
    );
  }
  if (theme === 'cafe') {
    return (
      <>
        {/* Tables */}
        {[20, 65].map((x, i) => (
          <div key={i} style={{ position: 'absolute', bottom: '28%', left: `${x}%`, transform: 'translateX(-50%)' }}>
            <svg width="80" height="50" viewBox="0 0 80 50">
              <ellipse cx="40" cy="15" rx="35" ry="10" fill="#8B4513" opacity="0.8" />
              <rect x="17" y="20" width="6" height="30" rx="2" fill="#6B3410" />
              <rect x="57" y="20" width="6" height="30" rx="2" fill="#6B3410" />
              {/* Cup */}
              <rect x="32" y="5" width="12" height="10" rx="2" fill="#fff" opacity="0.9" />
            </svg>
          </div>
        ))}
      </>
    );
  }
  // Default: purple lounge
  return (
    <>
      {/* Floating particles */}
      {Array.from({ length: 15 }).map((_, i) => (
        <div
          key={i}
          style={{
            position: 'absolute',
            top: `${10 + Math.random() * 60}%`,
            left: `${Math.random() * 100}%`,
            width: 3 + Math.random() * 4,
            height: 3 + Math.random() * 4,
            background: `hsl(${270 + Math.random() * 60},80%,70%)`,
            borderRadius: '50%',
            opacity: 0.3 + Math.random() * 0.4,
            animation: `float ${3 + Math.random() * 4}s ease-in-out infinite`,
          }}
        />
      ))}
      {/* Neon lines */}
      <div style={{ position: 'absolute', top: '20%', left: 0, right: 0, height: 1, background: 'linear-gradient(90deg, transparent, rgba(159,103,255,0.3), transparent)' }} />
      <div style={{ position: 'absolute', top: '50%', left: 0, right: 0, height: 1, background: 'linear-gradient(90deg, transparent, rgba(159,103,255,0.2), transparent)' }} />
    </>
  );
}
