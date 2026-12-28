'use client';
import React from 'react';
import type { AvatarConfig } from '@/lib/supabase';

interface Avatar2DProps {
  config: AvatarConfig;
  size?: number;
  username?: string;
  showName?: boolean;
  isMe?: boolean;
}

export default function Avatar2D({
  config,
  size = 80,
  username,
  showName = false,
  isMe = false,
}: Avatar2DProps) {
  const s = config.skinColor;
  const hc = config.hairColor;
  const ec = config.eyeColor;
  const tc = config.topColor;
  const bc = config.bottomColor;

  /* ── Hair shapes ── */
  const hair = {
    long: (
      <>
        {/* Back hair */}
        <ellipse cx="50" cy="22" rx="22" ry="24" fill={hc} />
        <rect x="28" y="30" width="8" height="40" rx="4" fill={hc} />
        <rect x="64" y="30" width="8" height="40" rx="4" fill={hc} />
        {/* Top hair */}
        <ellipse cx="50" cy="16" rx="20" ry="12" fill={hc} />
      </>
    ),
    short: (
      <>
        <ellipse cx="50" cy="18" rx="20" ry="13" fill={hc} />
        <rect x="30" y="18" width="40" height="12" rx="0" fill={hc} />
      </>
    ),
    bun: (
      <>
        <ellipse cx="50" cy="20" rx="20" ry="13" fill={hc} />
        <circle cx="50" cy="6" r="8" fill={hc} />
        <circle cx="50" cy="6" r="5" fill={hc} opacity="0.8" />
      </>
    ),
    ponytail: (
      <>
        <ellipse cx="50" cy="18" rx="20" ry="13" fill={hc} />
        <rect x="62" y="18" width="7" height="45" rx="3" fill={hc} />
        <circle cx="65" cy="63" r="5" fill={hc} />
      </>
    ),
    spiky: (
      <>
        <polygon points="30,22 36,2 42,20" fill={hc} />
        <polygon points="42,20 50,0 58,20" fill={hc} />
        <polygon points="58,20 64,2 70,22" fill={hc} />
        <ellipse cx="50" cy="22" rx="20" ry="10" fill={hc} />
      </>
    ),
  };

  /* ── Top (shirt) shapes ── */
  const top = {
    tshirt: (
      <path
        d="M28,65 L20,58 L28,52 L34,55 Q50,60 66,55 L72,52 L80,58 L72,65 L68,62 Q50,67 32,62 Z"
        fill={tc}
      />
    ),
    hoodie: (
      <path
        d="M26,65 L16,56 L26,50 L32,54 Q50,60 68,54 L74,50 L84,56 L74,65 L70,61 Q50,68 30,61 Z"
        fill={tc}
      />
    ),
    dress: (
      <path
        d="M32,65 L28,55 L35,52 Q50,58 65,52 L72,55 L68,65 Q60,80 50,82 Q40,80 32,65 Z"
        fill={tc}
      />
    ),
    crop: (
      <path
        d="M32,62 L26,56 L32,52 L36,54 Q50,58 64,54 L68,52 L74,56 L68,62 L65,59 Q50,63 35,59 Z"
        fill={tc}
      />
    ),
  };

  /* ── Bottom (pants/skirt) ── */
  const bottom = {
    pants: (
      <>
        <rect x="33" y="80" width="14" height="30" rx="4" fill={bc} />
        <rect x="53" y="80" width="14" height="30" rx="4" fill={bc} />
        <rect x="33" y="78" width="34" height="10" rx="3" fill={bc} />
      </>
    ),
    skirt: (
      <path
        d="M32,78 Q50,88 68,78 L72,100 Q60,108 50,108 Q40,108 28,100 Z"
        fill={bc}
      />
    ),
    shorts: (
      <>
        <rect x="33" y="78" width="34" height="18" rx="3" fill={bc} />
        <rect x="33" y="88" width="14" height="10" rx="3" fill={bc} />
        <rect x="53" y="88" width="14" height="10" rx="3" fill={bc} />
      </>
    ),
    jeans: (
      <>
        <rect x="33" y="78" width="34" height="10" rx="3" fill={bc} />
        <rect x="33" y="80" width="14" height="32" rx="4" fill={bc} />
        <rect x="53" y="80" width="14" height="32" rx="4" fill={bc} />
        {/* Seam line */}
        <line x1="50" y1="82" x2="50" y2="110" stroke="rgba(0,0,0,0.2)" strokeWidth="1" />
      </>
    ),
  };

  /* ── Accessories ── */
  const accessory = {
    none: null,
    glasses: (
      <>
        <circle cx="43" cy="38" r="6" fill="none" stroke="#555" strokeWidth="2" />
        <circle cx="57" cy="38" r="6" fill="none" stroke="#555" strokeWidth="2" />
        <line x1="37" y1="38" x2="34" y2="37" stroke="#555" strokeWidth="2" />
        <line x1="49" y1="38" x2="51" y2="38" stroke="#555" strokeWidth="2" />
        <line x1="63" y1="38" x2="66" y2="37" stroke="#555" strokeWidth="2" />
      </>
    ),
    hat: (
      <>
        <ellipse cx="50" cy="22" rx="24" ry="5" fill="#222" />
        <rect x="34" y="4" width="32" height="20" rx="4" fill="#333" />
      </>
    ),
    crown: (
      <>
        <polygon points="30,22 34,8 42,18 50,4 58,18 66,8 70,22" fill="#FFD700" />
        <ellipse cx="50" cy="22" rx="22" ry="4" fill="#FFD700" />
      </>
    ),
    bow: (
      <>
        <polygon points="38,8 50,16 38,24" fill="#FF69B4" opacity="0.9" />
        <polygon points="62,8 50,16 62,24" fill="#FF69B4" opacity="0.9" />
        <circle cx="50" cy="16" r="4" fill="#FF1493" />
      </>
    ),
  };

  const hairEl = hair[config.hairStyle as keyof typeof hair] || hair.long;
  const topEl = top[config.topStyle as keyof typeof top] || top.tshirt;
  const bottomEl = bottom[config.bottomStyle as keyof typeof bottom] || bottom.pants;
  const accEl = accessory[config.accessory as keyof typeof accessory] || null;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2 }}>
      <svg
        width={size}
        height={size * 1.4}
        viewBox="0 0 100 140"
        style={{ filter: isMe ? 'drop-shadow(0 0 6px rgba(180,100,255,0.8))' : 'drop-shadow(0 2px 4px rgba(0,0,0,0.5))' }}
      >
        {/* === BODY === */}
        {/* Legs */}
        <rect x="34" y="108" width="12" height="22" rx="5" fill={s} />
        <rect x="54" y="108" width="12" height="22" rx="5" fill={s} />
        {/* Shoes */}
        <ellipse cx="40" cy="130" rx="9" ry="5" fill="#222" />
        <ellipse cx="60" cy="130" rx="9" ry="5" fill="#222" />

        {/* Bottom clothes */}
        {bottomEl}

        {/* Torso */}
        <path d="M34,65 Q50,72 66,65 L68,80 Q50,86 32,80 Z" fill={s} />

        {/* Arms */}
        <path d="M32,65 Q20,72 22,86" stroke={s} strokeWidth="11" strokeLinecap="round" fill="none" />
        <path d="M68,65 Q80,72 78,86" stroke={s} strokeWidth="11" strokeLinecap="round" fill="none" />

        {/* Hands */}
        <circle cx="22" cy="88" r="7" fill={s} />
        <circle cx="78" cy="88" r="7" fill={s} />

        {/* Top clothes (over torso) */}
        {topEl}

        {/* Neck */}
        <rect x="44" y="52" width="12" height="14" rx="4" fill={s} />

        {/* Head back / hair back */}
        {hairEl}

        {/* Head */}
        <ellipse cx="50" cy="34" rx="19" ry="20" fill={s} />

        {/* Ears */}
        <ellipse cx="31" cy="34" rx="4" ry="5" fill={s} />
        <ellipse cx="69" cy="34" rx="4" ry="5" fill={s} />

        {/* Eyes */}
        <ellipse cx="43" cy="35" rx="5" ry="6" fill="white" />
        <ellipse cx="57" cy="35" rx="5" ry="6" fill="white" />
        <ellipse cx="44" cy="36" rx="3" ry="4" fill={ec} />
        <ellipse cx="58" cy="36" rx="3" ry="4" fill={ec} />
        {/* Eye shine */}
        <circle cx="45" cy="34" r="1.2" fill="white" opacity="0.9" />
        <circle cx="59" cy="34" r="1.2" fill="white" opacity="0.9" />

        {/* Blush */}
        <ellipse cx="36" cy="41" rx="5" ry="3" fill="#FFB3B3" opacity="0.6" />
        <ellipse cx="64" cy="41" rx="5" ry="3" fill="#FFB3B3" opacity="0.6" />

        {/* Nose */}
        <ellipse cx="50" cy="41" rx="2" ry="1.5" fill="rgba(0,0,0,0.12)" />

        {/* Mouth */}
        <path d="M45,46 Q50,51 55,46" stroke="rgba(0,0,0,0.3)" strokeWidth="1.5" fill="none" strokeLinecap="round" />

        {/* Accessory */}
        {accEl}
      </svg>

      {showName && username && (
        <div
          style={{
            background: 'rgba(0,0,0,0.6)',
            color: '#fff',
            fontSize: size * 0.13,
            padding: '2px 6px',
            borderRadius: 8,
            whiteSpace: 'nowrap',
            maxWidth: size * 1.5,
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            border: isMe ? '1px solid rgba(180,100,255,0.6)' : 'none',
          }}
        >
          {username}
        </div>
      )}
    </div>
  );
}
