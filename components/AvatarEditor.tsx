'use client';
import React, { useState } from 'react';
import Avatar2D from './Avatar2D';
import type { AvatarConfig } from '@/lib/supabase';

interface AvatarEditorProps {
  config: AvatarConfig;
  onChange: (config: AvatarConfig) => void;
  onSave: () => void;
  username: string;
}

type Category = 'skin' | 'hair' | 'top' | 'bottom' | 'accessory';

const SKIN_COLORS = ['#F4C5A0', '#E8A87C', '#D4845A', '#C06030', '#8B4513', '#FDDBB4', '#FFE0C8'];
const HAIR_COLORS = ['#3D1F00', '#1A1A1A', '#8B4513', '#DAA520', '#FF6B6B', '#9B59B6', '#3498DB', '#2ECC71', '#E8E8E8', '#FF1493'];
const EYE_COLORS  = ['#3D1F00', '#1A1A1A', '#1E90FF', '#228B22', '#8B4513', '#9B59B6', '#2ECC71', '#E74C3C'];
const TOP_COLORS  = ['#7C3AED', '#DC2626', '#2563EB', '#16A34A', '#D97706', '#DB2777', '#0891B2', '#4B5563', '#F59E0B', '#EC4899'];
const BOTTOM_COLORS = ['#1E40AF', '#1F2937', '#7C3AED', '#16A34A', '#B45309', '#9D174D', '#1E3A5F', '#374151', '#78350F'];

const HAIR_STYLES = [
  { value: 'long',     label: 'Uzun' },
  { value: 'short',    label: 'Kısa' },
  { value: 'bun',      label: 'Topuz' },
  { value: 'ponytail', label: 'At Kuyruğu' },
  { value: 'spiky',    label: 'Diken' },
];
const TOP_STYLES = [
  { value: 'tshirt',  label: 'T-Shirt' },
  { value: 'hoodie',  label: 'Hoodie' },
  { value: 'dress',   label: 'Elbise' },
  { value: 'crop',    label: 'Crop' },
];
const BOTTOM_STYLES = [
  { value: 'pants',  label: 'Pantolon' },
  { value: 'skirt',  label: 'Etek' },
  { value: 'shorts', label: 'Şort' },
  { value: 'jeans',  label: 'Jean' },
];
const ACCESSORIES = [
  { value: 'none',    label: 'Yok' },
  { value: 'glasses', label: 'Gözlük' },
  { value: 'hat',     label: 'Şapka' },
  { value: 'crown',   label: 'Taç' },
  { value: 'bow',     label: 'Fiyonk' },
];

const CATEGORIES: { key: Category; label: string; emoji: string }[] = [
  { key: 'skin',      label: 'Cilt',     emoji: '🫶' },
  { key: 'hair',      label: 'Saç',      emoji: '💇' },
  { key: 'top',       label: 'Üst',      emoji: '👕' },
  { key: 'bottom',    label: 'Alt',      emoji: '👖' },
  { key: 'accessory', label: 'Aksesuar', emoji: '👑' },
];

