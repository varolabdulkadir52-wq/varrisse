'use client';
import React, { useState, useRef, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { useGameStore } from '@/lib/store';
import type { ChatMessage } from '@/lib/supabase';

const EMOJIS = ['😊','😂','😍','🥰','😎','🤩','😭','😤','🔥','💜','✨','👑','💎','🎉','🙈','💪'];

export default function ChatBox({ roomId }: { roomId: string }) {
  const [input, setInput] = useState('');
  const [open, setOpen] = useState(true);
  const [showEmoji, setShowEmoji] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);
  const { messages, addMessage, profile, clearMessages } = useGameStore();

  useEffect(() => {
    clearMessages();
    supabase.from('messages').select('*').eq('room_id', roomId).order('created_at', { ascending: true }).limit(50)
      .then(({ data }) => { if (data) data.forEach(m => addMessage(m as ChatMessage)); });

    const ch = supabase.channel(`chat:${roomId}`)
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'messages', filter: `room_id=eq.${roomId}` },
        ({ new: m }) => addMessage(m as ChatMessage))
      .subscribe();
    return () => { supabase.removeChannel(ch); };
  }, [roomId]);

  useEffect(() => { endRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages]);

  const send = async () => {
    const text = input.trim();
    if (!text || !profile) return;
    setInput('');
    await supabase.from('messages').insert({ user_id: profile.id, username: profile.username, content: text, room_id: roomId });
  };

  const roomMsgs = messages.filter(m => m.room_id === roomId);

  return (
    <div style={{ position:'absolute', bottom:0, left:0, right:0, maxHeight: open ? '42%' : 42, transition:'max-height 0.3s', background:'linear-gradient(0deg,rgba(8,1,20,0.97) 0%,rgba(8,1,20,0.75) 100%)', backdropFilter:'blur(10px)', borderTop:'1px solid rgba(255,255,255,0.07)', zIndex:20 }}>
      {/* Header */}
      <button onClick={() => setOpen(!open)} style={{ display:'flex', alignItems:'center', gap:6, padding:'10px 14px', background:'none', border:'none', color:'var(--text2)', cursor:'pointer', fontSize:13, width:'100%' }}>
        <span>💬</span><span>Sohbet</span>
        <span style={{ marginLeft:'auto', fontSize:10 }}>{open ? '▼' : '▲'}</span>
      </button>

      {open && <>
        {/* Messages */}
        <div style={{ flex:1, overflowY:'auto', padding:'4px 12px 6px', display:'flex', flexDirection:'column', gap:5, maxHeight:'calc(42vh - 80px)' }}>
          {roomMsgs.length === 0 && <p style={{ color:'var(--text3)', fontSize:12, textAlign:'center', marginTop:8 }}>Henüz mesaj yok 👋</p>}
          {roomMsgs.map(m => (
            <div key={m.id} style={{ display:'flex', flexDirection: m.user_id === profile?.id ? 'row-reverse' : 'row', gap:6 }}>
              <div style={{ maxWidth:'78%', background: m.user_id === profile?.id ? 'linear-gradient(135deg,#7C3AED,#9F67FF)' : 'rgba(255,255,255,0.1)', borderRadius: m.user_id === profile?.id ? '14px 14px 2px 14px' : '14px 14px 14px 2px', padding:'6px 10px', fontSize:13, wordBreak:'break-word' }}>
                {m.user_id !== profile?.id && <span style={{ display:'block', fontSize:10, color:'#B388FF', marginBottom:2, fontWeight:600 }}>{m.username}</span>}
                <span style={{ color:'#fff' }}>{m.content}</span>
              </div>
            </div>
          ))}
          <div ref={endRef}/>
        </div>

        {/* Emoji picker */}
        {showEmoji && (
          <div style={{ display:'flex', flexWrap:'wrap', gap:4, padding:'6px 12px', borderTop:'1px solid rgba(255,255,255,0.06)' }}>
            {EMOJIS.map(e => (
              <button key={e} onClick={() => { setInput(i => i+e); setShowEmoji(false); }}
                style={{ background:'none', border:'none', fontSize:20, cursor:'pointer', padding:'2px' }}>{e}</button>
            ))}
          </div>
        )}

        {/* Input */}
        <div style={{ display:'flex', gap:6, padding:'6px 10px 10px', alignItems:'center' }}>
          <button onClick={() => setShowEmoji(!showEmoji)} style={{ background:'none', border:'none', fontSize:18, cursor:'pointer', flexShrink:0 }}>😊</button>
          <input value={input} onChange={e => setInput(e.target.value)} onKeyDown={e => e.key==='Enter' && send()}
            placeholder="Bir şey yaz..." maxLength={200}
            style={{ flex:1, padding:'9px 12px', borderRadius:20, background:'rgba(255,255,255,0.09)', border:'1px solid rgba(255,255,255,0.12)', color:'#fff', fontSize:13, outline:'none' }}/>
          <button onClick={send} disabled={!input.trim()}
            style={{ padding:'9px 14px', borderRadius:20, background: input.trim() ? 'linear-gradient(135deg,#7C3AED,#9F67FF)' : 'rgba(255,255,255,0.08)', border:'none', color:'#fff', cursor: input.trim() ? 'pointer' : 'default', fontSize:14, flexShrink:0 }}>
            ➤
          </button>
        </div>
      </>}
    </div>
  );
}
