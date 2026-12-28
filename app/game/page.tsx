'use client';
import React, { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { useGameStore } from '@/lib/store';
import RoomList from '@/components/RoomList';
import Room from '@/components/Room';
import AvatarEditor from '@/components/AvatarEditor';
import ProfilePage from '@/components/ProfilePage';
import Market from '@/components/Market';
import Ideas from '@/components/Ideas';
import AdminPanel from '@/components/AdminPanel';
import Avatar2D from '@/components/Avatar2D';
import type { Room as RoomType } from '@/lib/supabase';

type View = 'lobby' | 'room' | 'editor' | 'profile' | 'market' | 'ideas' | 'admin';

export default function GamePage() {
  const { profile, setProfile, currentRoom, setCurrentRoom } = useGameStore();
  const [view, setView] = useState<View>('lobby');
  const [mounted, setMounted] = useState(false);
  const [localAvatar, setLocalAvatar] = useState(profile?.avatar_config);
  const [viewProfileId, setViewProfileId] = useState<string | null>(null);

  useEffect(() => { setMounted(true); }, []);

  // Auth check + load profile
  useEffect(() => {
    if (!mounted) return;
    supabase.auth.getSession().then(async ({ data: { session } }) => {
      if (!session) { window.location.href = '/'; return; }
      const { data } = await supabase.from('profiles').select('*').eq('id', session.user.id).single();
      if (data) {
        setProfile(data as any);
        setLocalAvatar(data.avatar_config);
        // Set online
        await supabase.from('profiles').update({ is_online: true }).eq('id', session.user.id);
      }
    });
  }, [mounted]);

  // Set offline on unload
  useEffect(() => {
    const off = async () => {
      if (profile) await supabase.from('profiles').update({ is_online: false }).eq('id', profile.id);
    };
    window.addEventListener('beforeunload', off);
    return () => window.removeEventListener('beforeunload', off);
  }, [profile]);

  const joinRoom = (room: RoomType) => {
    setCurrentRoom(room);
    setView('room');
  };

  const saveAvatar = async () => {
    if (!profile || !localAvatar) return;
    await supabase.from('profiles').update({ avatar_config: localAvatar }).eq('id', profile.id);
    if (currentRoom) {
      await supabase.from('room_players').update({ }).eq('user_id', profile.id);
    }
    setProfile({ ...profile, avatar_config: localAvatar });
    setView(currentRoom ? 'room' : 'lobby');
  };

  const logout = async () => {
    if (profile) await supabase.from('profiles').update({ is_online: false }).eq('id', profile.id);
    await supabase.auth.signOut();
    window.location.href = '/';
  };

  if (!mounted || !profile) {
    return (
      <div style={{ height:'100dvh', display:'flex', alignItems:'center', justifyContent:'center', background:'#0d0118', flexDirection:'column', gap:12 }}>
        <div style={{ width:40, height:40, borderRadius:'50%', border:'3px solid #7C3AED', borderTopColor:'transparent', animation:'spin 0.8s linear infinite' }}/>
        <p style={{ color:'var(--text2)', fontSize:13 }}>Yükleniyor...</p>
      </div>
    );
  }

  return (
    <div style={{ width:'100vw', height:'100dvh', display:'flex', flexDirection:'column', background:'#0d0118', overflow:'hidden' }}>
      {/* Main content */}
      <div style={{ flex:1, overflow:'hidden', position:'relative' }}>

        {/* LOBBY */}
        {view === 'lobby' && (
          <div style={{ height:'100%', display:'flex', flexDirection:'column', background:'linear-gradient(180deg,#0d0118 0%,#150825 100%)' }}>
            {/* Top */}
            <div style={{ padding:'14px 16px 10px', borderBottom:'1px solid var(--border)', display:'flex', alignItems:'center', gap:10 }}>
              <div onClick={() => { setViewProfileId(profile.id); setView('profile'); }} style={{ cursor:'pointer', flexShrink:0 }}>
                {profile.avatar_url
                  ? <img src={profile.avatar_url} style={{ width:38, height:38, borderRadius:'50%', objectFit:'cover', border:'2px solid rgba(159,103,255,0.5)' }}/>
                  : <Avatar2D config={profile.avatar_config} size={36} isMe/>}
              </div>
              <div style={{ flex:1 }}>
                <p style={{ color:'#E0BBFF', fontWeight:700, fontSize:14, lineHeight:1 }}>{profile.display_name || profile.username}</p>
                <div style={{ display:'flex', gap:8, marginTop:3 }}>
                  <span style={{ fontSize:12, color:'#F59E0B', fontWeight:600 }}>🪙 {profile.coins.toLocaleString()}</span>
                  <span style={{ fontSize:12, color:'#38BDF8', fontWeight:600 }}>💎 {profile.diamonds}</span>
                </div>
              </div>
              <button onClick={logout} style={{ background:'none', border:'none', color:'var(--text3)', cursor:'pointer', fontSize:12 }}>Çıkış</button>
            </div>
            {/* Rooms header */}
            <div style={{ padding:'12px 16px 6px' }}>
              <h2 style={{ fontSize:16, fontWeight:800, color:'#E0BBFF' }}>🏠 Odalar</h2>
            </div>
            <RoomList onJoin={joinRoom}/>
          </div>
        )}

        {view === 'room' && currentRoom && (
          <Room onLeave={() => { setCurrentRoom(null); setView('lobby'); }} onProfile={(id) => { setViewProfileId(id); setView('profile'); }} onEditor={() => setView('editor')}/>
        )}

        {view === 'editor' && localAvatar && (
          <AvatarEditor config={localAvatar} onChange={setLocalAvatar} onSave={saveAvatar} username={profile.username}/>
        )}

        {view === 'profile' && viewProfileId && (
          <ProfilePage profileId={viewProfileId} onBack={() => setView(currentRoom ? 'room' : 'lobby')} onJoinRoom={r => { setCurrentRoom(r); setView('room'); }}/>
        )}

        {view === 'market' && <Market/>}
        {view === 'ideas' && <Ideas/>}
        {view === 'admin' && profile.is_admin && <AdminPanel/>}
      </div>

      {/* Bottom nav */}
      <nav style={{ display:'flex', borderTop:'1px solid var(--border)', background:'rgba(13,1,24,0.95)', backdropFilter:'blur(10px)', flexShrink:0 }}>
        {[
          { id:'lobby', icon:'🏠', label:'Odalar' },
          { id:'market', icon:'🛍️', label:'Pazar' },
          { id:'ideas', icon:'💡', label:'Ideas' },
          ...(profile.is_admin ? [{ id:'admin', icon:'👑', label:'Admin' }] : []),
          { id:'profile', icon: profile.avatar_url ? null : '👤', label:'Profil', isAvatar: !profile.avatar_url },
        ].map(item => {
          const active = view === item.id || (item.id === 'profile' && view === 'profile');
          return (
            <button key={item.id} onClick={() => {
              if (item.id === 'profile') { setViewProfileId(profile.id); }
              setView(item.id as View);
            }} style={{ flex:1, display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', gap:3, padding:'8px 4px 10px', background:'none', border:'none', cursor:'pointer', borderTop: active ? '2px solid #9F67FF' : '2px solid transparent' }}>
              <span style={{ fontSize:item.id === 'admin' ? 18 : 20 }}>{item.icon}</span>
              <span style={{ fontSize:9, color: active ? '#9F67FF' : 'var(--text3)', fontWeight: active ? 700 : 400 }}>{item.label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
