import { DailyQuestProgress, PropItemDef, PropItemId, SeasonTier, SkinDef } from '../types';

// ================= 30 天月度赛季通行证硬核防速通参数 =================
export const DAILY_GRIND_SP_CAP = 200; // 每天通过自由刷题 / 试炼卷 / BOSS / PK 最多获得 200 SP
export const ELITE_PASS_UNLOCK_STARS = 1200; // 累计 1200⭐ 或 击败全部 6 位世界 BOSS 或 赢得 15 场 PK 免费激活精英暗金轨

// ================= 8 套人类圣骑士暗黑破坏神全身套装 =================
export const SKIN_CATALOG: SkinDef[] = [
  {
    id: 'skin_classic',
    name: '萨卡兰姆见习圣甲',
    rarity: 'R',
    cost: 0,
    emoji: '🛡️',
    description: '经典银蓝精钢全身板甲 + 圣殿蓝十字战袍，庇护所圣骑士启程战装！',
    accentColor: '#3B82F6',
  },
  {
    id: 'skin_ice',
    name: '凛冬碎冰圣骑套装',
    rarity: 'R',
    cost: 180,
    shardCost: 20,
    emoji: '❄️',
    description: '冰蓝晶钻全身重甲 + 极寒战袍，思考数学题时如冰雪般冷静锋利！',
    accentColor: '#0EA5E9',
  },
  {
    id: 'skin_ninja',
    name: '暗影猎魔游侠套装',
    rarity: 'SR',
    cost: 360,
    shardCost: 38,
    emoji: '🌑',
    description: '黑曜石尖刺战甲 + 猩红暗影斗篷 + 黄金猎魔眼，暗夜精英终结者！',
    accentColor: '#EF4444',
  },
  {
    id: 'skin_wizard',
    name: '奥术秘法圣殿套装',
    rarity: 'SR',
    cost: 480,
    shardCost: 48,
    emoji: '🔮',
    description: '紫金奥术全身板甲 + 旋转六芒星魔法阵，用秘法看穿一切逻辑迷宫！',
    accentColor: '#8B5CF6',
  },
  {
    id: 'skin_astronaut',
    name: '泰瑞尔·正义大天使套',
    rarity: 'SSR',
    cost: 0,
    passOnly: true,
    passTierHint: 'S1 月度通行证 10 级（免费轨）限定解锁',
    emoji: '🕊️',
    description: '暗黑最经典大天使泰瑞尔全身套装！圣白兜帽 + 震撼流光天使双翼！',
    accentColor: '#38BDF8',
  },
  {
    id: 'skin_dragon',
    name: '狱火屠龙圣骑套装',
    rarity: 'SSR',
    cost: 0,
    passOnly: true,
    passTierHint: 'S1 月度通行证 20 级（精英暗金轨）限定解锁',
    emoji: '🐉',
    description: '熔岩龙鳞重甲 + 巨型燃焰龙翼 + 尖刺火甲，讨伐世界 BOSS 气场全开！',
    accentColor: '#DC2626',
  },
  {
    id: 'skin_gold_king',
    name: '阿克汉荣耀黄金圣甲',
    rarity: 'SSR',
    cost: 880,
    shardCost: 75,
    emoji: '✨',
    description: '暗黑传奇纯金全身圣教军板甲 + 黄金六翼 + 旋转太阳圣轮，学霸至高荣耀！',
    accentColor: '#CA8A04',
  },
  {
    id: 'skin_mecha',
    name: '太古星穹圣帝套装',
    rarity: 'MYTHIC',
    cost: 0,
    passOnly: true,
    passTierHint: 'S1 月度通行证 30 级（满月终极神话套装）',
    emoji: '🌌',
    description: '太古神话级全身神甲！量子蓝晶核心 + 星穹能量翼 + 双层太古符文圣环！',
    accentColor: '#06B6D4',
  },
];

// ================= 4 大梯度暗黑盲盒抽卡池（专注爆装备、套装与碎片，不破坏通行证节奏！）=================
export interface MysteryBoxDef {
  id: 'box_bronze' | 'box_silver' | 'box_gold' | 'box_mythic';
  name: string;
  emoji: string;
  cost: number;
  rarity: 'R' | 'SR' | 'SSR' | 'MYTHIC';
  tagline: string;
  oddsText: string;
  bgGradient: string;
  borderColor: string;
}

