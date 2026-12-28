'use client';
import React, { useEffect, useState } from 'react';
import { supabase, RARITY_COLORS, RARITY_LABELS } from '@/lib/supabase';
import { useGameStore } from '@/lib/store';
import Avatar2D from './Avatar2D';
import type { Item } from '@/lib/supabase';

const CATEGORIES = [
  { key:'all', label:'Tümü', emoji:'🛍️' },
  { key:'hair', label:'Saç', emoji:'💇' },
  { key:'top', label:'Üst', emoji:'👕' },
  { key:'bottom', label:'Alt', emoji:'👖' },
  { key:'accessory', label:'Aksesuar', emoji:'👑' },
];

export default function Market() {
  const { profile, updateProfile } = useGameStore();
  const [items, setItems] = useState<Item[]>([]);
  const [owned, setOwned] = useState<string[]>([]);
  const [cat, setCat] = useState('all');
  const [loading, setLoading] = useState(true);
  const [buying, setBuying] = useState<string | null>(null);
  const [msg, setMsg] = useState('');

  useEffect(() => {
    load();
  }, []);

  const load = async () => {
    setLoading(true);
    const [{ data: its }, { data: inv }] = await Promise.all([
      supabase.from('items').select('*').eq('is_active', true).order('price_diamonds', { ascending: false }),
      profile ? supabase.from('inventory').select('item_id').eq('user_id', profile.id) : Promise.resolve({ data: [] }),
    ]);
    if (its) setItems(its as Item[]);
    if (inv) setOwned(inv.map((i: { item_id: string }) => i.item_id));
    setLoading(false);
  };

  const buy = async (item: Item) => {
    if (!profile) return;
    if (owned.includes(item.id)) return setMsg('Bu item zaten sende var!');

    const needCoins = item.price_coins > 0 && profile.coins < item.price_coins;
    const needDiamonds = item.price_diamonds > 0 && profile.diamonds < item.price_diamonds;
    if (needCoins) return setMsg('Yeterli coin yok! 🪙');
    if (needDiamonds) return setMsg('Yeterli elmas yok! 💎');

    setBuying(item.id);
    // Deduct currency
    const coinDelta = -item.price_coins;
    const diamondDelta = -item.price_diamonds;
    await supabase.from('profiles').update({
      coins: profile.coins + coinDelta,
      diamonds: profile.diamonds + diamondDelta,
    }).eq('id', profile.id);
    // Add to inventory
    await supabase.from('inventory').insert({ user_id: profile.id, item_id: item.id });
    // Log transaction
    await supabase.from('transactions').insert({ user_id: profile.id, type: 'purchase', item_id: item.id, coins_delta: coinDelta, diamonds_delta: diamondDelta });

    updateProfile({ coins: profile.coins + coinDelta, diamonds: profile.diamonds + diamondDelta });
    setOwned(o => [...o, item.id]);
    setMsg(`✅ "${item.name}" satın alındı!`);
    setBuying(null);
    setTimeout(() => setMsg(''), 3000);
  };

  const filtered = cat === 'all' ? items : items.filter(i => i.category === cat);

  return (
    <div style={{ height:'100%', display:'flex', flexDirection:'column', background:'linear-gradient(180deg,#0d0118 0%,#150825 100%)' }}>
      {/* Header */}
      <div style={{ padding:'16px 16px 10px', borderBottom:'1px solid var(--border)' }}>
        <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:10 }}>
          <h2 style={{ fontSize:17, fontWeight:800, color:'#E0BBFF' }}>🛍️ Pazar</h2>
          <div style={{ display:'flex', gap:10 }}>
            <span style={{ fontSize:13, color:'#F59E0B', fontWeight:700 }}>🪙 {(profile?.coins ?? 0).toLocaleString()}</span>
            <span style={{ fontSize:13, color:'#38BDF8', fontWeight:700 }}>💎 {(profile?.diamonds ?? 0)}</span>
          </div>
        </div>
        {/* Category filter */}
        <div style={{ display:'flex', gap:6, overflowX:'auto', paddingBottom:2 }}>
          {CATEGORIES.map(c => (
            <button key={c.key} onClick={() => setCat(c.key)} style={{ flexShrink:0, padding:'6px 12px', borderRadius:20, background: cat === c.key ? 'linear-gradient(135deg,#7C3AED,#9F67FF)' : 'rgba(255,255,255,0.07)', border: cat === c.key ? 'none' : '1px solid rgba(255,255,255,0.1)', color:'#fff', cursor:'pointer', fontSize:12, fontWeight: cat === c.key ? 700 : 400 }}>
              {c.emoji} {c.label}
            </button>
          ))}
        </div>
      </div>

      {msg && (
        <div style={{ margin:'8px 16px', padding:'8px 12px', borderRadius:10, background: msg.startsWith('✅') ? 'rgba(34,197,94,0.15)' : 'rgba(239,68,68,0.15)', border:`1px solid ${msg.startsWith('✅') ? 'rgba(34,197,94,0.3)' : 'rgba(239,68,68,0.3)'}`, color: msg.startsWith('✅') ? '#4ADE80' : '#FC8181', fontSize:13 }}>
          {msg}
        </div>
      )}

      {/* Items grid */}
      <div style={{ flex:1, overflowY:'auto', padding:'10px 12px', display:'grid', gridTemplateColumns:'1fr 1fr', gap:10 }}>
        {loading ? <div style={{ gridColumn:'1/-1', textAlign:'center', color:'var(--text2)', marginTop:40 }}>⏳ Yükleniyor...</div>
          : filtered.length === 0 ? <div style={{ gridColumn:'1/-1', textAlign:'center', color:'var(--text3)', marginTop:40 }}>Bu kategoride item yok</div>
          : filtered.map(item => {
            const isOwned = owned.includes(item.id);
            const isFree = item.price_coins === 0 && item.price_diamonds === 0;
            const rarityColor = RARITY_COLORS[item.rarity];
            return (
              <div key={item.id} style={{ background:'var(--card2)', border:`1px solid ${rarityColor}33`, borderRadius:14, padding:'12px 10px', display:'flex', flexDirection:'column', gap:8, alignItems:'center' }}>
                {/* Item preview using avatar */}
                <div style={{ opacity: isOwned ? 1 : 0.9 }}>
                  {item.image_url ? (
                    <img src={item.image_url} alt={item.name} style={{ width:60, height:60, objectFit:'contain' }}/>
                  ) : (
                    <Avatar2D config={{
                      skinColor:'#F4C5A0', eyeColor:'#3D1F00',
                      hairStyle: item.config_key === 'hairStyle' ? item.config_value : 'short',
                      hairColor: item.config_key === 'hairStyle' ? item.color : '#3D1F00',
                      topStyle: item.config_key === 'topStyle' ? item.config_value : 'tshirt',
                      topColor: item.config_key === 'topStyle' ? item.color : '#7C3AED',
                      bottomStyle: item.config_key === 'bottomStyle' ? item.config_value : 'pants',
                      bottomColor: item.config_key === 'bottomStyle' ? item.color : '#1E40AF',
                      accessory: item.config_key === 'accessory' ? item.config_value : 'none',
                    }} size={55}/>
                  )}
                </div>
                {/* Rarity badge */}
                <span style={{ fontSize:10, padding:'2px 7px', borderRadius:20, background:`${rarityColor}22`, color: rarityColor, border:`1px solid ${rarityColor}44`, fontWeight:600 }}>
                  {RARITY_LABELS[item.rarity]}
                </span>
                <p style={{ color:'#E0BBFF', fontSize:12, fontWeight:700, textAlign:'center', lineHeight:1.3 }}>{item.name}</p>

                {/* Price + buy */}
                <button onClick={() => buy(item)} disabled={isOwned || buying === item.id}
                  style={{ width:'100%', padding:'7px', borderRadius:10, background: isOwned ? 'rgba(34,197,94,0.15)' : isFree ? 'rgba(34,197,94,0.2)' : 'linear-gradient(135deg,#7C3AED,#9F67FF)', border: isOwned ? '1px solid rgba(34,197,94,0.3)' : 'none', color: isOwned ? '#4ADE80' : '#fff', cursor: isOwned ? 'default' : 'pointer', fontSize:12, fontWeight:700 }}>
                  {isOwned ? '✅ Sahipsin' : buying === item.id ? '⏳' : isFree ? '🎁 Ücretsiz' : item.price_diamonds > 0 ? `💎 ${item.price_diamonds}` : `🪙 ${item.price_coins}`}
                </button>
              </div>
            );
          })}
      </div>
    </div>
  );
}