export default function AvatarEditor({ config, onChange, onSave, username }: AvatarEditorProps) {
  const [activeCategory, setActiveCategory] = useState<Category>('skin');

  const update = (key: keyof AvatarConfig, value: string) => {
    onChange({ ...config, [key]: value });
  };

  const ColorPicker = ({ colors, activeColor, onSelect }: { colors: string[]; activeColor: string; onSelect: (c: string) => void }) => (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, padding: '8px 0' }}>
      {colors.map((c) => (
        <button
          key={c}
          onClick={() => onSelect(c)}
          style={{
            width: 36,
            height: 36,
            borderRadius: '50%',
            background: c,
            border: activeColor === c ? '3px solid #fff' : '2px solid rgba(255,255,255,0.2)',
            cursor: 'pointer',
            boxShadow: activeColor === c ? '0 0 0 2px #7C3AED' : 'none',
            transition: 'transform 0.1s',
            transform: activeColor === c ? 'scale(1.15)' : 'scale(1)',
          }}
          aria-label={`Renk: ${c}`}
        />
      ))}
    </div>
  );

  const OptionPicker = ({ options, activeValue, onSelect }: { options: { value: string; label: string }[]; activeValue: string; onSelect: (v: string) => void }) => (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, padding: '8px 0' }}>
      {options.map((o) => (
        <button
          key={o.value}
          onClick={() => onSelect(o.value)}
          style={{
            padding: '6px 14px',
            borderRadius: 20,
            background: activeValue === o.value ? '#7C3AED' : 'rgba(255,255,255,0.1)',
            border: activeValue === o.value ? '1px solid #9F67FF' : '1px solid rgba(255,255,255,0.15)',
            color: '#fff',
            fontSize: 13,
            cursor: 'pointer',
            transition: 'all 0.15s',
            fontWeight: activeValue === o.value ? 600 : 400,
          }}
          aria-pressed={activeValue === o.value}
        >
          {o.label}
        </button>
      ))}
    </div>
  );

  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      height: '100%',
      background: 'linear-gradient(180deg, #1a0a2e 0%, #0d0520 100%)',
    }}>
      {/* Header */}
      <div style={{ padding: '16px 20px 8px', borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
        <h2 style={{ fontSize: 18, fontWeight: 700, color: '#E0BBFF' }}>✨ Avatarını Düzenle</h2>
      </div>

      {/* Preview */}
      <div style={{ display: 'flex', justifyContent: 'center', padding: '20px 0 12px' }}>
        <Avatar2D config={config} size={110} username={username} showName isMe />
      </div>

      {/* Category tabs */}
      <div style={{ display: 'flex', borderBottom: '1px solid rgba(255,255,255,0.1)', overflowX: 'auto' }}>
        {CATEGORIES.map((cat) => (
          <button
            key={cat.key}
            onClick={() => setActiveCategory(cat.key)}
            style={{
              flex: '0 0 auto',
              padding: '10px 16px',
              background: 'none',
              border: 'none',
              borderBottom: activeCategory === cat.key ? '2px solid #9F67FF' : '2px solid transparent',
              color: activeCategory === cat.key ? '#E0BBFF' : 'rgba(255,255,255,0.5)',
              cursor: 'pointer',
              fontSize: 13,
              fontWeight: activeCategory === cat.key ? 600 : 400,
              whiteSpace: 'nowrap',
            }}
          >
            {cat.emoji} {cat.label}
          </button>
        ))}
      </div>

      {/* Options panel */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '12px 20px' }}>
        {activeCategory === 'skin' && (
          <>
            <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: 12, marginBottom: 4 }}>Cilt rengi</p>
            <ColorPicker colors={SKIN_COLORS} activeColor={config.skinColor} onSelect={(c) => update('skinColor', c)} />
            <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: 12, margin: '12px 0 4px' }}>Göz rengi</p>
            <ColorPicker colors={EYE_COLORS} activeColor={config.eyeColor} onSelect={(c) => update('eyeColor', c)} />
          </>
        )}

        {activeCategory === 'hair' && (
          <>
            <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: 12, marginBottom: 4 }}>Saç stili</p>
            <OptionPicker options={HAIR_STYLES} activeValue={config.hairStyle} onSelect={(v) => update('hairStyle', v)} />
            <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: 12, margin: '12px 0 4px' }}>Saç rengi</p>
            <ColorPicker colors={HAIR_COLORS} activeColor={config.hairColor} onSelect={(c) => update('hairColor', c)} />
          </>
        )}

        {activeCategory === 'top' && (
          <>
            <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: 12, marginBottom: 4 }}>Üst giysi</p>
            <OptionPicker options={TOP_STYLES} activeValue={config.topStyle} onSelect={(v) => update('topStyle', v)} />
            <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: 12, margin: '12px 0 4px' }}>Renk</p>
            <ColorPicker colors={TOP_COLORS} activeColor={config.topColor} onSelect={(c) => update('topColor', c)} />
          </>
        )}

        {activeCategory === 'bottom' && (
          <>
            <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: 12, marginBottom: 4 }}>Alt giysi</p>
            <OptionPicker options={BOTTOM_STYLES} activeValue={config.bottomStyle} onSelect={(v) => update('bottomStyle', v)} />
            <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: 12, margin: '12px 0 4px' }}>Renk</p>
            <ColorPicker colors={BOTTOM_COLORS} activeColor={config.bottomColor} onSelect={(c) => update('bottomColor', c)} />
          </>
        )}

        {activeCategory === 'accessory' && (
          <>
            <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: 12, marginBottom: 4 }}>Aksesuar</p>
            <OptionPicker options={ACCESSORIES} activeValue={config.accessory} onSelect={(v) => update('accessory', v)} />
          </>
        )}
      </div>

      {/* Save button */}
      <div style={{ padding: '12px 20px 20px' }}>
        <button
          onClick={onSave}
          style={{
            width: '100%',
            padding: '14px',
            borderRadius: 14,
            background: 'linear-gradient(135deg, #7C3AED, #9F67FF)',
            border: 'none',
            color: '#fff',
            fontSize: 16,
            fontWeight: 700,
            cursor: 'pointer',
            boxShadow: '0 4px 20px rgba(124,58,237,0.4)',
          }}
        >
          💾 Kaydet &amp; Odaya Dön
        </button>
      </div>
    </div>
  );
}