export const MYSTERY_BOX_CATALOG: MysteryBoxDef[] = [
  {
    id: 'box_bronze',
    name: '青铜探案盲盒',
    emoji: '🥉',
    cost: 45,
    rarity: 'R',
    tagline: '高性价比日常盲盒！刷 3~4 只怪就能拆一个！',
    oddsText: '高概率出 8 部位蓝装/实用道具/圣光精粹 + 1~3 枚套装碎片',
    bgGradient: 'linear-gradient(135deg, #FFF7ED, #FFEDD5)',
    borderColor: '#FB923C',
  },
  {
    id: 'box_silver',
    name: '白银装备盲盒',
    emoji: '🥈',
    cost: 95,
    rarity: 'SR',
    tagline: '专爆 8 部位紫装/蓝装（头盔/胸甲/护腿/手套/战靴/神兵）与强力道具！',
    oddsText: '必出 8 部位蓝/紫装或经典神装 · 必掉 3~5 枚套装碎片 + 实战药水',
    bgGradient: 'linear-gradient(135deg, #F1F5F9, #DBEAFE)',
    borderColor: '#3B82F6',
  },
  {
    id: 'box_gold',
    name: '黄金套装盲盒',
    emoji: '🥇',
    cost: 180,
    rarity: 'SSR',
    tagline: '欧皇最爱！高爆 8 部位极品橙装、套装碎片，更有机会直出全身套装！',
    oddsText: '22% 欧皇直出全身套装 · 45% 爆极品橙装/紫装 · 必出 6~10 枚套装碎片',
    bgGradient: 'linear-gradient(135deg, #FEF9C3, #FDE68A)',
    borderColor: '#F59E0B',
  },
  {
    id: 'box_mythic',
    name: '传说神话盲盒',
    emoji: '🌌',
    cost: 320,
    rarity: 'MYTHIC',
    tagline: '至尊豪华大盲盒！高概率直出稀有全身套装或橙装/太古神装，保底狂掉碎片！',
    oddsText: '45% 直出全身套装或太古/橙装 · 必出 12~18 枚套装碎片 + 全套顶配道具',
    bgGradient: 'linear-gradient(135deg, #EDE9FE, #CFFAFE)',
    borderColor: '#06B6D4',
  },
];

// ================= 5 种实战功能道具 =================
export const PROP_CATALOG: PropItemDef[] = [
  {
    id: 'item_scanner',
    name: '透视线索扫描仪',
    emoji: '🔦',
    cost: 22,
    description: '战斗或 Boss 战使用：瞬间照出全部隐藏线索，拿线索星并打破护盾！',
    usableIn: 'case',
    accentColor: '#2563EB',
  },
  {
    id: 'item_fifty',
    name: '50/50 排除剪刀',
    emoji: '✂️',
    cost: 25,
    description: '咔嚓剪掉 1~2 个干扰选项，难题秒变超轻松二选一！',
    usableIn: 'case',
    accentColor: '#7C3AED',
  },
  {
    id: 'item_double_star',
    name: '双倍星星药水',
    emoji: '🧪',
    cost: 28,
    description: '使用后本场战斗掉落的战利品星星直接 ×2 翻倍！',
    usableIn: 'case',
    accentColor: '#D97706',
  },
  {
    id: 'item_boss_bomb',
    name: 'Boss 暴击能量弹',
    emoji: '💣',
    cost: 35,
    description: '在地下城世界 Boss 战中投出：直接炸掉大魔王 100 HP！',
    usableIn: 'boss',
    accentColor: '#DC2626',
  },
  {
    id: 'item_lucky_clover',
    name: '连击守护四叶草',
    emoji: '🍀',
    cost: 20,
    description: '在战斗中激活：本关就算不小心点错一次，也能护住你的火焰连杀不断！',
    usableIn: 'case',
    accentColor: '#059669',
  },
];

