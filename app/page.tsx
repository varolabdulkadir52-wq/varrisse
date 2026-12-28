'use client';
import React, { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { useGameStore } from '@/lib/store';

type Mode = 'login' | 'register';

export default function AuthPage() {
  const [mode, setMode] = useState<Mode>('login');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [birthDate, setBirthDate] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [mounted, setMounted] = useState(false);
  const { profile } = useGameStore();

  useEffect(() => { setMounted(true); }, []);
  useEffect(() => { if (mounted && profile) window.location.href = '/game'; }, [mounted, profile]);

  const handleRegister = async () => {
    setError('');
    if (!username.trim() || username.length < 3) return setError('Kullanıcı adı en az 3 karakter olmalı');
    if (!/^[a-zA-Z0-9_]+$/.test(username)) return setError('Sadece harf, rakam ve _ kullanılabilir');
    if (!password || password.length < 6) return setError('Şifre en az 6 karakter olmalı');
    if (!birthDate) return setError('Doğum tarihi gerekli');

    const age = (Date.now() - new Date(birthDate).getTime()) / (1000 * 60 * 60 * 24 * 365);
    if (age < 13) return setError('13 yaşından küçükler kayıt olamaz');

    setLoading(true);
    // Önce username'in alınıp alınmadığını kontrol et
    const { data: existing } = await supabase.from('profiles').select('id').eq('username', username.toLowerCase()).maybeSingle();
    if (existing) { setError('Bu kullanıcı adı alınmış'); setLoading(false); return; }

    const email = `${username.toLowerCase()}.${Date.now()}@varrisse-game.com`;
    const { error: err } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { username: username.toLowerCase(), birth_date: birthDate, auth_email: email } },
    });
    if (err) { setError(err.message.includes('already registered') ? 'Bu kullanıcı adı alınmış' : err.message); setLoading(false); return; }
    window.location.href = '/game';
  };

  const handleLogin = async () => {
    setError('');
    if (!username.trim()) return setError('Kullanıcı adı gir');
    if (!password) return setError('Şifre gir');
    setLoading(true);

    // profiles tablosundan auth_email'i bul
    const { data: prof } = await supabase
      .from('profiles')
      .select('auth_email')
      .eq('username', username.toLowerCase())
      .maybeSingle();

    if (!prof?.auth_email) { setError('Kullanıcı bulunamadı'); setLoading(false); return; }

    const { error: err } = await supabase.auth.signInWithPassword({ email: prof.auth_email, password });
    if (err) { setError('Kullanıcı adı veya şifre hatalı'); setLoading(false); return; }
    window.location.href = '/game';
  };

  if (!mounted) return null;

  const S = styles;

  return (
    <div style={S.page}>
      {/* BG particles */}
      {[...Array(20)].map((_, i) => (
        <div key={i} style={{ position:'absolute', borderRadius:'50%', pointerEvents:'none',
          width: 2+Math.random()*5, height: 2+Math.random()*5,
          top: `${Math.random()*100}%`, left: `${Math.random()*100}%`,
          background: `hsl(${270+Math.random()*60},80%,70%)`,
          opacity: 0.15+Math.random()*0.4,
          animation: `float ${3+Math.random()*4}s ease-in-out infinite`,
          animationDelay: `${Math.random()*4}s`,
        }} />
      ))}

      <div style={S.card} className="fade-in">
        {/* Logo */}
        <div style={{ textAlign:'center', marginBottom:24 }}>
          <div style={{ fontSize:48, marginBottom:6 }}>🌟</div>
          <h1 style={{ fontSize:32, fontWeight:900, background:'linear-gradient(135deg,#E0BBFF,#9F67FF)', WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent', letterSpacing:-1 }}>
            VarRisse
          </h1>
          <p style={{ color:'var(--text3)', fontSize:12, marginTop:4 }}>2D Sosyal Sohbet Dünyası</p>
        </div>

        {/* Tabs */}
        <div style={S.tabs}>
          <button onClick={() => { setMode('login'); setError(''); }} style={{ ...S.tab, ...(mode==='login' ? S.tabActive : {}) }}>Giriş Yap</button>
          <button onClick={() => { setMode('register'); setError(''); }} style={{ ...S.tab, ...(mode==='register' ? S.tabActive : {}) }}>Kayıt Ol</button>
        </div>

        {/* Form */}
        <div style={{ display:'flex', flexDirection:'column', gap:12 }}>
          <input style={S.input} placeholder="Kullanıcı adı" value={username} onChange={e => { setUsername(e.target.value); setError(''); }} maxLength={16} autoComplete="username" />

          {mode === 'register' && (
            <input style={S.input} type="date" placeholder="Doğum tarihi" value={birthDate} onChange={e => { setBirthDate(e.target.value); setError(''); }} max={new Date().toISOString().split('T')[0]} />
          )}

          <input style={S.input} type="password" placeholder="Şifre" value={password} onChange={e => { setPassword(e.target.value); setError(''); }} onKeyDown={e => e.key === 'Enter' && (mode === 'login' ? handleLogin() : handleRegister())} maxLength={32} autoComplete={mode === 'login' ? 'current-password' : 'new-password'} />

          {error && <p style={{ color:'#FC8181', fontSize:12, textAlign:'center' }}>{error}</p>}

          <button
            onClick={mode === 'login' ? handleLogin : handleRegister}
            disabled={loading}
            style={S.btn}
          >
            {loading ? '⏳ Lütfen bekle...' : mode === 'login' ? '🚀 Giriş Yap' : '✨ Hesap Oluştur'}
          </button>
        </div>

        <p style={{ color:'var(--text3)', fontSize:11, textAlign:'center', marginTop:16 }}>
          {mode === 'login' ? 'Hesabın yok mu? ' : 'Zaten hesabın var mı? '}
          <button onClick={() => { setMode(mode === 'login' ? 'register' : 'login'); setError(''); }}
            style={{ background:'none', border:'none', color:'#9F67FF', cursor:'pointer', fontSize:11 }}>
            {mode === 'login' ? 'Kayıt ol' : 'Giriş yap'}
          </button>
        </p>
      </div>
    </div>
  );
}

const styles = {
  page: { height:'100dvh', display:'flex', alignItems:'center', justifyContent:'center', background:'linear-gradient(180deg,#0d0118 0%,#150825 100%)', padding:20, position:'relative' as const, overflow:'hidden' },
  card: { width:'100%', maxWidth:380, background:'rgba(255,255,255,0.05)', border:'1px solid rgba(255,255,255,0.1)', borderRadius:24, padding:'28px 24px', backdropFilter:'blur(20px)', boxShadow:'0 20px 60px rgba(0,0,0,0.6)' },
  tabs: { display:'flex', background:'rgba(255,255,255,0.05)', borderRadius:12, padding:3, marginBottom:20, gap:3 },
  tab: { flex:1, padding:'9px', borderRadius:10, background:'none', border:'none', color:'var(--text2)', cursor:'pointer', fontSize:13, fontWeight:500 },
  tabActive: { background:'linear-gradient(135deg,#7C3AED,#9F67FF)', color:'#fff', fontWeight:700 },
  input: { padding:'12px 14px', borderRadius:12, background:'rgba(255,255,255,0.08)', border:'1px solid rgba(255,255,255,0.12)', color:'#fff', fontSize:14, outline:'none', width:'100%' } as React.CSSProperties,
  btn: { padding:'13px', borderRadius:12, background:'linear-gradient(135deg,#7C3AED,#9F67FF)', border:'none', color:'#fff', fontSize:15, fontWeight:700, cursor:'pointer', boxShadow:'0 4px 20px rgba(124,58,237,0.4)', width:'100%' } as React.CSSProperties,
};
