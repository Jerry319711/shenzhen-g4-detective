import { GearStat, LearnerProfile, LootGearInstance, LootGearSlot, LootPityState, LootRarity } from '../types';
import { getBondLevel, getLevelFromXp } from './rpgData';

export const CASE_DROP_PITY_MAX = 5;   // 刷单题最多连续 5 题不掉装，第 5 题必给 1 件蓝装
export const PURPLE_PITY_MAX = 4;      // 累计 4 次 60+ 试炼卷/PK 胜场必出至少 1 件紫装
export const ORANGE_PITY_MAX = 10;     // 暗金橙装幸运值上限：满 10 点后下一次 85+ 试炼卷或高难 PK 胜场 100% 爆橙装！

export const LOOT_SLOT_META: Record<
  LootGearSlot,
  { label: string; short: string; emoji: string; order: number }
> = {
  hat: { label: '头盔', short: '头盔', emoji: '🪖', order: 1 },
  armor: { label: '衣服 / 胸甲', short: '衣服', emoji: '🛡️', order: 2 },
  pants: { label: '裤子 / 腿甲', short: '裤子', emoji: '👖', order: 3 },
  gloves: { label: '手套 / 护手', short: '手套', emoji: '🧤', order: 4 },
  boots: { label: '鞋子 / 战靴', short: '鞋子', emoji: '🥾', order: 5 },
  tool: { label: '武器 / 神兵', short: '武器', emoji: '⚔️', order: 6 },
  badge: { label: '副手 / 圣盾', short: '圣盾', emoji: '🔰', order: 7 },
  cape: { label: '披风 / 战袍', short: '披风', emoji: '🦸', order: 8 },
};

export const LOOT_RARITY_META: Record<
  LootRarity,
  {
    label: string;
    short: string;
    color: string;
    bg: string;
    border: string;
    glow: string;
    rank: number;
    powerRange: [number, number];
    affixCount: number;
    salvageStars: number;
    salvageShards: number;
  }
> = {
  blue: {
    label: '蓝装 · 魔法',
    short: '蓝装',
    color: '#60A5FA',
    bg: 'rgba(37, 99, 235, 0.22)',
    border: '#3B82F6',
    glow: '0 0 18px rgba(59, 130, 246, 0.45)',
    rank: 1,
    powerRange: [48, 86],
    affixCount: 2,
    salvageStars: 8,
    salvageShards: 1,
  },
  purple: {
    label: '紫装 · 史诗',
    short: '紫装',
    color: '#C084FC',
    bg: 'rgba(147, 51, 234, 0.26)',
    border: '#A855F7',
    glow: '0 0 22px rgba(168, 85, 247, 0.55)',
    rank: 2,
    powerRange: [105, 175],
    affixCount: 3,
    salvageStars: 20,
    salvageShards: 3,
  },
  orange: {
    label: '橙装 · 暗金传奇',
    short: '橙装',
    color: '#FB923C',
    bg: 'rgba(234, 88, 12, 0.28)',
    border: '#F97316',
    glow: '0 0 28px rgba(249, 115, 22, 0.7)',
    rank: 3,
    powerRange: [195, 295],
    affixCount: 4,
    salvageStars: 48,
    salvageShards: 7,
  },
  mythic: {
    label: '太古 · 绝世神话',
    short: '太古',
    color: '#22D3EE',
    bg: 'rgba(6, 182, 212, 0.28)',
    border: '#06B6D4',
    glow: '0 0 34px rgba(34, 211, 238, 0.8)',
    rank: 4,
    powerRange: [340, 460],
    affixCount: 4,
    salvageStars: 95,
    salvageShards: 14,
  },
};

export interface LootTemplate {
  id: string;
  name: string;
  slot: LootGearSlot;
  minRarity: LootRarity;
  emoji: string;
  accentColor: string;
  secondaryColor: string;
  visualStyle: NonNullable<LootGearInstance['visualStyle']>;
  description: string;
}

const AFFIX_POOL_BY_SLOT: Record<LootGearSlot, string[]> = {
  hat: ['审题真视', '语法洞察', '专注精神', '暴击几率'],
  armor: ['圣光护甲', '逻辑韧性', '防粗心护盾', '生命上限'],
  pants: ['稳健步伐', '计算耐力', '防粗心护盾', '圣光回复'],
  gloves: ['解题疾速', '连击暴击', '语法精准', '手写熟练'],
  boots: ['PK先手速度', '闪避陷阱', '思维敏捷', '步履如风'],
  tool: ['斩杀攻击力', '数学破甲', '英语暴击', 'BOSS特攻'],
  badge: ['格挡率', '圣光免伤', '逆风韧性', '反击威力'],
  cape: ['全属性光环', '圣光威压', '经验增幅', 'PK气场'],
};