// ================= S1 30天月度赛季通行证（30 级双轨 · 总计 12,000 SP，每日最多 400 SP → 真正坚持 1 个月满级！） =================
export const SEASON_TIERS: SeasonTier[] = [
  {
    tier: 1, requiredSp: 250,
    freeReward: { kind: 'prop', itemId: 'box_bronze', amount: 1, label: '青铜探案盲盒 ×1', emoji: '🥉' },
    eliteReward: { kind: 'loot_gear', rarity: 'blue', label: '魔法蓝装随机件', emoji: '💙' },
  },
  {
    tier: 2, requiredSp: 550,
    freeReward: { kind: 'stars', amount: 20, label: '20 战利品星', emoji: '⭐' },
    eliteReward: { kind: 'prop', itemId: 'item_scanner', amount: 2, label: '透视扫描仪 ×2', emoji: '🔦' },
  },
  {
    tier: 3, requiredSp: 900,
    freeReward: { kind: 'treats', amount: 2, label: '圣光精粹 ×2', emoji: '🔮' },
    eliteReward: { kind: 'prop', itemId: 'box_silver', amount: 1, label: '白银装备盲盒 ×1', emoji: '🥈' },
  },
  {
    tier: 4, requiredSp: 1250,
    freeReward: { kind: 'loot_gear', rarity: 'blue', label: '8部位蓝装随机件', emoji: '💙' },
    eliteReward: { kind: 'gear', itemId: 'gear_eyes_cool', label: '限定：暗影猎魔眼罩', emoji: '🏴‍☠️' },
  },
  {
    tier: 5, requiredSp: 1650,
    freeReward: { kind: 'prop', itemId: 'box_silver', amount: 1, label: '白银装备盲盒 ×1', emoji: '🥈' },
    eliteReward: { kind: 'loot_gear', rarity: 'purple', label: '史诗紫装随机件', emoji: '💜' },
  },
  {
    tier: 6, requiredSp: 2050,
    freeReward: { kind: 'stars', amount: 25, label: '25 战利品星', emoji: '⭐' },
    eliteReward: { kind: 'prop', itemId: 'item_boss_bomb', amount: 2, label: 'BOSS 暴击弹 ×2', emoji: '💣' },
  },
  {
    tier: 7, requiredSp: 2450,
    freeReward: { kind: 'prop', itemId: 'item_fifty', amount: 2, label: '破魔剪刀 ×2', emoji: '✂️' },
    eliteReward: { kind: 'prop', itemId: 'box_silver', amount: 1, label: '白银装备盲盒 ×1', emoji: '🥈' },
  },
  {
    tier: 8, requiredSp: 2850,
    freeReward: { kind: 'treats', amount: 3, label: '圣光精粹 ×3', emoji: '🔮' },
    eliteReward: { kind: 'gear', itemId: 'gear_hat_headset', label: '限定：圣光双翼大头盔', emoji: '🦅' },
  },
  {
    tier: 9, requiredSp: 3250,
    freeReward: { kind: 'prop', itemId: 'box_bronze', amount: 2, label: '青铜探案盲盒 ×2', emoji: '🥉' },
    eliteReward: { kind: 'loot_gear', rarity: 'purple', label: '史诗紫装随机件', emoji: '💜' },
  },
  {
    tier: 10, requiredSp: 3700,
    freeReward: { kind: 'skin', itemId: 'skin_astronaut', label: 'SSR 套装：泰瑞尔大天使套', emoji: '🕊️' },
    eliteReward: { kind: 'prop', itemId: 'box_gold', amount: 1, label: '黄金套装盲盒 ×1', emoji: '🥇' },
  },
  {
    tier: 11, requiredSp: 4100,
    freeReward: { kind: 'stars', amount: 30, label: '30 战利品星', emoji: '⭐' },
    eliteReward: { kind: 'prop', itemId: 'item_double_star', amount: 2, label: '双倍药水 ×2', emoji: '🧪' },
  },
  {
    tier: 12, requiredSp: 4500,
    freeReward: { kind: 'loot_gear', rarity: 'purple', label: '史诗紫装随机件', emoji: '💜' },
    eliteReward: { kind: 'prop', itemId: 'box_silver', amount: 2, label: '白银装备盲盒 ×2', emoji: '🥈' },
  },
  {
    tier: 13, requiredSp: 4900,
    freeReward: { kind: 'prop', itemId: 'item_lucky_clover', amount: 3, label: '守护四叶草 ×3', emoji: '🍀' },
    eliteReward: { kind: 'treats', amount: 4, label: '圣光精粹 ×4', emoji: '🔮' },
  },
  {
    tier: 14, requiredSp: 5300,
    freeReward: { kind: 'prop', itemId: 'box_silver', amount: 1, label: '白银装备盲盒 ×1', emoji: '🥈' },
    eliteReward: { kind: 'prop', itemId: 'box_gold', amount: 1, label: '黄金套装盲盒 ×1', emoji: '🥇' },
  },
  {
    tier: 15, requiredSp: 5750,
    freeReward: { kind: 'gear', itemId: 'gear_tool_lightsaber', label: '传说神兵：碧蓝怒火神剑', emoji: '⚔️' },
    eliteReward: { kind: 'loot_gear', rarity: 'orange', label: '暗金极品橙装 ×1', emoji: '🧡' },
  },
  {
    tier: 16, requiredSp: 6150,
    freeReward: { kind: 'stars', amount: 35, label: '35 战利品星', emoji: '⭐' },
    eliteReward: { kind: 'prop', itemId: 'item_scanner', amount: 3, label: '透视扫描仪 ×3', emoji: '🔦' },
  },
  {
    tier: 17, requiredSp: 6550,
    freeReward: { kind: 'treats', amount: 4, label: '圣光精粹 ×4', emoji: '🔮' },
    eliteReward: { kind: 'gear', itemId: 'gear_cape_flame', label: '史诗战袍：地狱火魔王披风', emoji: '🔥' },
  },
  {
    tier: 18, requiredSp: 6950,
    freeReward: { kind: 'prop', itemId: 'box_silver', amount: 2, label: '白银装备盲盒 ×2', emoji: '🥈' },
    eliteReward: { kind: 'prop', itemId: 'box_gold', amount: 1, label: '黄金套装盲盒 ×1', emoji: '🥇' },
  },
  {
    tier: 19, requiredSp: 7350,
    freeReward: { kind: 'loot_gear', rarity: 'purple', label: '史诗紫装随机件', emoji: '💜' },
    eliteReward: { kind: 'prop', itemId: 'item_boss_bomb', amount: 3, label: 'BOSS 暴击弹 ×3', emoji: '💣' },
  },
  {
    tier: 20, requiredSp: 7800,
    freeReward: { kind: 'prop', itemId: 'box_gold', amount: 1, label: '黄金套装盲盒 ×1', emoji: '🥇' },
    eliteReward: { kind: 'skin', itemId: 'skin_dragon', label: 'SSR 套装：狱火屠龙圣骑套', emoji: '🐉' },
  },
  {
    tier: 21, requiredSp: 8200,
    freeReward: { kind: 'stars', amount: 45, label: '45 战利品星', emoji: '⭐' },
    eliteReward: { kind: 'loot_gear', rarity: 'orange', label: '暗金极品橙装 ×1', emoji: '🧡' },
  },
  {
    tier: 22, requiredSp: 8600,
    freeReward: { kind: 'prop', itemId: 'item_double_star', amount: 3, label: '双倍药水 ×3', emoji: '🧪' },
    eliteReward: { kind: 'prop', itemId: 'box_gold', amount: 1, label: '黄金套装盲盒 ×1', emoji: '🥇' },
  },
  {
    tier: 23, requiredSp: 9000,
    freeReward: { kind: 'treats', amount: 5, label: '圣光精粹 ×5', emoji: '🔮' },
    eliteReward: { kind: 'gear', itemId: 'gear_hat_mecha', label: '太古战盔：泰瑞尔圣光面甲', emoji: '🌟' },
  },
  {
    tier: 24, requiredSp: 9400,
    freeReward: { kind: 'prop', itemId: 'box_gold', amount: 1, label: '黄金套装盲盒 ×1', emoji: '🥇' },
    eliteReward: { kind: 'prop', itemId: 'box_mythic', amount: 1, label: '传说神话盲盒 ×1', emoji: '🌌' },
  },
  {
    tier: 25, requiredSp: 9850,
    freeReward: { kind: 'loot_gear', rarity: 'orange', label: '暗金极品橙装 ×1', emoji: '🧡' },
    eliteReward: { kind: 'gear', itemId: 'gear_badge_diamond', label: '太古圣盾：暴风之盾', emoji: '💎' },
  },
  {
    tier: 26, requiredSp: 10250,
    freeReward: { kind: 'stars', amount: 60, label: '60 战利品星', emoji: '⭐' },
    eliteReward: { kind: 'prop', itemId: 'box_gold', amount: 2, label: '黄金套装盲盒 ×2', emoji: '🥇' },
  },
  {
    tier: 27, requiredSp: 10650,
    freeReward: { kind: 'prop', itemId: 'box_gold', amount: 1, label: '黄金套装盲盒 ×1', emoji: '🥇' },
    eliteReward: { kind: 'loot_gear', rarity: 'orange', label: '暗金极品橙装 ×1', emoji: '🧡' },
  },
  {
    tier: 28, requiredSp: 11100,
    freeReward: { kind: 'prop', itemId: 'box_mythic', amount: 1, label: '传说神话盲盒 ×1', emoji: '🌌' },
    eliteReward: { kind: 'prop', itemId: 'box_mythic', amount: 1, label: '传说神话盲盒 ×1', emoji: '🌌' },
  },
  {
    tier: 29, requiredSp: 11550,
    freeReward: { kind: 'loot_gear', rarity: 'mythic', label: '太古神话神装 ×1', emoji: '🌌' },
    eliteReward: { kind: 'stars', amount: 120, label: '120 战利品星', emoji: '⭐' },
  },
  {
    tier: 30, requiredSp: 12000,
    freeReward: { kind: 'prop', itemId: 'box_mythic', amount: 2, label: '传说神话盲盒 ×2', emoji: '🌌' },
    eliteReward: { kind: 'skin', itemId: 'skin_mecha', label: '满月终极神话：太古星穹圣帝套', emoji: '🌌' },
  },
];

