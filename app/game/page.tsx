'use client';
import React, { useState, useEffect } from 'react';
import { useGameStore } from '@/lib/store';
import RoomList from '@/components/RoomList';
import Room from '@/components/Room';
import AvatarEditor from '@/components/AvatarEditor';
import { supabase } from '@/lib/supabase';
import type { Room as RoomType } from '@/lib/supabase';

type View = 'rooms' | 'room' | 'editor';

export default function GamePage() {
  const { playerId, username, avatar, setAvatar, setCurrentRoom, currentRoom, logout } = useGameStore();
  const [view, setView] = useState<View>('rooms');
  const [mounted, setMounted] = useState(false);
  const [localAvatar, setLocalAvatar] = useState(avatar);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (mounted && !playerId) {
      window.location.href = '/';
    }
  }, [mounted, playerId]);

  useEffect(() => {
    setLocalAvatar(avatar);
  }, [avatar]);

  const handleJoinRoom = (room: RoomType) => {
    setCurrentRoom(room);
    setView('room');
  };

  const handleLeaveRoom = () => {
    setCurrentRoom(null);
    setView('rooms');
  };

  const handleSaveAvatar = async () => {
    setAvatar(localAvatar);
    // Update in DB if in a room
    if (playerId && currentRoom) {
      await supabase
        .from('players')
        .update({ avatar: localAvatar })
        .eq('id', playerId);
    }
    setView(currentRoom ? 'room' : 'rooms');
  };

  const handleLogout = () => {
    logout();
    window.location.href = '/';
  };

  if (!mounted || !playerId) return null;

  return (
    <div
      style={{
        width: '100vw',
        height: '100dvh',
        position: 'relative',
        overflow: 'hidden',
        background: '#1a0a2e',
      }}
    >
      {/* Views */}
      {view === 'rooms' && (
        <div style={{ height: '100%' }}>
          {/* Top bar */}
          <div
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              padding: '12px 16px',
              zIndex: 10,
              pointerEvents: 'none',
            }}
          >
            <div />
            <div style={{ display: 'flex', gap: 8, pointerEvents: 'all' }}>
              <button
                onClick={() => { setView('editor'); }}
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
              <button
                onClick={handleLogout}
                style={{
                  padding: '6px 12px',
                  borderRadius: 20,
                  background: 'rgba(255,255,255,0.08)',
                  border: '1px solid rgba(255,255,255,0.1)',
                  color: 'rgba(255,255,255,0.5)',
                  cursor: 'pointer',
                  fontSize: 13,
                }}
              >
                Çıkış
              </button>
            </div>
          </div>
          <RoomList onJoin={handleJoinRoom} />
        </div>
      )}

      {view === 'room' && currentRoom && (
        <Room
          onOpenEditor={() => setView('editor')}
          onLeave={handleLeaveRoom}
        />
      )}

      {view === 'editor' && (
        <div style={{ height: '100%' }}>
          <AvatarEditor
            config={localAvatar}
            onChange={setLocalAvatar}
            onSave={handleSaveAvatar}
            username={username!}
          />
        </div>
      )}
    </div>
  );
}
