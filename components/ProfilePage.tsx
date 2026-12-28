'use client';
import React, { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { useGameStore } from '@/lib/store';
import Avatar2D from './Avatar2D';
import type { Profile, Room } from '@/lib/supabase';

interface Props { profileId: string; onBack: () => void; onJoinRoom: (r: Room) => void; }

export default function ProfilePage({ profileId, onBack, onJoinRoom }: Props) {
  const { profile: myProfile, setProfile } = useGameStore();
  const [target, setTarget] = useState<Profile | null>(null);
  const [currentRoom, setCurrentRoom] = useState<Room | null>(null);
  const [loading, setLoading] = useState(true);
  const isMe = myProfile?.id === profileId;

  // Edit state
  const [editBio, setEditBio] = useState('');
  const [editIG, setEditIG] = useState('');
  const [editDisplay, setEditDisplay] = useState('');
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    load();
  }, [profileId]);

  const load = async () => {
    setLoading(true);
    const { data } = await supabase.from('profiles').select('*').eq('id', profileId).single();
    if (data) {
      setTarget(data as Profile);
      setEditBio(data.bio || '');
      setEditIG(data.instagram || '');
      setEditDisplay(data.display_name || data.username);
      if (data.current_room_id) {
        const { data: rd } = await supabase.from('rooms').select('*').eq('id', data.current_room_id).single();
        setCurrentRoom(rd as Room);
      }
    }
    setLoading(false);
  };

  const saveProfile = async () => {
    if (!myProfile) return;
    setSaving(true);
    const updates = { bio: editBio, instagram: editIG, display_name: editDisplay };
    await supabase.from('profiles').update(updates).eq('id', myProfile.id);
    setProfile({ ...myProfile, ...updates });
    setTarget(t => t ? { ...t, ...updates } : t);
    setEditing(false);
    setSaving(false);
  };

  const uploadPhoto = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !myProfile) return;
    setUploading(true);
    const ext = file.name.split('.').pop();
    const path = `avatars/${myProfile.id}.${ext}`;
    await supabase.storage.from('profile-photos').upload(path, file, { upsert: true });
    const { data } = supabase.storage.from('profile-photos').getPublicUrl(path);
    const url = data.publicUrl + '?t=' + Date.now();
    await supabase.from('profiles').update({ avatar_url: url }).eq('id', myProfile.id);
    setProfile({ ...myProfile, avatar_url: url });
    setTarget(t => t ? { ...t, avatar_url: url } : t);
    setUploading(false);
  };

  if (loading) return <div style={{ height:'100%', display:'flex', alignItems:'center', justifyContent:'center', color:'var(--text2)' }}>⏳</div>;
  if (!target) return null;

  const age = target.birth_date ? Math.floor((Date.now() - new Date(target.birth_date).getTime()) / (1000*60*60*24*365)) : null;

  return (
    <div style={{ height:'100%', display:'flex', flexDirection:'column', background:'linear-gradient(180deg,#0d0118 0%,#150825 100%)', overflowY:'auto' }}>
      {/* Header */}
      <div style={{ display:'flex', alignItems:'center', gap:10, padding:'14px 16px', borderBottom:'1px solid var(--border)' }}>
        <button onClick={onBack} style={{ background:'none', border:'none', color:'var(--text2)', cursor:'pointer', fontSize:20 }}>←</button>
        <span style={{ color:'#E0BBFF', fontWeight:700, fontSize:15 }}>{isMe ? 'Profilim' : target.username}</span>
        {isMe && !editing && (
          <button onClick={() => setEditing(true)} style={{ marginLeft:'auto', padding:'6px 12px', borderRadius:20, background:'rgba(124,58,237,0.3)', border:'1px solid rgba(159,103,255,0.3)', color:'#E0BBFF', cursor:'pointer', fontSize:12 }}>✏️ Düzenle</button>
        )}
      </div>

      <div style={{ padding:'20px 16px', display:'flex', flexDirection:'column', gap:20 }}>
        {/* Avatar + photo */}
        <div style={{ display:'flex', gap:16, alignItems:'center' }}>
          <div style={{ position:'relative', flexShrink:0 }}>
            {target.avatar_url ? (
              <img src={target.avatar_url} alt="profil" style={{ width:80, height:80, borderRadius:'50%', objectFit:'cover', border:'2px solid rgba(159,103,255,0.5)' }}/>
            ) : (
              <Avatar2D config={target.avatar_config} size={70} isMe={isMe}/>
            )}
            {isMe && (
              <label style={{ position:'absolute', bottom:0, right:0, width:24, height:24, borderRadius:'50%', background:'#7C3AED', display:'flex', alignItems:'center', justifyContent:'center', cursor:'pointer', fontSize:12 }}>
                {uploading ? '⏳' : '📷'}
                <input type="file" accept="image/*" onChange={uploadPhoto} style={{ display:'none' }}/>
              </label>
            )}
          </div>

          <div style={{ flex:1 }}>
            {editing ? (
              <input value={editDisplay} onChange={e => setEditDisplay(e.target.value)} maxLength={30}
                style={{ background:'rgba(255,255,255,0.08)', border:'1px solid rgba(255,255,255,0.15)', borderRadius:8, padding:'6px 10px', color:'#fff', fontSize:16, fontWeight:700, width:'100%', marginBottom:4, outline:'none' }}/>
            ) : (
              <h2 style={{ fontSize:18, fontWeight:800, color:'#E0BBFF', marginBottom:2 }}>{target.display_name || target.username}</h2>
            )}
            <p style={{ color:'var(--text2)', fontSize:13 }}>@{target.username}</p>
            {age !== null && <p style={{ color:'var(--text3)', fontSize:12 }}>{age} yaşında</p>}
            {target.is_admin && <span style={{ fontSize:11, background:'linear-gradient(135deg,#F59E0B,#FCD34D)', color:'#000', padding:'2px 8px', borderRadius:20, fontWeight:700 }}>👑 Admin</span>}
          </div>
        </div>

        {/* Currency */}
        {isMe && (
          <div style={{ display:'flex', gap:10 }}>
            <div style={{ flex:1, background:'rgba(245,158,11,0.1)', border:'1px solid rgba(245,158,11,0.3)', borderRadius:14, padding:'10px 14px', display:'flex', alignItems:'center', gap:8 }}>
              <span style={{ fontSize:22 }}>🪙</span>
              <div><p style={{ fontSize:18, fontWeight:800, color:'#F59E0B' }}>{(myProfile?.coins ?? 0).toLocaleString()}</p><p style={{ fontSize:11, color:'var(--text3)' }}>Coin</p></div>
            </div>
            <div style={{ flex:1, background:'rgba(56,189,248,0.1)', border:'1px solid rgba(56,189,248,0.3)', borderRadius:14, padding:'10px 14px', display:'flex', alignItems:'center', gap:8 }}>
              <span style={{ fontSize:22 }}>💎</span>
              <div><p style={{ fontSize:18, fontWeight:800, color:'#38BDF8' }}>{(myProfile?.diamonds ?? 0).toLocaleString()}</p><p style={{ fontSize:11, color:'var(--text3)' }}>Elmas</p></div>
            </div>
          </div>
        )}

        {/* Bio */}
        <div style={{ background:'var(--card)', border:'1px solid var(--border)', borderRadius:14, padding:'12px 14px' }}>
          <p style={{ color:'var(--text3)', fontSize:11, marginBottom:6, fontWeight:600, letterSpacing:0.5, textTransform:'uppercase' }}>Bio</p>
          {editing ? (
            <textarea value={editBio} onChange={e => setEditBio(e.target.value)} maxLength={150} rows={3}
              placeholder="Kendini tanıt..."
              style={{ background:'rgba(255,255,255,0.06)', border:'1px solid rgba(255,255,255,0.1)', borderRadius:8, padding:'8px', color:'#fff', fontSize:13, width:'100%', resize:'none', outline:'none' }}/>
          ) : (
            <p style={{ color: target.bio ? '#fff' : 'var(--text3)', fontSize:13, lineHeight:1.6 }}>{target.bio || 'Bio henüz eklenmedi...'}</p>
          )}
        </div>

        {/* Instagram */}
        <div style={{ background:'var(--card)', border:'1px solid var(--border)', borderRadius:14, padding:'12px 14px' }}>
          <p style={{ color:'var(--text3)', fontSize:11, marginBottom:6, fontWeight:600, letterSpacing:0.5, textTransform:'uppercase' }}>📸 Instagram</p>
          {editing ? (
            <input value={editIG} onChange={e => setEditIG(e.target.value)} maxLength={30} placeholder="@kullaniciadi"
              style={{ background:'rgba(255,255,255,0.06)', border:'1px solid rgba(255,255,255,0.1)', borderRadius:8, padding:'8px 10px', color:'#fff', fontSize:13, width:'100%', outline:'none' }}/>
          ) : target.instagram ? (
            <a href={`https://instagram.com/${target.instagram.replace('@','')}`} target="_blank" rel="noopener noreferrer"
              style={{ color:'#E040FB', fontSize:13, textDecoration:'none' }}>@{target.instagram.replace('@','')}</a>
          ) : (
            <p style={{ color:'var(--text3)', fontSize:13 }}>Bağlı değil</p>
          )}
        </div>

        {/* Current room */}
        {target.is_online && currentRoom && (
          <div style={{ background:'rgba(34,197,94,0.08)', border:'1px solid rgba(34,197,94,0.25)', borderRadius:14, padding:'12px 14px', display:'flex', alignItems:'center', justifyContent:'space-between' }}>
            <div>
              <p style={{ color:'var(--text3)', fontSize:11, marginBottom:4, textTransform:'uppercase', letterSpacing:0.5 }}>🟢 Şu an burada</p>
              <p style={{ color:'#4ADE80', fontSize:14, fontWeight:700 }}>{currentRoom.name}</p>
            </div>
            {!isMe && (
              <button onClick={() => onJoinRoom(currentRoom)} style={{ padding:'8px 14px', borderRadius:20, background:'rgba(34,197,94,0.2)', border:'1px solid rgba(34,197,94,0.4)', color:'#4ADE80', cursor:'pointer', fontSize:13, fontWeight:600 }}>
                Katıl 🚪
              </button>
            )}
          </div>
        )}

        {/* Join date */}
        <p style={{ color:'var(--text3)', fontSize:12, textAlign:'center' }}>
          {new Date(target.created_at).toLocaleDateString('tr-TR', { year:'numeric', month:'long', day:'numeric' })} tarihinde katıldı
        </p>

        {/* Save / Cancel */}
        {editing && (
          <div style={{ display:'flex', gap:10 }}>
            <button onClick={() => setEditing(false)} style={{ flex:1, padding:'11px', borderRadius:12, background:'rgba(255,255,255,0.08)', border:'none', color:'var(--text2)', cursor:'pointer', fontSize:14 }}>İptal</button>
            <button onClick={saveProfile} disabled={saving} style={{ flex:2, padding:'11px', borderRadius:12, background:'linear-gradient(135deg,#7C3AED,#9F67FF)', border:'none', color:'#fff', cursor:'pointer', fontSize:14, fontWeight:700 }}>
              {saving ? '⏳' : '💾 Kaydet'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
