import React, { useEffect, useId, useState } from 'react';
import { EquipmentItem, GearSetId, LootGearInstance, LootGearSlot, SkinId } from '../types';
import { LOOT_RARITY_META, LOOT_TEMPLATES } from '../data/lootData';
import { GearArtwork } from './GearArtwork';

export type AvatarMood = 'happy' | 'thinking' | 'encouraging' | 'celebrating' | 'curious';

interface Props {
  mood?: AvatarMood;
  equippedGear?: Partial<Record<EquipmentItem['slot'], string>>;
  equippedLoot?: Partial<Record<LootGearSlot, LootGearInstance>>;
  skinId?: SkinId;
  size?: number;
  animated?: boolean;
  /** 保留兼容属性；全站统一采用暴雪暗黑4写实油画风圣骑士 */
  renderMode?: 'auto' | 'model' | 'portrait';
  /** 图鉴试穿时强制按所选装备实时切换对应写实圣骑士原画 */
  preferGearArt?: boolean;
}

const ART_BORDER_COLORS: Record<string, { border: string; glow: string }> = {
  skin_classic: { border: '#D97706', glow: 'rgba(217, 119, 6, 0.35)' },
  skin_ice: { border: '#38BDF8', glow: 'rgba(56, 189, 248, 0.45)' },
  skin_ninja: { border: '#EF4444', glow: 'rgba(239, 68, 68, 0.45)' },
  skin_wizard: { border: '#A855F7', glow: 'rgba(168, 85, 247, 0.48)' },
  skin_astronaut: { border: '#7DD3FC', glow: 'rgba(125, 211, 252, 0.55)' },
  skin_dragon: { border: '#F97316', glow: 'rgba(249, 115, 22, 0.55)' },
  skin_gold_king: { border: '#FACC15', glow: 'rgba(250, 204, 21, 0.6)' },
  skin_mecha: { border: '#22D3EE', glow: 'rgba(34, 211, 238, 0.65)' },
  legendary_orange: { border: '#F97316', glow: 'rgba(249, 115, 22, 0.7)' },
  set_thunder: { border: '#38BDF8', glow: 'rgba(56, 189, 248, 0.62)' },
  set_emerald: { border: '#10B981', glow: 'rgba(16, 185, 129, 0.58)' },
  set_blood: { border: '#E11D48', glow: 'rgba(225, 29, 72, 0.68)' },
  set_inferno: { border: '#EA580C', glow: 'rgba(234, 88, 12, 0.72)' },
  set_void: { border: '#22D3EE', glow: 'rgba(34, 211, 238, 0.75)' },
};

const SET_TO_ART: Record<GearSetId, string> = {
  set_thunder: 'set_thunder',
  set_emerald: 'set_emerald',
  set_blood: 'set_blood',
  set_inferno: 'set_inferno',
  set_void: 'set_void',
};

/**
 * 根据当前穿戴的 8 部位装备，智能匹配最贴合的 14 套暴雪暗黑 4 写实圣骑士原画之一
 * - 若穿着 5 大套装（雷霆/翡翠/鲜血/炎魔/虚空）部件，优先按套装权重切换对应专属写实原画！
 * - 若穿着经典高阶散件（寒冰/奥术/暗影/烈焰/黄金/太古），自动切换对应风格写实原画！
 */
