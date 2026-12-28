'use client';
import React, { useEffect, useRef, useCallback } from 'react';
import { supabase } from '@/lib/supabase';
import { useGameStore } from '@/lib/store';
import Avatar2D from './Avatar2D';
import ChatBox from './ChatBox';
import type { RoomPlayer, Profile } from '@/lib/supabase';

interface Props { onLeave: () => void; onProfile: (id: string) => void; onEditor: () => void; }

const THEMES: Record<string, { bg: string; floor: string; wall: string; accent: string }> = {
  purple_lounge: { bg:'linear-gradient(180deg,#1a0a2e 0%,#2d1b4e 55%,#3d2060 100%)', floor:'rgba(80,30,160,0.25)', wall:'rgba(60,20,120,0.4)', accent:'#7C3AED' },
  beach: { bg:'linear-gradient(180deg,#87CEEB 0%,#B0E2FF 40%,#F4E4A0 70%,#D2B48C 100%)', floor:'rgba(210,180,140,0.5)', wall:'rgba(135,206,235,0.3)', accent:'#F59E0B' },
  forest: { bg:'linear-gradient(180deg,#0a1a0a 0%,#1a3a1a 50%,#2a5a1a 100%)', floor:'rgba(40,80,20,0.4)', wall:'rgba(20,50,10,0.5)', accent:'#22C55E' },
  city: { bg:'linear-gradient(180deg,#050510 0%,#0a0a1e 50%,#101030 100%)', floor:'rgba(20,20,60,0.5)', wall:'rgba(10,10,40,0.6)', accent:'#3B82F6' },
  cafe: { bg:'linear-gradient(180deg,#1a0d05 0%,#2d1a0a 50%,#3d2510 100%)', floor:'rgba(80,50,20,0.4)', wall:'rgba(50,25,10,0.5)', accent:'#D97706' },
};

