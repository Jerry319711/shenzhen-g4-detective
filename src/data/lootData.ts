import { GearSetId, GearStat, LearnerProfile, LootGearInstance, LootGearSlot, LootPityState, LootRarity } from '../types';
import { getBondLevel, getLevelFromXp } from './rpgData';

export const CASE_DROP_PITY_MAX = 8;      // 刷单题最多连续 8 题不掉装，第 8 题小保底给 1 件过渡蓝装
export const PURPLE_PITY_MAX = 6;         // 累计 6 次 60+ 试炼卷/PK 胜场必出至少 1 件紫装
export const ORANGE_PITY_MAX = 25;        // 暗金橙装幸运值上限：满 25 点（约 1~2 周坚持高分刷卷/PK）才触发 100% 保底橙装！
export const MYTHIC_UNIQUE_PITY_MAX = 120; // 👑 神话暗金天命保底：仅 95+ 卷或 16 题巅峰 PK 胜 +1，满 120 次（约一学期）必爆传世神话暗金！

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
    label: '太古 · 星穹远古',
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
  mythic_unique: {
    label: '👑 神话暗金 · 绝世孤品',
    short: '神话暗金',
    color: '#F0ABFC',
    bg: 'linear-gradient(135deg, rgba(162, 28, 175, 0.42), rgba(180, 83, 9, 0.34))',
    border: '#D946EF',
    glow: '0 0 38px rgba(217, 70, 239, 0.9), 0 0 18px rgba(250, 204, 21, 0.7)',
    rank: 5,
    powerRange: [560, 680],
    affixCount: 5,
    salvageStars: 220,
    salvageShards: 35,
  },
};

export interface LootTemplate {
  id: string;
  setId?: GearSetId;
  name: string;
  slot: LootGearSlot;
  minRarity: LootRarity;
  emoji: string;
  accentColor: string;
  secondaryColor: string;
  visualStyle: NonNullable<LootGearInstance['visualStyle']>;
  description: string;
}

export interface GearSetBonusTier {
  pieces: 2 | 4 | 6 | 8;
  bonusPower: number;
  label: string;
}

export interface GearSetDef {
  id: GearSetId;
  name: string;
  shortName: string;
  emoji: string;
  rarity: LootRarity;
  color: string;
  border: string;
  bg: string;
  tagline: string;
  bonuses: GearSetBonusTier[];
}

// 5 大暗黑4 全新完整 8 部位套装（穿戴 2/4/6/8 件逐层激活套装共鸣与巨额战力！）
export const GEAR_SETS: Record<GearSetId, GearSetDef> = {
  set_thunder: {
    id: 'set_thunder',
    name: '雷霆风暴·圣殿狂雷套',
    shortName: '雷霆风暴套',
    emoji: '⚡',
    rarity: 'purple',
    color: '#38BDF8',
    border: '#0EA5E9',
    bg: 'rgba(14, 165, 233, 0.22)',
    tagline: '雷神电弧环绕！主打解题疾速与闪电破甲！',
    bonuses: [
      { pieces: 2, bonusPower: 80, label: '审题疾速 · 战力 +80' },
      { pieces: 4, bonusPower: 180, label: '电弧破甲 · 战力 +180' },
      { pieces: 6, bonusPower: 320, label: '雷霆连击 · 战力 +320' },
      { pieces: 8, bonusPower: 520, label: '⚡ 苍穹雷神降临 · 战力 +520' },
    ],
  },
  set_emerald: {
    id: 'set_emerald',
    name: '翡翠古树·自然守护套',
    shortName: '翡翠古树套',
    emoji: '🌿',
    rarity: 'purple',
    color: '#34D399',
    border: '#10B981',
    bg: 'rgba(16, 185, 129, 0.22)',
    tagline: '世界树生命符文加持！防粗心稳健满血通关！',
    bonuses: [
      { pieces: 2, bonusPower: 85, label: '古树稳心 · 战力 +85' },
      { pieces: 4, bonusPower: 190, label: '荆棘护盾 · 战力 +190' },
      { pieces: 6, bonusPower: 340, label: '自然洞见 · 战力 +340' },
      { pieces: 8, bonusPower: 550, label: '🌿 世界树庇佑 · 战力 +550' },
    ],
  },
  set_blood: {
    id: 'set_blood',
    name: '鲜血伯爵·猩红誓约套',
    shortName: '鲜血誓约套',
    emoji: '🩸',
    rarity: 'orange',
    color: '#FB7185',
    border: '#E11D48',
    bg: 'rgba(225, 29, 72, 0.24)',
    tagline: '暗黑4 经典鲜血骑士暗金套！猩红巨镰 + 蝠翼披风 + 橙装粒子眩光！',
    bonuses: [
      { pieces: 2, bonusPower: 140, label: '猩红誓约 · 战力 +140' },
      { pieces: 4, bonusPower: 320, label: '嗜血暴击 · 战力 +320' },
      { pieces: 6, bonusPower: 560, label: '血月威压 · 战力 +560' },
      { pieces: 8, bonusPower: 900, label: '🩸 鲜血伯爵永夜统治 · 战力 +900' },
    ],
  },
  set_inferno: {
    id: 'set_inferno',
    name: '炎魔屠龙·地狱业火套',
    shortName: '炎魔屠龙套',
    emoji: '🐉',
    rarity: 'orange',
    color: '#FB923C',
    border: '#EA580C',
    bg: 'rgba(234, 88, 12, 0.26)',
    tagline: '熔岩龙角 + 灰烬业火巨斧 + 龙颅巨盾！讨伐 BOSS 气场炸裂！',
    bonuses: [
      { pieces: 2, bonusPower: 150, label: '熔岩护鳞 · 战力 +150' },
      { pieces: 4, bonusPower: 340, label: '业火焚魔 · 战力 +340' },
      { pieces: 6, bonusPower: 600, label: '巨龙咆哮 · 战力 +600' },
      { pieces: 8, bonusPower: 960, label: '🔥 地狱炎魔烈焰焚天 · 战力 +960' },
    ],
  },
  set_void: {
    id: 'set_void',
    name: '虚空星神·太古宙斯套',
    shortName: '虚空星神套',
    emoji: '🌌',
    rarity: 'mythic',
    color: '#22D3EE',
    border: '#06B6D4',
    bg: 'rgba(6, 182, 212, 0.26)',
    tagline: '庇护所至高太古神装！悬浮星环神冕 + 创世分节光剑 + 苍穹星盘盾！',
    bonuses: [
      { pieces: 2, bonusPower: 220, label: '星穹真视 · 战力 +220' },
      { pieces: 4, bonusPower: 500, label: '维度裂隙 · 战力 +500' },
      { pieces: 6, bonusPower: 880, label: '黑洞引力 · 战力 +880' },
      { pieces: 8, bonusPower: 1450, label: '🌌 太古星神万界独尊 · 战力 +1450' },
    ],
  },
};

