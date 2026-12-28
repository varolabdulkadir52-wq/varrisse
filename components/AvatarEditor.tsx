'use client';
import React, { useState } from 'react';
import Avatar2D from './Avatar2D';
import type { AvatarConfig } from '@/lib/supabase';

interface Props { config: AvatarConfig; onChange: (c: AvatarConfig) => void; onSave: () => void; username: string; }

type Cat = 'skin'|'hair'|'top'|'bottom'|'accessory';

const SKIN = ['#FDDBB4','#F4C5A0','#E8A87C','#D4845A','#C06030','#8B4513','#5C2E0A'];
const HAIR_COLORS = ['#1A1A1A','#3D1F00','#5C3317','#8B4513','#C68642','#DAA520','#FFD700','#FF6B6B','#9B59B6','#3498DB','#2ECC71','#FF1493','#E8E8E8','#FFFFFF'];
const EYE = ['#1A1A1A','#3D1F00','#1E90FF','#228B22','#8B4513','#9B59B6','#2ECC71','#E74C3C','#38BDF8'];
const TOP_C = ['#7C3AED','#9F67FF','#DC2626','#2563EB','#16A34A','#D97706','#DB2777','#0891B2','#4B5563','#F59E0B','#EC4899','#000000','#FFFFFF'];
const BOT_C = ['#1E40AF','#1F2937','#7C3AED','#16A34A','#B45309','#9D174D','#374151','#78350F','#000000','#DC2626'];
const HAIR_STYLES = [{v:'long',l:'Uzun 👧'},{v:'short',l:'Kısa ✂️'},{v:'bun',l:'Topuz 🩸'},{v:'ponytail',l:'At Kuyruğu 🐴'},{v:'spiky',l:'Diken ⚡'}];
const TOPS = [{v:'tshirt',l:'T-Shirt'},{v:'hoodie',l:'Hoodie'},{v:'dress',l:'Elbise'},{v:'crop',l:'Crop Top'}];
const BOTTOMS = [{v:'pants',l:'Pantolon'},{v:'skirt',l:'Etek'},{v:'shorts',l:'Şort'},{v:'jeans',l:'Jean'}];
const ACCS = [{v:'none',l:'Yok'},{v:'glasses',l:'Gözlük 🕶️'},{v:'hat',l:'Şapka 🎩'},{v:'crown',l:'Taç 👑'},{v:'bow',l:'Fiyonk 🎀'}];
const CATS: {k:Cat;l:string;e:string}[] = [{k:'skin',l:'Cilt',e:'🫶'},{k:'hair',l:'Saç',e:'💇'},{k:'top',l:'Üst',e:'👕'},{k:'bottom',l:'Alt',e:'👖'},{k:'accessory',l:'Aksesuar',e:'✨'}];