function resolveRealisticArtKey(
  skinId: SkinId,
  wornItems: LootGearInstance[],
  preferGearArt: boolean
): string {
  // 如果用户主动穿戴了非默认皮肤（且非图鉴试穿），优先尊重皮肤选择
  if (skinId !== 'skin_classic' && !preferGearArt) {
    return skinId;
  }
  if (wornItems.length === 0) return skinId || 'skin_classic';

  // 1. 优先统计 5 大完整套装的穿戴权重（头盔/胸甲/武器/圣盾权重更高，换上单件高阶套装即可感知！）
  const setScores: Partial<Record<GearSetId, number>> = {};
  wornItems.forEach((item) => {
    const sid =
      item.setId || LOOT_TEMPLATES.find((t) => t.id === item.templateId)?.setId;
    if (!sid) return;
    const slotWeight =
      item.slot === 'armor' || item.slot === 'tool' || item.slot === 'hat' || item.slot === 'badge'
        ? 3
        : 2;
    const rarityWeight = LOOT_RARITY_META[item.rarity].rank;
    setScores[sid] = (setScores[sid] || 0) + slotWeight * rarityWeight;
  });

  const bestSet = (Object.entries(setScores) as [GearSetId, number][])
    .sort((a, b) => b[1] - a[1])[0];
  if (bestSet && bestSet[1] > 0) {
    return SET_TO_ART[bestSet[0]];
  }

  // 2. 经典 40 件散件按稀有度与视觉主题自动切换对应写实原画
  const mythicCount = wornItems.filter((g) => g.rarity === 'mythic').length;
  const orangeCount = wornItems.filter((g) => g.rarity === 'orange').length;
  if (mythicCount >= 2 || wornItems.some((g) => g.rarity === 'mythic' && (g.slot === 'armor' || g.slot === 'hat' || g.slot === 'tool'))) {
    return 'skin_mecha';
  }
  if (orangeCount >= 2 || wornItems.some((g) => g.rarity === 'orange' && (g.slot === 'armor' || g.slot === 'hat' || g.slot === 'tool'))) {
    return 'legendary_orange';
  }

  const styleScores: Record<string, number> = {};
  wornItems.forEach((g) => {
    if (!g.visualStyle || g.visualStyle === 'steel') return;
    const w = (g.slot === 'armor' || g.slot === 'hat' || g.slot === 'tool' ? 3 : 1) * LOOT_RARITY_META[g.rarity].rank;
    styleScores[g.visualStyle] = (styleScores[g.visualStyle] || 0) + w;
  });
  const topStyle = Object.entries(styleScores).sort((a, b) => b[1] - a[1])[0]?.[0];
  if (topStyle === 'flame') return 'skin_dragon';
  if (topStyle === 'holy') return 'skin_gold_king';
  if (topStyle === 'arcane') return 'skin_wizard';
  if (topStyle === 'shadow') return 'skin_ninja';
  if (topStyle === 'frost') return 'skin_ice';

  return skinId || 'skin_classic';
}