export const GEAR_SET_LIST: GearSetDef[] = Object.values(GEAR_SETS);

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

  // =========================================================================
  // 套装 1：⚡ 雷霆风暴·圣殿狂雷套（史诗紫 · 完整 8 部位）
  // =========================================================================
  {
    id: 'tpl_hat_thunder',
    setId: 'set_thunder',
    name: '雷神风暴翼盔',
    slot: 'hat',
    minRarity: 'purple',
    emoji: '⚡',
    accentColor: '#38BDF8',
    secondaryColor: '#FACC15',
    visualStyle: 'thunder',
    description: '【雷霆风暴套】银金闪电双翼战盔，让审题反应快如惊雷！',
  },
  {
    id: 'tpl_armor_thunder',
    setId: 'set_thunder',
    name: '苍穹雷霆电弧胸甲',
    slot: 'armor',
    minRarity: 'purple',
    emoji: '⚡',
    accentColor: '#0284C7',
    secondaryColor: '#FDE047',
    visualStyle: 'thunder',
    description: '【雷霆风暴套】胸口跃动高压电弧核心，免疫粗心干扰！',
  },
  {
    id: 'tpl_pants_thunder',
    setId: 'set_thunder',
    name: '疾雷风暴重腿甲',
    slot: 'pants',
    minRarity: 'purple',
    emoji: '⚡',
    accentColor: '#0369A1',
    secondaryColor: '#FACC15',
    visualStyle: 'thunder',
    description: '【雷霆风暴套】刻满金雷纹章的疾行重护腿。',
  },
  {
    id: 'tpl_gloves_thunder',
    setId: 'set_thunder',
    name: '裂空雷霆电爪护手',
    slot: 'gloves',
    minRarity: 'purple',
    emoji: '⚡',
    accentColor: '#38BDF8',
    secondaryColor: '#FEF08A',
    visualStyle: 'thunder',
    description: '【雷霆风暴套】指节电光噼啪作响，出招势如破竹！',
  },
  {
    id: 'tpl_boots_thunder',
    setId: 'set_thunder',
    name: '瞬步惊雷疾风战靴',
    slot: 'boots',
    minRarity: 'purple',
    emoji: '⚡',
    accentColor: '#0284C7',
    secondaryColor: '#FACC15',
    visualStyle: 'thunder',
    description: '【雷霆风暴套】带闪电双翼的迅捷战靴，PK 场抢占先手！',
  },
  {
    id: 'tpl_tool_thunder',
    setId: 'set_thunder',
    name: '雷神之怒·风暴裂天斧',
    slot: 'tool',
    minRarity: 'purple',
    emoji: '🪓',
    accentColor: '#38BDF8',
    secondaryColor: '#FACC15',
    visualStyle: 'thunder',
    description: '【雷霆风暴套】双刃雷霆战斧，一斧劈开复杂逻辑陷阱！',
  },
  {
    id: 'tpl_shield_thunder',
    setId: 'set_thunder',
    name: '穹顶雷光电磁巨盾',
    slot: 'badge',
    minRarity: 'purple',
    emoji: '⚡',
    accentColor: '#0284C7',
    secondaryColor: '#FDE047',
    visualStyle: 'thunder',
    description: '【雷霆风暴套】高压雷网覆盖盾面，反弹一切语法陷阱！',
  },
  {
    id: 'tpl_cape_thunder',
    setId: 'set_thunder',
    name: '苍穹雷云风暴战袍',
    slot: 'cape',
    minRarity: 'purple',
    emoji: '⚡',
    accentColor: '#1E3A8A',
    secondaryColor: '#38BDF8',
    visualStyle: 'thunder',
    description: '【雷霆风暴套】雷云锯齿披风，背后萦绕苍穹雷霆！',
  },

  // =========================================================================
  // 套装 2：🌿 翡翠古树·自然守护套（史诗紫 · 完整 8 部位）
  // =========================================================================
  {
    id: 'tpl_hat_emerald',
    setId: 'set_emerald',
    name: '翡翠鹿角古树王冠',
    slot: 'hat',
    minRarity: 'purple',
    emoji: '🌿',
    accentColor: '#10B981',
    secondaryColor: '#FACC15',
    visualStyle: 'emerald',
    description: '【翡翠古树套】古树黄金鹿角神冠，凝聚自然平静洞察力！',
  },
  {
    id: 'tpl_armor_emerald',
    setId: 'set_emerald',
    name: '荆棘圣树翡翠胸甲',
    slot: 'armor',
    minRarity: 'purple',
    emoji: '🌿',
    accentColor: '#059669',
    secondaryColor: '#FDE047',
    visualStyle: 'emerald',
    description: '【翡翠古树套】翡翠叶脉浮雕重甲，心静如林零粗心！',
  },
  {
    id: 'tpl_pants_emerald',
    setId: 'set_emerald',
    name: '古林藤甲重护腿',
    slot: 'pants',
    minRarity: 'purple',
    emoji: '🌿',
    accentColor: '#047857',
    secondaryColor: '#6EE7B7',
    visualStyle: 'emerald',
    description: '【翡翠古树套】翠绿护叶腿铠，步履稳如磐石。',
  },
  {
    id: 'tpl_gloves_emerald',
    setId: 'set_emerald',
    name: '翡翠荆棘圣护手',
    slot: 'gloves',
    minRarity: 'purple',
    emoji: '🌿',
    accentColor: '#10B981',
    secondaryColor: '#FDE047',
    visualStyle: 'emerald',
    description: '【翡翠古树套】铭刻古林生命符文的精密护手。',
  },
  {
    id: 'tpl_boots_emerald',
    setId: 'set_emerald',
    name: '疾风林行翡翠战靴',
    slot: 'boots',
    minRarity: 'purple',
    emoji: '🌿',
    accentColor: '#059669',
    secondaryColor: '#A7F3D0',
    visualStyle: 'emerald',
    description: '【翡翠古树套】羽叶流光战靴，灵巧跨过所有题目陷阱。',
  },
  {
    id: 'tpl_tool_emerald',
    setId: 'set_emerald',
    name: '世界树之枪·翡翠圣戟',
    slot: 'tool',
    minRarity: 'purple',
    emoji: '🔱',
    accentColor: '#10B981',
    secondaryColor: '#FACC15',
    visualStyle: 'emerald',
    description: '【翡翠古树套】镶嵌世界树心宝石的长柄圣戟，穿透难题！',
  },
  {
    id: 'tpl_shield_emerald',
    setId: 'set_emerald',
    name: '古树之心翡翠圆盾',
    slot: 'badge',
    minRarity: 'purple',
    emoji: '🌿',
    accentColor: '#047857',
    secondaryColor: '#FACC15',
    visualStyle: 'emerald',
    description: '【翡翠古树套】年轮圣树纹章圆盾，守护每一次满分答卷！',
  },
  {
    id: 'tpl_cape_emerald',
    setId: 'set_emerald',
    name: '翡翠森罗圣叶披风',
    slot: 'cape',
    minRarity: 'purple',
    emoji: '🌿',
    accentColor: '#065F46',
    secondaryColor: '#34D399',
    visualStyle: 'emerald',
    description: '【翡翠古树套】双层翡翠金边圣叶披风，自带森林灵光！',
  },

  // =========================================================================
  // 套装 3：🩸 鲜血伯爵·猩红誓约套（暗金橙 · 完整 8 部位 · 粒子眩光）
  // =========================================================================
  {
    id: 'tpl_hat_blood',
    setId: 'set_blood',
    name: '猩红尖刺血王面甲',
    slot: 'hat',
    minRarity: 'orange',
    emoji: '🩸',
    accentColor: '#BE123C',
    secondaryColor: '#FACC15',
    visualStyle: 'blood',
    description: '【鲜血誓约套】哥特黑金猩红尖角王冠，血钻额印威慑群魔！',
  },
  {
    id: 'tpl_armor_blood',
    setId: 'set_blood',
    name: '鲜血誓约黑曜重甲',
    slot: 'armor',
    minRarity: 'orange',
    emoji: '🩸',
    accentColor: '#9F1239',
    secondaryColor: '#FDE047',
    visualStyle: 'blood',
    description: '【鲜血誓约套】黑曜猩红肋甲，胸口跳动永夜血晶核心！',
  },
  {
    id: 'tpl_pants_blood',
    setId: 'set_blood',
    name: '猩红统御暗血护腿',
    slot: 'pants',
    minRarity: 'orange',
    emoji: '🩸',
    accentColor: '#881337',
    secondaryColor: '#FB7185',
    visualStyle: 'blood',
    description: '【鲜血誓约套】尖刺红金血甲护膝，霸气侧漏！',
  },
  {
    id: 'tpl_gloves_blood',
    setId: 'set_blood',
    name: '嗜血利爪暗金护手',
    slot: 'gloves',
    minRarity: 'orange',
    emoji: '🩸',
    accentColor: '#BE123C',
    secondaryColor: '#FACC15',
    visualStyle: 'blood',
    description: '【鲜血誓约套】猩红刃爪板甲护手，撕碎一切压轴难题！',
  },
  {
    id: 'tpl_boots_blood',
    setId: 'set_blood',
    name: '血月踏焰尖刺战靴',
    slot: 'boots',
    minRarity: 'orange',
    emoji: '🩸',
    accentColor: '#9F1239',
    secondaryColor: '#FDE047',
    visualStyle: 'blood',
    description: '【鲜血誓约套】猩红蝠翼骨刺战靴，步履生威！',
  },
  {
    id: 'tpl_tool_blood',
    setId: 'set_blood',
    name: '鲜血收割者·猩红巨镰',
    slot: 'tool',
    minRarity: 'orange',
    emoji: '⚔️',
    accentColor: '#E11D48',
    secondaryColor: '#FACC15',
    visualStyle: 'blood',
    description: '【鲜血誓约套】暗黑传说弯月巨镰！一挥斩尽错题梦魇！',
  },
  {
    id: 'tpl_shield_blood',
    setId: 'set_blood',
    name: '猩红圣杯暗血壁垒',
    slot: 'badge',
    minRarity: 'orange',
    emoji: '🩸',
    accentColor: '#9F1239',
    secondaryColor: '#FACC15',
    visualStyle: 'blood',
    description: '【鲜血誓约套】哥特尖刺暗血巨盾，中央镶嵌猩红圣杯浮雕！',
  },
  {
    id: 'tpl_cape_blood',
    setId: 'set_blood',
    name: '血月蝙翼深红披风',
    slot: 'cape',
    minRarity: 'orange',
    emoji: '🦇',
    accentColor: '#881337',
    secondaryColor: '#F59E0B',
    visualStyle: 'blood',
    description: '【鲜血誓约套】暗夜伯爵蝠翼锯齿斗篷，深红金边气势惊人！',
  },

  // =========================================================================
  // 套装 4：🐉 炎魔屠龙·地狱业火套（暗金橙 · 完整 8 部位 · 粒子眩光）
  // =========================================================================
  {
    id: 'tpl_hat_inferno',
    setId: 'set_inferno',
    name: '熔岩龙角恶魔战盔',
    slot: 'hat',
    minRarity: 'orange',
    emoji: '🐉',
    accentColor: '#EA580C',
    secondaryColor: '#FEF08A',
    visualStyle: 'inferno',
    description: '【炎魔屠龙套】盘曲巨龙双角 + 炽热熔岩目缝，霸绝庇护所！',
  },
  {
    id: 'tpl_armor_inferno',
    setId: 'set_inferno',
    name: '业火龙鳞熔核胸甲',
    slot: 'armor',
    minRarity: 'orange',
    emoji: '🐉',
    accentColor: '#C2410C',
    secondaryColor: '#FACC15',
    visualStyle: 'inferno',
    description: '【炎魔屠龙套】黑曜龙鳞包裹熊熊熔岩核心，灼烧一切困难！',
  },
  {
    id: 'tpl_pants_inferno',
    setId: 'set_inferno',
    name: '炼狱龙骨重腿甲',
    slot: 'pants',
    minRarity: 'orange',
    emoji: '🐉',
    accentColor: '#9A3412',
    secondaryColor: '#FDBA74',
    visualStyle: 'inferno',
    description: '【炎魔屠龙套】烈焰龙牙护膝战裤，熔岩流光闪耀！',
  },
  {
    id: 'tpl_gloves_inferno',
    setId: 'set_inferno',
    name: '炎魔碎石熔岩重拳',
    slot: 'gloves',
    minRarity: 'orange',
    emoji: '🐉',
    accentColor: '#EA580C',
    secondaryColor: '#FEF08A',
    visualStyle: 'inferno',
    description: '【炎魔屠龙套】炙热龙爪重拳护手，爆发恐怖解题威力！',
  },
  {
    id: 'tpl_boots_inferno',
    setId: 'set_inferno',
    name: '踏火魔龙重踏战靴',
    slot: 'boots',
    minRarity: 'orange',
    emoji: '🐉',
    accentColor: '#C2410C',
    secondaryColor: '#FDE047',
    visualStyle: 'inferno',
    description: '【炎魔屠龙套】步步生焰的龙鳞战靴，气吞山河！',
  },
  {
    id: 'tpl_tool_inferno',
    setId: 'set_inferno',
    name: '灰烬使者·地狱业火巨斧',
    slot: 'tool',
    minRarity: 'orange',
    emoji: '🔥',
    accentColor: '#F97316',
    secondaryColor: '#FEF08A',
    visualStyle: 'inferno',
    description: '【炎魔屠龙套】炽烈双面熔岩裂地战斧，世界 BOSS 克星！',
  },
  {
    id: 'tpl_shield_inferno',
    setId: 'set_inferno',
    name: '龙颅炎魔烈焰巨盾',
    slot: 'badge',
    minRarity: 'orange',
    emoji: '🐉',
    accentColor: '#B91C1C',
    secondaryColor: '#FACC15',
    visualStyle: 'inferno',
    description: '【炎魔屠龙套】黄金龙首浮雕熔岩大盾，坚不可摧！',
  },
  {
    id: 'tpl_cape_inferno',
    setId: 'set_inferno',
    name: '狱火魔龙翼披风',
    slot: 'cape',
    minRarity: 'orange',
    emoji: '🔥',
    accentColor: '#B91C1C',
    secondaryColor: '#FDE047',
    visualStyle: 'inferno',
    description: '【炎魔屠龙套】展翼欲飞的火焰魔龙翼披风！',
  },

  // =========================================================================
  // 套装 5：🌌 虚空星神·太古宙斯套（太古神话 · 完整 8 部位 · 太古星芒）
  // =========================================================================
  {
    id: 'tpl_hat_void',
    setId: 'set_void',
    name: '虚空星环太古神冕',
    slot: 'hat',
    minRarity: 'mythic',
    emoji: '🌌',
    accentColor: '#22D3EE',
    secondaryColor: '#E879F9',
    visualStyle: 'void',
    description: '【虚空星神套】头顶悬浮星轨光环的太古神冕，洞察万千真理！',
  },
  {
    id: 'tpl_armor_void',
    setId: 'set_void',
    name: '银河黑洞太古神甲',
    slot: 'armor',
    minRarity: 'mythic',
    emoji: '🌌',
    accentColor: '#06B6D4',
    secondaryColor: '#C084FC',
    visualStyle: 'void',
    description: '【虚空星神套】胸口旋转银河星涡核心，吞噬一切错题陷阱！',
  },
  {
    id: 'tpl_pants_void',
    setId: 'set_void',
    name: '维度裂隙星辉腿铠',
    slot: 'pants',
    minRarity: 'mythic',
    emoji: '🌌',
    accentColor: '#0891B2',
    secondaryColor: '#E879F9',
    visualStyle: 'void',
    description: '【虚空星神套】贯穿星穹光柱的太古重铠护腿！',
  },
  {
    id: 'tpl_gloves_void',
    setId: 'set_void',
    name: '掌星者太古虚空护手',
    slot: 'gloves',
    minRarity: 'mythic',
    emoji: '🌌',
    accentColor: '#22D3EE',
    secondaryColor: '#F0ABFC',
    visualStyle: 'void',
    description: '【虚空星神套】双掌环绕璀璨行星轨道，弹指解开压轴题！',
  },
  {
    id: 'tpl_boots_void',
    setId: 'set_void',
    name: '跃迁星云太古神靴',
    slot: 'boots',
    minRarity: 'mythic',
    emoji: '🌌',
    accentColor: '#06B6D4',
    secondaryColor: '#E879F9',
    visualStyle: 'void',
    description: '【虚空星神套】自带星光羽翼的反重力神靴，凌空御风！',
  },
  {
    id: 'tpl_tool_void',
    setId: 'set_void',
    name: '创世星陨·太古光轮剑',
    slot: 'tool',
    minRarity: 'mythic',
    emoji: '✨',
    accentColor: '#22D3EE',
    secondaryColor: '#E879F9',
    visualStyle: 'void',
    description: '【虚空星神套】三段悬浮浮游能量光剑！庇护所第一神话神兵！',
  },
  {
    id: 'tpl_shield_void',
    setId: 'set_void',
    name: '苍穹星盘太古神盾',
    slot: 'badge',
    minRarity: 'mythic',
    emoji: '🌌',
    accentColor: '#0891B2',
    secondaryColor: '#E879F9',
    visualStyle: 'void',
    description: '【虚空星神套】旋转六芒星盘穹顶圣盾，绝世太古至宝！',
  },
  {
    id: 'tpl_cape_void',
    setId: 'set_void',
    name: '银河星幕太古神翼袍',
    slot: 'cape',
    minRarity: 'mythic',
    emoji: '🌌',
    accentColor: '#1E1B4B',
    secondaryColor: '#22D3EE',
    visualStyle: 'void',
    description: '【虚空星神套】将整片星辰星座织入披风，万界独尊！',
  },

  // =========================================================================
  // 👑 至高第 5 档：暗黑 4 传世「神话暗金（Mythic Unique）」8 件绝世孤品（极其稀有！）
  // 仅 95+ 分试炼卷 (0.15%)、16 题巅峰 PK 胜 (0.12%)、神话盲盒 (0.4%) 极微概率产出！
  // =========================================================================
  {
    id: 'tpl_mu_shako',
    name: '👑 谐角之冠·太古神话军帽',
    slot: 'hat',
    minRarity: 'mythic_unique',
    emoji: '👑',
    accentColor: '#D946EF',
    secondaryColor: '#FACC15',
    visualStyle: 'void',
    description: '【神话暗金 · 绝世孤品 ★★★★】暗黑4第一神帽！全学科理解力与审题洞察突破极限！',
  },
  {
    id: 'tpl_mu_tyrael',
    name: '🕊️ 泰瑞尔之力·神话暗金圣甲',
    slot: 'armor',
    minRarity: 'mythic_unique',
    emoji: '🕊️',
    accentColor: '#C026D3',
    secondaryColor: '#FEF08A',
    visualStyle: 'holy',
    description: '【神话暗金 · 绝世孤品 ★★★★】大天使泰瑞尔亲赐不朽战甲，释放万丈紫金圣光！',
  },
  {
    id: 'tpl_mu_tibault',
    name: '🌌 提鲍特的意志·神话暗金腿甲',
    slot: 'pants',
    minRarity: 'mythic_unique',
    emoji: '🌌',
    accentColor: '#A21CAF',
    secondaryColor: '#FACC15',
    visualStyle: 'void',
    description: '【神话暗金 · 绝世孤品 ★★★★】紫金太古符文重护腿，坚不可摧的学霸意志！',
  },
  {
    id: 'tpl_mu_gloves',
    name: '🔥 陨星毁灭者·神话暗金护手',
    slot: 'gloves',
    minRarity: 'mythic_unique',
    emoji: '🔥',
    accentColor: '#D946EF',
    secondaryColor: '#FDE047',
    visualStyle: 'inferno',
    description: '【神话暗金 · 绝世孤品 ★★★★】紫金星火缠绕指尖，一笔定乾坤！',
  },
  {
    id: 'tpl_mu_boots',
    name: '⚡ 埃苏的传家宝·神话暗金神靴',
    slot: 'boots',
    minRarity: 'mythic_unique',
    emoji: '⚡',
    accentColor: '#C026D3',
    secondaryColor: '#FACC15',
    visualStyle: 'thunder',
    description: '【神话暗金 · 绝世孤品 ★★★★】闪烁紫金羽翼的绝世神靴，横扫全球天梯！',
  },
  {
    id: 'tpl_mu_grandfather',
    name: '⚔️ 祖父·神话暗金双手巨剑',
    slot: 'tool',
    minRarity: 'mythic_unique',
    emoji: '⚔️',
    accentColor: '#E879F9',
    secondaryColor: '#FEF08A',
    visualStyle: 'holy',
    description: '【神话暗金 · 绝世孤品 ★★★★】暗黑史上最传奇双手神剑！紫金剑气斩灭一切压轴难题！',
  },
  {
    id: 'tpl_mu_starless',
    name: '🌟 无星夜空·神话暗金星穹盾',
    slot: 'badge',
    minRarity: 'mythic_unique',
    emoji: '🌟',
    accentColor: '#D946EF',
    secondaryColor: '#FACC15',
    visualStyle: 'void',
    description: '【神话暗金 · 绝世孤品 ★★★★】凝结无星夜空之力的传世圣盾，万题不破！',
  },
  {
    id: 'tpl_mu_cape',
    name: '🔥 安达利尔之翼·神话暗金神袍',
    slot: 'cape',
    minRarity: 'mythic_unique',
    emoji: '🔥',
    accentColor: '#86198F',
    secondaryColor: '#FACC15',
    visualStyle: 'blood',
    description: '【神话暗金 · 绝世孤品 ★★★★】紫金星翼披风，庇护所最稀有的终极荣耀象征！',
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
    setId: tpl.setId,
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
 * 试炼卷交卷暗黑4珍稀爆率 + 双保底引擎（橙装极度珍稀，坚持 1~2 周认真学才难得出 1 件！）：
 * - <60 分（防瞎蒙交白卷）：绝不出紫/橙；35% 掉 1 件过渡蓝装，没掉则送 1 碎片鼓励
 * - 60~84 分：65% 掉装（蓝 85% / 紫 15%，0% 橙；若紫装保底已满 6 则必出紫装！）；未掉装送 2 碎片
 * - 85~94 分：90% 掉装（蓝 71% / 紫 28% / 橙 1%），暗金幸运值 +1（满 25 才必出橙装！）
 * - 95~100 分：必掉 1 件（蓝 30% / 紫 67% / 橙 2.7% / 太古 0.3%），暗金幸运值 +1（16+题大卷才 +2）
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
    pityOrangeGain = questionCount >= 16 ? 2 : 1;
    const hitMythicUniquePity = (pity.mythicUniquePity || 0) >= MYTHIC_UNIQUE_PITY_MAX;
    const hitOrangePity = pity.orangePity >= ORANGE_PITY_MAX;
    let r1: LootRarity;
    if (hitMythicUniquePity) {
      r1 = 'mythic_unique';
      triggeredOrangePity = true;
    } else if (roll < 0.0015) {
      // 极其稀有！95+ 认真高分卷仅 0.15% 自然爆出「👑 神话暗金」！
      r1 = 'mythic_unique';
    } else if (hitOrangePity) {
      r1 = roll < 0.04 ? 'mythic' : 'orange';
      triggeredOrangePity = true;
    } else {
      r1 = roll < 0.0045 ? 'mythic' : roll < 0.0315 ? 'orange' : roll < 0.70 ? 'purple' : 'blue';
    }
    drops.push(generateLootGear(r1, source));

    const gotMythicUnique = r1 === 'mythic_unique';
    const gotOrangeOrBetter = r1 === 'orange' || r1 === 'mythic' || gotMythicUnique;
    pity.purplePity = r1 === 'blue' ? pity.purplePity + 1 : 0;
    pity.orangePity = gotOrangeOrBetter ? 0 : Math.min(ORANGE_PITY_MAX, pity.orangePity + pityOrangeGain);
    pity.mythicUniquePity = gotMythicUnique
      ? 0
      : Math.min(MYTHIC_UNIQUE_PITY_MAX, (pity.mythicUniquePity || 0) + 1);
    pity.sinceLastDrop = 0;
  } else if (score >= 85) {
    pityOrangeGain = 1;
    const hitOrangePity = pity.orangePity >= ORANGE_PITY_MAX;
    const hitPurplePity = pity.purplePity + 1 >= PURPLE_PITY_MAX;
    if (hitOrangePity) {
      drops.push(generateLootGear('orange', source));
      triggeredOrangePity = true;
      pity.purplePity = 0;
      pity.orangePity = 0;
      pity.sinceLastDrop = 0;
    } else if (hitPurplePity || roll < 0.90) {
      const rRoll = Math.random();
      let r1: LootRarity;
      if (rRoll < 0.011) {
        r1 = 'orange';
      } else if (hitPurplePity || rRoll < 0.29) {
        r1 = 'purple';
        if (hitPurplePity && rRoll >= 0.29) triggeredPurplePity = true;
      } else {
        r1 = 'blue';
      }
      drops.push(generateLootGear(r1, source));
      pity.purplePity = r1 === 'blue' ? pity.purplePity + 1 : 0;
      pity.orangePity = r1 === 'orange' ? 0 : Math.min(ORANGE_PITY_MAX, pity.orangePity + pityOrangeGain);
      pity.sinceLastDrop = 0;
    } else {
      consolationShards = 2;
      pity.purplePity = Math.min(PURPLE_PITY_MAX, pity.purplePity + 1);
      pity.orangePity = Math.min(ORANGE_PITY_MAX, pity.orangePity + pityOrangeGain);
    }
  } else if (score >= 60) {
    const hitPurplePity = pity.purplePity + 1 >= PURPLE_PITY_MAX;
    if (hitPurplePity || roll < 0.65) {
      const r1: LootRarity = hitPurplePity || Math.random() < 0.15 ? 'purple' : 'blue';
      if (hitPurplePity) triggeredPurplePity = true;
      drops.push(generateLootGear(r1, source));
      pity.purplePity = r1 === 'blue' ? pity.purplePity + 1 : 0;
      pity.sinceLastDrop = 0;
    } else {
      consolationShards = 2;
      pity.purplePity = Math.min(PURPLE_PITY_MAX, pity.purplePity + 1);
    }
  } else {
    if (roll < 0.35) {
      drops.push(generateLootGear('blue', source));
      pity.sinceLastDrop = 0;
    } else {
      consolationShards = 1;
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
 * PK 竞技场获胜暗黑4珍稀爆率 + 双保底引擎：
 * - 12 题标准赛胜场：45% 掉装（蓝 75% / 紫 23.2% / 橙 1.8%，净橙率 0.8%）+ 暗金幸运值 +1；未掉装送 2 碎片
 * - 16 题巅峰赛胜场：65% 掉装（蓝 55% / 紫 41.6% / 橙 3.1% / 太古 0.3%，净橙率 2.0%）+ 暗金幸运值 +2；未掉装送 4 碎片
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
  const hitMythicUniquePity = isMarathon && (pity.mythicUniquePity || 0) >= MYTHIC_UNIQUE_PITY_MAX;
  const hitOrangePity = pity.orangePity >= ORANGE_PITY_MAX;
  const hitPurplePity = pity.purplePity + 1 >= PURPLE_PITY_MAX;
  const dropChance = isMarathon ? 0.65 : 0.45;
  const source = `击败 PK 对手【${oppName}】战利品`;

  if (hitMythicUniquePity) {
    const g = generateLootGear('mythic_unique', source);
    return {
      drops: [g],
      nextPity: { sinceLastDrop: 0, purplePity: 0, orangePity: 0, mythicUniquePity: 0 },
      pityOrangeGain,
      triggeredOrangePity: true,
      triggeredPurplePity: false,
      consolationShards: 0,
    };
  }

  if (hitOrangePity) {
    const g = generateLootGear(Math.random() < 0.03 ? 'mythic' : 'orange', source);
    return {
      drops: [g],
      nextPity: {
        sinceLastDrop: 0,
        purplePity: 0,
        orangePity: 0,
        mythicUniquePity: isMarathon
          ? Math.min(MYTHIC_UNIQUE_PITY_MAX, (pity.mythicUniquePity || 0) + 1)
          : pity.mythicUniquePity || 0,
      },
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
    if (isMarathon || oppRating >= 1800) {
      // 16 题巅峰 PK 胜：极其稀有 0.12% 概率爆「👑 神话暗金」（约 800 场胜场自然出 1 件）！
      rarity =
        isMarathon && roll < 0.0018
          ? 'mythic_unique'
          : roll < 0.0048
          ? 'mythic'
          : roll < 0.0358
          ? 'orange'
          : roll < 0.45 || hitPurplePity
          ? 'purple'
          : 'blue';
    } else {
      rarity = roll < 0.018 ? 'orange' : roll < 0.25 || hitPurplePity ? 'purple' : 'blue';
    }
    if (hitPurplePity && rarity === 'purple') triggeredPurplePity = true;

    const g = generateLootGear(rarity, source);
    const gotMythicUnique = rarity === 'mythic_unique';
    const gotOrange = rarity === 'orange' || rarity === 'mythic' || gotMythicUnique;
    return {
      drops: [g],
      nextPity: {
        sinceLastDrop: 0,
        purplePity: rarity === 'blue' ? pity.purplePity + 1 : 0,
        orangePity: gotOrange ? 0 : Math.min(ORANGE_PITY_MAX, pity.orangePity + pityOrangeGain),
        mythicUniquePity: gotMythicUnique
          ? 0
          : isMarathon
          ? Math.min(MYTHIC_UNIQUE_PITY_MAX, (pity.mythicUniquePity || 0) + 1)
          : pity.mythicUniquePity || 0,
      },
      pityOrangeGain,
      triggeredOrangePity: false,
      triggeredPurplePity,
      consolationShards: 0,
    };
  }

  return {
    drops: [],
    nextPity: {
      sinceLastDrop: pity.sinceLastDrop,
      purplePity: Math.min(PURPLE_PITY_MAX, pity.purplePity + 1),
      orangePity: Math.min(ORANGE_PITY_MAX, pity.orangePity + pityOrangeGain),
      mythicUniquePity: isMarathon
        ? Math.min(MYTHIC_UNIQUE_PITY_MAX, (pity.mythicUniquePity || 0) + 1)
        : pity.mythicUniquePity || 0,
    },
    pityOrangeGain,
    triggeredOrangePity: false,
    triggeredPurplePity: false,
    consolationShards: isMarathon ? 4 : 2,
  };
}

/**
 * 单题刷怪掉落引擎（绝不掉橙装；连续 8 题没掉装小保底送 1 件过渡蓝装供分解！）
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

  // 难度 3 高难首领且认真作答（错 ≤ 1 次）：14% 蓝 / 2% 紫 / 0% 橙
  if (difficulty === 3 && wrongAttempts <= 1 && roll < 0.16) {
    const r: LootRarity = roll < 0.02 ? 'purple' : 'blue';
    return {
      gear: generateLootGear(r, `斩杀暗金首领【${monsterName}】`),
      nextPity: { ...pity, sinceLastDrop: 0 },
      hitSmallPity: false,
    };
  }

  // 难度 2 精英怪：8% 掉蓝装
  if (difficulty === 2 && wrongAttempts <= 1 && roll < 0.08) {
    return {
      gear: generateLootGear('blue', `斩杀精英【${monsterName}】`),
      nextPity: { ...pity, sinceLastDrop: 0 },
      hitSmallPity: false,
    };
  }

  // 连续 8 题未掉装：小保底送 1 件过渡蓝装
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

export interface ActiveSetBonusSummary {
  set: GearSetDef;
  count: number;
  activeTiers: GearSetBonusTier[];
  bonusPower: number;
}

/**
 * 计算当前穿戴装备中激活的套装件数与 2/4/6/8 件共鸣战力加成
 */
export function getActiveSetBonuses(
  equippedMap: Partial<Record<LootGearSlot, LootGearInstance>>
): { items: ActiveSetBonusSummary[]; totalBonusPower: number } {
  const counts: Partial<Record<GearSetId, number>> = {};
  Object.values(equippedMap).forEach((gear) => {
    if (!gear) return;
    const setId =
      gear.setId || LOOT_TEMPLATES.find((t) => t.id === gear.templateId)?.setId;
    if (setId) {
      counts[setId] = (counts[setId] || 0) + 1;
    }
  });

  const items: ActiveSetBonusSummary[] = [];
  let totalBonusPower = 0;

  (Object.keys(counts) as GearSetId[]).forEach((sid) => {
    const cnt = counts[sid] || 0;
    const def = GEAR_SETS[sid];
    if (!def || cnt <= 0) return;
    const activeTiers = def.bonuses.filter((b) => cnt >= b.pieces);
    const bonusPower = activeTiers.reduce((s, b) => s + b.bonusPower, 0);
    totalBonusPower += bonusPower;
    items.push({ set: def, count: cnt, activeTiers, bonusPower });
  });

  items.sort((a, b) => b.count - a.count || b.bonusPower - a.bonusPower);
  return { items, totalBonusPower };
}

/**
 * 计算圣骑士总战力（等级 + 巅峰 + 8部位全身装备 + 套装共鸣加成 + 圣光祝福 + 符文收集 + 套装皮肤）
 */
export function computeHeroPower(profile: LearnerProfile): number {
  const lvl = getLevelFromXp(profile.xp || 0);
  const bond = getBondLevel(profile.bondPoints || 0).level;
  const eqMap = getEquippedLootMap(profile);
  const gearPower = Object.values(eqMap).reduce((sum, item) => sum + (item?.power || 0), 0);
  const setBonus = getActiveSetBonuses(eqMap).totalBonusPower;
  const cardPower = (profile.collectedCardIds || []).length * 14;
  const skinPower = Math.max(0, (profile.unlockedSkinIds || []).length - 1) * 35;
  return lvl.level * 45 + lvl.paragon * 20 + gearPower + setBonus + bond * 30 + cardPower + skinPower;
}
