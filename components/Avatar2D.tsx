'use client';
import React from 'react';
import type { AvatarConfig } from '@/lib/supabase';

interface Props {
  config: AvatarConfig;
  size?: number;
  username?: string;
  showName?: boolean;
  isMe?: boolean;
  onClick?: () => void;
}

export default function Avatar2D({ config, size = 80, username, showName = false, isMe = false, onClick }: Props) {
  const { skinColor: s, hairColor: hc, eyeColor: ec, topColor: tc, bottomColor: bc } = config;

  const hairMap: Record<string, React.ReactNode> = {
    long: <><ellipse cx="50" cy="22" rx="22" ry="24" fill={hc}/><rect x="28" y="30" width="8" height="42" rx="4" fill={hc}/><rect x="64" y="30" width="8" height="42" rx="4" fill={hc}/><ellipse cx="50" cy="16" rx="20" ry="12" fill={hc}/></>,
    short: <><ellipse cx="50" cy="18" rx="20" ry="13" fill={hc}/><rect x="30" y="18" width="40" height="12" fill={hc}/></>,
    bun: <><ellipse cx="50" cy="20" rx="20" ry="13" fill={hc}/><circle cx="50" cy="6" r="8" fill={hc}/></>,
    ponytail: <><ellipse cx="50" cy="18" rx="20" ry="13" fill={hc}/><rect x="62" y="18" width="7" height="45" rx="3" fill={hc}/><circle cx="65" cy="63" r="5" fill={hc}/></>,
    spiky: <><polygon points="30,22 36,2 42,20" fill={hc}/><polygon points="42,20 50,0 58,20" fill={hc}/><polygon points="58,20 64,2 70,22" fill={hc}/><ellipse cx="50" cy="22" rx="20" ry="10" fill={hc}/></>,
  };

  const topMap: Record<string, React.ReactNode> = {
    tshirt: <path d="M28,65 L20,58 L28,52 L34,55 Q50,60 66,55 L72,52 L80,58 L72,65 L68,62 Q50,67 32,62 Z" fill={tc}/>,
    hoodie: <path d="M26,65 L16,56 L26,50 L32,54 Q50,60 68,54 L74,50 L84,56 L74,65 L70,61 Q50,68 30,61 Z" fill={tc}/>,
    dress: <path d="M32,65 L28,55 L35,52 Q50,58 65,52 L72,55 L68,65 Q60,82 50,84 Q40,82 32,65 Z" fill={tc}/>,
    crop: <path d="M32,62 L26,56 L32,52 L36,54 Q50,58 64,54 L68,52 L74,56 L68,62 L65,59 Q50,63 35,59 Z" fill={tc}/>,
  };

  const bottomMap: Record<string, React.ReactNode> = {
    pants: <><rect x="33" y="78" width="34" height="10" rx="3" fill={bc}/><rect x="33" y="80" width="14" height="30" rx="4" fill={bc}/><rect x="53" y="80" width="14" height="30" rx="4" fill={bc}/></>,
    skirt: <path d="M32,78 Q50,88 68,78 L72,100 Q60,108 50,108 Q40,108 28,100 Z" fill={bc}/>,
    shorts: <><rect x="33" y="78" width="34" height="18" rx="3" fill={bc}/><rect x="33" y="88" width="14" height="10" rx="3" fill={bc}/><rect x="53" y="88" width="14" height="10" rx="3" fill={bc}/></>,
    jeans: <><rect x="33" y="78" width="34" height="10" rx="3" fill={bc}/><rect x="33" y="80" width="14" height="32" rx="4" fill={bc}/><rect x="53" y="80" width="14" height="32" rx="4" fill={bc}/><line x1="50" y1="82" x2="50" y2="110" stroke="rgba(0,0,0,0.2)" strokeWidth="1"/></>,
  };

  const accMap: Record<string, React.ReactNode> = {
    none: null,
    glasses: <><circle cx="43" cy="38" r="6" fill="none" stroke="#555" strokeWidth="2"/><circle cx="57" cy="38" r="6" fill="none" stroke="#555" strokeWidth="2"/><line x1="37" y1="38" x2="34" y2="37" stroke="#555" strokeWidth="2"/><line x1="49" y1="38" x2="51" y2="38" stroke="#555" strokeWidth="2"/><line x1="63" y1="38" x2="66" y2="37" stroke="#555" strokeWidth="2"/></>,
    hat: <><ellipse cx="50" cy="22" rx="24" ry="5" fill="#222"/><rect x="34" y="4" width="32" height="20" rx="4" fill="#333"/></>,
    crown: <><polygon points="30,22 34,8 42,18 50,4 58,18 66,8 70,22" fill="#FFD700"/><ellipse cx="50" cy="22" rx="22" ry="4" fill="#FFD700"/></>,
    bow: <><polygon points="38,8 50,16 38,24" fill="#FF69B4" opacity="0.9"/><polygon points="62,8 50,16 62,24" fill="#FF69B4" opacity="0.9"/><circle cx="50" cy="16" r="4" fill="#FF1493"/></>,
  };

  return (
    <div style={{ display:'flex', flexDirection:'column', alignItems:'center', gap:3, cursor: onClick ? 'pointer' : 'default' }} onClick={onClick}>
      <svg width={size} height={size*1.4} viewBox="0 0 100 140"
        style={{ filter: isMe ? 'drop-shadow(0 0 8px rgba(159,103,255,0.9))' : 'drop-shadow(0 2px 6px rgba(0,0,0,0.6))' }}>
        {/* Legs */}
        <rect x="34" y="108" width="12" height="22" rx="5" fill={s}/>
        <rect x="54" y="108" width="12" height="22" rx="5" fill={s}/>
        {/* Shoes */}
        <ellipse cx="40" cy="130" rx="10" ry="5" fill="#1a1a2e"/>
        <ellipse cx="60" cy="130" rx="10" ry="5" fill="#1a1a2e"/>
        {/* Bottom */}
        {bottomMap[config.bottomStyle] || bottomMap.pants}
        {/* Torso */}
        <path d="M34,65 Q50,72 66,65 L68,80 Q50,86 32,80 Z" fill={s}/>
        {/* Arms */}
        <path d="M32,65 Q20,72 22,86" stroke={s} strokeWidth="11" strokeLinecap="round" fill="none"/>
        <path d="M68,65 Q80,72 78,86" stroke={s} strokeWidth="11" strokeLinecap="round" fill="none"/>
        <circle cx="22" cy="88" r="7" fill={s}/>
        <circle cx="78" cy="88" r="7" fill={s}/>
        {/* Top */}
        {topMap[config.topStyle] || topMap.tshirt}
        {/* Neck */}
        <rect x="44" y="52" width="12" height="14" rx="4" fill={s}/>
        {/* Hair back */}
        {hairMap[config.hairStyle] || hairMap.long}
        {/* Head */}
        <ellipse cx="50" cy="34" rx="19" ry="20" fill={s}/>
        <ellipse cx="31" cy="34" rx="4" ry="5" fill={s}/>
        <ellipse cx="69" cy="34" rx="4" ry="5" fill={s}/>
        {/* Eyes */}
        <ellipse cx="43" cy="35" rx="5" ry="6" fill="white"/>
        <ellipse cx="57" cy="35" rx="5" ry="6" fill="white"/>
        <ellipse cx="44" cy="36" rx="3" ry="4" fill={ec}/>
        <ellipse cx="58" cy="36" rx="3" ry="4" fill={ec}/>
        <circle cx="45" cy="34" r="1.2" fill="white" opacity="0.9"/>
        <circle cx="59" cy="34" r="1.2" fill="white" opacity="0.9"/>
        {/* Blush */}
        <ellipse cx="36" cy="41" rx="5" ry="3" fill="#FFB3B3" opacity="0.55"/>
        <ellipse cx="64" cy="41" rx="5" ry="3" fill="#FFB3B3" opacity="0.55"/>
        {/* Nose & mouth */}
        <ellipse cx="50" cy="41" rx="2" ry="1.5" fill="rgba(0,0,0,0.1)"/>
        <path d="M45,46 Q50,51 55,46" stroke="rgba(0,0,0,0.25)" strokeWidth="1.5" fill="none" strokeLinecap="round"/>
        {/* Accessory */}
        {accMap[config.accessory] || null}
        {/* isMe indicator */}
        {isMe && <circle cx="50" cy="2" r="3" fill="#9F67FF" opacity="0.9"/>}
      </svg>
      {showName && username && (
        <div style={{ background:'rgba(0,0,0,0.65)', color:'#fff', fontSize: size*0.13, padding:'2px 7px', borderRadius:8, whiteSpace:'nowrap', maxWidth: size*1.6, overflow:'hidden', textOverflow:'ellipsis', border: isMe ? '1px solid rgba(159,103,255,0.5)' : 'none' }}>
          {username}
        </div>
      )}
    </div>
  );
}
