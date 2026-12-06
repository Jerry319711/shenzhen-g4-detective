import { DailyQuestProgress, PropItemDef, PropItemId, SeasonReward, SeasonTier, SkinDef } from '../types';

// ================= 暗黑4 原版 90 级长线赛季通行证防速通参数 =================
export const DAILY_GRIND_SP_CAP = 200; // 每天自由刷题 / 试炼卷 / BOSS / PK 最多计入 200 SP
export const ELITE_PASS_UNLOCK_STARS = 1800; // 累计 1800⭐ 或 击败全部 6 位世界 BOSS 或 赢得 25 场硬核 PK 免费激活精英暗金轨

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
    passTierHint: 'S1 暗黑90级通行证 20 级（免费轨）限定解锁',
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
    passTierHint: 'S1 暗黑90级通行证 50 级（精英暗金轨）限定解锁',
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
    passTierHint: 'S1 暗黑90级通行证 90 级（满级终极神话套装）',
    emoji: '🌌',
    description: '太古神话级全身神甲！量子蓝晶核心 + 星穹能量翼 + 双层太古符文圣环！',
    accentColor: '#06B6D4',
  },
];

// ================= 4 大梯度暗黑盲盒抽卡池 =================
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
    cost: 50,
    rarity: 'R',
    tagline: '日常过渡盲盒！刷怪与做题即可积攒星星拆开！',
    oddsText: '蓝装 35% / 紫装 2% / 0% 橙装 · 其余为实用道具/圣光精粹 + 1~2 枚碎片',
    bgGradient: 'linear-gradient(135deg, #FFF7ED, #FFEDD5)',
    borderColor: '#FB923C',
  },
  {
    id: 'box_silver',
    name: '白银装备盲盒',
    emoji: '🥈',
    cost: 120,
    rarity: 'SR',
    tagline: '稳健过渡装备盒！专出 8 部位蓝/紫装与双倍星药水！',
    oddsText: '必出 8 部位装备（蓝 75% / 紫 25% / 0% 橙装）· 必掉 2~4 枚碎片',
    bgGradient: 'linear-gradient(135deg, #F1F5F9, #DBEAFE)',
    borderColor: '#3B82F6',
  },
  {
    id: 'box_gold',
    name: '黄金套装盲盒',
    emoji: '🥇',
    cost: 260,
    rarity: 'SSR',
    tagline: '高阶装备盒！保底出紫装或全身皮肤，极珍稀几率爆暗金橙装！',
    oddsText: '86.5% 史诗紫装 · 10% 全身套装 · 仅 3.5% 珍稀橙装 · 必掉 5~8 枚碎片',
    bgGradient: 'linear-gradient(135deg, #FEF9C3, #FDE68A)',
    borderColor: '#F59E0B',
  },
  {
    id: 'box_mythic',
    name: '传说神话盲盒',
    emoji: '🌌',
    cost: 480,
    rarity: 'MYTHIC',
    tagline: '终极珍藏大盲盒！高爆史诗紫装与海量碎片，难得一遇橙装/太古神装！',
    oddsText: '77.1% 史诗紫装 · 12% 稀有套装 · 9% 橙装 · 1.5% 太古 · 0.4% 极稀有神话暗金 · 10~15 枚碎片',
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

// ================= 暗黑4 原版 90 级长线双轨通行证（总计 36,000 SP，每日最多 400 SP → 约 90 天满级！） =================
const SPECIAL_FREE_REWARDS: Record<number, SeasonReward> = {
  10: { kind: 'loot_gear', rarity: 'purple', label: '史诗紫装随机件', emoji: '💜' },
  20: { kind: 'skin', itemId: 'skin_astronaut', label: 'SSR 套装：泰瑞尔大天使套', emoji: '🕊️' },
  30: { kind: 'prop', itemId: 'box_gold', amount: 1, label: '黄金套装盲盒 ×1', emoji: '🥇' },
  40: { kind: 'gear', itemId: 'gear_tool_lightsaber', label: '传说神兵：碧蓝怒火神剑', emoji: '⚔️' },
  50: { kind: 'loot_gear', rarity: 'orange', label: '暗金极品橙装 ×1', emoji: '🧡' },
  60: { kind: 'prop', itemId: 'box_gold', amount: 2, label: '黄金套装盲盒 ×2', emoji: '🥇' },
  70: { kind: 'loot_gear', rarity: 'orange', label: '暗金极品橙装 ×1', emoji: '🧡' },
  80: { kind: 'prop', itemId: 'box_mythic', amount: 1, label: '传说神话盲盒 ×1', emoji: '🌌' },
  85: { kind: 'loot_gear', rarity: 'mythic', label: '太古神话神装 ×1', emoji: '🌌' },
  90: { kind: 'prop', itemId: 'box_mythic', amount: 2, label: '传说神话盲盒 ×2', emoji: '🌌' },
};

const SPECIAL_ELITE_REWARDS: Record<number, SeasonReward> = {
  5: { kind: 'loot_gear', rarity: 'purple', label: '史诗紫装随机件', emoji: '💜' },
  10: { kind: 'gear', itemId: 'gear_eyes_cool', label: '限定：暗影猎魔眼罩', emoji: '🏴‍☠️' },
  15: { kind: 'prop', itemId: 'box_gold', amount: 1, label: '黄金套装盲盒 ×1', emoji: '🥇' },
  20: { kind: 'loot_gear', rarity: 'orange', label: '暗金极品橙装 ×1', emoji: '🧡' },
  25: { kind: 'gear', itemId: 'gear_hat_headset', label: '限定：圣光双翼大头盔', emoji: '🦅' },
  30: { kind: 'prop', itemId: 'box_mythic', amount: 1, label: '传说神话盲盒 ×1', emoji: '🌌' },
  35: { kind: 'loot_gear', rarity: 'orange', label: '暗金极品橙装 ×1', emoji: '🧡' },
  40: { kind: 'gear', itemId: 'gear_cape_flame', label: '史诗战袍：地狱火魔王披风', emoji: '🔥' },
  45: { kind: 'prop', itemId: 'box_mythic', amount: 1, label: '传说神话盲盒 ×1', emoji: '🌌' },
  50: { kind: 'skin', itemId: 'skin_dragon', label: 'SSR 套装：狱火屠龙圣骑套', emoji: '🐉' },
  60: { kind: 'loot_gear', rarity: 'orange', label: '暗金极品橙装 ×1', emoji: '🧡' },
  65: { kind: 'gear', itemId: 'gear_hat_mecha', label: '太古战盔：泰瑞尔圣光面甲', emoji: '🌟' },
  70: { kind: 'prop', itemId: 'box_mythic', amount: 1, label: '传说神话盲盒 ×1', emoji: '🌌' },
  75: { kind: 'gear', itemId: 'gear_badge_diamond', label: '太古圣盾：暴风之盾', emoji: '💎' },
  80: { kind: 'loot_gear', rarity: 'mythic', label: '太古神话神装 ×1', emoji: '🌌' },
  85: { kind: 'prop', itemId: 'box_mythic', amount: 2, label: '传说神话盲盒 ×2', emoji: '🌌' },
  90: { kind: 'skin', itemId: 'skin_mecha', label: '90级终极神话：太古星穹圣帝套', emoji: '🌌' },
};

function buildDiablo90SeasonTiers(): SeasonTier[] {
  const tiers: SeasonTier[] = [];
  for (let tier = 1; tier <= 90; tier++) {
    // 1~90 级总计 36,000 SP（前期 300 SP/级，逐步递增到后期 450 SP/级）
    const requiredSp = tier === 90 ? 36000 : Math.round(tier * 350 + (tier * tier * 50) / 90);

    let freeReward: SeasonReward = SPECIAL_FREE_REWARDS[tier];
    if (!freeReward) {
      const mod = tier % 5;
      if (mod === 1) {
        freeReward =
          tier >= 45
            ? { kind: 'prop', itemId: 'box_silver', amount: 1, label: '白银装备盲盒 ×1', emoji: '🥈' }
            : { kind: 'prop', itemId: 'box_bronze', amount: 1, label: '青铜探案盲盒 ×1', emoji: '🥉' };
      } else if (mod === 2) {
        const starAmt = Math.min(60, 18 + Math.floor(tier / 3) * 2);
        freeReward = { kind: 'stars', amount: starAmt, label: `${starAmt} 战利品星`, emoji: '⭐' };
      } else if (mod === 3) {
        const treatAmt = tier >= 50 ? 4 : tier >= 20 ? 3 : 2;
        freeReward = { kind: 'treats', amount: treatAmt, label: `圣光精粹 ×${treatAmt}`, emoji: '🔮' };
      } else if (mod === 4) {
        freeReward =
          tier >= 40
            ? { kind: 'loot_gear', rarity: 'purple', label: '史诗紫装随机件', emoji: '💜' }
            : { kind: 'loot_gear', rarity: 'blue', label: '8部位蓝装随机件', emoji: '💙' };
      } else {
        freeReward =
          tier >= 55
            ? { kind: 'prop', itemId: 'box_gold', amount: 1, label: '黄金套装盲盒 ×1', emoji: '🥇' }
            : { kind: 'prop', itemId: 'box_silver', amount: 1, label: '白银装备盲盒 ×1', emoji: '🥈' };
      }
    }

    let eliteReward: SeasonReward = SPECIAL_ELITE_REWARDS[tier];
    if (!eliteReward) {
      const mod = tier % 6;
      if (mod === 1) {
        eliteReward =
          tier >= 35
            ? { kind: 'loot_gear', rarity: 'purple', label: '史诗紫装随机件', emoji: '💜' }
            : { kind: 'loot_gear', rarity: 'blue', label: '魔法蓝装随机件', emoji: '💙' };
      } else if (mod === 2) {
        eliteReward = { kind: 'prop', itemId: 'item_scanner', amount: 2, label: '透视扫描仪 ×2', emoji: '🔦' };
      } else if (mod === 3) {
        eliteReward = { kind: 'prop', itemId: 'box_silver', amount: 1, label: '白银装备盲盒 ×1', emoji: '🥈' };
      } else if (mod === 4) {
        eliteReward = { kind: 'prop', itemId: 'item_double_star', amount: 2, label: '双倍药水 ×2', emoji: '🧪' };
      } else if (mod === 5) {
        eliteReward = { kind: 'prop', itemId: 'item_boss_bomb', amount: 2, label: 'BOSS 暴击弹 ×2', emoji: '💣' };
      } else {
        eliteReward =
          tier >= 42
            ? { kind: 'prop', itemId: 'box_gold', amount: 1, label: '黄金套装盲盒 ×1', emoji: '🥇' }
            : { kind: 'prop', itemId: 'item_lucky_clover', amount: 3, label: '守护四叶草 ×3', emoji: '🍀' };
      }
    }

    tiers.push({ tier, requiredSp, freeReward, eliteReward });
  }
  return tiers;
}

export const SEASON_TIERS: SeasonTier[] = buildDiablo90SeasonTiers();

// ================= 每日赛季悬赏任务（共 200 SP/天，配合 200 SP/天刷题上限 = 每日最多 400 SP → 90天满级！） =================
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