export default function Room({ onLeave, onProfile, onEditor }: Props) {
  const { currentRoom, roomPlayers, setRoomPlayers, upsertRoomPlayer, removeRoomPlayer, profile } = useGameStore();
  const channelRef = useRef<ReturnType<typeof supabase.channel> | null>(null);
  const sceneRef = useRef<HTMLDivElement>(null);
  const theme = THEMES[currentRoom?.bg_theme ?? 'purple_lounge'] ?? THEMES.purple_lounge;

  useEffect(() => {
    if (!currentRoom || !profile) return;
    joinRoom();
    return () => { leaveRoom(); };
  }, [currentRoom?.id]);

  const joinRoom = async () => {
    if (!currentRoom || !profile) return;

    // Insert presence
    await supabase.from('room_players').upsert({ user_id: profile.id, room_id: currentRoom.id, x: 50, y: 70 }, { onConflict: 'user_id,room_id' });

    // Load all players + their profiles
    const { data } = await supabase.from('room_players').select('*, profile:profiles(*)').eq('room_id', currentRoom.id);
    if (data) setRoomPlayers(data as RoomPlayer[]);

    // Realtime
    const ch = supabase.channel(`room:${currentRoom.id}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'room_players', filter: `room_id=eq.${currentRoom.id}` },
        async ({ eventType, new: n, old: o }) => {
          if (eventType === 'DELETE') { removeRoomPlayer((o as RoomPlayer).user_id); return; }
          const rp = n as RoomPlayer;
          // fetch profile
          const { data: pd } = await supabase.from('profiles').select('*').eq('id', rp.user_id).single();
          upsertRoomPlayer({ ...rp, profile: pd as Profile });
        })
      .subscribe();
    channelRef.current = ch;

    // Update profile online status
    await supabase.from('profiles').update({ is_online: true, current_room_id: currentRoom.id }).eq('id', profile.id);
  };

  const leaveRoom = async () => {
    if (!profile) return;
    await supabase.from('room_players').delete().eq('user_id', profile.id);
    await supabase.from('profiles').update({ is_online: false, current_room_id: null }).eq('id', profile.id);
    if (channelRef.current) supabase.removeChannel(channelRef.current);
  };

  const handleTap = useCallback(async (e: React.MouseEvent | React.TouchEvent) => {
    if (!sceneRef.current || !currentRoom || !profile) return;
    const rect = sceneRef.current.getBoundingClientRect();
    let cx: number, cy: number;
    if ('touches' in e) { cx = e.touches[0]?.clientX ?? (e as React.TouchEvent).changedTouches[0].clientX; cy = e.touches[0]?.clientY ?? (e as React.TouchEvent).changedTouches[0].clientY; }
    else { cx = (e as React.MouseEvent).clientX; cy = (e as React.MouseEvent).clientY; }
    const x = Math.max(5, Math.min(90, ((cx - rect.left) / rect.width) * 100));
    const y = Math.max(52, Math.min(82, ((cy - rect.top) / rect.height) * 100));
    await supabase.from('room_players').update({ x, y }).eq('user_id', profile.id).eq('room_id', currentRoom.id);
  }, [currentRoom, profile]);

  if (!currentRoom) return null;

  return (
    <div style={{ position:'relative', width:'100%', height:'100%', background: theme.bg, overflow:'hidden' }}>
      {/* Top bar */}
      <div style={{ position:'absolute', top:0, left:0, right:0, display:'flex', alignItems:'center', justifyContent:'space-between', padding:'10px 14px', background:'rgba(0,0,0,0.35)', backdropFilter:'blur(8px)', zIndex:30 }}>
        <div style={{ display:'flex', alignItems:'center', gap:8 }}>
          <button onClick={() => { leaveRoom(); onLeave(); }} style={{ background:'none', border:'none', color:'rgba(255,255,255,0.6)', cursor:'pointer', fontSize:20, lineHeight:1 }}>←</button>
          <span style={{ color:'#E0BBFF', fontWeight:700, fontSize:14 }}>{currentRoom.name}</span>
          <span style={{ color:'var(--text3)', fontSize:12 }}>👥 {roomPlayers.length}</span>
        </div>
        <button onClick={onEditor} style={{ padding:'6px 12px', borderRadius:20, background:'rgba(124,58,237,0.4)', border:'1px solid rgba(159,103,255,0.3)', color:'#E0BBFF', cursor:'pointer', fontSize:12 }}>✏️ Avatar</button>
      </div>

      {/* Scene */}
      <div ref={sceneRef} onClick={handleTap} style={{ position:'absolute', inset:0, cursor:'crosshair' }}>
        {/* 2.5D Perspective floor */}
        <div style={{ position:'absolute', bottom:'14%', left:0, right:0, height:'35%', background: theme.floor, borderTop:`2px solid ${theme.accent}22`, transform:'perspective(400px) rotateX(5deg)', transformOrigin:'bottom' }}/>
        {/* Wall decor */}
        <WallDecor theme={currentRoom.bg_theme} accent={theme.accent}/>

        {/* Players */}
        {roomPlayers.map(rp => {
          const p = rp.profile;
          const cfg = p?.avatar_config ?? { skinColor:'#F4C5A0', hairStyle:'long', hairColor:'#3D1F00', topStyle:'tshirt', topColor:'#7C3AED', bottomStyle:'pants', bottomColor:'#1E40AF', eyeColor:'#3D1F00', accessory:'none' };
          return (
            <div key={rp.user_id} style={{ position:'absolute', left:`${rp.x}%`, top:`${rp.y}%`, transform:'translate(-50%,-100%)', transition:'left 0.4s cubic-bezier(.4,0,.2,1),top 0.4s cubic-bezier(.4,0,.2,1)', zIndex: Math.round(rp.y) }}>
              <Avatar2D config={cfg} size={68} username={p?.username} showName isMe={rp.user_id === profile?.id} onClick={() => p && onProfile(p.id)}/>
            </div>
          );
        })}
      </div>

      {/* Chat */}
      <ChatBox roomId={currentRoom.id}/>
    </div>
  );
}

function WallDecor({ theme, accent }: { theme: string; accent: string }) {
  if (theme === 'purple_lounge') return (
    <>
      {/* Neon sign */}
      <div style={{ position:'absolute', top:'12%', left:'50%', transform:'translateX(-50%)', background:'rgba(0,0,0,0.6)', border:`1px solid ${accent}66`, borderRadius:12, padding:'6px 18px', color: accent, fontSize:13, fontWeight:700, boxShadow:`0 0 20px ${accent}44`, letterSpacing:2, whiteSpace:'nowrap' }}>✦ VarRisse ✦</div>
      {/* Floating orbs */}
      {[15,80,30,70].map((x,i) => (
        <div key={i} style={{ position:'absolute', top:`${20+i*8}%`, left:`${x}%`, width:8, height:8, borderRadius:'50%', background:accent, opacity:0.3, animation:`float ${3+i}s ease-in-out infinite`, animationDelay:`${i*0.8}s` }}/>
      ))}
    </>
  );
  if (theme === 'beach') return (
    <>
      <div style={{ position:'absolute', top:'8%', right:'10%', width:60, height:60, background:'#FFD700', borderRadius:'50%', boxShadow:'0 0 40px #FFD70088' }}/>
      <svg style={{ position:'absolute', bottom:'13%', width:'100%' }} height="30" viewBox="0 0 400 30">
        <path d="M0,15 Q50,0 100,15 Q150,30 200,15 Q250,0 300,15 Q350,30 400,15" fill="none" stroke="rgba(135,206,235,0.6)" strokeWidth="3"/>
      </svg>
    </>
  );
  if (theme === 'city') return (
    <>
      {[8,22,42,62,78,88].map((x,i) => (
        <div key={i} style={{ position:'absolute', bottom:'28%', left:`${x}%`, width:35+i*5, height:60+i*20, background:'rgba(20,20,60,0.8)', border:'1px solid rgba(60,60,150,0.4)' }}>
          {[0,1,2,3].map(r => <div key={r} style={{ display:'flex', gap:3, padding:4, justifyContent:'center' }}>{[0,1].map(c => <div key={c} style={{ width:5, height:5, background:Math.random()>0.4?'#FFE06688':'rgba(255,255,255,0.08)', borderRadius:1 }}/>)}</div>)}
        </div>
      ))}
    </>
  );
  if (theme === 'forest') return (
    <>
      {[5,20,40,65,82].map((x,i) => (
        <div key={i} style={{ position:'absolute', bottom:'28%', left:`${x}%` }}>
          <svg width="55" height="95" viewBox="0 0 55 95">
            <rect x="20" y="65" width="15" height="30" fill="#5D3A1A"/>
            <polygon points="27,0 54,65 0,65" fill={`hsl(${125+i*8},45%,${20+i*4}%)`}/>
            <polygon points="27,18 50,70 4,70" fill={`hsl(${130+i*8},50%,${25+i*4}%)`}/>
          </svg>
        </div>
      ))}
    </>
  );
  if (theme === 'cafe') return (
    <>
      <div style={{ position:'absolute', top:'10%', left:'50%', transform:'translateX(-50%)', color:'#D97706', fontSize:22, fontWeight:800, textShadow:'0 0 15px #D9770688', letterSpacing:1 }}>☕ VarRisse Kafe</div>
      {[20,65].map((x,i) => (
        <div key={i} style={{ position:'absolute', bottom:'28%', left:`${x}%`, transform:'translateX(-50%)' }}>
          <svg width="80" height="45" viewBox="0 0 80 45">
            <ellipse cx="40" cy="12" rx="34" ry="9" fill="#8B4513" opacity="0.85"/>
            <rect x="15" y="18" width="6" height="27" rx="2" fill="#6B3410"/>
            <rect x="59" y="18" width="6" height="27" rx="2" fill="#6B3410"/>
            <rect x="30" y="2" width="12" height="10" rx="2" fill="white" opacity="0.9"/>
          </svg>
        </div>
      ))}
    </>
  );
  return null;
}
