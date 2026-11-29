import React, { useId } from 'react';
import { EquipmentItem, LootGearInstance, LootGearSlot, SkinId } from '../types';

export type AvatarMood = 'happy' | 'thinking' | 'encouraging' | 'celebrating' | 'curious';

interface Props {
  mood?: AvatarMood;
  equippedGear?: Partial<Record<EquipmentItem['slot'], string>>;
  equippedLoot?: Partial<Record<LootGearSlot, LootGearInstance>>;
  skinId?: SkinId;
  size?: number;
  animated?: boolean;
}

interface ArmorPalette {
  armorLight: string;
  armorDark: string;
  trim: string;
  tabard: string;
  capeMain: string;
  haloA: string;
  haloB: string;
  eyeGlow: string;
  hair: string;
}

const PALADIN_SETS: Record<SkinId, ArmorPalette> = {
  skin_classic: {
    armorLight: '#E2E8F0', armorDark: '#64748B', trim: '#F59E0B',
    tabard: '#1D4ED8', capeMain: '#1E3A8A',
    haloA: '#FDE68A', haloB: '#3B82F6', eyeGlow: '#38BDF8', hair: '#451A03',
  },
  skin_ice: {
    armorLight: '#E0F2FE', armorDark: '#0284C7', trim: '#7DD3FC',
    tabard: '#0369A1', capeMain: '#0C4A6E',
    haloA: '#BAE6FD', haloB: '#0EA5E9', eyeGlow: '#38BDF8', hair: '#E0F2FE',
  },
  skin_ninja: {
    armorLight: '#475569', armorDark: '#0F172A', trim: '#EF4444',
    tabard: '#7F1D1D', capeMain: '#450A0A',
    haloA: '#DC2626', haloB: '#1E293B', eyeGlow: '#FACC15', hair: '#1E293B',
  },
  skin_wizard: {
    armorLight: '#DDD6FE', armorDark: '#5B21B6', trim: '#FACC15',
    tabard: '#4C1D95', capeMain: '#3B0764',
    haloA: '#C084FC', haloB: '#F59E0B', eyeGlow: '#E879F9', hair: '#312E81',
  },
  skin_astronaut: {
    armorLight: '#FEF9C3', armorDark: '#92400E', trim: '#FACC15',
    tabard: '#F8FAFC', capeMain: '#1E3A8A',
    haloA: '#E0F2FE', haloB: '#FDE047', eyeGlow: '#38BDF8', hair: '#0F172A',
  },
  skin_dragon: {
    armorLight: '#7F1D1D', armorDark: '#1C0A0A', trim: '#F97316',
    tabard: '#B91C1C', capeMain: '#7C2D12',
    haloA: '#F97316', haloB: '#DC2626', eyeGlow: '#FDE047', hair: '#290C0C',
  },
  skin_gold_king: {
    armorLight: '#FEF08A', armorDark: '#B45309', trim: '#FFFFFF',
    tabard: '#B91C1C', capeMain: '#991B1B',
    haloA: '#FEF08A', haloB: '#F59E0B', eyeGlow: '#FEF08A', hair: '#78350F',
  },
  skin_mecha: {
    armorLight: '#E2E8F0', armorDark: '#1E293B', trim: '#22D3EE',
    tabard: '#0E7490', capeMain: '#082F49',
    haloA: '#22D3EE', haloB: '#A855F7', eyeGlow: '#22D3EE', hair: '#ECFEFF',
  },
};

