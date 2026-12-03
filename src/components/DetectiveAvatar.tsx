import React, { useEffect, useId, useState } from 'react';
import { EquipmentItem, LootGearInstance, LootGearSlot, SkinId } from '../types';
import { PaladinPaperdollModel } from './PaladinPaperdollModel';

export type AvatarMood = 'happy' | 'thinking' | 'encouraging' | 'celebrating' | 'curious';

interface Props {
  mood?: AvatarMood;
  equippedGear?: Partial<Record<EquipmentItem['slot'], string>>;
  equippedLoot?: Partial<Record<LootGearSlot, LootGearInstance>>;
  skinId?: SkinId;
  size?: number;
  animated?: boolean;
  /** 'auto': 有8部位装备且非迷你头像时默认展示实时穿戴建模；'model': 强制8部位全身建模；'portrait': 强制暗黑4写实原画 */
  renderMode?: 'auto' | 'model' | 'portrait';
}

const SKIN_BORDER_COLORS: Record<SkinId, { border: string; glow: string }> = {
  skin_classic: { border: '#D97706', glow: 'rgba(217, 119, 6, 0.35)' },
  skin_ice: { border: '#38BDF8', glow: 'rgba(56, 189, 248, 0.45)' },
  skin_ninja: { border: '#EF4444', glow: 'rgba(239, 68, 68, 0.45)' },
  skin_wizard: { border: '#A855F7', glow: 'rgba(168, 85, 247, 0.48)' },
  skin_astronaut: { border: '#7DD3FC', glow: 'rgba(125, 211, 252, 0.55)' },
  skin_dragon: { border: '#F97316', glow: 'rgba(249, 115, 22, 0.55)' },
  skin_gold_king: { border: '#FACC15', glow: 'rgba(250, 204, 21, 0.6)' },
  skin_mecha: { border: '#22D3EE', glow: 'rgba(34, 211, 238, 0.65)' },
};

