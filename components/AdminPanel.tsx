'use client';
import React, { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import type { Idea, Item } from '@/lib/supabase';

type AdminTab = 'ideas' | 'items' | 'users';

export default function AdminPanel() {
  const [tab, setTab] = useState<AdminTab>('ideas');
  const [ideas, setIdeas] = useState<Idea[]>([]);
  const [loading, setLoading] = useState(true);
  const [note, setNote] = useState<Record<string, string>>({});
  const [msg, setMsg] = useState('');

  // New item form
  const [newItem, setNewItem] = useState({ name:'', description:'', category:'hair', rarity:'common', price_coins:0, price_diamonds:0, config_key:'hairStyle', config_value:'long', color:'#3D1F00' });
  const [items, setItems] = useState<Item[]>([]);

  useEffect(() => {
    if (tab === 'ideas') loadIdeas();
    if (tab === 'items') loadItems();
  }, [tab]);

  const loadIdeas = async () => {
    setLoading(true);
    const { data } = await supabase.from('ideas').select('*').order('created_at', { ascending: false });
    if (data) setIdeas(data as Idea[]);
    setLoading(false);
  };

  const loadItems = async () => {
    setLoading(true);
    const { data } = await supabase.from('items').select('*').order('created_at', { ascending: false });
    if (data) setItems(data as Item[]);
    setLoading(false);
  };

  const reviewIdea = async (id: string, status: 'approved' | 'rejected') => {
    await supabase.from('ideas').update({ status, admin_note: note[id] || '', reviewed_at: new Date().toISOString() }).eq('id', id);
    setIdeas(ids => ids.map(i => i.id === id ? { ...i, status, admin_note: note[id] || '' } : i));
    setMsg(`İdea ${status === 'approved' ? 'onaylandı ✅' : 'reddedildi ❌'}`);
    setTimeout(() => setMsg(''), 3000);
  };

  const createItem = async () => {
    if (!newItem.name.trim()) return setMsg('Item adı zorunlu');
    await supabase.from('items').insert({ ...newItem, is_active: true });
    setMsg('✅ Item eklendi!');
    setTimeout(() => setMsg(''), 3000);
    setNewItem({ name:'', description:'', category:'hair', rarity:'common', price_coins:0, price_diamonds:0, config_key:'hairStyle', config_value:'long', color:'#3D1F00' });
    loadItems();
  };

  const toggleItem = async (id: string, active: boolean) => {
    await supabase.from('items').update({ is_active: !active }).eq('id', id);
    setItems(its => its.map(i => i.id === id ? { ...i, is_active: !active } : i));
  };

  const inp = (placeholder: string, value: string | number, onChange: (v: string) => void, type = 'text') => (
    <input type={type} placeholder={placeholder} value={value} onChange={e => onChange(e.target.value)}
      style={{ padding:'8px 10px', borderRadius:8, background:'rgba(255,255,255,0.08)', border:'1px solid rgba(255,255,255,0.1)', color:'#fff', fontSize:12, outline:'none', width:'100%' }}/>
  );

  const STATUS_COLORS: Record<string, string> = { pending:'#F59E0B', approved:'#4ADE80', rejected:'#FC8181' };

  return (
    <div style={{ height:'100%', display:'flex', flexDirection:'column', background:'linear-gradient(180deg,#0d0118 0%,#150825 100%)' }}>
      {/* Header */}
      <div style={{ padding:'14px 16px 10px', borderBottom:'1px solid var(--border)', background:'rgba(245,158,11,0.05)' }}>
        <div style={{ display:'flex', alignItems:'center', gap:8, marginBottom:10 }}>
          <span style={{ fontSize:20 }}>👑</span>
          <h2 style={{ fontSize:17, fontWeight:800, color:'#F59E0B' }}>Admin Paneli</h2>
        </div>
        <div style={{ display:'flex', gap:6 }}>
          {(['ideas','items','users'] as AdminTab[]).map(t => (
            <button key={t} onClick={() => setTab(t)} style={{ padding:'6px 12px', borderRadius:20, background: tab === t ? 'rgba(245,158,11,0.3)' : 'rgba(255,255,255,0.07)', border: tab === t ? '1px solid #F59E0B' : '1px solid rgba(255,255,255,0.1)', color: tab === t ? '#F59E0B' : 'var(--text2)', cursor:'pointer', fontSize:12, fontWeight: tab === t ? 700 : 400 }}>
              {t === 'ideas' ? '💡 Ideas' : t === 'items' ? '👕 Items' : '👥 Kullanıcılar'}
            </button>
          ))}
        </div>
      </div>

      {msg && <div style={{ margin:'8px 14px', padding:'8px 12px', borderRadius:10, background: msg.includes('✅') ? 'rgba(34,197,94,0.1)' : 'rgba(239,68,68,0.1)', color: msg.includes('✅') ? '#4ADE80' : '#FC8181', fontSize:13, border:`1px solid ${msg.includes('✅') ? 'rgba(34,197,94,0.3)' : 'rgba(239,68,68,0.3)'}` }}>{msg}</div>}

      <div style={{ flex:1, overflowY:'auto', padding:'10px 14px' }}>

        {/* IDEAS TAB */}
        {tab === 'ideas' && (
          <div style={{ display:'flex', flexDirection:'column', gap:10 }}>
            {loading ? <div style={{ textAlign:'center', color:'var(--text2)', marginTop:40 }}>⏳</div>
              : ideas.map(idea => (
                <div key={idea.id} style={{ background:'var(--card)', border:'1px solid var(--border)', borderRadius:14, padding:'12px' }}>
                  <div style={{ display:'flex', justifyContent:'space-between', marginBottom:4 }}>
                    <span style={{ fontSize:11, color: STATUS_COLORS[idea.status], fontWeight:700 }}>
                      {idea.status === 'pending' ? '⏳ Bekliyor' : idea.status === 'approved' ? '✅ Onaylı' : '❌ Reddedildi'}
                    </span>
                    <span style={{ fontSize:11, color:'var(--text3)' }}>{new Date(idea.created_at).toLocaleDateString('tr-TR')}</span>
                  </div>
                  <p style={{ color:'#E0BBFF', fontSize:14, fontWeight:700, marginBottom:2 }}>{idea.title}</p>
                  <p style={{ color:'var(--text2)', fontSize:12, marginBottom:2 }}>{idea.description}</p>
                  <p style={{ color:'var(--text3)', fontSize:11, marginBottom:8 }}>@{idea.username} · {idea.votes} oy</p>

                  {idea.status === 'pending' && (
                    <>
                      <input placeholder="Admin notu (opsiyonel)" value={note[idea.id] || ''} onChange={e => setNote(n => ({ ...n, [idea.id]: e.target.value }))}
                        style={{ padding:'7px 10px', borderRadius:8, background:'rgba(255,255,255,0.07)', border:'1px solid rgba(255,255,255,0.1)', color:'#fff', fontSize:12, outline:'none', width:'100%', marginBottom:8 }}/>
                      <div style={{ display:'flex', gap:8 }}>
                        <button onClick={() => reviewIdea(idea.id, 'approved')} style={{ flex:1, padding:'8px', borderRadius:10, background:'rgba(34,197,94,0.2)', border:'1px solid rgba(34,197,94,0.4)', color:'#4ADE80', cursor:'pointer', fontSize:13, fontWeight:700 }}>✅ Onayla</button>
                        <button onClick={() => reviewIdea(idea.id, 'rejected')} style={{ flex:1, padding:'8px', borderRadius:10, background:'rgba(239,68,68,0.15)', border:'1px solid rgba(239,68,68,0.3)', color:'#FC8181', cursor:'pointer', fontSize:13, fontWeight:700 }}>❌ Reddet</button>
                      </div>
                    </>
                  )}
                </div>
              ))}
          </div>
        )}

        {/* ITEMS TAB */}
        {tab === 'items' && (
          <div style={{ display:'flex', flexDirection:'column', gap:12 }}>
            {/* New item form */}
            <div style={{ background:'rgba(245,158,11,0.05)', border:'1px solid rgba(245,158,11,0.2)', borderRadius:14, padding:'12px' }}>
              <p style={{ color:'#F59E0B', fontSize:13, fontWeight:700, marginBottom:10 }}>➕ Yeni Item Ekle</p>
              <div style={{ display:'flex', flexDirection:'column', gap:8 }}>
                {inp('Item adı', newItem.name, v => setNewItem(x => ({ ...x, name: v })))}
                {inp('Açıklama', newItem.description, v => setNewItem(x => ({ ...x, description: v })))}
                <div style={{ display:'flex', gap:6 }}>
                  <select value={newItem.category} onChange={e => setNewItem(x => ({ ...x, category: e.target.value }))}
                    style={{ flex:1, padding:'8px', borderRadius:8, background:'rgba(255,255,255,0.08)', border:'1px solid rgba(255,255,255,0.1)', color:'#fff', fontSize:12, outline:'none' }}>
                    {['hair','top','bottom','accessory'].map(c => <option key={c} value={c} style={{ background:'#1a0a2e' }}>{c}</option>)}
                  </select>
                  <select value={newItem.rarity} onChange={e => setNewItem(x => ({ ...x, rarity: e.target.value }))}
                    style={{ flex:1, padding:'8px', borderRadius:8, background:'rgba(255,255,255,0.08)', border:'1px solid rgba(255,255,255,0.1)', color:'#fff', fontSize:12, outline:'none' }}>
                    {['common','rare','epic','legendary'].map(r => <option key={r} value={r} style={{ background:'#1a0a2e' }}>{r}</option>)}
                  </select>
                </div>
                <div style={{ display:'flex', gap:6 }}>
                  {inp('Coin fiyat', newItem.price_coins, v => setNewItem(x => ({ ...x, price_coins: Number(v) })), 'number')}
                  {inp('Elmas fiyat', newItem.price_diamonds, v => setNewItem(x => ({ ...x, price_diamonds: Number(v) })), 'number')}
                </div>
                <div style={{ display:'flex', gap:6 }}>
                  {inp('config_key (örn: hairStyle)', newItem.config_key, v => setNewItem(x => ({ ...x, config_key: v })))}
                  {inp('config_value (örn: long)', newItem.config_value, v => setNewItem(x => ({ ...x, config_value: v })))}
                </div>
                <div style={{ display:'flex', gap:6, alignItems:'center' }}>
                  {inp('Renk hex', newItem.color, v => setNewItem(x => ({ ...x, color: v })))}
                  <input type="color" value={newItem.color} onChange={e => setNewItem(x => ({ ...x, color: e.target.value }))} style={{ width:40, height:36, borderRadius:8, border:'none', cursor:'pointer', background:'none' }}/>
                </div>
                <button onClick={createItem} style={{ padding:'10px', borderRadius:10, background:'linear-gradient(135deg,#F59E0B,#FCD34D)', border:'none', color:'#000', cursor:'pointer', fontSize:14, fontWeight:800 }}>
                  ➕ Item Ekle
                </button>
              </div>
            </div>

            {/* Items list */}
            {loading ? <div style={{ textAlign:'center', color:'var(--text2)' }}>⏳</div> : items.map(item => (
              <div key={item.id} style={{ background:'var(--card)', border:'1px solid var(--border)', borderRadius:12, padding:'10px 12px', display:'flex', alignItems:'center', justifyContent:'space-between', gap:10 }}>
                <div>
                  <p style={{ color:'#E0BBFF', fontSize:13, fontWeight:700 }}>{item.name}</p>
                  <p style={{ color:'var(--text3)', fontSize:11 }}>{item.category} · {item.rarity} · 🪙{item.price_coins} 💎{item.price_diamonds}</p>
                </div>
                <button onClick={() => toggleItem(item.id, item.is_active)} style={{ padding:'5px 10px', borderRadius:20, background: item.is_active ? 'rgba(34,197,94,0.15)' : 'rgba(239,68,68,0.15)', border:`1px solid ${item.is_active ? 'rgba(34,197,94,0.3)' : 'rgba(239,68,68,0.3)'}`, color: item.is_active ? '#4ADE80' : '#FC8181', cursor:'pointer', fontSize:12, fontWeight:700, flexShrink:0 }}>
                  {item.is_active ? '✅ Aktif' : '❌ Pasif'}
                </button>
              </div>
            ))}
          </div>
        )}

        {/* USERS TAB */}
        {tab === 'users' && <UsersTab />}
      </div>
    </div>
  );
}

function UsersTab() {
  const [users, setUsers] = useState<{ id: string; username: string; coins: number; diamonds: number; is_admin: boolean; is_online: boolean; created_at: string }[]>([]);
  const [loading, setLoading] = useState(true);
  const [grantUser, setGrantUser] = useState('');
  const [grantCoins, setGrantCoins] = useState(0);
  const [grantDiamonds, setGrantDiamonds] = useState(0);
  const [msg, setMsg] = useState('');

  useEffect(() => {
    supabase.from('profiles').select('id,username,coins,diamonds,is_admin,is_online,created_at').order('created_at', { ascending: false })
      .then(({ data }) => { if (data) setUsers(data as typeof users); setLoading(false); });
  }, []);

  const grantCurrency = async () => {
    const user = users.find(u => u.username === grantUser.trim());
    if (!user) return setMsg('Kullanıcı bulunamadı');
    await supabase.from('profiles').update({ coins: user.coins + grantCoins, diamonds: user.diamonds + grantDiamonds }).eq('id', user.id);
    await supabase.from('transactions').insert({ user_id: user.id, type: 'admin_grant', coins_delta: grantCoins, diamonds_delta: grantDiamonds, note: 'Admin tarafından verildi' });
    setUsers(us => us.map(u => u.id === user.id ? { ...u, coins: u.coins + grantCoins, diamonds: u.diamonds + grantDiamonds } : u));
    setMsg(`✅ ${grantUser}'e ${grantCoins} coin + ${grantDiamonds} elmas verildi`);
    setGrantCoins(0); setGrantDiamonds(0);
    setTimeout(() => setMsg(''), 4000);
  };

  const toggleAdmin = async (id: string, isAdmin: boolean) => {
    await supabase.from('profiles').update({ is_admin: !isAdmin }).eq('id', id);
    setUsers(us => us.map(u => u.id === id ? { ...u, is_admin: !isAdmin } : u));
  };

  return (
    <div style={{ display:'flex', flexDirection:'column', gap:12 }}>
      {/* Grant form */}
      <div style={{ background:'rgba(56,189,248,0.05)', border:'1px solid rgba(56,189,248,0.2)', borderRadius:14, padding:'12px' }}>
        <p style={{ color:'#38BDF8', fontSize:13, fontWeight:700, marginBottom:10 }}>💰 Para Ver</p>
        <div style={{ display:'flex', flexDirection:'column', gap:8 }}>
          <input placeholder="Kullanıcı adı" value={grantUser} onChange={e => setGrantUser(e.target.value)}
            style={{ padding:'8px 10px', borderRadius:8, background:'rgba(255,255,255,0.08)', border:'1px solid rgba(255,255,255,0.1)', color:'#fff', fontSize:12, outline:'none' }}/>
          <div style={{ display:'flex', gap:6 }}>
            <input type="number" placeholder="Coin" value={grantCoins} onChange={e => setGrantCoins(Number(e.target.value))}
              style={{ flex:1, padding:'8px', borderRadius:8, background:'rgba(255,255,255,0.08)', border:'1px solid rgba(255,255,255,0.1)', color:'#fff', fontSize:12, outline:'none' }}/>
            <input type="number" placeholder="Elmas" value={grantDiamonds} onChange={e => setGrantDiamonds(Number(e.target.value))}
              style={{ flex:1, padding:'8px', borderRadius:8, background:'rgba(255,255,255,0.08)', border:'1px solid rgba(255,255,255,0.1)', color:'#fff', fontSize:12, outline:'none' }}/>
          </div>
          <button onClick={grantCurrency} style={{ padding:'9px', borderRadius:10, background:'linear-gradient(135deg,#38BDF8,#7DD3FC)', border:'none', color:'#000', cursor:'pointer', fontSize:13, fontWeight:700 }}>💰 Gönder</button>
        </div>
        {msg && <p style={{ color:'#4ADE80', fontSize:12, marginTop:6 }}>{msg}</p>}
      </div>

      {/* Users list */}
      {loading ? <div style={{ textAlign:'center', color:'var(--text2)' }}>⏳</div> : users.map(u => (
        <div key={u.id} style={{ background:'var(--card)', border:'1px solid var(--border)', borderRadius:12, padding:'10px 12px', display:'flex', alignItems:'center', justifyContent:'space-between', gap:8 }}>
          <div>
            <div style={{ display:'flex', alignItems:'center', gap:6, marginBottom:2 }}>
              <p style={{ color:'#E0BBFF', fontSize:13, fontWeight:700 }}>{u.username}</p>
              {u.is_online && <span style={{ width:6, height:6, borderRadius:'50%', background:'#4ADE80', display:'inline-block' }}/>}
              {u.is_admin && <span style={{ fontSize:10, color:'#F59E0B' }}>👑</span>}
            </div>
            <p style={{ color:'var(--text3)', fontSize:11 }}>🪙{u.coins} 💎{u.diamonds}</p>
          </div>
          <button onClick={() => toggleAdmin(u.id, u.is_admin)} style={{ padding:'4px 10px', borderRadius:20, background: u.is_admin ? 'rgba(245,158,11,0.2)' : 'rgba(255,255,255,0.07)', border:`1px solid ${u.is_admin ? 'rgba(245,158,11,0.4)' : 'rgba(255,255,255,0.1)'}`, color: u.is_admin ? '#F59E0B' : 'var(--text2)', cursor:'pointer', fontSize:11, fontWeight: u.is_admin ? 700 : 400, flexShrink:0 }}>
            {u.is_admin ? '👑 Admin' : 'Admin Yap'}
          </button>
        </div>
      ))}
    </div>
  );
}