// 覆盖全部 8 部位（头盔 / 衣服 / 裤子 / 手套 / 鞋子 / 武器 / 圣盾 / 披风）共 40 件暗黑装备模板
export const LOOT_TEMPLATES: LootTemplate[] = [
  // ===== 1. 头盔 (hat) =====
  {
    id: 'tpl_hat_steel',
    name: '萨卡兰姆精钢盔',
    slot: 'hat',
    minRarity: 'blue',
    emoji: '🪖',
    accentColor: '#94A3B8',
    secondaryColor: '#3B82F6',
    visualStyle: 'steel',
    description: '标准圣殿骑士钢盔，稳定守住审题防线。',
  },
  {
    id: 'tpl_hat_frost',
    name: '霜狼极寒面甲',
    slot: 'hat',
    minRarity: 'blue',
    emoji: '❄️',
    accentColor: '#38BDF8',
    secondaryColor: '#E0F2FE',
    visualStyle: 'frost',
    description: '冰霜符文打造的战盔，令大脑保持绝对冷静。',
  },
  {
    id: 'tpl_hat_shako',
    name: '军帽·谐角之冠',
    slot: 'hat',
    minRarity: 'purple',
    emoji: '🪖',
    accentColor: '#16A34A',
    secondaryColor: '#FACC15',
    visualStyle: 'holy',
    description: '暗黑传奇绿兜帽！佩戴后全学科理解力飙升。',
  },
  {
    id: 'tpl_hat_leoric',
    name: '李奥瑞克黄金王冠',
    slot: 'hat',
    minRarity: 'orange',
    emoji: '👑',
    accentColor: '#FACC15',
    secondaryColor: '#DC2626',
    visualStyle: 'holy',
    description: '镶嵌庇护所红蓝宝石的黄金王冠，王者气场全开！',
  },
  {
    id: 'tpl_hat_tyrael',
    name: '泰瑞尔·太古圣光面甲',
    slot: 'hat',
    minRarity: 'mythic',
    emoji: '🌟',
    accentColor: '#22D3EE',
    secondaryColor: '#FACC15',
    visualStyle: 'mythic',
    description: '太古神话大天使全覆战盔，万邪不侵！',
  },

  // ===== 2. 衣服 / 胸甲 (armor) =====
  {
    id: 'tpl_armor_initiate',
    name: '圣殿见习铁胸甲',
    slot: 'armor',
    minRarity: 'blue',
    emoji: '🛡️',
    accentColor: '#94A3B8',
    secondaryColor: '#2563EB',
    visualStyle: 'steel',
    description: '银灰板甲配蓝十字战袍，每位圣骑士的第一件战衣。',
  },
  {
    id: 'tpl_armor_frost',
    name: '凛冬冰晶圣骑甲',
    slot: 'armor',
    minRarity: 'blue',
    emoji: '🧥',
    accentColor: '#38BDF8',
    secondaryColor: '#0369A1',
    visualStyle: 'frost',
    description: '泛着冰蓝寒光的轻重板甲，面对难题冷静从容。',
  },
  {
    id: 'tpl_armor_arcane',
    name: '塔拉夏秘法圣殿甲',
    slot: 'armor',
    minRarity: 'purple',
    emoji: '🔮',
    accentColor: '#A855F7',
    secondaryColor: '#FACC15',
    visualStyle: 'arcane',
    description: '刻满紫金奥术符文的史诗重甲，数学逻辑大幅跃升。',
  },
  {
    id: 'tpl_armor_akkhan',
    name: '阿克汉荣耀黄金圣甲',
    slot: 'armor',
    minRarity: 'orange',
    emoji: '✨',
    accentColor: '#F59E0B',
    secondaryColor: '#DC2626',
    visualStyle: 'holy',
    description: '暗黑传奇纯金圣教军胸甲，闪烁太阳神辉！',
  },
  {
    id: 'tpl_armor_mythic',
    name: '太古星穹量子神甲',
    slot: 'armor',
    minRarity: 'mythic',
    emoji: '🌌',
    accentColor: '#06B6D4',
    secondaryColor: '#A855F7',
    visualStyle: 'mythic',
    description: '太古星辰锻造的神话胸甲，胸口跃动量子能量核心！',
  },

  // ===== 3. 裤子 / 腿甲 (pants) =====
  {
    id: 'tpl_pants_steel',
    name: '萨卡兰姆铁护腿',
    slot: 'pants',
    minRarity: 'blue',
    emoji: '👖',
    accentColor: '#64748B',
    secondaryColor: '#CBD5E1',
    visualStyle: 'steel',
    description: '扎实稳固的精钢腿甲，步步踏实不丢基础分。',
  },
  {
    id: 'tpl_pants_frost',
    name: '碎冰骑士重腿甲',
    slot: 'pants',
    minRarity: 'blue',
    emoji: '👖',
    accentColor: '#0EA5E9',
    secondaryColor: '#BAE6FD',
    visualStyle: 'frost',
    description: '冰蓝镶边的重装腿甲，寒冰庇护双腿。',
  },
  {
    id: 'tpl_pants_shadow',
    name: '暗影猎魔疾行裤',
    slot: 'pants',
    minRarity: 'purple',
    emoji: '👖',
    accentColor: '#475569',
    secondaryColor: '#EF4444',
    visualStyle: 'shadow',
    description: '黑曜猩红史诗战裤，在 PK 场中快人一步！',
  },
  {
    id: 'tpl_pants_flame',
    name: '狱火龙鳞审判腿甲',
    slot: 'pants',
    minRarity: 'orange',
    emoji: '🔥',
    accentColor: '#EA580C',
    secondaryColor: '#FACC15',
    visualStyle: 'flame',
    description: '燃烧着熔岩龙火的暗金战裤，蕴含爆发力！',
  },
  {
    id: 'tpl_pants_mythic',
    name: '太古星辉不朽腿铠',
    slot: 'pants',
    minRarity: 'mythic',
    emoji: '🌌',
    accentColor: '#22D3EE',
    secondaryColor: '#E879F9',
    visualStyle: 'mythic',
    description: '流淌星穹微光的太古腿铠，绝世珍品！',
  },

  // ===== 4. 手套 / 护手 (gloves) =====
  {
    id: 'tpl_gloves_steel',
    name: '见习圣骑士铁护手',
    slot: 'gloves',
    minRarity: 'blue',
    emoji: '🧤',
    accentColor: '#94A3B8',
    secondaryColor: '#F59E0B',
    visualStyle: 'steel',
    description: '合手灵活的银钢护手，稳稳握紧圣光长剑。',
  },
  {
    id: 'tpl_gloves_frost',
    name: '霜燃冰晶护手',
    slot: 'gloves',
    minRarity: 'blue',
    emoji: '🧤',
    accentColor: '#38BDF8',
    secondaryColor: '#E0F2FE',
    visualStyle: 'frost',
    description: '暗黑经典“霜燃”护手！指尖附带极寒精准力。',
  },
  {
    id: 'tpl_gloves_arcane',
    name: '秘法织梦重护手',
    slot: 'gloves',
    minRarity: 'purple',
    emoji: '🧤',
    accentColor: '#A855F7',
    secondaryColor: '#FDE047',
    visualStyle: 'arcane',
    description: '紫金奥术护手，大幅提升草稿演算精准度。',
  },
  {
    id: 'tpl_gloves_magefist',
    name: '法师之拳·烈焰圣手',
    slot: 'gloves',
    minRarity: 'orange',
    emoji: '🔥',
    accentColor: '#F97316',
    secondaryColor: '#FEF08A',
    visualStyle: 'flame',
    description: '暗黑殿堂级橙装护手！答题连击暴击威力倍增！',
  },
  {
    id: 'tpl_gloves_mythic',
    name: '太古天穹神铸手铠',
    slot: 'gloves',
    minRarity: 'mythic',
    emoji: '⚡',
    accentColor: '#22D3EE',
    secondaryColor: '#FFFFFF',
    visualStyle: 'mythic',
    description: '蕴含雷霆星光的太古神手，一指破尽天下难题！',
  },

  // ===== 5. 鞋子 / 战靴 (boots) =====
  {
    id: 'tpl_boots_steel',
    name: '圣殿骑士钢战靴',
    slot: 'boots',
    minRarity: 'blue',
    emoji: '🥾',
    accentColor: '#475569',
    secondaryColor: '#F59E0B',
    visualStyle: 'steel',
    description: '厚重耐用的圣骑士铁靴，踏遍庇护所六大地牢。',
  },
  {
    id: 'tpl_boots_frost',
    name: '踏雪无痕寒冰靴',
    slot: 'boots',
    minRarity: 'blue',
    emoji: '🥾',
    accentColor: '#0284C7',
    secondaryColor: '#BAE6FD',
    visualStyle: 'frost',
    description: '踏过寒冰毫不打滑，避开一切审题暗坑。',
  },
  {
    id: 'tpl_boots_shadow',
    name: '暗影瞬步猎魔靴',
    slot: 'boots',
    minRarity: 'purple',
    emoji: '🥾',
    accentColor: '#7F1D1D',
    secondaryColor: '#F87171',
    visualStyle: 'shadow',
    description: '黑红史诗战靴，在现场 PK 抢答中疾如闪电！',
  },
  {
    id: 'tpl_boots_flame',
    name: '地狱火踏焰神靴',
    slot: 'boots',
    minRarity: 'orange',
    emoji: '🔥',
    accentColor: '#EA580C',
    secondaryColor: '#FDE047',
    visualStyle: 'flame',
    description: '步步生莲般燃起黄金烈焰的暗金传奇战靴！',
  },
  {
    id: 'tpl_boots_mythic',
    name: '太古逐星光翼战靴',
    slot: 'boots',
    minRarity: 'mythic',
    emoji: '⚡',
    accentColor: '#06B6D4',
    secondaryColor: '#C084FC',
    visualStyle: 'mythic',
    description: '生有星穹微翼的太古神靴，凌空踏星而来！',
  },

  // ===== 6. 武器 / 主手神兵 (tool) =====
  {
    id: 'tpl_tool_sword',
    name: '圣光制式长剑',
    slot: 'tool',
    minRarity: 'blue',
    emoji: '🗡️',
    accentColor: '#E2E8F0',
    secondaryColor: '#F59E0B',
    visualStyle: 'steel',
    description: '圣殿骑士标准佩剑，剑锋所指，粗心退散！',
  },
  {
    id: 'tpl_tool_frostblade',
    name: '极寒符文阔剑',
    slot: 'tool',
    minRarity: 'blue',
    emoji: '❄️',
    accentColor: '#38BDF8',
    secondaryColor: '#E0F2FE',
    visualStyle: 'frost',
    description: '铭刻冰霜符文的魔法阔剑，专克迷糊小怪。',
  },
  {
    id: 'tpl_tool_hammer',
    name: '圣光裁决雷霆战锤',
    slot: 'tool',
    minRarity: 'purple',
    emoji: '🔨',
    accentColor: '#FACC15',
    secondaryColor: '#38BDF8',
    visualStyle: 'holy',
    description: '暗黑传奇雷霆圣锤！一锤砸碎方程与分配律壁垒！',
  },
  {
    id: 'tpl_tool_doombringer',
    name: '末日使者·圣焰巨剑',
    slot: 'tool',
    minRarity: 'orange',
    emoji: '🔥',
    accentColor: '#F97316',
    secondaryColor: '#FEF08A',
    visualStyle: 'flame',
    description: '燃烧烈焰的暗黑传奇双手巨剑，暴击伤害惊人！',
  },
  {
    id: 'tpl_tool_azurewrath',
    name: '碧蓝怒火·太古神剑',
    slot: 'tool',
    minRarity: 'mythic',
    emoji: '⚔️',
    accentColor: '#22D3EE',
    secondaryColor: '#FFFFFF',
    visualStyle: 'mythic',
    description: '暗黑至高神兵碧蓝怒火！星蓝剑气斩杀一切首领！',
  },

  // ===== 7. 副手 / 圣盾 (badge) =====
  {
    id: 'tpl_shield_iron',
    name: '圣骑士制式铁盾',
    slot: 'badge',
    minRarity: 'blue',
    emoji: '🔰',
    accentColor: '#94A3B8',
    secondaryColor: '#F59E0B',
    visualStyle: 'steel',
    description: '可靠坚固的铁质鸢盾，时刻守护你的自信心。',
  },
  {
    id: 'tpl_shield_frost',
    name: '寒霜壁垒水晶盾',
    slot: 'badge',
    minRarity: 'blue',
    emoji: '🧊',
    accentColor: '#38BDF8',
    secondaryColor: '#BAE6FD',
    visualStyle: 'frost',
    description: '晶莹冰盾，轻松弹开粗心陷阱的干扰攻击。',
  },
  {
    id: 'tpl_shield_zakarum',
    name: '撒卡兰姆使者圣盾',
    slot: 'badge',
    minRarity: 'purple',
    emoji: '🛡️',
    accentColor: '#059669',
    secondaryColor: '#FACC15',
    visualStyle: 'holy',
    description: '暗黑圣骑士最经典绿金十字鸢盾！信仰与力量兼具！',
  },
  {
    id: 'tpl_shield_phoenix',
    name: '凤凰炽焰传说巨盾',
    slot: 'badge',
    minRarity: 'orange',
    emoji: '🔥',
    accentColor: '#DC2626',
    secondaryColor: '#FDE047',
    visualStyle: 'flame',
    description: '铭刻不死凤凰纹章的暗金神盾，绝境也能浴火反杀！',
  },
  {
    id: 'tpl_shield_storm',
    name: '暴风之盾·太古神盾',
    slot: 'badge',
    minRarity: 'mythic',
    emoji: '💎',
    accentColor: '#22D3EE',
    secondaryColor: '#3B82F6',
    visualStyle: 'mythic',
    description: '庇护所至强太古巨盾！雷霆结界稳如泰山！',
  },

  // ===== 8. 披风 / 战袍 (cape) =====
  {
    id: 'tpl_cape_royal',
    name: '萨卡兰姆蓝绸披风',
    slot: 'cape',
    minRarity: 'blue',
    emoji: '🦸',
    accentColor: '#1E3A8A',
    secondaryColor: '#F59E0B',
    visualStyle: 'steel',
    description: '随风飘扬的圣殿深蓝长披风，英气逼人。',
  },
  {
    id: 'tpl_cape_frost',
    name: '北境风雪战斗篷',
    slot: 'cape',
    minRarity: 'blue',
    emoji: '❄️',
    accentColor: '#0369A1',
    secondaryColor: '#7DD3FC',
    visualStyle: 'frost',
    description: '极北冰原的厚实披风，自带冰霜抗性。',
  },
  {
    id: 'tpl_cape_arcane',
    name: '星辰奥术大魔导师袍',
    slot: 'cape',
    minRarity: 'purple',
    emoji: '🔮',
    accentColor: '#581C87',
    secondaryColor: '#FACC15',
    visualStyle: 'arcane',
    description: '绣满星轨符文的紫色史诗战披风，酷炫十足！',
  },
  {
    id: 'tpl_cape_flame',
    name: '地狱火魔王战披风',
    slot: 'cape',
    minRarity: 'orange',
    emoji: '🔥',
    accentColor: '#EA580C',
    secondaryColor: '#FEF08A',
    visualStyle: 'flame',
    description: '流淌烈焰纹路的暗金传说战披风，气场拉满！',
  },
  {
    id: 'tpl_cape_mythic',
    name: '太古星穹天使战披风',
    slot: 'cape',
    minRarity: 'mythic',
    emoji: '🌌',
    accentColor: '#0891B2',
    secondaryColor: '#E879F9',
    visualStyle: 'mythic',
    description: '织入星河光辉的太古神级披风，无上尊荣！',
  },
];

