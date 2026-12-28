'use client';
import React, { useState, useEffect } from 'react';
import { useGameStore } from '@/lib/store';
import { DEFAULT_AVATAR } from '@/lib/supabase';
import Avatar2D from '@/components/Avatar2D';

export default function LoginPage() {
  const { playerId, setPlayer } = useGameStore();
  const [username, setUsername] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (mounted && playerId) {
      window.location.href = '/game';
    }
  }, [mounted, playerId]);

  const handleJoin = () => {
    const name = username.trim();
    if (!name) { setError('Kullanıcı adı gir'); return; }
    if (name.length < 2) { setError('En az 2 karakter'); return; }
    if (name.length > 16) { setError('En fazla 16 karakter'); return; }
    if (!/^[a-zA-ZığüşöçİĞÜŞÖÇ0-9_]+$/.test(name)) {
      setError('Sadece harf, rakam ve _ kullanabilirsin');
      return;
    }
    setLoading(true);
    const id = `player_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
    setPlayer(id, name);
    window.location.href = '/game';
  };

  if (!mounted) return null;

  return (
    <div
      style={{
        height: '100dvh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'linear-gradient(180deg, #1a0a2e 0%, #0d0520 100%)',
        padding: '20px',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {/* Background particles */}
      {Array.from({ length: 20 }).map((_, i) => (
        <div
          key={i}
          style={{
            position: 'absolute',
            top: `${Math.random() * 100}%`,
            left: `${Math.random() * 100}%`,
            width: 2 + Math.random() * 4,
            height: 2 + Math.random() * 4,
            background: `hsl(${270 + Math.random() * 60},80%,70%)`,
            borderRadius: '50%',
            opacity: 0.2 + Math.random() * 0.5,
            pointerEvents: 'none',
          }}
        />
      ))}

      {/* Card */}
      <div
        style={{
          width: '100%',
          maxWidth: 380,
          background: 'rgba(255,255,255,0.05)',
          border: '1px solid rgba(255,255,255,0.1)',
          borderRadius: 24,
          padding: '32px 28px',
          backdropFilter: 'blur(20px)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 20,
          boxShadow: '0 20px 60px rgba(0,0,0,0.5)',
        }}
      >
        {/* Logo */}
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: 48, marginBottom: 4 }}>🌟</div>
          <h1
            style={{
              fontSize: 36,
              fontWeight: 900,
              background: 'linear-gradient(135deg, #E0BBFF, #9F67FF)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              letterSpacing: -1,
              marginBottom: 4,
            }}
          >
            VarRisse
          </h1>
          <p style={{ color: 'rgba(255,255,255,0.4)', fontSize: 13 }}>
            2D Sosyal Sohbet Dünyası
          </p>
        </div>

        {/* Avatar preview */}
        <Avatar2D config={DEFAULT_AVATAR} size={90} />

        {/* Username input */}
        <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 8 }}>
          <label style={{ color: 'rgba(255,255,255,0.6)', fontSize: 13 }}>Kullanıcı Adı</label>
          <input
            type="text"
            value={username}
            onChange={(e) => { setUsername(e.target.value); setError(''); }}
            onKeyDown={(e) => e.key === 'Enter' && handleJoin()}
            placeholder="Adını gir..."
            maxLength={16}
            autoComplete="off"
            style={{
              padding: '14px 16px',
              borderRadius: 14,
              background: 'rgba(255,255,255,0.08)',
              border: error ? '1px solid #EF4444' : '1px solid rgba(255,255,255,0.15)',
              color: '#fff',
              fontSize: 16,
              outline: 'none',
              width: '100%',
            }}
          />
          {error && <p style={{ color: '#FC8181', fontSize: 12, marginTop: -4 }}>{error}</p>}
        </div>

        {/* Join button */}
        <button
          onClick={handleJoin}
          disabled={loading}
          style={{
            width: '100%',
            padding: '15px',
            borderRadius: 14,
            background: loading ? 'rgba(255,255,255,0.1)' : 'linear-gradient(135deg, #7C3AED, #9F67FF)',
            border: 'none',
            color: '#fff',
            fontSize: 16,
            fontWeight: 700,
            cursor: loading ? 'wait' : 'pointer',
            boxShadow: loading ? 'none' : '0 4px 20px rgba(124,58,237,0.5)',
            transition: 'all 0.2s',
          }}
        >
          {loading ? '⏳ Giriş yapılıyor...' : '🚀 Dünyaya Gir'}
        </button>

        <p style={{ color: 'rgba(255,255,255,0.2)', fontSize: 11, textAlign: 'center' }}>
          Kayıt gerekmez · Ücretsiz · Online
        </p>
      </div>
    </div>
  );
}