// ================= 每日赛季悬赏任务（共 200 SP/天，配合 200 SP/天刷题上限 = 每日最多 400 SP → 30天满级！） =================
export interface DailyQuestDef {
  id: string;
  title: string;
  emoji: string;
  target: number;
  rewardSp: number;
  rewardStars: number;
  getCurrent: (p: DailyQuestProgress) => number;
}

export const DAILY_SEASON_QUESTS: DailyQuestDef[] = [
  {
    id: 'dq_any_3',
    title: '今日斩杀 3 只任意小怪或精英',
    emoji: '⚔️',
    target: 3,
    rewardSp: 35,
    rewardStars: 10,
    getCurrent: (d) => d.casesSolved,
  },
  {
    id: 'dq_eng_2',
    title: '完成 2 道英语语法讨伐',
    emoji: '🇬🇧',
    target: 2,
    rewardSp: 35,
    rewardStars: 8,
    getCurrent: (d) => d.englishSolved,
  },
  {
    id: 'dq_math_2',
    title: '完成 2 道数学逻辑讨伐',
    emoji: '🧮',
    target: 2,
    rewardSp: 35,
    rewardStars: 8,
    getCurrent: (d) => d.mathSolved,
  },
  {
    id: 'dq_pvp_or_clue',
    title: '赢得 1 场现场 PK 或找齐 2 题全部线索',
    emoji: '🏆',
    target: 1,
    rewardSp: 45,
    rewardStars: 12,
    getCurrent: (d) => (d.pvpWins || 0) + (d.cluesAllFound >= 2 ? 1 : 0),
  },
  {
    id: 'dq_exam_1',
    title: '完成 1 套完整试炼卷或击败 1 位世界 Boss',
    emoji: '📜',
    target: 1,
    rewardSp: 50,
    rewardStars: 15,
    getCurrent: (d) => d.examsDone + d.bossHits,
  },
];

export function getSeasonTierInfo(sp: number) {
  let currentTier = 0;
  let nextTier = SEASON_TIERS[0];
  for (let i = 0; i < SEASON_TIERS.length; i++) {
    if (sp >= SEASON_TIERS[i].requiredSp) {
      currentTier = SEASON_TIERS[i].tier;
      nextTier = SEASON_TIERS[i + 1] || SEASON_TIERS[i];
    }
  }
  const prevSp = currentTier === 0 ? 0 : SEASON_TIERS[currentTier - 1].requiredSp;
  const maxReached = currentTier === SEASON_TIERS.length;
  const pct = maxReached
    ? 100
    : Math.min(100, Math.max(0, Math.round(((sp - prevSp) / (nextTier.requiredSp - prevSp)) * 100)));
  return { currentTier, nextTier, pct, maxReached, totalTiers: SEASON_TIERS.length };
}

export function getTotalBoxesInInventory(inv: Partial<Record<PropItemId, number>> | undefined): number {
  if (!inv) return 0;
  return (inv.box_bronze || 0) + (inv.box_silver || 0) + (inv.box_gold || 0) + (inv.box_mythic || 0) + (inv.item_mystery_box || 0);
}