function randInt(min: number, max: number): number {
  return min + Math.floor(Math.random() * (max - min + 1));
}

function makeUid(): string {
  return `gear_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}

/**
 * 按指定品质和部位（可选）生成一件暗黑随机装备实例（含随机战力 + 词条）
 */
export function generateLootGear(
  rarity: LootRarity,
  obtainedFrom: string,
  preferredSlot?: LootGearSlot
): LootGearInstance {
  const rarityRank = LOOT_RARITY_META[rarity].rank;
  let candidates = LOOT_TEMPLATES.filter((t) => {
    if (preferredSlot && t.slot !== preferredSlot) return false;
    return LOOT_RARITY_META[t.minRarity].rank === rarityRank;
  });
  if (candidates.length === 0) {
    candidates = LOOT_TEMPLATES.filter((t) => {
      if (preferredSlot && t.slot !== preferredSlot) return false;
      return LOOT_RARITY_META[t.minRarity].rank <= rarityRank;
    });
  }
  const tpl = candidates[Math.floor(Math.random() * candidates.length)] || LOOT_TEMPLATES[0];
  const meta = LOOT_RARITY_META[rarity];
  const power = randInt(meta.powerRange[0], meta.powerRange[1]);

  const pool = [...AFFIX_POOL_BY_SLOT[tpl.slot]];
  const stats: GearStat[] = [];
  for (let i = 0; i < meta.affixCount && pool.length > 0; i++) {
    const idx = Math.floor(Math.random() * pool.length);
    const label = pool.splice(idx, 1)[0];
    const baseVal = Math.round(power * (0.09 + Math.random() * 0.08));
    stats.push({ label, value: Math.max(3, baseVal) });
  }

  return {
    uid: makeUid(),
    templateId: tpl.id,
    name: tpl.name,
    slot: tpl.slot,
    rarity,
    power,
    stats,
    emoji: tpl.emoji,
    accentColor: tpl.accentColor,
    secondaryColor: tpl.secondaryColor,
    visualStyle: tpl.visualStyle,
    description: tpl.description,
    obtainedFrom,
    obtainedAt: Date.now(),
  };
}

/**
 * 新手初始全身 8 件蓝装（确保圣骑士一开始就有完整的 8 部位骨架，后续打卷不断爆紫/橙装替换！）
 */
export function createStarterLootBag(): {
  gearBag: LootGearInstance[];
  equippedLoot: Partial<Record<LootGearSlot, string>>;
} {
  const starterSlots: { slot: LootGearSlot; templateId: string; power: number }[] = [
    { slot: 'hat', templateId: 'tpl_hat_steel', power: 50 },
    { slot: 'armor', templateId: 'tpl_armor_initiate', power: 56 },
    { slot: 'pants', templateId: 'tpl_pants_steel', power: 52 },
    { slot: 'gloves', templateId: 'tpl_gloves_steel', power: 48 },
    { slot: 'boots', templateId: 'tpl_boots_steel', power: 48 },
    { slot: 'tool', templateId: 'tpl_tool_sword', power: 62 },
    { slot: 'badge', templateId: 'tpl_shield_iron', power: 54 },
    { slot: 'cape', templateId: 'tpl_cape_royal', power: 50 },
  ];

  const gearBag: LootGearInstance[] = [];
  const equippedLoot: Partial<Record<LootGearSlot, string>> = {};

  starterSlots.forEach((s, idx) => {
    const tpl = LOOT_TEMPLATES.find((t) => t.id === s.templateId) || LOOT_TEMPLATES[0];
    const uid = `starter_${s.slot}`;
    gearBag.push({
      uid,
      templateId: tpl.id,
      name: tpl.name,
      slot: s.slot,
      rarity: 'blue',
      power: s.power,
      stats: [
        { label: AFFIX_POOL_BY_SLOT[s.slot][0], value: 6 + idx },
        { label: AFFIX_POOL_BY_SLOT[s.slot][1], value: 5 },
      ],
      emoji: tpl.emoji,
      accentColor: tpl.accentColor,
      secondaryColor: tpl.secondaryColor,
      visualStyle: tpl.visualStyle,
      description: tpl.description,
      obtainedFrom: '圣殿骑士入职初始装备',
      obtainedAt: Date.now() - 10000 + idx * 100,
    });
    equippedLoot[s.slot] = uid;
  });

  return { gearBag, equippedLoot };
}

export interface LootRollResult {
  drops: LootGearInstance[];
  nextPity: LootPityState;
  pityOrangeGain: number;
  triggeredOrangePity: boolean;
  triggeredPurplePity: boolean;
  consolationShards: number;
}

const DEFAULT_PITY: LootPityState = { sinceLastDrop: 0, purplePity: 0, orangePity: 0 };

/**
 * 试炼卷交卷科学爆率 + 双保底引擎（防瞎蒙水刷、杜绝连空、橙装珍稀难得！）：
 * - <60 分（防瞎蒙交白卷）：绝不出紫/橙；55% 掉 1 件过渡蓝装，没掉则送 2 碎片鼓励
 * - 60~84 分：85% 掉装（78% 蓝 / 22% 紫，0% 橙；若紫装保底已满 4 则必出紫装！）；未掉装送 3 碎片
 * - 85~94 分：必掉 1 件（48% 蓝 / 48% 紫 / 4% 橙），暗金幸运值 +1（若已满 10 则 100% 保底出橙装！）
 * - 95~100 分：必掉 1 件高品质（88% 紫 / 10% 橙 / 2% 太古），暗金幸运值 +2（满 10 必出橙装！）
 */
export function rollExamLoot(
  score: number,
  questionCount: number,
  paperTitle: string,
  prevPity?: LootPityState
): LootRollResult {
  const pity: LootPityState = { ...DEFAULT_PITY, ...(prevPity || {}) };
  const drops: LootGearInstance[] = [];
  const source = `试炼卷《${paperTitle.slice(0, 12)}》掉落`;
  const roll = Math.random();

  let pityOrangeGain = 0;
  let triggeredOrangePity = false;
  let triggeredPurplePity = false;
  let consolationShards = 0;

  if (score >= 95) {
    pityOrangeGain = 2;
    const hitOrangePity = pity.orangePity >= ORANGE_PITY_MAX;
    let r1: LootRarity;
    if (hitOrangePity) {
      r1 = roll < 0.08 ? 'mythic' : 'orange';
      triggeredOrangePity = true;
    } else {
      r1 = roll < 0.02 ? 'mythic' : roll < 0.12 ? 'orange' : 'purple';
    }
    drops.push(generateLootGear(r1, source));
    // 16+ 题压轴大卷考到 95+，额外附赠 1 件过渡蓝装供分解或补槽
    if (questionCount >= 16) {
      drops.push(generateLootGear('blue', source));
    }

    const gotOrangeOrBetter = r1 === 'orange' || r1 === 'mythic';
    pity.purplePity = 0;
    pity.orangePity = gotOrangeOrBetter ? 0 : Math.min(ORANGE_PITY_MAX, pity.orangePity + pityOrangeGain);
    pity.sinceLastDrop = 0;
  } else if (score >= 85) {
    pityOrangeGain = 1;
    const hitOrangePity = pity.orangePity >= ORANGE_PITY_MAX;
    const hitPurplePity = pity.purplePity + 1 >= PURPLE_PITY_MAX;
    let r1: LootRarity;
    if (hitOrangePity) {
      r1 = 'orange';
      triggeredOrangePity = true;
    } else if (roll < 0.04) {
      r1 = 'orange';
    } else if (hitPurplePity || roll < 0.52) {
      r1 = 'purple';
      if (hitPurplePity && roll >= 0.52) triggeredPurplePity = true;
    } else {
      r1 = 'blue';
    }
    drops.push(generateLootGear(r1, source));

    const gotOrange = r1 === 'orange';
    pity.purplePity = r1 === 'blue' ? pity.purplePity + 1 : 0;
    pity.orangePity = gotOrange ? 0 : Math.min(ORANGE_PITY_MAX, pity.orangePity + pityOrangeGain);
    pity.sinceLastDrop = 0;
  } else if (score >= 60) {
    const hitPurplePity = pity.purplePity + 1 >= PURPLE_PITY_MAX;
    if (hitPurplePity || roll < 0.85) {
      const r1: LootRarity = hitPurplePity || Math.random() < 0.22 ? 'purple' : 'blue';
      if (hitPurplePity) triggeredPurplePity = true;
      drops.push(generateLootGear(r1, source));
      pity.purplePity = r1 === 'blue' ? pity.purplePity + 1 : 0;
      pity.sinceLastDrop = 0;
    } else {
      // 15% 小概率没掉装备，但绝不空手：送 3 枚碎片 + 紫装保底 +1！
      consolationShards = 3;
      pity.purplePity = Math.min(PURPLE_PITY_MAX, pity.purplePity + 1);
    }
  } else {
    // 60 分以下：防瞎点交白卷刷装，55% 给 1 件蓝装，没掉给 2 碎片鼓励
    if (roll < 0.55) {
      drops.push(generateLootGear('blue', source));
      pity.sinceLastDrop = 0;
    } else {
      consolationShards = 2;
    }
  }

  return {
    drops,
    nextPity: pity,
    pityOrangeGain,
    triggeredOrangePity,
    triggeredPurplePity,
    consolationShards,
  };
}

/**
 * PK 竞技场获胜科学爆率 + 双保底引擎：
 * - 12 题标准赛胜场：55% 掉装（72% 蓝 / 25% 紫 / 3% 橙）+ 暗金幸运值 +1（满 10 必爆橙装！）；没掉装送 3 碎片
 * - 16 题巅峰赛胜场：78% 掉装（44% 蓝 / 48% 紫 / 7% 橙 / 1% 太古）+ 暗金幸运值 +2（满 10 必爆橙装！）；没掉装送 5 碎片
 */
export function rollPvpLoot(
  won: boolean,
  oppRating: number,
  oppName: string,
  isMarathon = false,
  prevPity?: LootPityState
): LootRollResult {
  const pity: LootPityState = { ...DEFAULT_PITY, ...(prevPity || {}) };
  if (!won) {
    return {
      drops: [],
      nextPity: pity,
      pityOrangeGain: 0,
      triggeredOrangePity: false,
      triggeredPurplePity: false,
      consolationShards: 1,
    };
  }

  const pityOrangeGain = isMarathon ? 2 : 1;
  const hitOrangePity = pity.orangePity >= ORANGE_PITY_MAX;
  const hitPurplePity = pity.purplePity + 1 >= PURPLE_PITY_MAX;
  const dropChance = isMarathon ? 0.78 : 0.55;
  const source = `击败 PK 对手【${oppName}】战利品`;

  if (hitOrangePity) {
    const g = generateLootGear(Math.random() < 0.06 ? 'mythic' : 'orange', source);
    return {
      drops: [g],
      nextPity: { sinceLastDrop: 0, purplePity: 0, orangePity: 0 },
      pityOrangeGain,
      triggeredOrangePity: true,
      triggeredPurplePity: false,
      consolationShards: 0,
    };
  }

  if (hitPurplePity || Math.random() < dropChance) {
    const roll = Math.random();
    let rarity: LootRarity = 'blue';
    let triggeredPurplePity = false;
    if (isMarathon || oppRating >= 1700) {
      rarity = roll < 0.01 ? 'mythic' : roll < 0.08 ? 'orange' : roll < 0.56 || hitPurplePity ? 'purple' : 'blue';
    } else {
      rarity = roll < 0.03 ? 'orange' : roll < 0.28 || hitPurplePity ? 'purple' : 'blue';
    }
    if (hitPurplePity && rarity === 'purple') triggeredPurplePity = true;

    const g = generateLootGear(rarity, source);
    const gotOrange = rarity === 'orange' || rarity === 'mythic';
    return {
      drops: [g],
      nextPity: {
        sinceLastDrop: 0,
        purplePity: rarity === 'blue' ? pity.purplePity + 1 : 0,
        orangePity: gotOrange ? 0 : Math.min(ORANGE_PITY_MAX, pity.orangePity + pityOrangeGain),
      },
      pityOrangeGain,
      triggeredOrangePity: false,
      triggeredPurplePity,
      consolationShards: 0,
    };
  }

  // 未掉装备时绝不空手：送碎片 + 幸运值照涨！
  return {
    drops: [],
    nextPity: {
      sinceLastDrop: pity.sinceLastDrop,
      purplePity: Math.min(PURPLE_PITY_MAX, pity.purplePity + 1),
      orangePity: Math.min(ORANGE_PITY_MAX, pity.orangePity + pityOrangeGain),
    },
    pityOrangeGain,
    triggeredOrangePity: false,
    triggeredPurplePity: false,
    consolationShards: isMarathon ? 5 : 3,
  };
}

/**
 * 单题刷怪掉落引擎（绝不掉橙装，杜绝刷水题毕业；连续 5 题没掉装则小保底送 1 件蓝装供分解/穿戴！）
 */
export function rollCaseLoot(
  difficulty: 1 | 2 | 3,
  wrongAttempts: number,
  monsterName: string,
  prevPity?: LootPityState
): { gear: LootGearInstance | null; nextPity: LootPityState; hitSmallPity: boolean } {
  const pity: LootPityState = { ...DEFAULT_PITY, ...(prevPity || {}) };
  const nextCount = pity.sinceLastDrop + 1;
  const roll = Math.random();

  // 难度 3 高难首领且认真作答（错 ≤ 1 次）：18% 蓝 / 4% 紫
  if (difficulty === 3 && wrongAttempts <= 1 && roll < 0.22) {
    const r: LootRarity = roll < 0.04 ? 'purple' : 'blue';
    return {
      gear: generateLootGear(r, `斩杀暗金首领【${monsterName}】`),
      nextPity: { ...pity, sinceLastDrop: 0 },
      hitSmallPity: false,
    };
  }

  // 难度 2 精英怪：10% 掉蓝装
  if (difficulty === 2 && wrongAttempts <= 1 && roll < 0.10) {
    return {
      gear: generateLootGear('blue', `斩杀精英【${monsterName}】`),
      nextPity: { ...pity, sinceLastDrop: 0 },
      hitSmallPity: false,
    };
  }

  // 连续 5 题未掉装：触发小保底必掉 1 件过渡蓝装（绝不让孩子连刷半天啥都没有！）
  if (nextCount >= CASE_DROP_PITY_MAX) {
    return {
      gear: generateLootGear('blue', `连战保底奖励【${monsterName}】`),
      nextPity: { ...pity, sinceLastDrop: 0 },
      hitSmallPity: true,
    };
  }

  return {
    gear: null,
    nextPity: { ...pity, sinceLastDrop: nextCount },
    hitSmallPity: false,
  };
}

/**
 * 从 LearnerProfile 提取当前穿戴的 8 件装备对象映射
 */
export function getEquippedLootMap(
  profile: Pick<LearnerProfile, 'gearBag' | 'equippedLoot'>
): Partial<Record<LootGearSlot, LootGearInstance>> {
  const result: Partial<Record<LootGearSlot, LootGearInstance>> = {};
  const bag = profile.gearBag || [];
  const eq = profile.equippedLoot || {};
  (Object.keys(LOOT_SLOT_META) as LootGearSlot[]).forEach((slot) => {
    const uid = eq[slot];
    if (uid) {
      const found = bag.find((g) => g.uid === uid);
      if (found) result[slot] = found;
    }
  });
  return result;
}

/**
 * 计算圣骑士总战力（等级 + 8部位全身装备 + 圣光祝福 + 符文收集 + 套装解锁）
 */
export function computeHeroPower(profile: LearnerProfile): number {
  const lvl = getLevelFromXp(profile.xp || 0);
  const bond = getBondLevel(profile.bondPoints || 0).level;
  const eqMap = getEquippedLootMap(profile);
  const gearPower = Object.values(eqMap).reduce((sum, item) => sum + (item?.power || 0), 0);
  const cardPower = (profile.collectedCardIds || []).length * 14;
  const skinPower = Math.max(0, (profile.unlockedSkinIds || []).length - 1) * 35;
  return lvl.level * 45 + lvl.paragon * 20 + gearPower + bond * 30 + cardPower + skinPower;
}