export const DetectiveAvatar: React.FC<Props> = ({
  mood = 'happy',
  equippedLoot = {},
  skinId = 'skin_classic',
  size = 116,
  animated = true,
  renderMode = 'auto',
}) => {
  const rawId = useId();
  const uid = rawId.replace(/:/g, '');
  const [imgFailed, setImgFailed] = useState(false);

  const wornItems = Object.values(equippedLoot).filter(Boolean) as LootGearInstance[];

  // 当需要展示 8 部位单件穿戴差异时，直接渲染分层暗黑全身建模（穿哪件显哪件，脱哪件少哪件！）
  const useLayeredModel =
    renderMode === 'model' || (renderMode === 'auto' && size >= 76 && wornItems.length > 0);

  const orangeCount = wornItems.filter((g) => g.rarity === 'orange').length;
  const mythicCount = wornItems.filter((g) => g.rarity === 'mythic').length;
  const hasOrangeGear = orangeCount > 0;
  const hasMythicGear = mythicCount > 0;

  // 若未装备特定皮肤（处于默认经典装）且穿戴 3 件及以上橙装/太古神装，直接触发暗黑觉醒全身写实原画！
  const artKey =
    skinId === 'skin_classic' && mythicCount >= 3
      ? 'skin_mecha'
      : skinId === 'skin_classic' && orangeCount >= 3
      ? 'legendary_orange'
      : skinId || 'skin_classic';

  const imgSrc = `${import.meta.env.BASE_URL}paladins/${artKey}.jpg`;

  useEffect(() => {
    setImgFailed(false);
  }, [imgSrc]);

  if (useLayeredModel) {
    return (
      <PaladinPaperdollModel
        equippedLoot={equippedLoot}
        skinId={skinId}
        size={size}
        mood={mood}
        animated={animated}
      />
    );
  }

  // 元素装备微光色边反馈
  const dominantStyle = wornItems.find((g) => g.rarity !== 'blue')?.visualStyle;
  const elementalShadow =
    dominantStyle === 'frost'
      ? 'drop-shadow(0 0 8px rgba(56, 189, 248, 0.55))'
      : dominantStyle === 'flame'
      ? 'drop-shadow(0 0 8px rgba(249, 115, 22, 0.6))'
      : dominantStyle === 'arcane'
      ? 'drop-shadow(0 0 8px rgba(168, 85, 247, 0.55))'
      : undefined;

  const skinTheme = SKIN_BORDER_COLORS[skinId] || SKIN_BORDER_COLORS.skin_classic;
  const isCompact = size <= 54;
  const rarityFrameClass = hasMythicGear || artKey === 'skin_mecha'
    ? 'mythic-slot'
    : hasOrangeGear || artKey === 'legendary_orange'
    ? 'legendary-slot'
    : '';

  const borderColor = hasMythicGear
    ? '#22D3EE'
    : hasOrangeGear
    ? '#F97316'
    : skinTheme.border;

  const boxShadow = hasMythicGear
    ? '0 0 22px rgba(34, 211, 238, 0.72), inset 0 0 18px rgba(0, 0, 0, 0.75)'
    : hasOrangeGear
    ? '0 0 20px rgba(249, 115, 22, 0.7), inset 0 0 18px rgba(0, 0, 0, 0.75)'
    : `0 6px 18px rgba(0, 0, 0, 0.65), 0 0 14px ${skinTheme.glow}`;

  return (
    <div
      className={`paladin-portrait-shell ${rarityFrameClass} ${animated ? 'avatar-float' : ''}`}
      style={{
        width: size,
        height: size,
        borderRadius: isCompact ? '50%' : '18%',
        borderColor,
        boxShadow,
        filter: elementalShadow,
      }}
      aria-label="暗黑4写实人类圣骑士英雄"
    >
      {!imgFailed ? (
        <img
          src={imgSrc}
          alt="人类圣骑士"
          onError={() => setImgFailed(true)}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            objectPosition: 'center top',
            display: 'block',
            userSelect: 'none',
          }}
        />
      ) : (
        <svg viewBox="0 0 64 64" width={size * 0.72} height={size * 0.72} aria-hidden="true">
          <path d="M12 10 L52 10 L48 40 L32 56 L16 40 Z" fill="#1E293B" stroke="#F59E0B" strokeWidth="3" />
          <rect x="29" y="18" width="6" height="28" rx="1.5" fill="#FACC15" />
          <rect x="21" y="26" width="22" height="6" rx="1.5" fill="#FACC15" />
        </svg>
      )}

      {/* 暗黑深邃暗角光影遮罩 */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background:
            'radial-gradient(circle at 50% 42%, transparent 56%, rgba(10, 8, 14, 0.62) 100%)',
          pointerEvents: 'none',
        }}
      />

      {/* 🧡 橙装 / 🌌 太古神装专属全屏动态粒子眩光 SVG 叠加层 */}
      {(hasOrangeGear || hasMythicGear || artKey === 'legendary_orange' || artKey === 'skin_mecha') && (
        <svg
          viewBox="0 0 120 120"
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            pointerEvents: 'none',
            overflow: 'visible',
          }}
        >
          <defs>
            <filter id={`fx-${uid}`} x="-30%" y="-30%" width="160%" height="160%">
              <feGaussianBlur stdDeviation="1.6" result="b" />
              <feMerge>
                <feMergeNode in="b" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>
          <g filter={`url(#fx-${uid})`}>
            <circle cx="18" cy="94" r="2.8" fill={hasMythicGear ? '#67E8F9' : '#FEF08A'} className="ember-rise-1" />
            <circle cx="102" cy="88" r="2.6" fill={hasMythicGear ? '#E879F9' : '#FB923C'} className="ember-rise-2" />
            <circle cx="28" cy="64" r="2.2" fill={hasMythicGear ? '#FFFFFF' : '#FACC15'} className="ember-rise-3" />
            <circle cx="94" cy="60" r="2.4" fill={hasMythicGear ? '#22D3EE' : '#F97316'} className="ember-rise-4" />
            <circle cx="48" cy="102" r="2.1" fill={hasMythicGear ? '#C084FC' : '#FDE047'} className="ember-rise-2" />
            <circle cx="76" cy="100" r="2.2" fill={hasMythicGear ? '#67E8F9' : '#FB923C'} className="ember-rise-1" />

            <path
              d="M22 22 L24 28 L30 30 L24 32 L22 38 L20 32 L14 30 L20 28 Z"
              fill={hasMythicGear ? '#ECFEFF' : '#FEF9C3'}
              className="glare-twinkle"
            />
            <path
              d="M98 20 L99.5 24.5 L104 26 L99.5 27.5 L98 32 L96.5 27.5 L92 26 L96.5 24.5 Z"
              fill={hasMythicGear ? '#67E8F9' : '#FDE047'}
              className="glare-twinkle"
            />
          </g>
        </svg>
      )}

      {/* 战斗欢呼 / 思考微角标（不遮挡圣骑士脸部和主体盔甲） */}
      {!isCompact && (mood === 'celebrating' || mood === 'thinking') && (
        <span
          style={{
            position: 'absolute',
            top: 4,
            right: 5,
            fontSize: size >= 120 ? 18 : 14,
            lineHeight: 1,
            filter: 'drop-shadow(0 0 6px rgba(250, 204, 21, 0.9))',
            pointerEvents: 'none',
            zIndex: 3,
          }}
        >
          {mood === 'celebrating' ? '⚔️' : '💡'}
        </span>
      )}
    </div>
  );
};
