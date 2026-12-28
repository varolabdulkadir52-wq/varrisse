'use client';
import React, { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { useGameStore } from '@/lib/store';
import type { Idea } from '@/lib/supabase';

const CATS = ['hair','top','bottom','accessory','room','other'];
const CAT_LABELS: Record<string,string> = { hair:'Saç 💇', top:'Üst 👕', bottom:'Alt 👖', accessory:'Aksesuar 👑', room:'Oda 🏠', other:'Diğer 💡' };
const STATUS_STYLES: Record<string, { bg: string; color: string; label: string }> = {
  pending:  { bg:'rgba(245,158,11,0.1)',  color:'#F59E0B', label:'⏳ Bekliyor' },
  approved: { bg:'rgba(34,197,94,0.1)',   color:'#4ADE80', label:'✅ Onaylandı' },
  rejected: { bg:'rgba(239,68,68,0.1)',   color:'#FC8181', label:'❌ Reddedildi' },
};

export default function Ideas() {
  const { profile } = useGameStore();
  const [ideas, setIdeas] = useState<Idea[]>([]);
  const [myVotes, setMyVotes] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<'all'|'mine'>('all');
  const [showForm, setShowForm] = useState(false);

  // Form state
  const [title, setTitle] = useState('');
  const [desc, setDesc] = useState('');
  const [cat, setCat] = useState('hair');
  const [submitting, setSubmitting] = useState(false);
  const [msg, setMsg] = useState('');

  useEffect(() => { load(); }, [tab]);

  const load = async () => {
    setLoading(true);
    let q = supabase.from('ideas').select('*').order('votes', { ascending: false });
    if (tab === 'mine' && profile) q = q.eq('user_id', profile.id);
    const { data } = await q;
    if (data) setIdeas(data as Idea[]);

    if (profile) {
      const { data: vd } = await supabase.from('idea_votes').select('idea_id').eq('user_id', profile.id);
      if (vd) setMyVotes(vd.map((v: { idea_id: string }) => v.idea_id));
    }
    setLoading(false);
  };

  const submit = async () => {
    if (!profile || !title.trim() || !desc.trim()) return setMsg('Başlık ve açıklama zorunlu');
    setSubmitting(true);
    await supabase.from('ideas').insert({ user_id: profile.id, username: profile.username, title: title.trim(), description: desc.trim(), category: cat });
    setTitle(''); setDesc(''); setCat('hair');
    setShowForm(false);
    setMsg('💡 Önerin gönderildi! Admin inceleyecek.');
    setSubmitting(false);
    setTimeout(() => setMsg(''), 4000);
    load();
  };

  const vote = async (idea: Idea) => {
    if (!profile) return;
    const hasVoted = myVotes.includes(idea.id);
    if (hasVoted) {
      await supabase.from('idea_votes').delete().eq('idea_id', idea.id).eq('user_id', profile.id);
      await supabase.from('ideas').update({ votes: idea.votes - 1 }).eq('id', idea.id);
      setMyVotes(v => v.filter(x => x !== idea.id));
      setIdeas(ids => ids.map(i => i.id === idea.id ? { ...i, votes: i.votes - 1 } : i));
    } else {
      await supabase.from('idea_votes').insert({ idea_id: idea.id, user_id: profile.id });
      await supabase.from('ideas').update({ votes: idea.votes + 1 }).eq('id', idea.id);
      setMyVotes(v => [...v, idea.id]);
      setIdeas(ids => ids.map(i => i.id === idea.id ? { ...i, votes: i.votes + 1 } : i));
    }
  };

  return (
    <div style={{ height:'100%', display:'flex', flexDirection:'column', background:'linear-gradient(180deg,#0d0118 0%,#150825 100%)' }}>
      {/* Header */}
      <div style={{ padding:'16px 16px 10px', borderBottom:'1px solid var(--border)' }}>
        <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:10 }}>
          <h2 style={{ fontSize:17, fontWeight:800, color:'#E0BBFF' }}>💡 Ideas</h2>
          <button onClick={() => setShowForm(!showForm)} style={{ padding:'7px 14px', borderRadius:20, background:'linear-gradient(135deg,#7C3AED,#9F67FF)', border:'none', color:'#fff', cursor:'pointer', fontSize:13, fontWeight:700 }}>
            {showForm ? '✕ Kapat' : '+ Öneri'}
          </button>
        </div>
        <div style={{ display:'flex', gap:6 }}>
          {(['all','mine'] as const).map(t => (
            <button key={t} onClick={() => setTab(t)} style={{ padding:'6px 14px', borderRadius:20, background: tab === t ? 'linear-gradient(135deg,#7C3AED,#9F67FF)' : 'rgba(255,255,255,0.07)', border: tab === t ? 'none' : '1px solid rgba(255,255,255,0.1)', color:'#fff', cursor:'pointer', fontSize:12, fontWeight: tab === t ? 700 : 400 }}>
              {t === 'all' ? '🌍 Tümü' : '👤 Benimkiler'}
            </button>
          ))}
        </div>
      </div>

      {/* New idea form */}
      {showForm && (
        <div style={{ margin:'10px 14px', padding:'14px', background:'var(--card)', border:'1px solid var(--border)', borderRadius:16, display:'flex', flexDirection:'column', gap:10 }}>
          <input value={title} onChange={e => setTitle(e.target.value)} placeholder="Öneri başlığı..." maxLength={60}
            style={{ padding:'10px', borderRadius:10, background:'rgba(255,255,255,0.08)', border:'1px solid rgba(255,255,255,0.1)', color:'#fff', fontSize:13, outline:'none' }}/>
          <textarea value={desc} onChange={e => setDesc(e.target.value)} placeholder="Detaylı açıkla..." maxLength={300} rows={3}
            style={{ padding:'10px', borderRadius:10, background:'rgba(255,255,255,0.08)', border:'1px solid rgba(255,255,255,0.1)', color:'#fff', fontSize:13, outline:'none', resize:'none' }}/>
          <div style={{ display:'flex', gap:6, flexWrap:'wrap' }}>
            {CATS.map(c => (
              <button key={c} onClick={() => setCat(c)} style={{ padding:'5px 10px', borderRadius:20, background: cat === c ? 'rgba(124,58,237,0.5)' : 'rgba(255,255,255,0.07)', border: cat === c ? '1px solid #9F67FF' : '1px solid rgba(255,255,255,0.1)', color:'#fff', cursor:'pointer', fontSize:11 }}>
                {CAT_LABELS[c]}
              </button>
            ))}
          </div>
          <button onClick={submit} disabled={submitting} style={{ padding:'10px', borderRadius:10, background:'linear-gradient(135deg,#7C3AED,#9F67FF)', border:'none', color:'#fff', cursor:'pointer', fontSize:14, fontWeight:700 }}>
            {submitting ? '⏳' : '🚀 Gönder'}
          </button>
        </div>
      )}

      {msg && <div style={{ margin:'0 14px', padding:'8px 12px', borderRadius:10, background:'rgba(34,197,94,0.1)', border:'1px solid rgba(34,197,94,0.3)', color:'#4ADE80', fontSize:13 }}>{msg}</div>}

      {/* Ideas list */}
      <div style={{ flex:1, overflowY:'auto', padding:'10px 14px', display:'flex', flexDirection:'column', gap:10 }}>
        {loading ? <div style={{ textAlign:'center', color:'var(--text2)', marginTop:40 }}>⏳</div>
          : ideas.length === 0 ? <div style={{ textAlign:'center', color:'var(--text3)', marginTop:40 }}>Henüz öneri yok</div>
          : ideas.map(idea => {
            const ss = STATUS_STYLES[idea.status];
            const voted = myVotes.includes(idea.id);
            return (
              <div key={idea.id} style={{ background:'var(--card)', border:'1px solid var(--border)', borderRadius:14, padding:'12px 14px' }}>
                <div style={{ display:'flex', alignItems:'flex-start', justifyContent:'space-between', gap:8, marginBottom:6 }}>
                  <div style={{ flex:1 }}>
                    <span style={{ fontSize:10, padding:'2px 7px', borderRadius:20, background: ss.bg, color: ss.color, border:`1px solid ${ss.color}44`, fontWeight:600, marginBottom:4, display:'inline-block' }}>{ss.label}</span>
                    <p style={{ color:'#E0BBFF', fontSize:14, fontWeight:700, marginBottom:2 }}>{idea.title}</p>
                    <p style={{ color:'var(--text2)', fontSize:12, lineHeight:1.5 }}>{idea.description}</p>
                  </div>
                </div>
                <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginTop:8 }}>
                  <div style={{ display:'flex', gap:6, alignItems:'center' }}>
                    <span style={{ fontSize:10, padding:'2px 8px', borderRadius:20, background:'rgba(255,255,255,0.07)', color:'var(--text2)', border:'1px solid rgba(255,255,255,0.08)' }}>{CAT_LABELS[idea.category]}</span>
                    <span style={{ color:'var(--text3)', fontSize:11 }}>@{idea.username}</span>
                  </div>
                  <button onClick={() => vote(idea)} style={{ display:'flex', alignItems:'center', gap:4, padding:'5px 10px', borderRadius:20, background: voted ? 'rgba(124,58,237,0.3)' : 'rgba(255,255,255,0.07)', border: voted ? '1px solid #9F67FF' : '1px solid rgba(255,255,255,0.1)', color: voted ? '#E0BBFF' : 'var(--text2)', cursor:'pointer', fontSize:12, fontWeight: voted ? 700 : 400 }}>
                    ▲ {idea.votes}
                  </button>
                </div>
                {idea.admin_note && (
                  <div style={{ marginTop:8, padding:'6px 10px', borderRadius:8, background:'rgba(159,103,255,0.1)', border:'1px solid rgba(159,103,255,0.2)', color:'#B388FF', fontSize:12 }}>
                    👑 Admin: {idea.admin_note}
                  </div>
                )}
              </div>
            );
          })}
      </div>
    </div>
  );
}
