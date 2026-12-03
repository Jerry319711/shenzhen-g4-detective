import React, { useId } from 'react';
import { LootGearInstance, LootGearSlot, SkinId } from '../types';

interface Props {
  equippedLoot?: Partial<Record<LootGearSlot, LootGearInstance>>;
  skinId?: SkinId;
  size?: number;
  mood?: 'happy' | 'thinking' | 'encouraging' | 'celebrating' | 'curious';
  animated?: boolean;
}

const SKIN_AURA: Record<SkinId, { bgTop: string; bgBot: string; glow: string; eye: string }> = {
  skin_classic: { bgTop: '#231628', bgBot: '#0B0910', glow: '#D97706', eye: '#FDE047' },
  skin_ice: { bgTop: '#0C2B42', bgBot: '#070F1C', glow: '#38BDF8', eye: '#7DD3FC' },
  skin_ninja: { bgTop: '#2E0F18', bgBot: '#0A070C', glow: '#EF4444', eye: '#FCA5A5' },
  skin_wizard: { bgTop: '#261142', bgBot: '#0C0817', glow: '#A855F7', eye: '#E879F9' },
  skin_astronaut: { bgTop: '#0F2B47', bgBot: '#08101E', glow: '#7DD3FC', eye: '#E0F2FE' },
  skin_dragon: { bgTop: '#38120B', bgBot: '#0D0706', glow: '#F97316', eye: '#FEF08A' },
  skin_gold_king: { bgTop: '#38250A', bgBot: '#0E0B06', glow: '#FACC15', eye: '#FEF9C3' },
  skin_mecha: { bgTop: '#0B2B3A', bgBot: '#0C081F', glow: '#22D3EE', eye: '#67E8F9' },
};

/**
 * 暗黑破坏神 4 成人写实比例 · 全身 8 部位独立分层实时穿戴建模系统
 * 每一件穿戴的头盔 / 衣服 / 裤子 / 手套 / 鞋子 / 武器 / 圣盾 / 披风都有独立轮廓与材质，
 * 换上哪一件，身上立刻实时变成那一件的造型；脱掉哪一件，身上立刻卸下！
 */