export const DetectiveAvatar: React.FC<Props> = ({
  mood = 'happy',
  equippedLoot = {},
  skinId = 'skin_classic',
  size = 116,
  animated = true,
  preferGearArt = false,
}) => {
  const rawId = useId();
  const uid = rawId.replace(/:/g, '');
  const [imgFailed, setImgFailed] = useState(false);

  const wornItems = Object.values(equippedLoot).filter(Boolean) as LootGearInstance[];
  const orangeCount = wornItems.filter((g) => g.rarity === 'orange').length;
  const mythicCount = wornItems.filter((g) => g.rarity === 'mythic').length;
  const mythicUniqueCount = wornItems.filter((g) => g.rarity === 'mythic_unique').length;
  const hasOrangeGear = orangeCount > 0;
  const hasMythicGear = mythicCount > 0;
  const hasMythicUnique = mythicUniqueCount > 0;

  const artKey =
    hasMythicUnique && (preferGearArt || skinId === 'skin_classic')
      ? 'set_void'
      : resolveRealisticArtKey(skinId, wornItems, preferGearArt);
  const imgSrc = `${import.meta.env.BASE_URL}paladins/${artKey}.jpg`;

  useEffect(() => {
    setImgFailed(false);
  }, [imgSrc]);

  const theme = ART_BORDER_COLORS[artKey] || ART_BORDER_COLORS.skin_classic;
  const isCompact = size <= 54;
  const showRelicBadges = size >= 110 && (Boolean(equippedLoot.tool) || Boolean(equippedLoot.badge));

  const rarityFrameClass = hasMythicUnique
    ? 'mythic-unique-slot'
    : hasMythicGear || artKey === 'skin_mecha' || artKey === 'set_void'
    ? 'mythic-slot'
    : hasOrangeGear || artKey === 'legendary_orange' || artKey === 'set_blood' || artKey === 'set_inferno'
    ? 'legendary-slot'
    : '';

  const borderColor = hasMythicUnique
    ? '#D946EF'
    : hasMythicGear
    ? '#22D3EE'
    : hasOrangeGear
    ? '#F97316'
    : theme.border;

  const boxShadow = hasMythicUnique
    ? '0 0 28px rgba(217, 70, 239, 0.88), 0 0 18px rgba(250, 204, 21, 0.65), inset 0 0 18px rgba(0, 0, 0, 0.72)'
    : hasMythicGear
    ? '0 0 22px rgba(34, 211, 238, 0.72), inset 0 0 18px rgba(0, 0, 0, 0.75)'
    : hasOrangeGear
    ? '0 0 20px rgba(249, 115, 22, 0.7), inset 0 0 18px rgba(0, 0, 0, 0.75)'
    : `0 6px 18px rgba(0, 0, 0, 0.65), 0 0 14px ${theme.glow}`;

  return (
    <div
      className={`paladin-portrait-shell ${rarityFrameClass} ${animated ? 'avatar-float' : ''}`}
      style={{
        width: size,
        height: size,
        borderRadius: isCompact ? '50%' : '18%',
        borderColor,
        boxShadow,
      }}
      aria-label="暗黑4写实人类圣骑士英雄"
    >
      {!imgFailed ? (
        <img
          src={imgSrc}
          alt="暗黑4写实人类圣骑士"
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
      {(hasOrangeGear ||
        hasMythicGear ||
        artKey === 'legendary_orange' ||
        artKey === 'skin_mecha' ||
        artKey === 'set_blood' ||
        artKey === 'set_inferno' ||
        artKey === 'set_void') && (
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
            <circle cx="18" cy="94" r="2.8" fill={hasMythicGear || artKey === 'set_void' ? '#67E8F9' : '#FEF08A'} className="ember-rise-1" />
            <circle cx="102" cy="88" r="2.6" fill={hasMythicGear || artKey === 'set_void' ? '#E879F9' : '#FB923C'} className="ember-rise-2" />
            <circle cx="28" cy="64" r="2.2" fill={hasMythicGear || artKey === 'set_void' ? '#FFFFFF' : '#FACC15'} className="ember-rise-3" />
            <circle cx="94" cy="60" r="2.4" fill={hasMythicGear || artKey === 'set_void' ? '#22D3EE' : '#F97316'} className="ember-rise-4" />
            <circle cx="48" cy="102" r="2.1" fill={hasMythicGear || artKey === 'set_void' ? '#C084FC' : '#FDE047'} className="ember-rise-2" />
            <circle cx="76" cy="100" r="2.2" fill={hasMythicGear || artKey === 'set_void' ? '#67E8F9' : '#FB923C'} className="ember-rise-1" />

            <path
              d="M22 22 L24 28 L30 30 L24 32 L22 38 L20 32 L14 30 L20 28 Z"
              fill={hasMythicGear || artKey === 'set_void' ? '#ECFEFF' : '#FEF9C3'}
              className="glare-twinkle"
            />
            <path
              d="M98 20 L99.5 24.5 L104 26 L99.5 27.5 L98 32 L96.5 27.5 L92 26 L96.5 24.5 Z"
              fill={hasMythicGear || artKey === 'set_void' ? '#67E8F9' : '#FDE047'}
              className="glare-twinkle"
            />
          </g>
        </svg>
      )}

      {/* 大尺寸英雄展示底角：实时显示当前手握主武器 & 副手圣盾徽章（不遮挡写实圣骑士面容与盔甲！） */}
      {showRelicBadges && (
        <>
          {equippedLoot.tool && (
            <div
              title={`当前武器：${equippedLoot.tool.name}`}
              style={{
                position: 'absolute',
                left: 4,
                bottom: 4,
                borderRadius: 8,
                overflow: 'hidden',
                boxShadow: '0 2px 8px rgba(0,0,0,0.85)',
                pointerEvents: 'none',
                zIndex: 3,
              }}
            >
              <GearArtwork item={equippedLoot.tool} size={size >= 145 ? 30 : 24} />
            </div>
          )}
          {equippedLoot.badge && (
            <div
              title={`当前圣盾：${equippedLoot.badge.name}`}
              style={{
                position: 'absolute',
                right: 4,
                bottom: 4,
                borderRadius: 8,
                overflow: 'hidden',
                boxShadow: '0 2px 8px rgba(0,0,0,0.85)',
                pointerEvents: 'none',
                zIndex: 3,
              }}
            >
              <GearArtwork item={equippedLoot.badge} size={size >= 145 ? 30 : 24} />
            </div>
          )}
        </>
      )}

      {/* 战斗欢呼 / 思考微角标 */}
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
