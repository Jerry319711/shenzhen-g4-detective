import React, { useId } from 'react';
import { LootGearInstance, LootGearSlot, LootRarity } from '../types';
import { LOOT_RARITY_META } from '../data/lootData';

interface Props {
  item: Pick<LootGearInstance, 'templateId' | 'slot' | 'rarity' | 'accentColor' | 'secondaryColor' | 'visualStyle' | 'name'>;
  size?: number;
}

const FRAME_BG: Record<LootRarity, [string, string]> = {
  blue: ['#172554', '#0F172A'],
  purple: ['#3B0764', '#140A24'],
  orange: ['#7C2D12', '#1C0D08'],
  mythic: ['#083344', '#1E1036'],
};

/**
 * 暗黑破坏神风格 40 件装备专属定制 SVG 高清立绘
 * 每个部位的每一件装备都有独一无二的轮廓、纹章、材质和稀有度辉光！
 */
export const GearArtwork: React.FC<Props> = ({ item, size = 48 }) => {
  const rawId = useId();
  const uid = rawId.replace(/:/g, '');
  const rm = LOOT_RARITY_META[item.rarity];
  const [bgA, bgB] = FRAME_BG[item.rarity];
  const c1 = item.accentColor || '#94A3B8';
  const c2 = item.secondaryColor || '#F59E0B';
  const tid = item.templateId;
  const highGlow = item.rarity === 'orange' || item.rarity === 'mythic';

  const renderArtwork = (slot: LootGearSlot) => {
    // ==================== 1. 头盔 (5 款独特造型) ====================
    if (slot === 'hat') {
      if (tid === 'tpl_hat_tyrael') {
        // 泰瑞尔·太古圣光羽翼面甲
        return (
          <g filter={`url(#g-${uid})`}>
            <path d="M16 32 L4 14 L12 36 Z" fill="#22D3EE" stroke="#ECFEFF" strokeWidth="1.4" />
            <path d="M48 32 L60 14 L52 36 Z" fill="#22D3EE" stroke="#ECFEFF" strokeWidth="1.4" />
            <path d="M18 36 Q18 12 32 10 Q46 12 46 36 L43 52 L32 56 L21 52 Z" fill="#0F172A" stroke="#22D3EE" strokeWidth="2.2" />
            <polygon points="32,11 20,21 32,26 44,21" fill={`url(#gold-${uid})`} />
            <polygon points="22,35 30,37 23,40" fill="#22D3EE" />
            <polygon points="42,35 34,37 41,40" fill="#22D3EE" />
          </g>
        );
      }
      if (tid === 'tpl_hat_leoric') {
        // 李奥瑞克黄金王冠
        return (
          <g filter={`url(#g-${uid})`}>
            <polygon points="10,46 13,20 23,32 32,12 41,32 51,20 54,46" fill={`url(#gold-${uid})`} stroke="#92400E" strokeWidth="2.2" strokeLinejoin="round" />
            <rect x="10" y="44" width="44" height="7" rx="3" fill="#B45309" stroke="#FEF08A" strokeWidth="1.5" />
            <polygon points="32,26 36,34 32,41 28,34" fill="#DC2626" stroke="#FEF08A" strokeWidth="1.2" />
            <circle cx="20" cy="39" r="3" fill="#38BDF8" />
            <circle cx="44" cy="39" r="3" fill="#38BDF8" />
          </g>
        );
      }
      if (tid === 'tpl_hat_shako') {
        // 军帽·谐角之冠（经典暗黑绿兜帽）
        return (
          <g>
            <path d="M14 48 Q12 16 32 12 Q52 16 50 48 Q38 40 32 42 Q26 40 14 48 Z" fill="#15803D" stroke="#FACC15" strokeWidth="2.2" />
            <path d="M22 44 Q32 35 42 44 L40 50 L24 50 Z" fill="#052E16" />
            <polygon points="32,19 36,27 32,33 28,27" fill="#FACC15" />
            <circle cx="32" cy="27" r="2.2" fill="#FFFFFF" />
          </g>
        );
      }
      if (tid === 'tpl_hat_frost') {
        // 霜狼极寒双角冰盔
        return (
          <g>
            <path d="M18 28 L7 12 L15 34 Z" fill="#BAE6FD" stroke="#0284C7" strokeWidth="1.6" />
            <path d="M46 28 L57 12 L49 34 Z" fill="#BAE6FD" stroke="#0284C7" strokeWidth="1.6" />
            <path d="M16 36 Q17 16 32 14 Q47 16 48 36 L45 51 L32 54 L19 51 Z" fill={`url(#main-${uid})`} stroke="#E0F2FE" strokeWidth="2" />
            <rect x="21" y="33" width="22" height="5" rx="2" fill="#0C4A6E" />
            <line x1="24" y1="35.5" x2="40" y2="35.5" stroke="#7DD3FC" strokeWidth="2" />
          </g>
        );
      }
      // 萨卡兰姆精钢十字盔
      return (
        <g>
          <path d="M17 34 Q18 14 32 13 Q46 14 47 34 L45 50 L32 54 L19 50 Z" fill={`url(#main-${uid})`} stroke={c2} strokeWidth="2" />
          <path d="M23 32 H41 V37 H34.5 V48 H29.5 V37 H23 Z" fill="#0F172A" />
          <line x1="32" y1="15" x2="32" y2="30" stroke={c2} strokeWidth="2.6" />
        </g>
      );
    }

    // ==================== 2. 衣服 / 胸甲 (5 款独特造型) ====================
    if (slot === 'armor') {
      if (tid === 'tpl_armor_mythic') {
        return (
          <g filter={`url(#g-${uid})`}>
            <polygon points="10,20 22,12 42,12 54,20 48,30 44,53 32,57 20,53 16,30" fill="#0F172A" stroke="#22D3EE" strokeWidth="2.2" />
            <polygon points="10,20 4,11 19,15" fill="#A855F7" stroke="#ECFEFF" strokeWidth="1.3" />
            <polygon points="54,20 60,11 45,15" fill="#A855F7" stroke="#ECFEFF" strokeWidth="1.3" />
            <polygon points="32,21 40,32 32,43 24,32" fill="#22D3EE" stroke="#FFFFFF" strokeWidth="1.6" />
            <circle cx="32" cy="32" r="3.5" fill="#FFFFFF" />
          </g>
        );
      }
      if (tid === 'tpl_armor_akkhan') {
        return (
          <g filter={`url(#g-${uid})`}>
            <path d="M8 22 Q12 10 24 14 L40 14 Q52 10 56 22 L49 32 L45 52 L32 57 L19 52 L15 32 Z" fill={`url(#gold-${uid})`} stroke="#FEF9C3" strokeWidth="2" />
            <path d="M26 17 L38 17 L36 53 L32 56 L28 53 Z" fill="#B91C1C" stroke="#FEF08A" strokeWidth="1.3" />
            <rect x="30.5" y="23" width="3" height="16" fill="#FEF08A" />
            <rect x="26" y="27" width="12" height="3" fill="#FEF08A" />
          </g>
        );
      }
      if (tid === 'tpl_armor_arcane') {
        return (
          <g>
            <path d="M12 20 L23 13 L41 13 L52 20 L46 31 L43 52 L32 56 L21 52 L18 31 Z" fill={`url(#main-${uid})`} stroke="#FACC15" strokeWidth="2" />
            <circle cx="32" cy="33" r="10" fill="none" stroke="#FDE047" strokeWidth="1.6" />
            <polygon points="32,24 39,37 25,37" fill="none" stroke="#E879F9" strokeWidth="1.5" />
            <polygon points="32,42 39,29 25,29" fill="none" stroke="#E879F9" strokeWidth="1.5" />
          </g>
        );
      }
      if (tid === 'tpl_armor_frost') {
        return (
          <g>
            <path d="M10 22 L22 13 L42 13 L54 22 L46 31 L43 52 L32 55 L21 52 L18 31 Z" fill={`url(#main-${uid})`} stroke="#E0F2FE" strokeWidth="2" />
            <polygon points="10,20 5,12 18,16" fill="#BAE6FD" />
            <polygon points="54,20 59,12 46,16" fill="#BAE6FD" />
            <polygon points="32,22 37,32 32,42 27,32" fill="#E0F2FE" stroke="#0284C7" strokeWidth="1.4" />
          </g>
        );
      }
      // 圣殿见习铁胸甲
      return (
        <g>
          <path d="M13 20 L23 14 L41 14 L51 20 L46 31 L43 51 L32 55 L21 51 L18 31 Z" fill={`url(#main-${uid})`} stroke={c2} strokeWidth="2" />
          <path d="M27 17 L37 17 L36 52 L32 54 L28 52 Z" fill="#1D4ED8" />
          <rect x="30.5" y="24" width="3" height="14" fill="#F59E0B" />
          <rect x="26.5" y="28" width="11" height="3" fill="#F59E0B" />
        </g>
      );
    }

    // ==================== 3. 裤子 / 腿甲 (5 款独特造型) ====================
    if (slot === 'pants') {
      return (
        <g filter={highGlow ? `url(#g-${uid})` : undefined}>
          {/* 腰带 */}
          <rect x="16" y="11" width="32" height="8" rx="3" fill="#271C19" stroke={c2} strokeWidth="1.8" />
          <rect x="28" y="10" width="8" height="10" rx="2" fill={c2} />
          {/* 左右护腿 */}
          <path d="M17 19 L30 19 L28 54 L15 54 Z" fill={`url(#main-${uid})`} stroke={c2} strokeWidth="2" strokeLinejoin="round" />
          <path d="M34 19 L47 19 L49 54 L36 54 Z" fill={`url(#main-${uid})`} stroke={c2} strokeWidth="2" strokeLinejoin="round" />
          {/* 膝甲风格区别 */}
          {tid === 'tpl_pants_mythic' ? (
            <>
              <line x1="22" y1="22" x2="21" y2="51" stroke="#22D3EE" strokeWidth="2.4" />
              <line x1="42" y1="22" x2="43" y2="51" stroke="#E879F9" strokeWidth="2.4" />
              <polygon points="22,33 26,38 22,43 18,38" fill="#FFFFFF" />
              <polygon points="42,33 46,38 42,43 38,38" fill="#FFFFFF" />
            </>
          ) : tid === 'tpl_pants_flame' ? (
            <>
              <polygon points="22,30 27,37 22,44 17,37" fill="#FEF08A" stroke="#DC2626" strokeWidth="1.6" />
              <polygon points="42,30 47,37 42,44 37,37" fill="#FEF08A" stroke="#DC2626" strokeWidth="1.6" />
              <path d="M16 49 L22 43 L28 49" fill="#F97316" />
              <path d="M36 49 L42 43 L48 49" fill="#F97316" />
            </>
          ) : tid === 'tpl_pants_shadow' ? (
            <>
              <line x1="16" y1="30" x2="29" y2="36" stroke="#EF4444" strokeWidth="2.6" />
              <line x1="48" y1="30" x2="35" y2="36" stroke="#EF4444" strokeWidth="2.6" />
              <line x1="16" y1="42" x2="28" y2="47" stroke="#EF4444" strokeWidth="2.2" />
              <line x1="48" y1="42" x2="36" y2="47" stroke="#EF4444" strokeWidth="2.2" />
            </>
          ) : tid === 'tpl_pants_frost' ? (
            <>
              <polygon points="15,35 22,29 29,35 22,42" fill="#E0F2FE" stroke="#0284C7" strokeWidth="1.4" />
              <polygon points="35,35 42,29 49,35 42,42" fill="#E0F2FE" stroke="#0284C7" strokeWidth="1.4" />
            </>
          ) : (
            <>
              <circle cx="22.5" cy="36" r="4.5" fill={c2} />
              <circle cx="41.5" cy="36" r="4.5" fill={c2} />
            </>
          )}
        </g>
      );
    }

    // ==================== 4. 手套 / 护手 (5 款独特造型) ====================
    if (slot === 'gloves') {
      return (
        <g filter={highGlow ? `url(#g-${uid})` : undefined}>
          {/* 烈焰 / 雷电背景特效 */}
          {tid === 'tpl_gloves_magefist' && (
            <path d="M16 32 Q12 10 26 16 Q32 4 38 16 Q52 10 48 32 Z" fill={`url(#flame-${uid})`} opacity="0.92" />
          )}
          {tid === 'tpl_gloves_mythic' && (
            <polyline points="12,18 22,24 18,12 32,20 46,12 42,24 52,18" fill="none" stroke="#22D3EE" strokeWidth="2.4" strokeLinecap="round" />
          )}
          {/* 重装板甲护手主体 */}
          <path d="M18 30 L18 19 Q18 15 22 15 L24 15 L24 27 L27 27 L27 14 Q27 11 31 11 L33 11 L33 27 L36 27 L36 14 Q36 11 40 11 L42 11 L42 28 L46 21 Q50 22 48 28 L45 38 L46 53 L18 53 L19 38 Z" fill={`url(#main-${uid})`} stroke={c2} strokeWidth="2" strokeLinejoin="round" />
          {/* 护腕金属圈 */}
          <rect x="17" y="42" width="30" height="8" rx="3" fill="#1E293B" stroke={c2} strokeWidth="1.8" />
          {tid === 'tpl_gloves_arcane' && <polygon points="32,30 37,36 32,42 27,36" fill="#FDE047" />}
          {tid === 'tpl_gloves_frost' && <polygon points="32,28 38,35 32,41 26,35" fill="#E0F2FE" stroke="#0284C7" strokeWidth="1.4" />}
          {tid === 'tpl_gloves_magefist' && <circle cx="32" cy="36" r="4.5" fill="#FEF08A" />}
          {tid === 'tpl_gloves_mythic' && <circle cx="32" cy="36" r="4.5" fill="#22D3EE" stroke="#FFFFFF" strokeWidth="1.5" />}
        </g>
      );
    }

    // ==================== 5. 鞋子 / 战靴 (5 款独特造型) ====================
    if (slot === 'boots') {
      return (
        <g filter={highGlow ? `url(#g-${uid})` : undefined}>
          {/* 特殊靴翼/烈焰 */}
          {tid === 'tpl_boots_mythic' && (
            <path d="M22 24 L5 12 L10 24 L4 32 L21 34 Z" fill="#22D3EE" stroke="#ECFEFF" strokeWidth="1.5" />
          )}
          {tid === 'tpl_boots_flame' && (
            <path d="M12 52 Q24 58 36 53 Q48 58 57 48 L52 44 L16 44 Z" fill={`url(#flame-${uid})`} />
          )}
          {tid === 'tpl_boots_frost' && (
            <polygon points="20,26 10,18 18,32" fill="#BAE6FD" stroke="#0284C7" strokeWidth="1.4" />
          )}
          {/* 骑士重战靴轮廓 */}
          <path d="M21 12 L39 12 L38 35 L52 41 Q56 43 56 49 L56 52 L17 52 L17 34 Z" fill={`url(#main-${uid})`} stroke={c2} strokeWidth="2.2" strokeLinejoin="round" />
          {/* 护踝与靴扣 */}
          <rect x="19" y="15" width="21" height="6" rx="2" fill={c2} />
          <line x1="20" y1="35" x2="38" y2="35" stroke={c2} strokeWidth="2.2" />
          <circle cx="28" cy="43" r="3" fill={c2} />
        </g>
      );
    }

    // ==================== 6. 武器 / 主手神兵 (5 款独特造型) ====================
    if (slot === 'tool') {
      if (tid === 'tpl_tool_azurewrath') {
        // 碧蓝怒火·太古发光神剑
        return (
          <g transform="rotate(35 32 32)" filter={`url(#g-${uid})`}>
            <polygon points="32,4 38,16 36,44 28,44 26,16" fill="#22D3EE" stroke="#FFFFFF" strokeWidth="2" />
            <line x1="32" y1="8" x2="32" y2="42" stroke="#FFFFFF" strokeWidth="2.4" />
            <path d="M16 43 Q32 37 48 43 L44 48 L20 48 Z" fill={`url(#gold-${uid})`} stroke="#78350F" strokeWidth="1.4" />
            <rect x="29" y="48" width="6" height="10" rx="2" fill="#1E3A8A" />
            <circle cx="32" cy="60" r="4" fill="#22D3EE" stroke="#FFFFFF" strokeWidth="1.5" />
          </g>
        );
      }
      if (tid === 'tpl_tool_doombringer') {
        // 末日使者·燃烧烈焰双手巨剑
        return (
          <g transform="rotate(35 32 32)" filter={`url(#g-${uid})`}>
            <polygon points="32,3 41,16 37,24 41,30 37,44 27,44 23,30 27,24 23,16" fill={`url(#flame-${uid})`} stroke="#FEF08A" strokeWidth="1.8" />
            <path d="M14 42 L32 47 L50 42 L46 49 L18 49 Z" fill={`url(#gold-${uid})`} stroke="#7F1D1D" strokeWidth="1.5" />
            <rect x="29" y="48" width="6" height="10" rx="2" fill="#7F1D1D" />
            <circle cx="32" cy="60" r="4" fill="#FACC15" />
          </g>
        );
      }
      if (tid === 'tpl_tool_hammer') {
        // 圣光裁决雷霆战锤
        return (
          <g transform="rotate(32 32 32)" filter={`url(#g-${uid})`}>
            <rect x="29" y="24" width="6" height="35" rx="2.5" fill="#78350F" stroke="#FACC15" strokeWidth="1.5" />
            <rect x="13" y="8" width="38" height="20" rx="4" fill={`url(#gold-${uid})`} stroke="#FEF9C3" strokeWidth="2" />
            <polygon points="33,10 27,19 33,19 29,26 39,16 33,16" fill="#38BDF8" />
          </g>
        );
      }
      if (tid === 'tpl_tool_frostblade') {
        // 极寒符文锯齿阔剑
        return (
          <g transform="rotate(35 32 32)">
            <polygon points="32,5 39,17 36,24 39,30 36,44 28,44 25,30 28,24 25,17" fill="#7DD3FC" stroke="#E0F2FE" strokeWidth="1.8" />
            <rect x="19" y="43" width="26" height="5" rx="2" fill="#0284C7" stroke="#E0F2FE" strokeWidth="1.4" />
            <rect x="29.5" y="48" width="5" height="10" rx="2" fill="#0C4A6E" />
            <polygon points="32,56 36,60 32,63 28,60" fill="#BAE6FD" />
          </g>
        );
      }
      // 圣光制式长剑
      return (
        <g transform="rotate(35 32 32)">
          <polygon points="32,6 37,16 36,44 28,44 27,16" fill="#E2E8F0" stroke="#94A3B8" strokeWidth="1.8" />
          <line x1="32" y1="10" x2="32" y2="41" stroke="#FFFFFF" strokeWidth="1.8" />
          <rect x="20" y="43" width="24" height="5" rx="2" fill={`url(#gold-${uid})`} stroke="#92400E" strokeWidth="1.3" />
          <rect x="29.5" y="48" width="5" height="10" rx="2" fill="#451A03" />
          <circle cx="32" cy="59.5" r="3.2" fill="#F59E0B" />
        </g>
      );
    }

    // ==================== 7. 副手 / 圣盾 (5 款独特造型) ====================
    if (slot === 'badge') {
      if (tid === 'tpl_shield_storm') {
        // 暴风之盾·太古雷霆棱晶巨盾
        return (
          <g filter={`url(#g-${uid})`}>
            <polygon points="12,11 52,11 49,38 32,56 15,38" fill="#0F172A" stroke="#22D3EE" strokeWidth="2.8" strokeLinejoin="round" />
            <polygon points="32,18 42,32 32,46 22,32" fill="#22D3EE" stroke="#FFFFFF" strokeWidth="1.6" />
            <polyline points="20,20 27,27 23,32" fill="none" stroke="#FDE047" strokeWidth="1.8" />
            <polyline points="44,20 37,27 41,32" fill="none" stroke="#FDE047" strokeWidth="1.8" />
          </g>
        );
      }
      if (tid === 'tpl_shield_phoenix') {
        // 凤凰炽焰传说巨盾
        return (
          <g filter={`url(#g-${uid})`}>
            <path d="M12 12 L52 12 L48 39 L32 56 L16 39 Z" fill={`url(#flame-${uid})`} stroke="#FDE047" strokeWidth="2.6" strokeLinejoin="round" />
            <path d="M18 22 Q26 16 32 28 Q38 16 46 22 L38 34 L32 46 L26 34 Z" fill="#FEF08A" />
          </g>
        );
      }
      if (tid === 'tpl_shield_zakarum') {
        // 撒卡兰姆翡翠金十字圣盾
        return (
          <g>
            <path d="M13 11 L51 11 L47 39 L32 56 L17 39 Z" fill="#065F46" stroke="#FACC15" strokeWidth="2.8" strokeLinejoin="round" />
            <rect x="29" y="17" width="6" height="31" rx="1.5" fill={`url(#gold-${uid})`} />
            <rect x="20" y="25" width="24" height="6" rx="1.5" fill={`url(#gold-${uid})`} />
          </g>
        );
      }
      if (tid === 'tpl_shield_frost') {
        // 寒霜六角水晶壁垒盾
        return (
          <g>
            <polygon points="32,8 52,20 52,44 32,56 12,44 12,20" fill="#0284C7" stroke="#E0F2FE" strokeWidth="2.4" />
            <polygon points="32,16 43,32 32,48 21,32" fill="#BAE6FD" opacity="0.9" />
          </g>
        );
      }
      // 制式铁盾
      return (
        <g>
          <path d="M15 12 L49 12 L46 38 L32 54 L18 38 Z" fill={`url(#main-${uid})`} stroke={c2} strokeWidth="2.4" strokeLinejoin="round" />
          <rect x="30" y="19" width="4" height="24" rx="1" fill={c2} />
          <rect x="23" y="26" width="18" height="4" rx="1" fill={c2} />
        </g>
      );
    }

    // ==================== 8. 披风 / 战袍 (5 款独特造型) ====================
    return (
      <g filter={highGlow ? `url(#g-${uid})` : undefined}>
        <path
          d={
            tid === 'tpl_cape_flame'
              ? 'M20 12 L44 12 L53 53 L44 47 L38 55 L32 48 L26 55 L20 47 L11 53 Z'
              : 'M20 12 L44 12 L52 53 Q32 59 12 53 Z'
          }
          fill={tid === 'tpl_cape_flame' ? `url(#flame-${uid})` : `url(#main-${uid})`}
          stroke={c2}
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
        {/* 领口锁扣 */}
        <path d="M17 12 Q32 22 47 12" fill="none" stroke={c2} strokeWidth="3.5" strokeLinecap="round" />
        <circle cx="21" cy="14" r="3" fill={c2} />
        <circle cx="43" cy="14" r="3" fill={c2} />
        {tid === 'tpl_cape_frost' && (
          <path d="M16 14 Q32 23 48 14 L46 21 Q32 28 18 21 Z" fill="#F8FAFC" />
        )}
        {tid === 'tpl_cape_arcane' && (
          <>
            <circle cx="26" cy="31" r="2" fill="#FDE047" />
            <circle cx="38" cy="27" r="1.6" fill="#FFFFFF" />
            <circle cx="33" cy="41" r="2.4" fill="#FDE047" />
          </>
        )}
        {tid === 'tpl_cape_mythic' && (
          <>
            <path d="M22 28 L32 22 L42 28 L32 48 Z" fill="#22D3EE" opacity="0.65" />
            <circle cx="32" cy="32" r="3.5" fill="#FFFFFF" />
          </>
        )}
      </g>
    );
  };

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      style={{ flexShrink: 0, display: 'block' }}
      aria-label={item.name}
    >
      <defs>
        <radialGradient id={`bg-${uid}`} cx="50%" cy="35%" r="65%">
          <stop offset="0%" stopColor={bgA} />
          <stop offset="100%" stopColor={bgB} />
        </radialGradient>
        <linearGradient id={`main-${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={c1} />
          <stop offset="100%" stopColor={item.rarity === 'blue' ? '#334155' : c2} />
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
        <filter id={`g-${uid}`} x="-25%" y="-25%" width="150%" height="150%">
          <feGaussianBlur stdDeviation="2" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {/* 暗黑稀有度金属底座框 */}
      <rect x="2" y="2" width="60" height="60" rx="13" fill={`url(#bg-${uid})`} stroke={rm.border} strokeWidth="2.4" />
      <rect x="5" y="5" width="54" height="54" rx="10" fill="none" stroke={rm.color} strokeOpacity="0.28" strokeWidth="1" />

      {/* 高阶装备背景神光射线 + 橙装/太古专属粒子眩光 */}
      {highGlow && (
        <>
          <circle cx="32" cy="32" r="24" fill={rm.color} opacity="0.22" />
          <circle cx="14" cy="48" r="2.2" fill={item.rarity === 'mythic' ? '#67E8F9' : '#FEF08A'} className="ember-rise-1" />
          <circle cx="50" cy="44" r="1.9" fill={item.rarity === 'mythic' ? '#E879F9' : '#FB923C'} className="ember-rise-2" />
          <circle cx="24" cy="54" r="1.7" fill="#FFFFFF" className="ember-rise-3" />
          <circle cx="42" cy="52" r="2" fill={item.rarity === 'mythic' ? '#22D3EE' : '#FACC15'} className="ember-rise-4" />
        </>
      )}

      {renderArtwork(item.slot)}

      {/* 🧡 橙装 / 太古前景闪烁四角星眩光（一眼辨识传说神装！） */}
      {highGlow && (
        <g filter={`url(#g-${uid})`}>
          <path
            d="M50 10 L51.5 14.5 L56 16 L51.5 17.5 L50 22 L48.5 17.5 L44 16 L48.5 14.5 Z"
            fill={item.rarity === 'mythic' ? '#ECFEFF' : '#FEF9C3'}
            className="glare-twinkle"
          />
          <path
            d="M15 14 L16 17 L19 18 L16 19 L15 22 L14 19 L11 18 L14 17 Z"
            fill={item.rarity === 'mythic' ? '#67E8F9' : '#FDBA74'}
            className="glare-twinkle"
          />
        </g>
      )}
    </svg>
  );
};