export const DetectiveAvatar: React.FC<Props> = ({
  mood = 'happy',
  equippedGear = {},
  equippedLoot = {},
  skinId = 'skin_classic',
  size = 116,
  animated = true,
}) => {
  const rawId = useId();
  const uid = rawId.replace(/:/g, '');
  const pal = PALADIN_SETS[skinId] || PALADIN_SETS.skin_classic;

  const hat = equippedGear.hat;
  const eyes = equippedGear.eyes;
  const tool = equippedGear.tool;
  const cape = equippedGear.cape;
  const shield = equippedGear.badge;

  // 8 部位背包实穿装备联动 —— 穿不同装备立即呈现不同造型与酷炫特效！
  const lootHat = equippedLoot.hat;
  const lootArmor = equippedLoot.armor;
  const lootPants = equippedLoot.pants;
  const lootGloves = equippedLoot.gloves;
  const lootBoots = equippedLoot.boots;
  const lootTool = equippedLoot.tool;
  const lootShield = equippedLoot.badge;
  const lootCape = equippedLoot.cape;

  // 身上是否穿着橙装或太古装，触发暗黑传奇光环共鸣！
  const allWorn = [lootHat, lootArmor, lootPants, lootGloves, lootBoots, lootTool, lootShield, lootCape].filter(Boolean) as LootGearInstance[];
  const hasMythicGear = allWorn.some((g) => g.rarity === 'mythic');
  const hasOrangeGear = allWorn.some((g) => g.rarity === 'orange');

  // 胸甲联动（只要不是最基础的新手铁甲，立刻把胸甲/战袍镀上该件衣服的专属样式与配色！）
  const customArmor = Boolean(lootArmor && lootArmor.templateId !== 'tpl_armor_initiate');
  const chestTopColor = customArmor ? lootArmor!.accentColor : pal.armorLight;
  const chestBotColor = customArmor ? (lootArmor!.secondaryColor || pal.armorDark) : pal.armorDark;
  const tabardColor = customArmor ? (lootArmor!.secondaryColor || pal.tabard) : pal.tabard;

  // 裤子/护腿、手套/护手、鞋子/战靴独立外观联动
  const customPants = Boolean(lootPants && lootPants.templateId !== 'tpl_pants_steel');
  const pantsFill = customPants ? lootPants!.accentColor : `url(#armor-${uid})`;
  const pantsStroke = lootPants ? (lootPants.secondaryColor || pal.trim) : pal.trim;

  const customGloves = Boolean(lootGloves && lootGloves.templateId !== 'tpl_gloves_steel');
  const glovesFill = customGloves ? lootGloves!.accentColor : pal.armorLight;
  const glovesStroke = lootGloves ? (lootGloves.secondaryColor || pal.trim) : pal.trim;

  const customBoots = Boolean(lootBoots && lootBoots.templateId !== 'tpl_boots_steel');
  const bootsFill = customBoots ? lootBoots!.accentColor : pal.armorDark;
  const bootsStroke = lootBoots ? (lootBoots.secondaryColor || pal.trim) : pal.trim;

  const isTyraelHood = skinId === 'skin_astronaut';

  // 头盔模型选择（优先响应 8 部位背包里的实穿头盔！）
  const hatModel =
    lootHat?.templateId ||
    (hat === 'gear_hat_mecha'
      ? 'tpl_hat_tyrael'
      : hat === 'gear_hat_crown'
      ? 'tpl_hat_leoric'
      : hat === 'gear_hat_classic'
      ? 'tpl_hat_shako'
      : hat === 'gear_hat_headset'
      ? 'tpl_hat_frost'
      : hat === 'gear_hat_wizard'
      ? 'wizard_legacy'
      : undefined);

  const isFullHelm = hatModel === 'tpl_hat_tyrael' || hatModel === 'tpl_hat_frost';

  // 武器模型选择
  const toolModel =
    lootTool?.templateId ||
    (tool === 'gear_tool_lightsaber'
      ? 'tpl_tool_azurewrath'
      : tool === 'gear_tool_gold'
      ? 'tpl_tool_doombringer'
      : tool === 'gear_tool_wand'
      ? 'tpl_tool_hammer'
      : 'tpl_tool_sword');

  // 圣盾模型选择
  const shieldModel =
    lootShield?.templateId ||
    (shield === 'gear_badge_diamond'
      ? 'tpl_shield_storm'
      : shield === 'gear_badge_clover'
      ? 'tpl_shield_zakarum'
      : 'tpl_shield_iron');

  // 披风模型选择
  const capeModel =
    lootCape?.templateId ||
    (cape === 'gear_cape_flame' ? 'tpl_cape_flame' : cape === 'gear_cape_star' ? 'tpl_cape_arcane' : 'tpl_cape_royal');

  const capeFill =
    capeModel === 'tpl_cape_flame'
      ? `url(#flame-${uid})`
      : capeModel === 'tpl_cape_mythic'
      ? `url(#mythic-${uid})`
      : capeModel === 'tpl_cape_arcane'
      ? '#4C1D95'
      : capeModel === 'tpl_cape_frost'
      ? '#0369A1'
      : pal.capeMain;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 180 180"
      className={animated ? 'avatar-float' : undefined}
      style={{ flexShrink: 0, overflow: 'visible' }}
      aria-label="人类圣骑士英雄"
    >
      <defs>
        <linearGradient id={`armor-${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={chestTopColor} />
          <stop offset="100%" stopColor={chestBotColor} />
        </linearGradient>
        <linearGradient id={`gold-${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FEF9C3" />
          <stop offset="50%" stopColor="#FACC15" />
          <stop offset="100%" stopColor="#B45309" />
        </linearGradient>
        <linearGradient id={`flame-${uid}`} x1="0" y1="1" x2="0" y2="0">
          <stop offset="0%" stopColor="#991B1B" />
          <stop offset="55%" stopColor="#F97316" />
          <stop offset="100%" stopColor="#FEF08A" />
        </linearGradient>
        <linearGradient id={`angel-${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="55%" stopColor="#BAE6FD" />
          <stop offset="100%" stopColor="#38BDF8" />
        </linearGradient>
        <linearGradient id={`mythic-${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#67E8F9" />
          <stop offset="50%" stopColor="#3B82F6" />
          <stop offset="100%" stopColor="#A855F7" />
        </linearGradient>
        <radialGradient id={`halo-${uid}`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={hasMythicGear ? '#22D3EE' : hasOrangeGear ? '#F97316' : pal.haloA} stopOpacity="0.65" />
          <stop offset="68%" stopColor={hasMythicGear ? '#A855F7' : hasOrangeGear ? '#DC2626' : pal.haloB} stopOpacity="0.22" />
          <stop offset="100%" stopColor={pal.haloB} stopOpacity="0" />
        </radialGradient>
        <filter id={`glow-${uid}`} x="-25%" y="-25%" width="150%" height="150%">
          <feGaussianBlur stdDeviation="2.6" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {/* ==================== 1. 背景圣光与稀有装备共鸣特效 ==================== */}
      <circle cx="90" cy="92" r="80" fill={`url(#halo-${uid})`} />

      {/* 秘法胸甲或秘法套装：旋转六芒星魔法阵 */}
      {(skinId === 'skin_wizard' || lootArmor?.templateId === 'tpl_armor_arcane') && (
        <g className="avatar-spin-slow" style={{ transformOrigin: '90px 92px' }}>
          <circle cx="90" cy="92" r="72" fill="none" stroke="#FDE047" strokeWidth="1.8" strokeDasharray="6 6" />
          <polygon points="90,22 150,126 30,126" fill="none" stroke="#C084FC" strokeWidth="1.6" opacity="0.72" />
          <polygon points="90,162 150,58 30,58" fill="none" stroke="#C084FC" strokeWidth="1.6" opacity="0.72" />
        </g>
      )}

      {/* 穿戴太古神装或星穹套：双层太古符文圣环 */}
      {(skinId === 'skin_mecha' || hasMythicGear) && (
        <g className="avatar-spin-slow" style={{ transformOrigin: '90px 92px' }}>
          <circle cx="90" cy="92" r="75" fill="none" stroke="#22D3EE" strokeWidth="2.4" strokeDasharray="16 8 4 8" />
          <circle cx="90" cy="92" r="65" fill="none" stroke="#C084FC" strokeWidth="1.7" strokeDasharray="8 10" />
        </g>
      )}

      {/* 穿戴阿克汉黄金胸甲或黄金套：旋转神圣太阳轮 */}
      {(skinId === 'skin_gold_king' || lootArmor?.templateId === 'tpl_armor_akkhan') && (
        <g className="avatar-spin-slow" style={{ transformOrigin: '90px 88px' }}>
          <circle cx="90" cy="88" r="68" fill="none" stroke="#FACC15" strokeWidth="2.6" strokeDasharray="10 6" />
          {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
            <line key={deg} x1="90" y1="12" x2="90" y2="23" stroke="#FEF08A" strokeWidth="3" strokeLinecap="round" transform={`rotate(${deg} 90 88)`} />
          ))}
        </g>
      )}

      {/* 穿戴橙装专属暗金烈焰能量环 */}
      {hasOrangeGear && !hasMythicGear && (
        <circle cx="90" cy="92" r="71" fill="none" stroke="#FB923C" strokeWidth="2" strokeDasharray="12 6" opacity="0.8" />
      )}

      {/* ==================== 2. 背后光翼 / 龙翼 / 披风 ==================== */}
      {skinId === 'skin_astronaut' && (
        <g filter={`url(#glow-${uid})`} className="avatar-pulse">
          <path d="M62 82 Q16 32 8 62 Q34 74 14 92 Q42 94 24 114 Q52 108 66 96 Z" fill={`url(#angel-${uid})`} opacity="0.92" />
          <path d="M118 82 Q164 32 172 62 Q146 74 166 92 Q138 94 156 114 Q128 108 114 96 Z" fill={`url(#angel-${uid})`} opacity="0.92" />
        </g>
      )}
      {skinId === 'skin_dragon' && (
        <g filter={`url(#glow-${uid})`}>
          <path d="M60 88 L10 38 L24 72 L8 88 L32 100 L18 118 L64 112 Z" fill={`url(#flame-${uid})`} stroke="#7F1D1D" strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M120 88 L170 38 L156 72 L172 88 L148 100 L162 118 L116 112 Z" fill={`url(#flame-${uid})`} stroke="#7F1D1D" strokeWidth="2.2" strokeLinejoin="round" />
        </g>
      )}
      {skinId === 'skin_gold_king' && (
        <g filter={`url(#glow-${uid})`}>
          <path d="M62 84 Q14 44 12 70 Q32 80 18 96 Q38 100 28 116 L64 108 Z" fill={`url(#gold-${uid})`} stroke="#A16207" strokeWidth="1.8" />
          <path d="M118 84 Q166 44 168 70 Q148 80 162 96 Q142 100 152 116 L116 108 Z" fill={`url(#gold-${uid})`} stroke="#A16207" strokeWidth="1.8" />
        </g>
      )}
      {(skinId === 'skin_mecha' || capeModel === 'tpl_cape_mythic') && (
        <g filter={`url(#glow-${uid})`}>
          <polygon points="62,84 10,44 24,80 12,106 38,116 64,106" fill={`url(#mythic-${uid})`} stroke="#ECFEFF" strokeWidth="1.8" />
          <polygon points="118,84 170,44 156,80 168,106 142,116 116,106" fill={`url(#mythic-${uid})`} stroke="#ECFEFF" strokeWidth="1.8" />
        </g>
      )}

      {/* 披风槽 (5 种独特披风效果) */}
      <g filter={capeModel === 'tpl_cape_flame' || capeModel === 'tpl_cape_mythic' ? `url(#glow-${uid})` : undefined}>
        <path
          d={
            capeModel === 'tpl_cape_flame'
              ? 'M54 84 L35 166 L52 156 L66 170 L82 158 L98 170 L114 158 L128 168 L145 166 L126 84 Z'
              : 'M54 84 L38 164 Q90 174 142 164 L126 84 Z'
          }
          fill={capeFill}
          stroke={lootCape?.secondaryColor || pal.trim}
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
        {capeModel === 'tpl_cape_arcane' && (
          <>
            <circle cx="54" cy="142" r="2.2" fill="#FDE047" />
            <circle cx="126" cy="138" r="2.2" fill="#FDE047" />
            <circle cx="48" cy="122" r="1.6" fill="#FFFFFF" />
            <circle cx="132" cy="152" r="1.8" fill="#E879F9" />
          </>
        )}
        {capeModel === 'tpl_cape_frost' && (
          <path d="M56 80 Q90 92 124 80 L126 88 Q90 98 54 88 Z" fill="#F8FAFC" opacity="0.95" />
        )}
      </g>

      {/* ==================== 3. 裤子 / 腿甲 (5 种独立效果) ==================== */}
      <g filter={lootPants?.rarity === 'orange' || lootPants?.rarity === 'mythic' ? `url(#glow-${uid})` : undefined}>
        <rect x="68" y="132" width="16" height="30" rx="5" fill={pantsFill} stroke={pantsStroke} strokeWidth="2" />
        <rect x="96" y="132" width="16" height="30" rx="5" fill={pantsFill} stroke={pantsStroke} strokeWidth="2" />
        {lootPants?.templateId === 'tpl_pants_flame' ? (
          <>
            <polygon points="76,141 81,147 76,153 71,147" fill="#FEF08A" stroke="#DC2626" strokeWidth="1.3" />
            <polygon points="104,141 109,147 104,153 99,147" fill="#FEF08A" stroke="#DC2626" strokeWidth="1.3" />
          </>
        ) : lootPants?.templateId === 'tpl_pants_shadow' ? (
          <>
            <line x1="68" y1="142" x2="84" y2="149" stroke="#EF4444" strokeWidth="2.4" />
            <line x1="112" y1="142" x2="96" y2="149" stroke="#EF4444" strokeWidth="2.4" />
          </>
        ) : lootPants?.templateId === 'tpl_pants_mythic' ? (
          <>
            <line x1="76" y1="135" x2="76" y2="159" stroke="#22D3EE" strokeWidth="2.4" />
            <line x1="104" y1="135" x2="104" y2="159" stroke="#E879F9" strokeWidth="2.4" />
          </>
        ) : (
          <>
            <circle cx="76" cy="146" r="4" fill={pantsStroke} />
            <circle cx="104" cy="146" r="4" fill={pantsStroke} />
          </>
        )}
      </g>

      {/* ==================== 4. 鞋子 / 战靴 (5 种独立造型与脚下特效!) ==================== */}
      <g filter={lootBoots?.rarity === 'orange' || lootBoots?.rarity === 'mythic' ? `url(#glow-${uid})` : undefined}>
        {/* 地狱火战靴：脚底燃烧烈焰特效！ */}
        {lootBoots?.templateId === 'tpl_boots_flame' && (
          <>
            <ellipse cx="73" cy="171" rx="14" ry="4" fill="#F97316" opacity="0.85" />
            <ellipse cx="107" cy="171" rx="14" ry="4" fill="#F97316" opacity="0.85" />
          </>
        )}
        {/* 寒冰战靴：脚下冰霜寒晶！ */}
        {lootBoots?.templateId === 'tpl_boots_frost' && (
          <>
            <polygon points="58,169 52,162 63,164" fill="#BAE6FD" />
            <polygon points="122,169 128,162 117,164" fill="#BAE6FD" />
          </>
        )}
        {/* 太古逐星战靴：脚踝展开双侧发光小羽翼！ */}
        {lootBoots?.templateId === 'tpl_boots_mythic' && (
          <>
            <path d="M63 163 L48 153 L53 165 Z" fill="#22D3EE" stroke="#FFFFFF" strokeWidth="1.2" />
            <path d="M117 163 L132 153 L127 165 Z" fill="#22D3EE" stroke="#FFFFFF" strokeWidth="1.2" />
          </>
        )}
        <path d="M62 159 L85 159 L85 170 L59 170 Q59 159 62 159 Z" fill={bootsFill} stroke={bootsStroke} strokeWidth="2" />
        <path d="M95 159 L118 159 Q121 159 121 170 L95 170 Z" fill={bootsFill} stroke={bootsStroke} strokeWidth="2" />
      </g>

      {/* ==================== 5. 衣服 / 胸甲 & 肩甲 ==================== */}
      <path d="M58 80 L122 80 L116 132 L90 140 L64 132 Z" fill={`url(#armor-${uid})`} stroke={pal.trim} strokeWidth="2.4" strokeLinejoin="round" />
      <path d="M77 84 L103 84 L100 148 L90 156 L80 148 Z" fill={tabardColor} stroke={pal.trim} strokeWidth="1.6" />

      {skinId === 'skin_mecha' || lootArmor?.templateId === 'tpl_armor_mythic' ? (
        <g filter={`url(#glow-${uid})`}>
          <polygon points="90,92 100,104 90,116 80,104" fill="#22D3EE" stroke="#ECFEFF" strokeWidth="1.8" />
          <circle cx="90" cy="104" r="3.8" fill="#FFFFFF" />
        </g>
      ) : lootArmor?.templateId === 'tpl_armor_frost' ? (
        <polygon points="90,92 98,104 90,116 82,104" fill="#E0F2FE" stroke="#0284C7" strokeWidth="1.6" />
      ) : (
        <g>
          <rect x="87.5" y="93" width="5" height="22" rx="1.5" fill={pal.trim} />
          <rect x="81" y="99" width="18" height="5" rx="1.5" fill={pal.trim} />
        </g>
      )}

      {/* 腰带 */}
      <rect x="63" y="122" width="54" height="9" rx="3" fill="#271C19" stroke={pal.trim} strokeWidth="1.6" />
      <rect x="84" y="120.5" width="12" height="12" rx="2.5" fill={`url(#gold-${uid})`} stroke="#78350F" strokeWidth="1.4" />

      {/* 重型肩甲 + 尖刺 */}
      <path d="M42 86 Q44 68 68 74 L65 96 Q46 98 42 86 Z" fill={`url(#armor-${uid})`} stroke={pal.trim} strokeWidth="2.4" />
      <path d="M138 86 Q136 68 112 74 L115 96 Q134 98 138 86 Z" fill={`url(#armor-${uid})`} stroke={pal.trim} strokeWidth="2.4" />
      {(skinId === 'skin_dragon' || skinId === 'skin_ninja' || skinId === 'skin_mecha' || customArmor) && (
        <g>
          <polygon points="44,77 32,63 52,72" fill={lootArmor?.secondaryColor || pal.trim} />
          <polygon points="136,77 148,63 128,72" fill={lootArmor?.secondaryColor || pal.trim} />
        </g>
      )}

      {/* ==================== 6. 双臂 + 手套 / 护手 (5 种独立手套特效!) ==================== */}
      <rect x="46" y="92" width="14" height="17" rx="5" fill={`url(#armor-${uid})`} stroke={pal.trim} strokeWidth="1.8" />
      <rect x="120" y="92" width="14" height="17" rx="5" fill={`url(#armor-${uid})`} stroke={pal.trim} strokeWidth="1.8" />
      <g filter={lootGloves?.rarity === 'orange' || lootGloves?.rarity === 'mythic' ? `url(#glow-${uid})` : undefined}>
        {/* 法师之拳：双拳燃烧烈焰！ */}
        {lootGloves?.templateId === 'tpl_gloves_magefist' && (
          <>
            <circle cx="52.5" cy="113" r="11" fill="#F97316" opacity="0.45" />
            <circle cx="127.5" cy="113" r="11" fill="#F97316" opacity="0.45" />
          </>
        )}
        {/* 太古神铸手铠：双拳缠绕雷电！ */}
        {lootGloves?.templateId === 'tpl_gloves_mythic' && (
          <>
            <circle cx="52.5" cy="113" r="11" fill="none" stroke="#22D3EE" strokeWidth="2" strokeDasharray="4 3" />
            <circle cx="127.5" cy="113" r="11" fill="none" stroke="#22D3EE" strokeWidth="2" strokeDasharray="4 3" />
          </>
        )}
        <rect x="44.5" y="106" width="16" height="15" rx="5" fill={glovesFill} stroke={glovesStroke} strokeWidth="2" />
        <rect x="119.5" y="106" width="16" height="15" rx="5" fill={glovesFill} stroke={glovesStroke} strokeWidth="2" />
        <circle cx="52.5" cy="113.5" r="2.6" fill={glovesStroke} />
        <circle cx="127.5" cy="113.5" r="2.6" fill={glovesStroke} />
      </g>

      {/* ==================== 7. 人类圣骑士头部 ==================== */}
      <rect x="81" y="70" width="18" height="12" rx="4" fill="#E6B89C" />
      {isTyraelHood ? (
        <g>
          <path d="M58 64 Q60 24 90 22 Q120 24 122 64 L116 78 L64 78 Z" fill="#F8FAFC" stroke="#FACC15" strokeWidth="2.5" />
          <ellipse cx="90" cy="56" rx="20" ry="20" fill="#0F172A" />
          <ellipse cx="82" cy="54" rx="4.5" ry="2.2" fill="#38BDF8" filter={`url(#glow-${uid})`} />
          <ellipse cx="98" cy="54" rx="4.5" ry="2.2" fill="#38BDF8" filter={`url(#glow-${uid})`} />
        </g>
      ) : (
        <g>
          <path d="M62 50 Q62 24 90 24 Q118 24 118 50 L116 68 L64 68 Z" fill={pal.hair} />
          <path d="M68 42 Q68 30 90 30 Q112 30 112 42 L111 58 Q110 74 90 76 Q70 74 69 58 Z" fill="#FDE2C8" stroke="#C28E6B" strokeWidth="1.6" />
          <path d="M66 44 Q74 26 92 27 Q110 27 115 44 Q106 36 98 42 Q90 34 80 42 Q73 36 66 44 Z" fill={pal.hair} />
          <line x1="74" y1="47" x2="84" y2="49" stroke={pal.hair} strokeWidth="2.4" strokeLinecap="round" />
          <line x1="106" y1="47" x2="96" y2="49" stroke={pal.hair} strokeWidth="2.4" strokeLinecap="round" />
          {mood === 'celebrating' ? (
            <>
              <path d="M75 55 Q80 50 85 55" fill="none" stroke="#1E293B" strokeWidth="2.8" strokeLinecap="round" />
              <path d="M95 55 Q100 50 105 55" fill="none" stroke="#1E293B" strokeWidth="2.8" strokeLinecap="round" />
            </>
          ) : (
            <>
              <circle cx="80" cy="54" r="3.6" fill={skinId === 'skin_dragon' || skinId === 'skin_mecha' ? pal.eyeGlow : '#1E293B'} />
              <circle cx="81.2" cy="52.8" r="1.3" fill="#FFFFFF" />
              <circle cx="100" cy="54" r="3.6" fill={skinId === 'skin_dragon' || skinId === 'skin_mecha' ? pal.eyeGlow : '#1E293B'} />
              <circle cx="101.2" cy="52.8" r="1.3" fill="#FFFFFF" />
            </>
          )}
          {mood === 'celebrating' ? (
            <path d="M83 64 Q90 71 97 64 Z" fill="#EF4444" stroke="#9A3412" strokeWidth="1.4" />
          ) : mood === 'thinking' ? (
            <line x1="85" y1="65" x2="95" y2="65" stroke="#9A5B3E" strokeWidth="2.2" strokeLinecap="round" />
          ) : (
            <path d="M84 64 Q90 69 96 64" fill="none" stroke="#9A5B3E" strokeWidth="2.2" strokeLinecap="round" />
          )}
        </g>
      )}

      {/* ==================== 8. 头盔槽 (5 款截然不同造型的暗黑头盔!) ==================== */}
      {/* 1. 萨卡兰姆钢盔额环（露脸清爽版） */}
      {hatModel === 'tpl_hat_steel' && !isTyraelHood && (
        <g>
          <path d="M64 42 Q66 20 90 19 Q114 20 116 42 Q103 34 90 36 Q77 34 64 42 Z" fill="#94A3B8" stroke="#3B82F6" strokeWidth="2" />
          <line x1="90" y1="20" x2="90" y2="35" stroke="#F59E0B" strokeWidth="3" />
        </g>
      )}
      {/* 2. 霜狼极寒双角冰盔 */}
      {hatModel === 'tpl_hat_frost' && !isTyraelHood && (
        <g filter={`url(#glow-${uid})`}>
          <path d="M64 40 L45 20 L54 44 Z" fill="#BAE6FD" stroke="#0284C7" strokeWidth="1.8" />
          <path d="M116 40 L135 20 L126 44 Z" fill="#BAE6FD" stroke="#0284C7" strokeWidth="1.8" />
          <path d="M64 48 Q66 20 90 19 Q114 20 116 48 L112 68 L90 74 L68 68 Z" fill="#38BDF8" stroke="#E0F2FE" strokeWidth="2.2" />
          <rect x="74" y="48" width="32" height="7" rx="3" fill="#0C4A6E" />
          <line x1="78" y1="51.5" x2="102" y2="51.5" stroke="#BAE6FD" strokeWidth="2.6" />
        </g>
      )}
      {/* 3. 军帽·谐角之冠（经典暗黑绿兜帽） */}
      {hatModel === 'tpl_hat_shako' && !isTyraelHood && (
        <g>
          <path d="M62 46 Q65 16 90 15 Q115 16 118 46 Q102 36 90 38 Q78 36 62 46 Z" fill="#15803D" stroke="#FACC15" strokeWidth="2.4" />
          <polygon points="90,21 94,28 90,34 86,28" fill="#FACC15" />
        </g>
      )}
      {/* 4. 李奥瑞克黄金王冠 */}
      {hatModel === 'tpl_hat_leoric' && (
        <g transform="translate(0, -2)" filter={`url(#glow-${uid})`}>
          <polygon points="65,39 70,15 82,28 90,9 98,28 110,15 115,39" fill={`url(#gold-${uid})`} stroke="#92400E" strokeWidth="2" strokeLinejoin="round" />
          <circle cx="90" cy="29" r="3.8" fill="#DC2626" />
          <circle cx="76" cy="32" r="2.6" fill="#38BDF8" />
          <circle cx="104" cy="32" r="2.6" fill="#38BDF8" />
        </g>
      )}
      {/* 5. 泰瑞尔·太古圣光羽翼面甲 */}
      {hatModel === 'tpl_hat_tyrael' && (
        <g filter={`url(#glow-${uid})`}>
          <path d="M64 41 L40 20 L52 46 Z" fill="#22D3EE" stroke="#ECFEFF" strokeWidth="1.6" />
          <path d="M116 41 L140 20 L128 46 Z" fill="#22D3EE" stroke="#ECFEFF" strokeWidth="1.6" />
          <path d="M64 48 Q65 18 90 15 Q115 18 116 48 L113 70 L90 77 L67 70 Z" fill="#0F172A" stroke="#22D3EE" strokeWidth="2.4" />
          <polygon points="90,14 68,28 90,34 112,28" fill={`url(#gold-${uid})`} />
          <polygon points="73,50 87,53 75,57" fill="#22D3EE" />
          <polygon points="107,50 93,53 105,57" fill="#22D3EE" />
        </g>
      )}
      {hatModel === 'wizard_legacy' && (
        <g>
          <path d="M62 42 Q76 12 90 6 Q104 12 118 42 Q90 32 62 42 Z" fill="#5B21B6" stroke="#FACC15" strokeWidth="2.2" />
          <polygon points="90,18 85,29 95,29" fill="#FDE047" />
        </g>
      )}

      {/* 眼印/护目 */}
      {!isFullHelm && !isTyraelHood && eyes === 'gear_eyes_cool' && (
        <g>
          <line x1="68" y1="49" x2="112" y2="58" stroke="#1E293B" strokeWidth="3.5" />
          <ellipse cx="100" cy="54" rx="7" ry="6" fill="#0F172A" stroke="#EF4444" strokeWidth="2" />
        </g>
      )}

      {/* ==================== 9. 右手暗黑神兵 (5 款完全不同的武器造型与剑气!) ==================== */}
      {toolModel === 'tpl_tool_azurewrath' ? (
        <g transform="translate(132, 32) rotate(14)" filter={`url(#glow-${uid})`}>
          <polygon points="12,0 19,13 17,76 7,76 5,13" fill="#22D3EE" stroke="#FFFFFF" strokeWidth="2.2" />
          <line x1="12" y1="8" x2="12" y2="72" stroke="#FFFFFF" strokeWidth="2.4" />
          <path d="M-2 72 Q12 66 26 72 L22 78 L2 78 Z" fill={`url(#gold-${uid})`} stroke="#78350F" strokeWidth="1.4" />
          <rect x="9" y="78" width="6" height="16" rx="2" fill="#1E3A8A" />
          <circle cx="12" cy="96" r="4.2" fill="#22D3EE" stroke="#FFFFFF" strokeWidth="1.5" />
        </g>
      ) : toolModel === 'tpl_tool_doombringer' ? (
        <g transform="translate(132, 28) rotate(15)" filter={`url(#glow-${uid})`}>
          <polygon points="13,0 22,16 17,32 21,42 18,78 8,78 5,42 9,32 4,16" fill={`url(#flame-${uid})`} stroke="#FEF08A" strokeWidth="2" />
          <path d="M-4 74 L13 80 L30 74 L26 83 L0 83 Z" fill={`url(#gold-${uid})`} stroke="#7F1D1D" strokeWidth="1.6" />
          <rect x="10" y="83" width="6" height="16" rx="2" fill="#7F1D1D" />
          <circle cx="13" cy="101" r="4.5" fill="#FACC15" />
        </g>
      ) : toolModel === 'tpl_tool_hammer' ? (
        <g transform="translate(130, 38) rotate(15)" filter={`url(#glow-${uid})`}>
          <rect x="10" y="28" width="6" height="68" rx="2.5" fill="#78350F" stroke="#FACC15" strokeWidth="1.4" />
          <rect x="-5" y="4" width="36" height="25" rx="5" fill={`url(#gold-${uid})`} stroke="#FEF9C3" strokeWidth="2.2" />
          <polygon points="13,8 8,18 14,18 10,27 20,16 14,16" fill="#38BDF8" />
        </g>
      ) : toolModel === 'tpl_tool_frostblade' ? (
        <g transform="translate(132, 36) rotate(14)" filter={`url(#glow-${uid})`}>
          <polygon points="12,0 19,14 16,28 19,38 16,70 8,70 5,38 8,28 5,14" fill="#7DD3FC" stroke="#E0F2FE" strokeWidth="2" />
          <rect x="0" y="69" width="24" height="6" rx="2" fill="#0284C7" stroke="#E0F2FE" strokeWidth="1.5" />
          <rect x="9" y="75" width="6" height="15" rx="2" fill="#0C4A6E" />
          <polygon points="12,88 16,93 12,98 8,93" fill="#BAE6FD" />
        </g>
      ) : (
        <g transform="translate(132, 42) rotate(14)">
          <polygon points="11,0 16,12 15,66 7,66 6,12" fill="#E2E8F0" stroke="#94A3B8" strokeWidth="1.8" />
          <line x1="11" y1="8" x2="11" y2="62" stroke="#FFFFFF" strokeWidth="1.8" />
          <rect x="1" y="65" width="20" height="5.5" rx="2.5" fill={`url(#gold-${uid})`} stroke="#92400E" strokeWidth="1.3" />
          <rect x="8.5" y="70.5" width="5" height="15" rx="2" fill="#451A03" />
          <circle cx="11" cy="87" r="3.5" fill="#F59E0B" />
        </g>
      )}

      {/* ==================== 10. 左手暗黑圣盾 (5 款完全不同的盾牌造型!) ==================== */}
      {shieldModel === 'tpl_shield_storm' ? (
        <g transform="translate(21, 95)" filter={`url(#glow-${uid})`}>
          <path d="M4,4 L45,4 L41,37 L24.5,54 L8,37 Z" fill="#0F172A" stroke="#22D3EE" strokeWidth="3" strokeLinejoin="round" />
          <polygon points="24.5,12 35,26 24.5,41 14,26" fill="#22D3EE" stroke="#FFFFFF" strokeWidth="1.8" />
          <circle cx="24.5" cy="26" r="4" fill="#FFFFFF" />
        </g>
      ) : shieldModel === 'tpl_shield_phoenix' ? (
        <g transform="translate(21, 95)" filter={`url(#glow-${uid})`}>
          <path d="M4,4 L45,4 L41,37 L24.5,54 L8,37 Z" fill={`url(#flame-${uid})`} stroke="#FDE047" strokeWidth="3" strokeLinejoin="round" />
          <path d="M10 18 Q18 11 24.5 24 Q31 11 39 18 L32 32 L24.5 44 L17 32 Z" fill="#FEF08A" />
        </g>
      ) : shieldModel === 'tpl_shield_zakarum' ? (
        <g transform="translate(21, 95)" filter={`url(#glow-${uid})`}>
          <path d="M4,4 L45,4 L41,37 L24.5,54 L8,37 Z" fill="#065F46" stroke="#FACC15" strokeWidth="3" strokeLinejoin="round" />
          <rect x="21.5" y="11" width="6" height="31" rx="1.5" fill={`url(#gold-${uid})`} />
          <rect x="12" y="19" width="25" height="6" rx="1.5" fill={`url(#gold-${uid})`} />
        </g>
      ) : shieldModel === 'tpl_shield_frost' ? (
        <g transform="translate(23, 96)">
          <polygon points="22,2 42,14 42,36 22,48 2,36 2,14" fill="#0284C7" stroke="#E0F2FE" strokeWidth="2.6" />
          <polygon points="22,10 33,25 22,40 11,25" fill="#BAE6FD" />
        </g>
      ) : (
        <g transform="translate(26, 100)">
          <path d="M4,4 L36,4 L33,30 L20,44 L7,30 Z" fill={`url(#armor-${uid})`} stroke={pal.trim} strokeWidth="2.4" strokeLinejoin="round" />
          <rect x="18" y="11" width="4" height="22" rx="1" fill={pal.trim} />
          <rect x="12" y="17" width="16" height="4" rx="1" fill={pal.trim} />
        </g>
      )}

      {/* 🧡 橙装 / 🌌 太古神装专属全屏周身粒子眩光特效！ */}
      {(hasOrangeGear || hasMythicGear) && (
        <g filter={`url(#glow-${uid})`}>
          {/* 飘升的暗金火焰 / 星穹粒子 */}
          <circle cx="30" cy="145" r="3.4" fill={hasMythicGear ? '#67E8F9' : '#FEF08A'} className="ember-rise-1" />
          <circle cx="150" cy="138" r="3.2" fill={hasMythicGear ? '#E879F9' : '#FB923C'} className="ember-rise-2" />
          <circle cx="46" cy="96" r="2.8" fill={hasMythicGear ? '#FFFFFF' : '#FACC15'} className="ember-rise-3" />
          <circle cx="136" cy="92" r="3" fill={hasMythicGear ? '#22D3EE' : '#F97316'} className="ember-rise-4" />
          <circle cx="64" cy="158" r="2.6" fill={hasMythicGear ? '#C084FC' : '#FDE047'} className="ember-rise-2" />
          <circle cx="118" cy="156" r="2.6" fill={hasMythicGear ? '#67E8F9' : '#FB923C'} className="ember-rise-1" />

          {/* 闪烁的传说四角星眩光 */}
          <path
            d="M34 48 L36.5 55.5 L44 58 L36.5 60.5 L34 68 L31.5 60.5 L24 58 L31.5 55.5 Z"
            fill={hasMythicGear ? '#ECFEFF' : '#FEF9C3'}
            className="glare-twinkle"
          />
          <path
            d="M148 44 L150 50 L156 52 L150 54 L148 60 L146 54 L140 52 L146 50 Z"
            fill={hasMythicGear ? '#67E8F9' : '#FDE047'}
            className="glare-twinkle"
          />
          <path
            d="M90 12 L92 17 L97 19 L92 21 L90 26 L88 21 L83 19 L88 17 Z"
            fill={hasMythicGear ? '#E879F9' : '#FB923C'}
            className="glare-twinkle"
          />
        </g>
      )}

      {/* 粒子装饰 */}
      {(skinId === 'skin_ice' || lootArmor?.templateId === 'tpl_armor_frost') && <text x="14" y="34" fontSize="18">❄️</text>}
      {(skinId === 'skin_dragon' || hasOrangeGear) && <text x="14" y="34" fontSize="19">🔥</text>}
      {(skinId === 'skin_mecha' || hasMythicGear) && <text x="14" y="34" fontSize="19">⚡</text>}
      {skinId === 'skin_gold_king' && <text x="14" y="34" fontSize="18">✨</text>}
      {skinId === 'skin_astronaut' && <text x="14" y="34" fontSize="18">🕊️</text>}
      {mood === 'celebrating' && <text x="144" y="30" fontSize="22">⚔️</text>}
      {mood === 'thinking' && <text x="146" y="34" fontSize="20">💡</text>}
    </svg>
  );
};