export default function AvatarEditor({ config, onChange, onSave, username }: Props) {
  const [cat, setCat] = useState<Cat>('skin');
  const u = (k: keyof AvatarConfig, v: string) => onChange({ ...config, [k]: v });

  const ColorRow = ({ colors, active, onPick }: { colors: string[]; active: string; onPick: (c:string)=>void }) => (
    <div style={{ display:'flex', flexWrap:'wrap', gap:8, padding:'8px 0' }}>
      {colors.map(c => <button key={c} onClick={() => onPick(c)} style={{ width:34, height:34, borderRadius:'50%', background:c, border: active===c ? '3px solid #fff' : '2px solid rgba(255,255,255,0.15)', cursor:'pointer', boxShadow: active===c ? '0 0 0 2px #7C3AED' : 'none', transform: active===c ? 'scale(1.15)' : 'scale(1)', transition:'transform 0.1s' }}/>)}
    </div>
  );
  const ChipRow = ({ opts, active, onPick }: { opts:{v:string;l:string}[]; active:string; onPick:(v:string)=>void }) => (
    <div style={{ display:'flex', flexWrap:'wrap', gap:7, padding:'8px 0' }}>
      {opts.map(o => <button key={o.v} onClick={() => onPick(o.v)} style={{ padding:'7px 13px', borderRadius:20, background: active===o.v ? '#7C3AED' : 'rgba(255,255,255,0.08)', border: active===o.v ? 'none' : '1px solid rgba(255,255,255,0.12)', color:'#fff', fontSize:12, cursor:'pointer', fontWeight: active===o.v ? 700 : 400 }}>{o.l}</button>)}
    </div>
  );

  return (
    <div style={{ height:'100%', display:'flex', flexDirection:'column', background:'linear-gradient(180deg,#0d0118 0%,#150825 100%)' }}>
      <div style={{ padding:'14px 16px 10px', borderBottom:'1px solid var(--border)' }}>
        <h2 style={{ fontSize:16, fontWeight:800, color:'#E0BBFF' }}>✨ Avatarını Düzenle</h2>
      </div>
      {/* Preview */}
      <div style={{ display:'flex', justifyContent:'center', padding:'18px 0 10px' }}>
        <Avatar2D config={config} size={100} username={username} showName isMe/>
      </div>
      {/* Tabs */}
      <div style={{ display:'flex', borderBottom:'1px solid var(--border)', overflowX:'auto' }}>
        {CATS.map(c => <button key={c.k} onClick={() => setCat(c.k)} style={{ flex:'0 0 auto', padding:'9px 15px', background:'none', border:'none', borderBottom: cat===c.k ? '2px solid #9F67FF' : '2px solid transparent', color: cat===c.k ? '#E0BBFF' : 'var(--text2)', cursor:'pointer', fontSize:12, fontWeight: cat===c.k ? 700 : 400, whiteSpace:'nowrap' }}>{c.e} {c.l}</button>)}
      </div>
      {/* Options */}
      <div style={{ flex:1, overflowY:'auto', padding:'10px 16px' }}>
        {cat==='skin' && <><p style={{ color:'var(--text3)', fontSize:11, marginBottom:2 }}>Cilt Rengi</p><ColorRow colors={SKIN} active={config.skinColor} onPick={c => u('skinColor',c)}/><p style={{ color:'var(--text3)', fontSize:11, margin:'10px 0 2px' }}>Göz Rengi</p><ColorRow colors={EYE} active={config.eyeColor} onPick={c => u('eyeColor',c)}/></>}
        {cat==='hair' && <><p style={{ color:'var(--text3)', fontSize:11, marginBottom:2 }}>Saç Stili</p><ChipRow opts={HAIR_STYLES} active={config.hairStyle} onPick={v => u('hairStyle',v)}/><p style={{ color:'var(--text3)', fontSize:11, margin:'10px 0 2px' }}>Renk</p><ColorRow colors={HAIR_COLORS} active={config.hairColor} onPick={c => u('hairColor',c)}/></>}
        {cat==='top' && <><p style={{ color:'var(--text3)', fontSize:11, marginBottom:2 }}>Üst Giysi</p><ChipRow opts={TOPS} active={config.topStyle} onPick={v => u('topStyle',v)}/><p style={{ color:'var(--text3)', fontSize:11, margin:'10px 0 2px' }}>Renk</p><ColorRow colors={TOP_C} active={config.topColor} onPick={c => u('topColor',c)}/></>}
        {cat==='bottom' && <><p style={{ color:'var(--text3)', fontSize:11, marginBottom:2 }}>Alt Giysi</p><ChipRow opts={BOTTOMS} active={config.bottomStyle} onPick={v => u('bottomStyle',v)}/><p style={{ color:'var(--text3)', fontSize:11, margin:'10px 0 2px' }}>Renk</p><ColorRow colors={BOT_C} active={config.bottomColor} onPick={c => u('bottomColor',c)}/></>}
        {cat==='accessory' && <><p style={{ color:'var(--text3)', fontSize:11, marginBottom:2 }}>Aksesuar</p><ChipRow opts={ACCS} active={config.accessory} onPick={v => u('accessory',v)}/></>}
      </div>
      <div style={{ padding:'10px 16px 18px' }}>
        <button onClick={onSave} style={{ width:'100%', padding:'13px', borderRadius:14, background:'linear-gradient(135deg,#7C3AED,#9F67FF)', border:'none', color:'#fff', fontSize:15, fontWeight:700, cursor:'pointer', boxShadow:'0 4px 20px rgba(124,58,237,0.4)' }}>
          💾 Kaydet
        </button>
      </div>
    </div>
  );
}