export const PaladinPaperdollModel: React.FC<Props> = ({
  equippedLoot = {},
  skinId = 'skin_classic',
  size = 160,
  mood = 'happy',
  animated = true,
}) => {
  const rawId = useId();
  const uid = rawId.replace(/:/g, '');
  const aura = SKIN_AURA[skinId] || SKIN_AURA.skin_classic;

  const hat = equippedLoot.hat;
  const armor = equippedLoot.armor;
  const pants = equippedLoot.pants;
  const gloves = equippedLoot.gloves;
  const boots = equippedLoot.boots;
  const weapon = equippedLoot.tool;
  const shield = equippedLoot.badge;
  const cape = equippedLoot.cape;

  const wornList = Object.values(equippedLoot).filter(Boolean) as LootGearInstance[];
  const hasOrange = wornList.some((g) => g.rarity === 'orange');
  const hasMythic = wornList.some((g) => g.rarity === 'mythic');

  const rarityGlow = (item?: LootGearInstance) => {
    if (!item) return undefined;
    if (item.rarity === 'mythic') return `url(#glow-mythic-${uid})`;
    if (item.rarity === 'orange') return `url(#glow-orange-${uid})`;
    return undefined;
  };

  // ==================== Layer 1: 披风 / 背部战翼 (cape) ====================
  const renderCape = () => {
    if (!cape) return null;
    const tid = cape.templateId;
    const c1 = cape.accentColor || '#1D4ED8';
    const c2 = cape.secondaryColor || '#F59E0B';
    const filt = rarityGlow(cape);

    if (tid === 'tpl_cape_inferno') {
      // 狱火魔龙双翼披风（左右张开巨型火焰龙翼）
      return (
        <g filter={filt}>
          <path d="M90 88 L22 46 L14 96 L36 144 L76 122 Z" fill={`url(#lava-${uid})`} stroke="#FEF08A" strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M130 88 L198 46 L206 96 L184 144 L144 122 Z" fill={`url(#lava-${uid})`} stroke="#FEF08A" strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M22 46 L76 112 M14 96 L76 116 M198 46 L144 112 M206 96 L144 116" stroke="#7F1D1D" strokeWidth="2.2" />
          <path d="M74 88 L146 88 L154 206 L110 218 L66 206 Z" fill="#2A1109" stroke="#F97316" strokeWidth="2" />
        </g>
      );
    }
    if (tid === 'tpl_cape_blood') {
      // 血月蝙翼深红锯齿披风
      return (
        <g filter={filt}>
          <path d="M70 84 L150 84 L178 198 Q154 180 140 214 Q124 192 110 218 Q96 192 80 214 Q66 180 42 198 Z" fill="#7F1D1D" stroke="#FACC15" strokeWidth="2.4" strokeLinejoin="round" />
          <path d="M76 92 L144 92 L158 194 L110 206 L62 194 Z" fill="#450A14" opacity="0.6" />
          <path d="M68 84 Q40 68 30 96 L64 124 Z" fill="#881337" stroke="#FACC15" strokeWidth="1.6" />
          <path d="M152 84 Q180 68 190 96 L156 124 Z" fill="#881337" stroke="#FACC15" strokeWidth="1.6" />
        </g>
      );
    }
    if (tid === 'tpl_cape_void') {
      // 银河星幕太古神翼袍 + 星座连线 + 光翼
      return (
        <g filter={filt}>
          <path d="M84 88 L26 56 L36 94 L18 118 L74 124 Z" fill="#22D3EE" opacity="0.55" stroke="#ECFEFF" strokeWidth="1.4" />
          <path d="M136 88 L194 56 L184 94 L202 118 L146 124 Z" fill="#E879F9" opacity="0.55" stroke="#ECFEFF" strokeWidth="1.4" />
          <path d="M68 84 L152 84 L168 214 Q110 226 52 214 Z" fill="#171336" stroke="#22D3EE" strokeWidth="2.4" />
          <polyline points="72,150 96,174 124,162 146,192" fill="none" stroke="#E879F9" strokeWidth="1.5" strokeDasharray="3 2" />
          <circle cx="72" cy="150" r="2.6" fill="#22D3EE" />
          <circle cx="96" cy="174" r="2.2" fill="#FFFFFF" />
          <circle cx="124" cy="162" r="2.5" fill="#E879F9" />
          <circle cx="146" cy="192" r="2.8" fill="#22D3EE" />
        </g>
      );
    }
    if (tid === 'tpl_cape_mythic') {
      // 太古星穹天使双翼披风
      return (
        <g filter={filt}>
          <path d="M86 88 L22 50 L44 92 L24 122 L76 128 Z" fill="#67E8F9" opacity="0.72" stroke="#FFFFFF" strokeWidth="1.5" />
          <path d="M134 88 L198 50 L176 92 L196 122 L144 128 Z" fill="#67E8F9" opacity="0.72" stroke="#FFFFFF" strokeWidth="1.5" />
          <path d="M68 84 L152 84 L166 212 Q110 224 54 212 Z" fill="#083344" stroke="#22D3EE" strokeWidth="2.4" />
        </g>
      );
    }
    if (tid === 'tpl_cape_flame') {
      // 地狱火魔王战披风（锯齿烈焰下摆）
      return (
        <g filter={filt}>
          <path d="M68 84 L152 84 L168 212 L150 198 L134 216 L110 200 L86 216 L70 198 L52 212 Z" fill={`url(#lava-${uid})`} stroke="#FEF08A" strokeWidth="2.2" />
        </g>
      );
    }
    if (tid === 'tpl_cape_thunder') {
      // 苍穹雷云锯齿披风
      return (
        <g>
          <path d="M68 84 L152 84 L166 210 L146 196 L130 214 L110 198 L90 214 L74 196 L54 210 Z" fill="#1E3A8A" stroke="#38BDF8" strokeWidth="2.2" />
          <polyline points="68,144 82,162 72,168 84,192" fill="none" stroke="#FDE047" strokeWidth="2.2" />
          <polyline points="152,144 138,162 148,168 136,192" fill="none" stroke="#FDE047" strokeWidth="2.2" />
        </g>
      );
    }
    if (tid === 'tpl_cape_emerald') {
      // 翡翠森罗圣叶尖尾披风
      return (
        <g>
          <path d="M68 84 L152 84 L166 190 L110 222 L54 190 Z" fill="#065F46" stroke="#34D399" strokeWidth="2.4" />
          <line x1="110" y1="90" x2="110" y2="216" stroke="#FACC15" strokeWidth="2" />
        </g>
      );
    }
    if (tid === 'tpl_cape_frost') {
      // 极寒狼毛重披风
      return (
        <g>
          <path d="M66 82 L154 82 L166 208 Q110 218 54 208 Z" fill="#0369A1" stroke="#E0F2FE" strokeWidth="2.2" />
          <path d="M60 76 Q110 92 160 76 L154 96 Q110 108 66 96 Z" fill="#F1F5F9" stroke="#BAE6FD" strokeWidth="1.8" />
        </g>
      );
    }
    if (tid === 'tpl_cape_arcane') {
      // 星辰奥术大魔导师袍
      return (
        <g>
          <path d="M68 84 L152 84 L166 210 Q110 220 54 210 Z" fill="#4C1D95" stroke="#FACC15" strokeWidth="2.2" />
          <circle cx="72" cy="176" r="2.4" fill="#FDE047" />
          <circle cx="148" cy="168" r="2.2" fill="#FFFFFF" />
          <circle cx="140" cy="196" r="2.5" fill="#FDE047" />
        </g>
      );
    }
    // 圣殿蓝披风 (tpl_cape_royal)
    return (
      <g>
        <path d="M70 84 L150 84 L162 206 Q110 216 58 206 Z" fill={c1} stroke={c2} strokeWidth="2.2" />
      </g>
    );
  };

  // ==================== Layer 2: 裤子 / 腿甲 (pants) ====================
  const renderPants = () => {
    // 无裤子时显示黑色锁甲打底裤
    if (!pants) {
      return (
        <g>
          <path d="M88 154 L108 154 L105 206 L86 206 Z" fill="#1E293B" stroke="#475569" strokeWidth="1.5" />
          <path d="M112 154 L132 154 L134 206 L115 206 Z" fill="#1E293B" stroke="#475569" strokeWidth="1.5" />
        </g>
      );
    }
    const tid = pants.templateId;
    const c1 = pants.accentColor;
    const c2 = pants.secondaryColor || '#F59E0B';
    const filt = rarityGlow(pants);

    return (
      <g filter={filt}>
        {/* 重装战裙/腰带 */}
        <rect x="82" y="146" width="56" height="12" rx="4" fill="#1C1917" stroke={c2} strokeWidth="2" />
        <rect x="103" y="145" width="14" height="14" rx="2.5" fill={c2} />
        {/* 左右板甲护腿 */}
        <path d="M84 156 L108 156 L105 208 L83 208 Z" fill={c1} stroke={c2} strokeWidth="2" />
        <path d="M112 156 L136 156 L137 208 L115 208 Z" fill={c1} stroke={c2} strokeWidth="2" />
        {/* 差异化膝甲纹章 */}
        {tid === 'tpl_pants_void' || tid === 'tpl_pants_mythic' ? (
          <>
            <line x1="94" y1="160" x2="93" y2="204" stroke="#22D3EE" strokeWidth="2.6" />
            <line x1="126" y1="160" x2="127" y2="204" stroke="#E879F9" strokeWidth="2.6" />
            <polygon points="94,176 100,183 94,190 88,183" fill="#FFFFFF" />
            <polygon points="126,176 132,183 126,190 120,183" fill="#FFFFFF" />
          </>
        ) : tid === 'tpl_pants_inferno' || tid === 'tpl_pants_flame' ? (
          <>
            <polygon points="94,172 103,182 94,192 85,182" fill={`url(#lava-${uid})`} stroke="#FEF08A" strokeWidth="1.6" />
            <polygon points="126,172 135,182 126,192 117,182" fill={`url(#lava-${uid})`} stroke="#FEF08A" strokeWidth="1.6" />
          </>
        ) : tid === 'tpl_pants_blood' ? (
          <>
            <polygon points="82,178 95,172 104,185 93,193" fill="#E11D48" stroke="#FACC15" strokeWidth="1.5" />
            <polygon points="138,178 125,172 116,185 127,193" fill="#E11D48" stroke="#FACC15" strokeWidth="1.5" />
          </>
        ) : tid === 'tpl_pants_thunder' ? (
          <>
            <polyline points="96,168 90,181 97,181 91,196" fill="none" stroke="#FDE047" strokeWidth="2.4" />
            <polyline points="124,168 130,181 123,181 129,196" fill="none" stroke="#FDE047" strokeWidth="2.4" />
          </>
        ) : tid === 'tpl_pants_emerald' ? (
          <>
            <path d="M94 172 Q102 182 94 192 Q86 182 94 172 Z" fill="#6EE7B7" stroke="#FACC15" strokeWidth="1.5" />
            <path d="M126 172 Q134 182 126 192 Q118 182 126 172 Z" fill="#6EE7B7" stroke="#FACC15" strokeWidth="1.5" />
          </>
        ) : tid === 'tpl_pants_shadow' ? (
          <>
            <line x1="84" y1="176" x2="105" y2="184" stroke="#EF4444" strokeWidth="2.6" />
            <line x1="136" y1="176" x2="115" y2="184" stroke="#EF4444" strokeWidth="2.6" />
          </>
        ) : tid === 'tpl_pants_frost' ? (
          <>
            <polygon points="94,173 101,182 94,191 87,182" fill="#E0F2FE" stroke="#0284C7" strokeWidth="1.5" />
            <polygon points="126,173 133,182 126,191 119,182" fill="#E0F2FE" stroke="#0284C7" strokeWidth="1.5" />
          </>
        ) : (
          <>
            <circle cx="94" cy="182" r="5" fill={c2} />
            <circle cx="126" cy="182" r="5" fill={c2} />
          </>
        )}
      </g>
    );
  };

  // ==================== Layer 3: 鞋子 / 战靴 (boots) ====================
  const renderBoots = () => {
    if (!boots) {
      return (
        <g>
          <path d="M85 204 L104 204 L104 232 L76 232 Q76 220 85 218 Z" fill="#292524" stroke="#57534E" strokeWidth="1.5" />
          <path d="M116 204 L135 204 L135 218 Q144 220 144 232 L116 232 Z" fill="#292524" stroke="#57534E" strokeWidth="1.5" />
        </g>
      );
    }
    const tid = boots.templateId;
    const c1 = boots.accentColor;
    const c2 = boots.secondaryColor || '#F59E0B';
    const filt = rarityGlow(boots);

    return (
      <g filter={filt}>
        {/* 烈焰脚底火焰特效 */}
        {(tid === 'tpl_boots_flame' || tid === 'tpl_boots_inferno') && (
          <>
            <ellipse cx="88" cy="234" rx="18" ry="6" fill={`url(#lava-${uid})`} opacity="0.92" />
            <ellipse cx="132" cy="234" rx="18" ry="6" fill={`url(#lava-${uid})`} opacity="0.92" />
          </>
        )}
        {/* 羽翼/尖刺靴翼 */}
        {(tid === 'tpl_boots_mythic' || tid === 'tpl_boots_void' || tid === 'tpl_boots_thunder' || tid === 'tpl_boots_blood' || tid === 'tpl_boots_emerald') && (
          <>
            <polygon
              points="83,210 66,200 74,214 68,222 83,222"
              fill={
                tid === 'tpl_boots_void' ? '#E879F9' :
                tid === 'tpl_boots_thunder' ? '#FACC15' :
                tid === 'tpl_boots_blood' ? '#E11D48' :
                tid === 'tpl_boots_emerald' ? '#34D399' : '#22D3EE'
              }
              stroke="#FFFFFF"
              strokeWidth="1"
            />
            <polygon
              points="137,210 154,200 146,214 152,222 137,222"
              fill={
                tid === 'tpl_boots_void' ? '#E879F9' :
                tid === 'tpl_boots_thunder' ? '#FACC15' :
                tid === 'tpl_boots_blood' ? '#E11D48' :
                tid === 'tpl_boots_emerald' ? '#34D399' : '#22D3EE'
              }
              stroke="#FFFFFF"
              strokeWidth="1"
            />
          </>
        )}
        {/* 左战靴 */}
        <path d="M83 202 L105 202 L104 234 L72 234 Q72 222 83 218 Z" fill={c1} stroke={c2} strokeWidth="2.2" strokeLinejoin="round" />
        {/* 右战靴 */}
        <path d="M115 202 L137 202 L137 218 Q148 222 148 234 L116 234 Z" fill={c1} stroke={c2} strokeWidth="2.2" strokeLinejoin="round" />
        {/* 护踝金属扣 */}
        <rect x="82" y="206" width="23" height="5" rx="2" fill={c2} />
        <rect x="115" y="206" width="23" height="5" rx="2" fill={c2} />
      </g>
    );
  };

  // ==================== Layer 4: 衣服 / 胸甲与双肩甲 (armor) ====================
  const renderArmor = () => {
    if (!armor) {
      // 未穿胸甲时显示深灰锁子甲内衬
      return (
        <g>
          <path d="M78 86 L142 86 L134 152 L86 152 Z" fill="#1F2937" stroke="#475569" strokeWidth="1.8" />
          <line x1="90" y1="100" x2="130" y2="100" stroke="#334155" strokeWidth="2" />
          <line x1="90" y1="116" x2="130" y2="116" stroke="#334155" strokeWidth="2" />
          <line x1="92" y1="132" x2="128" y2="132" stroke="#334155" strokeWidth="2" />
        </g>
      );
    }

    const tid = armor.templateId;
    const c1 = armor.accentColor;
    const c2 = armor.secondaryColor || '#F59E0B';
    const filt = rarityGlow(armor);

    return (
      <g filter={filt}>
        {/* 双肩重装肩甲（按装备款式完全区别造型！） */}
        {tid === 'tpl_armor_inferno' || tid === 'tpl_armor_blood' ? (
          <>
            <polygon points="84,84 54,70 46,98 76,108" fill={tid === 'tpl_armor_inferno' ? '#2A1109' : '#250914'} stroke={c2} strokeWidth="2.2" />
            <polygon points="136,84 166,70 174,98 144,108" fill={tid === 'tpl_armor_inferno' ? '#2A1109' : '#250914'} stroke={c2} strokeWidth="2.2" />
            <polygon points="56,74 44,58 68,78" fill={c1} stroke="#FEF08A" strokeWidth="1.2" />
            <polygon points="164,74 176,58 152,78" fill={c1} stroke="#FEF08A" strokeWidth="1.2" />
          </>
        ) : tid === 'tpl_armor_void' || tid === 'tpl_armor_mythic' ? (
          <>
            <polygon points="84,84 50,74 56,106 80,108" fill="#1E1B4B" stroke="#22D3EE" strokeWidth="2.2" />
            <polygon points="136,84 170,74 164,106 140,108" fill="#1E1B4B" stroke="#22D3EE" strokeWidth="2.2" />
            <polygon points="54,75 44,62 66,78" fill="#E879F9" />
            <polygon points="166,75 176,62 154,78" fill="#E879F9" />
          </>
        ) : tid === 'tpl_armor_akkhan' ? (
          <>
            <path d="M84 82 Q52 68 52 104 L78 110 Z" fill={`url(#gold-${uid})`} stroke="#FEF9C3" strokeWidth="2.2" />
            <path d="M136 82 Q168 68 168 104 L142 110 Z" fill={`url(#gold-${uid})`} stroke="#FEF9C3" strokeWidth="2.2" />
          </>
        ) : (
          <>
            <path d="M84 84 Q56 76 56 104 L78 108 Z" fill={c1} stroke={c2} strokeWidth="2.2" />
            <path d="M136 84 Q164 76 164 104 L142 108 Z" fill={c1} stroke={c2} strokeWidth="2.2" />
          </>
        )}

        {/* 主体胸甲板甲 */}
        <path
          d="M74 84 L146 84 L138 148 L110 156 L82 148 Z"
          fill={
            tid === 'tpl_armor_akkhan'
              ? `url(#gold-${uid})`
              : tid === 'tpl_armor_inferno'
              ? '#2A1109'
              : tid === 'tpl_armor_blood'
              ? '#250914'
              : tid === 'tpl_armor_void' || tid === 'tpl_armor_mythic'
              ? '#111827'
              : c1
          }
          stroke={c2}
          strokeWidth="2.4"
          strokeLinejoin="round"
        />

        {/* 10 种胸甲专属核心与纹章 */}
        {tid === 'tpl_armor_void' ? (
          <>
            <circle cx="110" cy="116" r="14" fill="#090814" stroke="#E879F9" strokeWidth="2.2" />
            <ellipse cx="110" cy="116" rx="20" ry="6" fill="none" stroke="#22D3EE" strokeWidth="1.8" transform="rotate(-22 110 116)" />
            <circle cx="110" cy="116" r="5" fill="#FFFFFF" />
          </>
        ) : tid === 'tpl_armor_mythic' ? (
          <>
            <polygon points="110,98 122,116 110,134 98,116" fill="#22D3EE" stroke="#FFFFFF" strokeWidth="1.8" />
            <circle cx="110" cy="116" r="4.5" fill="#FFFFFF" />
          </>
        ) : tid === 'tpl_armor_inferno' ? (
          <>
            <path d="M94 98 L110 92 L126 98 L122 134 L110 144 L98 134 Z" fill={`url(#lava-${uid})`} stroke="#FEF08A" strokeWidth="1.6" />
            <path d="M98 110 L110 116 L122 110 M99 122 L110 128 L121 122" fill="none" stroke="#7F1D1D" strokeWidth="2.2" />
          </>
        ) : tid === 'tpl_armor_blood' ? (
          <>
            <line x1="86" y1="102" x2="102" y2="107" stroke="#FACC15" strokeWidth="2.4" />
            <line x1="134" y1="102" x2="118" y2="107" stroke="#FACC15" strokeWidth="2.4" />
            <line x1="88" y1="118" x2="102" y2="122" stroke="#FACC15" strokeWidth="2.4" />
            <line x1="132" y1="118" x2="118" y2="122" stroke="#FACC15" strokeWidth="2.4" />
            <polygon points="110,98 119,116 110,134 101,116" fill="#E11D48" stroke="#FEF08A" strokeWidth="1.8" />
          </>
        ) : tid === 'tpl_armor_emerald' ? (
          <>
            <line x1="110" y1="94" x2="110" y2="142" stroke="#FACC15" strokeWidth="2.6" />
            <path d="M110 108 Q95 102 92 114 Q102 117 110 111" fill="#6EE7B7" />
            <path d="M110 108 Q125 102 128 114 Q118 117 110 111" fill="#6EE7B7" />
            <path d="M110 124 Q97 120 94 130 Q103 132 110 127" fill="#34D399" />
            <path d="M110 124 Q123 120 126 130 Q117 132 110 127" fill="#34D399" />
            <circle cx="110" cy="102" r="4" fill="#FEF08A" />
          </>
        ) : tid === 'tpl_armor_thunder' ? (
          <polygon points="114,94 98,118 110,118 104,142 124,113 112,113" fill="#FDE047" stroke="#FFFFFF" strokeWidth="1.4" />
        ) : tid === 'tpl_armor_akkhan' ? (
          <>
            <path d="M100 88 L120 88 L117 150 L110 155 L103 150 Z" fill="#B91C1C" stroke="#FEF08A" strokeWidth="1.5" />
            <rect x="107.5" y="98" width="5" height="28" fill="#FEF08A" />
            <rect x="100" y="106" width="20" height="5" fill="#FEF08A" />
          </>
        ) : tid === 'tpl_armor_arcane' ? (
          <>
            <circle cx="110" cy="116" r="14" fill="none" stroke="#FDE047" strokeWidth="1.8" />
            <polygon points="110,103 121,123 99,123" fill="none" stroke="#E879F9" strokeWidth="1.8" />
            <polygon points="110,129 121,109 99,109" fill="none" stroke="#E879F9" strokeWidth="1.8" />
          </>
        ) : tid === 'tpl_armor_frost' ? (
          <polygon points="110,98 119,116 110,134 101,116" fill="#E0F2FE" stroke="#0284C7" strokeWidth="2" />
        ) : (
          <>
            <path d="M101 88 L119 88 L117 148 L110 153 L103 148 Z" fill="#1D4ED8" />
            <rect x="108" y="99" width="4" height="24" fill="#F59E0B" />
            <rect x="102" y="106" width="16" height="4" fill="#F59E0B" />
          </>
        )}
      </g>
    );
  };

  // ==================== Layer 5: 手臂与手套 / 护手 (gloves) ====================
  const renderArmsAndGloves = () => {
    const c1 = gloves ? gloves.accentColor : '#334155';
    const c2 = gloves ? gloves.secondaryColor || '#F59E0B' : '#64748B';
    const tid = gloves?.templateId;
    const filt = rarityGlow(gloves);

    return (
      <g filter={filt}>
        {/* 上臂护臂 */}
        <path d="M62 104 L76 106 L72 132 L58 130 Z" fill="#1E293B" stroke={c2} strokeWidth="1.8" />
        <path d="M158 104 L144 106 L148 132 L162 130 Z" fill="#1E293B" stroke={c2} strokeWidth="1.8" />

        {/* 左右护手/手套 */}
        <g>
          {/* 左手（握武器） */}
          <rect x="52" y="128" width="20" height="22" rx="6" fill={c1} stroke={c2} strokeWidth="2.2" />
          {/* 右手（持盾） */}
          <rect x="148" y="128" width="20" height="22" rx="6" fill={c1} stroke={c2} strokeWidth="2.2" />
          {/* 特效区分 */}
          {(tid === 'tpl_gloves_magefist' || tid === 'tpl_gloves_inferno') && (
            <>
              <circle cx="62" cy="138" r="13" fill={`url(#lava-${uid})`} opacity="0.55" />
              <circle cx="158" cy="138" r="13" fill={`url(#lava-${uid})`} opacity="0.55" />
            </>
          )}
          {(tid === 'tpl_gloves_thunder' || tid === 'tpl_gloves_mythic') && (
            <>
              <polyline points="48,134 58,140 52,148 68,142" fill="none" stroke={tid === 'tpl_gloves_thunder' ? '#FDE047' : '#22D3EE'} strokeWidth="2.2" />
              <polyline points="148,134 158,140 152,148 168,142" fill="none" stroke={tid === 'tpl_gloves_thunder' ? '#FDE047' : '#22D3EE'} strokeWidth="2.2" />
            </>
          )}
          {tid === 'tpl_gloves_void' && (
            <>
              <ellipse cx="62" cy="139" rx="14" ry="5" fill="none" stroke="#E879F9" strokeWidth="1.8" transform="rotate(-25 62 139)" />
              <ellipse cx="158" cy="139" rx="14" ry="5" fill="none" stroke="#22D3EE" strokeWidth="1.8" transform="rotate(25 158 139)" />
            </>
          )}
          {tid === 'tpl_gloves_blood' && (
            <>
              <polygon points="54,150 56,160 60,150" fill="#FB7185" />
              <polygon points="62,150 65,160 68,150" fill="#FB7185" />
              <polygon points="150,150 153,160 156,150" fill="#FB7185" />
              <polygon points="158,150 161,160 164,150" fill="#FB7185" />
            </>
          )}
          {tid === 'tpl_gloves_emerald' && (
            <>
              <circle cx="62" cy="139" r="3.5" fill="#6EE7B7" />
              <circle cx="158" cy="139" r="3.5" fill="#6EE7B7" />
            </>
          )}
        </g>
      </g>
    );
  };

  // ==================== Layer 6: 头部与 10 款独立头盔建模 (hat) ====================
  const renderHeadAndHat = () => {
    // 裸头人类圣骑士英武轮廓（卸下头盔时真实露出头发与面容！）
    const bareHead = (
      <g>
        <rect x="101" y="70" width="18" height="16" rx="4" fill="#D9A98A" />
        <path d="M90 54 Q90 32 110 32 Q130 32 130 54 L126 70 Q110 78 94 70 Z" fill="#E8BEA2" stroke="#8C5E44" strokeWidth="1.5" />
        {/* 刚毅眉眼 */}
        <path d="M96 42 Q110 26 126 42 Q128 32 110 28 Q92 32 94 44 Z" fill="#291D18" />
        <line x1="97" y1="51" x2="106" y2="53" stroke="#291D18" strokeWidth="2.2" />
        <line x1="123" y1="51" x2="114" y2="53" stroke="#291D18" strokeWidth="2.2" />
        <circle cx="102" cy="56" r="2.2" fill="#1E293B" />
        <circle cx="118" cy="56" r="2.2" fill="#1E293B" />
        <path d="M105 66 Q110 68 115 66" fill="none" stroke="#7C4A33" strokeWidth="1.8" strokeLinecap="round" />
      </g>
    );

    if (!hat) return bareHead;
    const tid = hat.templateId;
    const filt = rarityGlow(hat);

    if (tid === 'tpl_hat_void') {
      // 虚空星环太古神冕
      return (
        <g filter={filt}>
          <ellipse cx="110" cy="24" rx="30" ry="7" fill="none" stroke="#E879F9" strokeWidth="2.6" />
          <circle cx="138" cy="24" r="3.4" fill="#22D3EE" />
          <path d="M87 56 Q88 30 110 28 Q132 30 133 56 L128 77 L110 83 L92 77 Z" fill="#1E1B4B" stroke="#22D3EE" strokeWidth="2.4" />
          <polygon points="110,30 116,44 110,53 104,44" fill="#22D3EE" stroke="#FFFFFF" strokeWidth="1.4" />
          <polygon points="94,57 106,59 96,63" fill="#E879F9" />
          <polygon points="126,57 114,59 124,63" fill="#E879F9" />
        </g>
      );
    }
    if (tid === 'tpl_hat_inferno') {
      // 熔岩龙角恶魔战盔
      return (
        <g filter={filt}>
          <path d="M90 42 Q70 30 72 12 Q82 24 96 32 Z" fill={`url(#lava-${uid})`} stroke="#FEF08A" strokeWidth="1.8" />
          <path d="M130 42 Q150 30 148 12 Q138 24 124 32 Z" fill={`url(#lava-${uid})`} stroke="#FEF08A" strokeWidth="1.8" />
          <path d="M87 56 Q88 31 110 29 Q132 31 133 56 L128 77 L110 83 L92 77 Z" fill="#29120B" stroke="#F97316" strokeWidth="2.5" />
          <polygon points="95,56 106,60 96,63" fill="#FEF08A" />
          <polygon points="125,56 114,60 124,63" fill="#FEF08A" />
          <polyline points="96,42 110,36 124,42" fill="none" stroke="#FEF08A" strokeWidth="2" />
        </g>
      );
    }
    if (tid === 'tpl_hat_blood') {
      // 猩红尖刺血王面甲
      return (
        <g filter={filt}>
          <polygon points="84,48 76,22 93,36 102,16 110,32 118,16 127,36 144,22 136,48" fill="#881337" stroke="#FACC15" strokeWidth="2" strokeLinejoin="round" />
          <path d="M88 46 L132 46 L129 76 L110 83 L91 76 Z" fill="#1F0B14" stroke="#E11D48" strokeWidth="2.4" />
          <polygon points="110,36 115,47 110,56 105,47" fill="#FB7185" stroke="#FEF08A" strokeWidth="1.3" />
          <line x1="95" y1="60" x2="105" y2="62" stroke="#FB7185" strokeWidth="2.8" strokeLinecap="round" />
          <line x1="125" y1="60" x2="115" y2="62" stroke="#FB7185" strokeWidth="2.8" strokeLinecap="round" />
        </g>
      );
    }
    if (tid === 'tpl_hat_emerald') {
      // 翡翠鹿角古树王冠
      return (
        <g>
          <path d="M92 42 L74 22 M84 32 L86 16 M79 27 L68 29" stroke="#FACC15" strokeWidth="3" strokeLinecap="round" />
          <path d="M128 42 L146 22 M136 32 L134 16 M141 27 L152 29" stroke="#FACC15" strokeWidth="3" strokeLinecap="round" />
          <path d="M87 56 Q88 32 110 30 Q132 32 133 56 L128 76 L110 82 L92 76 Z" fill="#065F46" stroke="#34D399" strokeWidth="2.4" />
          <polygon points="110,36 116,48 110,58 104,48" fill="#6EE7B7" stroke="#FEF08A" strokeWidth="1.5" />
          <circle cx="100" cy="60" r="2.4" fill="#A7F3D0" />
          <circle cx="120" cy="60" r="2.4" fill="#A7F3D0" />
        </g>
      );
    }
    if (tid === 'tpl_hat_thunder') {
      // 雷神风暴翼盔
      return (
        <g>
          <polygon points="88,50 68,30 80,44 71,54 88,58" fill="#FACC15" stroke="#38BDF8" strokeWidth="1.5" />
          <polygon points="132,50 152,30 140,44 149,54 132,58" fill="#FACC15" stroke="#38BDF8" strokeWidth="1.5" />
          <path d="M88 56 Q89 29 110 27 Q131 29 132 56 L128 76 L110 82 L92 76 Z" fill="#0C4A6E" stroke="#38BDF8" strokeWidth="2.4" />
          <polygon points="112,32 104,45 110,45 107,55 118,41 112,41" fill="#FDE047" />
          <rect x="95" y="57" width="30" height="5.5" rx="2.5" fill="#38BDF8" />
        </g>
      );
    }
    if (tid === 'tpl_hat_tyrael') {
      // 泰瑞尔·太古圣光羽翼面甲
      return (
        <g filter={filt}>
          <path d="M88 50 L68 24 L82 56 Z" fill="#22D3EE" stroke="#ECFEFF" strokeWidth="1.5" />
          <path d="M132 50 L152 24 L138 56 Z" fill="#22D3EE" stroke="#ECFEFF" strokeWidth="1.5" />
          <path d="M87 56 Q88 28 110 26 Q132 28 133 56 L128 77 L110 83 L92 77 Z" fill="#0F172A" stroke="#22D3EE" strokeWidth="2.4" />
          <polygon points="110,27 94,40 110,47 126,40" fill={`url(#gold-${uid})`} />
          <polygon points="95,56 106,59 96,62" fill="#22D3EE" />
          <polygon points="125,56 114,59 124,62" fill="#22D3EE" />
        </g>
      );
    }
    if (tid === 'tpl_hat_leoric') {
      // 李奥瑞克黄金王冠（戴在圣骑士头上，露出英气脸庞！）
      return (
        <g filter={filt}>
          {bareHead}
          <polygon points="84,46 87,18 99,32 110,10 121,32 133,18 136,46" fill={`url(#gold-${uid})`} stroke="#92400E" strokeWidth="2.2" strokeLinejoin="round" />
          <rect x="84" y="42" width="52" height="7" rx="3" fill="#B45309" stroke="#FEF08A" strokeWidth="1.4" />
          <polygon points="110,26 115,35 110,42 105,35" fill="#DC2626" stroke="#FEF08A" strokeWidth="1.2" />
        </g>
      );
    }
    if (tid === 'tpl_hat_shako') {
      // 军帽·谐角之冠（经典暗黑绿兜帽 + 暗影发光双目）
      return (
        <g>
          <path d="M82 76 Q80 28 110 24 Q140 28 138 76 Q120 66 110 68 Q100 66 82 76 Z" fill="#15803D" stroke="#FACC15" strokeWidth="2.4" />
          <path d="M92 66 Q110 50 128 66 L124 76 L96 76 Z" fill="#052E16" />
          <circle cx="102" cy="59" r="2.6" fill="#FEF08A" />
          <circle cx="118" cy="59" r="2.6" fill="#FEF08A" />
          <polygon points="110,32 115,41 110,48 105,41" fill="#FACC15" />
        </g>
      );
    }
    if (tid === 'tpl_hat_frost') {
      // 霜狼极寒双角冰盔
      return (
        <g>
          <path d="M90 44 L72 20 L86 52 Z" fill="#BAE6FD" stroke="#0284C7" strokeWidth="1.8" />
          <path d="M130 44 L148 20 L134 52 Z" fill="#BAE6FD" stroke="#0284C7" strokeWidth="1.8" />
          <path d="M87 56 Q88 30 110 28 Q132 30 133 56 L128 76 L110 82 L92 76 Z" fill="#38BDF8" stroke="#E0F2FE" strokeWidth="2.2" />
          <rect x="94" y="54" width="32" height="6" rx="2.5" fill="#0C4A6E" />
          <line x1="98" y1="57" x2="122" y2="57" stroke="#7DD3FC" strokeWidth="2.4" />
        </g>
      );
    }
    // 萨卡兰姆精钢十字盔
    return (
      <g>
        <path d="M88 55 Q89 30 110 28 Q131 30 132 55 L128 76 L110 82 L92 76 Z" fill="#94A3B8" stroke="#3B82F6" strokeWidth="2.2" />
        <path d="M96 54 H124 V60 H113 V75 H107 V60 H96 Z" fill="#0F172A" />
        <line x1="110" y1="30" x2="110" y2="52" stroke="#F59E0B" strokeWidth="3" />
        <circle cx="102" cy="57" r="2" fill={aura.eye} />
        <circle cx="118" cy="57" r="2" fill={aura.eye} />
      </g>
    );
  };

  // ==================== Layer 7: 右手主手武器 10 款独立建模 (tool) ====================
  const renderWeapon = () => {
    if (!weapon) return null;
    const tid = weapon.templateId;
    const filt = rarityGlow(weapon);

    // 武器挂在左侧画面（英雄右手握持，向上斜挥！）
    return (
      <g transform="translate(56, 138) rotate(-22)" filter={filt}>
        {tid === 'tpl_tool_void' ? (
          // 创世星陨·三段悬浮光轮神剑
          <g>
            <polygon points="0,-108 10,-86 0,-74 -10,-86" fill="#22D3EE" stroke="#FFFFFF" strokeWidth="2" />
            <polygon points="0,-68 12,-48 0,-26 -12,-48" fill="#E879F9" stroke="#FFFFFF" strokeWidth="2" />
            <ellipse cx="0" cy="-16" rx="18" ry="5" fill="none" stroke="#22D3EE" strokeWidth="2.6" />
            <rect x="-4" y="-12" width="8" height="24" rx="2.5" fill="#1E1B4B" stroke="#E879F9" strokeWidth="1.5" />
            <circle cx="0" cy="16" r="5" fill="#22D3EE" />
          </g>
        ) : tid === 'tpl_tool_inferno' ? (
          // 灰烬使者·地狱业火双面裂地巨斧
          <g>
            <rect x="-4" y="-96" width="8" height="116" rx="3" fill="#451A03" stroke="#FACC15" strokeWidth="1.8" />
            <path d="M-4 -88 Q-34 -102 -40 -70 Q-34 -38 -4 -52 Z" fill={`url(#lava-${uid})`} stroke="#FEF08A" strokeWidth="2.2" />
            <path d="M4 -88 Q34 -102 40 -70 Q34 -38 4 -52 Z" fill={`url(#lava-${uid})`} stroke="#FEF08A" strokeWidth="2.2" />
            <polygon points="0,-84 7,-70 0,-56 -7,-70" fill="#FEF08A" />
          </g>
        ) : tid === 'tpl_tool_blood' ? (
          // 鲜血收割者·暗黑经典弯月巨镰！
          <g>
            <rect x="-4" y="-98" width="8" height="122" rx="3" fill="#270913" stroke="#FACC15" strokeWidth="1.8" />
            <path d="M-2 -94 Q42 -98 54 -56 Q30 -72 2 -68 Z" fill="#E11D48" stroke="#FEF08A" strokeWidth="2.2" strokeLinejoin="round" />
            <path d="M-4 -90 L-20 -98 L-10 -78 Z" fill="#FACC15" />
            <circle cx="0" cy="-82" r="4.5" fill="#FEF08A" />
          </g>
        ) : tid === 'tpl_tool_emerald' ? (
          // 世界树之枪·翡翠三叉圣戟
          <g>
            <rect x="-3.5" y="-84" width="7" height="106" rx="2.5" fill="#064E3B" stroke="#FACC15" strokeWidth="1.6" />
            <polygon points="0,-112 9,-84 0,-72 -9,-84" fill="#34D399" stroke="#FEF08A" strokeWidth="1.8" />
            <path d="M-7 -82 Q-24 -90 -22 -104 Q-14 -90 -4 -86 Z" fill="#10B981" stroke="#FACC15" strokeWidth="1.5" />
            <path d="M7 -82 Q24 -90 22 -104 Q14 -90 4 -86 Z" fill="#10B981" stroke="#FACC15" strokeWidth="1.5" />
            <circle cx="0" cy="-80" r="4.5" fill="#FEF08A" />
          </g>
        ) : tid === 'tpl_tool_thunder' ? (
          // 雷神之怒·风暴双刃战斧
          <g>
            <rect x="-4" y="-92" width="8" height="112" rx="3" fill="#0C4A6E" stroke="#FACC15" strokeWidth="1.6" />
            <polygon points="-4,-86 -34,-96 -26,-70 -34,-46 -4,-56" fill="#38BDF8" stroke="#FEF08A" strokeWidth="2" />
            <polygon points="4,-86 34,-96 26,-70 34,-46 4,-56" fill="#38BDF8" stroke="#FEF08A" strokeWidth="2" />
            <polygon points="2,-84 -6,-70 2,-70 -3,-55 8,-73 1,-73" fill="#FDE047" />
          </g>
        ) : tid === 'tpl_tool_azurewrath' ? (
          // 碧蓝怒火太古神剑
          <g>
            <polygon points="0,-110 9,-88 7,-14 -7,-14 -9,-88" fill="#22D3EE" stroke="#FFFFFF" strokeWidth="2.2" />
            <line x1="0" y1="-102" x2="0" y2="-18" stroke="#FFFFFF" strokeWidth="3" />
            <path d="M-20 -16 Q0 -26 20 -16 L16 -8 L-16 -8 Z" fill={`url(#gold-${uid})`} stroke="#78350F" strokeWidth="1.5" />
            <rect x="-4.5" y="-8" width="9" height="22" rx="2.5" fill="#1E3A8A" />
            <circle cx="0" cy="18" r="5" fill="#22D3EE" stroke="#FFFFFF" strokeWidth="1.6" />
          </g>
        ) : tid === 'tpl_tool_doombringer' ? (
          // 末日使者·燃烧烈焰双手巨剑
          <g>
            <polygon points="0,-114 13,-86 8,-70 13,-54 8,-14 -8,-14 -13,-54 -8,-70 -13,-86" fill={`url(#lava-${uid})`} stroke="#FEF08A" strokeWidth="2.2" />
            <path d="M-22 -18 L0 -10 L22 -18 L18 -8 L-18 -8 Z" fill={`url(#gold-${uid})`} stroke="#7F1D1D" strokeWidth="1.6" />
            <rect x="-4.5" y="-8" width="9" height="22" rx="2.5" fill="#7F1D1D" />
            <circle cx="0" cy="18" r="5" fill="#FACC15" />
          </g>
        ) : tid === 'tpl_tool_hammer' ? (
          // 圣光裁决雷霆战锤
          <g>
            <rect x="-4.5" y="-66" width="9" height="86" rx="3" fill="#78350F" stroke="#FACC15" strokeWidth="1.8" />
            <rect x="-26" y="-96" width="52" height="30" rx="6" fill={`url(#gold-${uid})`} stroke="#FEF9C3" strokeWidth="2.4" />
            <polygon points="2,-93 -8,-79 2,-79 -4,-68 10,-84 2,-84" fill="#38BDF8" />
          </g>
        ) : tid === 'tpl_tool_frostblade' ? (
          // 极寒符文锯齿阔剑
          <g>
            <polygon points="0,-106 11,-82 7,-68 11,-54 7,-14 -7,-14 -11,-54 -7,-68 -11,-82" fill="#7DD3FC" stroke="#E0F2FE" strokeWidth="2" />
            <rect x="-18" y="-16" width="36" height="8" rx="3" fill="#0284C7" stroke="#E0F2FE" strokeWidth="1.6" />
            <rect x="-4" y="-8" width="8" height="22" rx="2" fill="#0C4A6E" />
          </g>
        ) : (
          // 圣光制式长剑
          <g>
            <polygon points="0,-102 8,-82 6,-14 -6,-14 -8,-82" fill="#E2E8F0" stroke="#94A3B8" strokeWidth="2" />
            <line x1="0" y1="-94" x2="0" y2="-18" stroke="#FFFFFF" strokeWidth="2.2" />
            <rect x="-17" y="-16" width="34" height="7" rx="2.5" fill={`url(#gold-${uid})`} stroke="#92400E" strokeWidth="1.5" />
            <rect x="-4" y="-9" width="8" height="22" rx="2" fill="#451A03" />
            <circle cx="0" cy="16" r="4.5" fill="#F59E0B" />
          </g>
        )}
      </g>
    );
  };

  // ==================== Layer 8: 左臂副手圣盾 10 款独立建模 (badge) ====================
  const renderShield = () => {
    if (!shield) return null;
    const tid = shield.templateId;
    const filt = rarityGlow(shield);

    return (
      <g transform="translate(162, 134)" filter={filt}>
        {tid === 'tpl_shield_void' ? (
          // 苍穹星盘太古六芒星圆盾
          <g>
            <circle cx="0" cy="0" r="30" fill="#1E1B4B" stroke="#22D3EE" strokeWidth="3.2" />
            <circle cx="0" cy="0" r="20" fill="none" stroke="#E879F9" strokeWidth="2" />
            <polygon points="0,-24 18,10 -18,10" fill="none" stroke="#22D3EE" strokeWidth="2.2" />
            <polygon points="0,24 18,-10 -18,-10" fill="none" stroke="#E879F9" strokeWidth="2.2" />
            <circle cx="0" cy="0" r="5.5" fill="#FFFFFF" />
          </g>
        ) : tid === 'tpl_shield_inferno' ? (
          // 龙颅炎魔烈焰巨盾
          <g>
            <polygon points="-28,-22 -16,-32 0,-26 16,-32 28,-22 24,14 0,38 -24,14" fill="#2A1109" stroke="#F97316" strokeWidth="3.2" strokeLinejoin="round" />
            <polygon points="-13,-12 0,-20 13,-12 9,12 0,24 -9,12" fill={`url(#lava-${uid})`} stroke="#FEF08A" strokeWidth="1.8" />
            <polygon points="-8,-4 -3,0 -7,3" fill="#2A1109" />
            <polygon points="8,-4 3,0 7,3" fill="#2A1109" />
          </g>
        ) : tid === 'tpl_shield_blood' ? (
          // 猩红圣杯暗血尖刺壁垒
          <g>
            <polygon points="-26,-28 -10,-22 0,-32 10,-22 26,-28 23,14 0,38 -23,14" fill="#2A0915" stroke="#E11D48" strokeWidth="3.2" strokeLinejoin="round" />
            <path d="M-12 -10 L12 -10 Q10 6 0 10 Q-10 6 -12 -10 Z" fill="#E11D48" stroke="#FACC15" strokeWidth="1.8" />
            <rect x="-2.5" y="10" width="5" height="10" fill="#FACC15" />
            <rect x="-9" y="19" width="18" height="4" rx="1.5" fill="#FACC15" />
          </g>
        ) : tid === 'tpl_shield_emerald' ? (
          // 古树之心翡翠圆形大盾
          <g>
            <circle cx="0" cy="0" r="29" fill="#065F46" stroke="#FACC15" strokeWidth="3.2" />
            <circle cx="0" cy="0" r="19" fill="none" stroke="#34D399" strokeWidth="2.2" />
            <line x1="0" y1="-17" x2="0" y2="18" stroke="#FEF08A" strokeWidth="2.6" />
            <path d="M0 -4 Q-13 -9 -14 2 Q-6 5 0 0" fill="#6EE7B7" />
            <path d="M0 -4 Q13 -9 14 2 Q6 5 0 0" fill="#6EE7B7" />
            <circle cx="0" cy="-10" r="4.5" fill="#FEF08A" />
          </g>
        ) : tid === 'tpl_shield_thunder' ? (
          // 穹顶雷光电磁巨盾
          <g>
            <polygon points="-26,-24 0,-32 26,-24 22,14 0,36 -22,14" fill="#0C4A6E" stroke="#38BDF8" strokeWidth="3.2" strokeLinejoin="round" />
            <polygon points="4,-20 -12,2 0,2 -6,22 14,-4 2,-4" fill="#FDE047" stroke="#FFFFFF" strokeWidth="1.4" />
          </g>
        ) : tid === 'tpl_shield_storm' ? (
          // 暴风之盾太古棱晶巨盾
          <g>
            <polygon points="-26,-26 26,-26 23,12 0,36 -23,12" fill="#0F172A" stroke="#22D3EE" strokeWidth="3.2" strokeLinejoin="round" />
            <polygon points="0,-16 14,2 0,20 -14,2" fill="#22D3EE" stroke="#FFFFFF" strokeWidth="1.8" />
            <polyline points="-16,-14 -8,-4 -13,2" fill="none" stroke="#FDE047" strokeWidth="2" />
            <polyline points="16,-14 8,-4 13,2" fill="none" stroke="#FDE047" strokeWidth="2" />
          </g>
        ) : tid === 'tpl_shield_phoenix' ? (
          // 凤凰炽焰传说巨盾
          <g>
            <path d="M-26 -26 L26 -26 L22 14 L0 36 L-22 14 Z" fill={`url(#lava-${uid})`} stroke="#FDE047" strokeWidth="3" strokeLinejoin="round" />
            <path d="M-18 -10 Q-7 -18 0 -2 Q7 -18 18 -10 L8 8 L0 22 L-8 8 Z" fill="#FEF08A" />
          </g>
        ) : tid === 'tpl_shield_zakarum' ? (
          // 撒卡兰姆翡翠金十字圣盾
          <g>
            <path d="M-25 -26 L25 -26 L21 14 L0 36 L-21 14 Z" fill="#065F46" stroke="#FACC15" strokeWidth="3.2" strokeLinejoin="round" />
            <rect x="-4" y="-17" width="8" height="40" rx="1.5" fill={`url(#gold-${uid})`} />
            <rect x="-15" y="-6" width="30" height="8" rx="1.5" fill={`url(#gold-${uid})`} />
          </g>
        ) : tid === 'tpl_shield_frost' ? (
          // 寒霜六角水晶壁垒盾
          <g>
            <polygon points="0,-30 26,-15 26,15 0,30 -26,15 -26,-15" fill="#0284C7" stroke="#E0F2FE" strokeWidth="3" />
            <polygon points="0,-20 15,0 0,20 -15,0" fill="#BAE6FD" opacity="0.92" />
          </g>
        ) : (
          // 制式铁盾
          <g>
            <path d="M-24 -25 L24 -25 L20 13 L0 34 L-20 13 Z" fill="#94A3B8" stroke="#3B82F6" strokeWidth="3" strokeLinejoin="round" />
            <rect x="-3.5" y="-15" width="7" height="34" rx="1" fill="#F59E0B" />
            <rect x="-13" y="-5" width="26" height="7" rx="1" fill="#F59E0B" />
          </g>
        )}
      </g>
    );
  };

  const borderColor = hasMythic ? '#22D3EE' : hasOrange ? '#F97316' : aura.glow;
  const rarityFrameClass = hasMythic ? 'mythic-slot' : hasOrange ? 'legendary-slot' : '';

  return (
    <div
      className={`paladin-portrait-shell ${rarityFrameClass} ${animated ? 'avatar-float' : ''}`}
      style={{
        width: size,
        height: Math.round(size * 1.15),
        borderRadius: '18px',
        borderColor,
        background: `radial-gradient(circle at 50% 34%, ${aura.bgTop}, ${aura.bgBot} 85%)`,
        boxShadow: hasMythic
          ? '0 0 24px rgba(34, 211, 238, 0.72), inset 0 0 24px rgba(0, 0, 0, 0.78)'
          : hasOrange
          ? '0 0 22px rgba(249, 115, 22, 0.72), inset 0 0 24px rgba(0, 0, 0, 0.78)'
          : `0 8px 20px rgba(0, 0, 0, 0.65), 0 0 14px ${aura.glow}55`,
      }}
      aria-label="暗黑4圣骑士全身8部位实时穿戴建模"
    >
      <svg
        viewBox="0 0 220 256"
        width="100%"
        height="100%"
        style={{ display: 'block', overflow: 'visible' }}
      >
        <defs>
          <radialGradient id={`floor-${uid}`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor={hasMythic ? '#22D3EE' : hasOrange ? '#F97316' : aura.glow} stopOpacity="0.52" />
            <stop offset="100%" stopColor="#000000" stopOpacity="0" />
          </radialGradient>
          <linearGradient id={`gold-${uid}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#FEF9C3" />
            <stop offset="50%" stopColor="#FACC15" />
            <stop offset="100%" stopColor="#B45309" />
          </linearGradient>
          <linearGradient id={`lava-${uid}`} x1="0" y1="1" x2="0" y2="0">
            <stop offset="0%" stopColor="#991B1B" />
            <stop offset="55%" stopColor="#F97316" />
            <stop offset="100%" stopColor="#FEF08A" />
          </linearGradient>
          <filter id={`glow-orange-${uid}`} x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="2.6" result="b" />
            <feMerge>
              <feMergeNode in="b" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <filter id={`glow-mythic-${uid}`} x="-35%" y="-35%" width="170%" height="170%">
            <feGaussianBlur stdDeviation="3" result="b" />
            <feMerge>
              <feMergeNode in="b" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* 暗黑庇护所底部法阵光环 */}
        <ellipse cx="110" cy="236" rx="76" ry="15" fill={`url(#floor-${uid})`} />
        <ellipse cx="110" cy="236" rx="58" ry="9" fill="none" stroke={borderColor} strokeOpacity="0.45" strokeWidth="1.4" strokeDasharray="5 4" />

        {/* 全身 8 部位严格按空间层级叠放（每换一件实时变化！） */}
        {renderCape()}
        {renderPants()}
        {renderBoots()}
        {renderArmor()}
        {renderArmsAndGloves()}
        {renderHeadAndHat()}
        {renderWeapon()}
        {renderShield()}

        {/* 🧡 橙装 / 🌌 太古神装专属全屏飘升粒子与星芒眩光 */}
        {(hasOrange || hasMythic) && (
          <g filter={hasMythic ? `url(#glow-mythic-${uid})` : `url(#glow-orange-${uid})`}>
            <circle cx="34" cy="212" r="3.4" fill={hasMythic ? '#67E8F9' : '#FEF08A'} className="ember-rise-1" />
            <circle cx="186" cy="196" r="3.1" fill={hasMythic ? '#E879F9' : '#FB923C'} className="ember-rise-2" />
            <circle cx="64" cy="170" r="2.6" fill="#FFFFFF" className="ember-rise-3" />
            <circle cx="158" cy="158" r="2.8" fill={hasMythic ? '#22D3EE' : '#FACC15'} className="ember-rise-4" />
            <circle cx="110" cy="222" r="2.8" fill={hasMythic ? '#C084FC' : '#F97316'} className="ember-rise-1" />
            <path
              d="M36 46 L39 54 L47 57 L39 60 L36 68 L33 60 L25 57 L33 54 Z"
              fill={hasMythic ? '#ECFEFF' : '#FEF9C3'}
              className="glare-twinkle"
            />
            <path
              d="M182 40 L184.5 47 L191 49.5 L184.5 52 L182 59 L179.5 52 L173 49.5 L179.5 47 Z"
              fill={hasMythic ? '#67E8F9' : '#FDE047'}
              className="glare-twinkle"
            />
          </g>
        )}
      </svg>

      {(mood === 'celebrating' || mood === 'thinking') && (
        <span
          style={{
            position: 'absolute',
            top: 5,
            right: 6,
            fontSize: size >= 120 ? 17 : 13,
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
