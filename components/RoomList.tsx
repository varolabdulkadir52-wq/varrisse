'use client';
import React, { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import type { Room } from '@/lib/supabase';

const ICONS: Record<string,string> = { purple_lounge:'🔮', beach:'🏖️', forest:'🌲', city:'🌆', cafe:'☕' };

export default function RoomList({ onJoin }: { onJoin: (r: Room) => void }) {
  const [rooms, setRooms] = useState<Room[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { load(); }, []);

  const load = async () => {
    setLoading(true);
    const { data } = await supabase.from('rooms').select('*').order('player_count', { ascending: false });
    if (data) setRooms(data as Room[]);
    setLoading(false);
  };

  return (
    <div style={{ flex:1, overflowY:'auto', padding:'10px 14px', display:'flex', flexDirection:'column', gap:10 }}>
      {loading
        ? <div style={{ textAlign:'center', color:'var(--text2)', marginTop:50 }}>⏳ Odalar yükleniyor...</div>
        : rooms.map(r => {
          const full = r.player_count >= r.max_players;
          const fill = Math.min((r.player_count / r.max_players) * 100, 100);
          return (
            <div key={r.id} style={{ background:'var(--card)', border:'1px solid var(--border)', borderRadius:16, padding:'14px', display:'flex', flexDirection:'column', gap:10 }}>
              <div style={{ display:'flex', gap:10, alignItems:'flex-start' }}>
                <span style={{ fontSize:28, lineHeight:1 }}>{ICONS[r.bg_theme] ?? '🏠'}</span>
                <div style={{ flex:1 }}>
                  <p style={{ color:'#E0BBFF', fontWeight:700, fontSize:14, marginBottom:2 }}>{r.name}</p>
                  <p style={{ color:'var(--text3)', fontSize:12 }}>{r.description}</p>
                </div>
                <span style={{ color:'var(--text3)', fontSize:11, whiteSpace:'nowrap' }}>{r.player_count}/{r.max_players}</span>
              </div>
              <div style={{ height:3, background:'rgba(255,255,255,0.08)', borderRadius:4, overflow:'hidden' }}>
                <div style={{ width:`${fill}%`, height:'100%', background: full ? '#EF4444' : 'linear-gradient(90deg,#7C3AED,#9F67FF)', borderRadius:4, transition:'width 0.3s' }}/>
              </div>
              <button onClick={() => !full && onJoin(r)} disabled={full} style={{ padding:'10px', borderRadius:12, background: full ? 'rgba(255,255,255,0.05)' : 'linear-gradient(135deg,#7C3AED,#9F67FF)', border: full ? '1px solid rgba(255,255,255,0.08)' : 'none', color: full ? 'var(--text3)' : '#fff', cursor: full ? 'not-allowed' : 'pointer', fontSize:14, fontWeight:600 }}>
                {full ? '🔒 Dolu' : '🚪 Odaya Gir'}
              </button>
            </div>
          );
        })}
      <button onClick={load} style={{ padding:'11px', borderRadius:12, background:'rgba(255,255,255,0.06)', border:'1px solid rgba(255,255,255,0.08)', color:'var(--text2)', cursor:'pointer', fontSize:13, marginTop:4 }}>🔄 Yenile</button>
    </div>
  );
}
