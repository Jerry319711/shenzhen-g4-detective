import { EquipmentItem, LearnerProfile, SkinId } from '../types';
import { computeHeroPower } from './lootData';

export interface VirtualPaladin {
  id: string;
  name: string;
  region: string;
  flag: string;
  skinId: SkinId;
  equippedGear: Partial<Record<EquipmentItem['slot'], string>>;
  rating: number;
  power: number;
  totalStars: number;
  wins: number;
  losses: number;
  accuracy: number;     // 0.48 ~ 0.92 模拟答题正确率
  avgAnswerSec: number; // 3.5 ~ 10.5 秒
  title: string;
  taunt: string;
}

export interface LeaderboardRow {
  id: string;
  rank: number;
  name: string;
  region: string;
  flag: string;
  skinId: SkinId;
  equippedGear: Partial<Record<EquipmentItem['slot'], string>>;
  rating: number;
  power: number;
  totalStars: number;
  wins: number;
  losses: number;
  winRate: number;
  title: string;
  isPlayer?: boolean;
  rivalRef?: VirtualPaladin;
}

export function getPvpRankTier(rating: number): { title: string; badge: string; color: string } {
  if (rating >= 2100) return { title: '太古巅峰圣帝', badge: '🌌', color: '#22D3EE' };
  if (rating >= 1800) return { title: '暗金传奇王者', badge: '👑', color: '#FB923C' };
  if (rating >= 1550) return { title: '钻石审判领主', badge: '💎', color: '#A855F7' };
  if (rating >= 1300) return { title: '黄金十字军', badge: '🥇', color: '#FACC15' };
  if (rating >= 1100) return { title: '白银猎魔骑士', badge: '🥈', color: '#93C5FD' };
  return { title: '青铜见习圣徒', badge: '🥉', color: '#FDBA74' };
}

// 35 名覆盖全球与深圳本地的虚拟四年级圣骑士对手
export const GLOBAL_VIRTUAL_PALADINS: VirtualPaladin[] = [
  {
    id: 'vp_01', name: 'Aether_Leo', region: '瑞士 · 苏黎世', flag: '🇨🇭',
    skinId: 'skin_mecha', equippedGear: { hat: 'gear_hat_mecha', tool: 'gear_tool_lightsaber', badge: 'gear_badge_diamond', cape: 'gear_cape_flame' },
    rating: 2380, power: 3420, totalStars: 5200, wins: 142, losses: 19, accuracy: 0.91, avgAnswerSec: 4.5,
    title: '世界第 1 圣帝', taunt: '敢挑战全球榜首吗？我的数学逻辑零失误！',
  },
  {
    id: 'vp_02', name: '南山小剑圣', region: '中国 · 深圳南山', flag: '🇨🇳',
    skinId: 'skin_gold_king', equippedGear: { hat: 'gear_hat_crown', tool: 'gear_tool_gold', badge: 'gear_badge_diamond', cape: 'gear_cape_flame' },
    rating: 2260, power: 3180, totalStars: 4750, wins: 128, losses: 24, accuracy: 0.88, avgAnswerSec: 4.8,
    title: '深圳湾区冠军', taunt: '同城四年级巅峰对决！来比比谁的审题更细心！',
  },
  {
    id: 'vp_03', name: 'Sakura_Knight', region: '日本 · 东京', flag: '🇯🇵',
    skinId: 'skin_astronaut', equippedGear: { hat: 'gear_hat_headset', tool: 'gear_tool_lightsaber', badge: 'gear_badge_clover', cape: 'gear_cape_star' },
    rating: 2140, power: 2940, totalStars: 4320, wins: 115, losses: 26, accuracy: 0.86, avgAnswerSec: 5.0,
    title: '正义大天使', taunt: '英语三单和介词是我的必杀技，接招吧！',
  },
  {
    id: 'vp_04', name: 'Storm_Lucas', region: '美国 · 纽约', flag: '🇺🇸',
    skinId: 'skin_dragon', equippedGear: { hat: 'gear_hat_crown', tool: 'gear_tool_gold', badge: 'gear_badge_diamond', cape: 'gear_cape_flame' },
    rating: 2050, power: 2790, totalStars: 3980, wins: 103, losses: 29, accuracy: 0.85, avgAnswerSec: 5.2,
    title: '狱火屠龙者', taunt: '我的末日使者巨剑可不留情，准备好了吗？',
  },
  {
    id: 'vp_05', name: '福田奥数王', region: '中国 · 深圳福田', flag: '🇨🇳',
    skinId: 'skin_mecha', equippedGear: { hat: 'gear_hat_mecha', tool: 'gear_tool_wand', badge: 'gear_badge_diamond' },
    rating: 1960, power: 2610, totalStars: 3650, wins: 96, losses: 28, accuracy: 0.84, avgAnswerSec: 5.3,
    title: '福田逻辑之王', taunt: '线段图与分配律我已经练到炉火纯青！',
  },
  {
    id: 'vp_06', name: 'Merlion_Kai', region: '新加坡', flag: '🇸🇬',
    skinId: 'skin_gold_king', equippedGear: { hat: 'gear_hat_headset', tool: 'gear_tool_lightsaber', badge: 'gear_badge_clover' },
    rating: 1890, power: 2450, totalStars: 3400, wins: 89, losses: 27, accuracy: 0.83, avgAnswerSec: 5.5,
    title: '狮城双语圣骑', taunt: '英数双修才是真正的大领主！',
  },
  {
    id: 'vp_07', name: 'Thames_Arthur', region: '英国 · 伦敦', flag: '🇬🇧',
    skinId: 'skin_astronaut', equippedGear: { hat: 'gear_hat_crown', tool: 'gear_tool_lightsaber', badge: 'gear_badge_clover' },
    rating: 1820, power: 2310, totalStars: 3120, wins: 82, losses: 29, accuracy: 0.82, avgAnswerSec: 5.6,
    title: '皇家骑士团长', taunt: '牛津英语语法对我来说小菜一碟！',
  },
  {
    id: 'vp_08', name: '魔都闪电侠', region: '中国 · 上海', flag: '🇨🇳',
    skinId: 'skin_ninja', equippedGear: { hat: 'gear_hat_wizard', tool: 'gear_tool_gold', badge: 'gear_badge_diamond' },
    rating: 1760, power: 2180, totalStars: 2890, wins: 77, losses: 28, accuracy: 0.80, avgAnswerSec: 5.4,
    title: '暗影瞬杀者', taunt: '看谁手速更快、准确率更高！',
  },
  {
    id: 'vp_09', name: 'HanRiver_Min', region: '韩国 · 首尔', flag: '🇰🇷',
    skinId: 'skin_wizard', equippedGear: { hat: 'gear_hat_wizard', tool: 'gear_tool_wand', badge: 'gear_badge_clover' },
    rating: 1690, power: 2040, totalStars: 2650, wins: 71, losses: 30, accuracy: 0.79, avgAnswerSec: 5.8,
    title: '秘法雷霆骑士', taunt: '奥术魔法阵已展开，我们来场公平对决！',
  },
  {
    id: 'vp_10', name: '香江圣光骑', region: '中国 · 香港', flag: '🇭🇰',
    skinId: 'skin_gold_king', equippedGear: { hat: 'gear_hat_classic', tool: 'gear_tool_lightsaber', badge: 'gear_badge_clover' },
    rating: 1630, power: 1920, totalStars: 2420, wins: 66, losses: 29, accuracy: 0.78, avgAnswerSec: 5.9,
    title: '维港守望者', taunt: '大湾区圣骑士切磋，请多多指教！',
  },
  {
    id: 'vp_11', name: 'Maple_Noah', region: '加拿大 · 多伦多', flag: '🇨🇦',
    skinId: 'skin_ice', equippedGear: { hat: 'gear_hat_headset', tool: 'gear_tool_lightsaber' },
    rating: 1570, power: 1790, totalStars: 2180, wins: 60, losses: 28, accuracy: 0.77, avgAnswerSec: 6.1,
    title: '凛冬冰霜骑士', taunt: '极寒冷静思考，绝不踩审题坑！',
  },
  {
    id: 'vp_12', name: '宝安暴风盾', region: '中国 · 深圳宝安', flag: '🇨🇳',
    skinId: 'skin_dragon', equippedGear: { hat: 'gear_hat_classic', tool: 'gear_tool_wand', badge: 'gear_badge_diamond' },
    rating: 1510, power: 1670, totalStars: 1960, wins: 55, losses: 27, accuracy: 0.76, avgAnswerSec: 6.2,
    title: '不破圣盾领主', taunt: '来试试能不能击穿我的暴风之盾！',
  },
  {
    id: 'vp_13', name: 'Seine_Chloe', region: '法国 · 巴黎', flag: '🇫🇷',
    skinId: 'skin_wizard', equippedGear: { hat: 'gear_hat_wizard', tool: 'gear_tool_wand' },
    rating: 1460, power: 1560, totalStars: 1780, wins: 51, losses: 28, accuracy: 0.75, avgAnswerSec: 6.4,
    title: '秘法星辰骑士', taunt: '优雅地画个线段图，难题迎刃而解！',
  },
  {
    id: 'vp_14', name: 'Sydney_Max', region: '澳大利亚 · 悉尼', flag: '🇦🇺',
    skinId: 'skin_astronaut', equippedGear: { hat: 'gear_hat_classic', tool: 'gear_tool_gold' },
    rating: 1410, power: 1450, totalStars: 1620, wins: 47, losses: 27, accuracy: 0.74, avgAnswerSec: 6.5,
    title: '南半球圣骑', taunt: '阳光海岸圣骑士向你发起友好挑战！',
  },
  {
    id: 'vp_15', name: '帝都小军帽', region: '中国 · 北京', flag: '🇨🇳',
    skinId: 'skin_ninja', equippedGear: { hat: 'gear_hat_classic', tool: 'gear_tool_gold', badge: 'gear_badge_clover' },
    rating: 1360, power: 1350, totalStars: 1480, wins: 43, losses: 26, accuracy: 0.73, avgAnswerSec: 6.6,
    title: '谐角冠持有者', taunt: '我刚在试炼卷爆了橙装，来切磋一把！',
  },
  {
    id: 'vp_16', name: 'Berlin_Felix', region: '德国 · 柏林', flag: '🇩🇪',
    skinId: 'skin_classic', equippedGear: { hat: 'gear_hat_headset', tool: 'gear_tool_wand' },
    rating: 1310, power: 1260, totalStars: 1340, wins: 39, losses: 25, accuracy: 0.72, avgAnswerSec: 6.8,
    title: '严谨十字军', taunt: '每一步计算都要严丝合缝！',
  },
  {
    id: 'vp_17', name: '龙华小火龙', region: '中国 · 深圳龙华', flag: '🇨🇳',
    skinId: 'skin_dragon', equippedGear: { tool: 'gear_tool_gold', cape: 'gear_cape_flame' },
    rating: 1265, power: 1180, totalStars: 1210, wins: 36, losses: 25, accuracy: 0.70, avgAnswerSec: 6.9,
    title: '烈焰十字军', taunt: '深圳四年级同学互助 PK，冲呀！',
  },
  {
    id: 'vp_18', name: 'Nordic_Freya', region: '瑞典 · 斯德哥尔摩', flag: '🇸🇪',
    skinId: 'skin_ice', equippedGear: { hat: 'gear_hat_wizard', badge: 'gear_badge_clover' },
    rating: 1220, power: 1110, totalStars: 1090, wins: 33, losses: 24, accuracy: 0.69, avgAnswerSec: 7.0,
    title: '北欧霜雪骑', taunt: '冰雪之下藏着清晰的逻辑！',
  },
  {
    id: 'vp_19', name: '羊城圣骑士', region: '中国 · 广州', flag: '🇨🇳',
    skinId: 'skin_classic', equippedGear: { hat: 'gear_hat_classic', tool: 'gear_tool_wand' },
    rating: 1180, power: 1040, totalStars: 980, wins: 30, losses: 23, accuracy: 0.68, avgAnswerSec: 7.2,
    title: '珠江审判官', taunt: '广深圣骑士联手刷本，先 PK 一局热热身！',
  },
  {
    id: 'vp_20', name: 'Rio_Matheus', region: '巴西 · 里约', flag: '🇧🇷',
    skinId: 'skin_ninja', equippedGear: { tool: 'gear_tool_gold' },
    rating: 1140, power: 970, totalStars: 880, wins: 27, losses: 22, accuracy: 0.66, avgAnswerSec: 7.3,
    title: '狂欢猎魔人', taunt: '踢完足球来打一场四年级智慧 PK！',
  },
  {
    id: 'vp_21', name: '杭州西湖剑', region: '中国 · 杭州', flag: '🇨🇳',
    skinId: 'skin_wizard', equippedGear: { hat: 'gear_hat_wizard' },
    rating: 1105, power: 910, totalStars: 790, wins: 25, losses: 22, accuracy: 0.65, avgAnswerSec: 7.5,
    title: '江南圣殿骑', taunt: '细心找关键词就是我获胜的秘密！',
  },
  {
    id: 'vp_22', name: 'Madrid_Diego', region: '西班牙 · 马德里', flag: '🇪🇸',
    skinId: 'skin_classic', equippedGear: { badge: 'gear_badge_clover' },
    rating: 1070, power: 850, totalStars: 710, wins: 22, losses: 21, accuracy: 0.64, avgAnswerSec: 7.7,
    title: '斗牛圣骑士', taunt: '勇敢迎接每一道难题，绝不退缩！',
  },
  {
    id: 'vp_23', name: '罗湖小神盾', region: '中国 · 深圳罗湖', flag: '🇨🇳',
    skinId: 'skin_ice', equippedGear: { hat: 'gear_hat_classic' },
    rating: 1040, power: 790, totalStars: 630, wins: 20, losses: 20, accuracy: 0.62, avgAnswerSec: 7.8,
    title: '白银新星', taunt: '我和你差不多段位，来一场势均力敌的 PK 吧！',
  },
  {
    id: 'vp_24', name: 'Auckland_Mia', region: '新西兰 · 奥克兰', flag: '🇳🇿',
    skinId: 'skin_classic', equippedGear: { cape: 'gear_cape_star' },
    rating: 1015, power: 740, totalStars: 560, wins: 18, losses: 19, accuracy: 0.61, avgAnswerSec: 8.0,
    title: '白云之乡骑士', taunt: '一起冲上全球前 20 名吧！',
  },
  {
    id: 'vp_25', name: '成都熊猫骑', region: '中国 · 成都', flag: '🇨🇳',
    skinId: 'skin_classic', equippedGear: { tool: 'gear_magnifier_basic' },
    rating: 990, power: 690, totalStars: 490, wins: 16, losses: 18, accuracy: 0.59, avgAnswerSec: 8.2,
    title: '巴蜀见习骑', taunt: '慢悠悠也能把题做对，来比比！',
  },
  {
    id: 'vp_26', name: 'Roma_Marco', region: '意大利 · 罗马', flag: '🇮🇹',
    skinId: 'skin_classic', equippedGear: { tool: 'gear_magnifier_basic' },
    rating: 965, power: 640, totalStars: 430, wins: 14, losses: 17, accuracy: 0.58, avgAnswerSec: 8.4,
    title: '古罗马角斗士', taunt: '竞技场见真章，祝你好运！',
  },
  {
    id: 'vp_27', name: '金陵圣光徒', region: '中国 · 南京', flag: '🇨🇳',
    skinId: 'skin_ice', equippedGear: {},
    rating: 940, power: 590, totalStars: 360, wins: 12, losses: 16, accuracy: 0.56, avgAnswerSec: 8.6,
    title: '青铜破魔者', taunt: '我还在努力攒紫装，一起加油！',
  },
  {
    id: 'vp_28', name: 'Dubai_Zayd', region: '阿联酋 · 迪拜', flag: '🇦🇪',
    skinId: 'skin_classic', equippedGear: {},
    rating: 920, power: 545, totalStars: 300, wins: 11, losses: 16, accuracy: 0.55, avgAnswerSec: 8.8,
    title: '沙漠圣殿徒', taunt: '正在向白银段位冲刺，来切磋吧！',
  },
  {
    id: 'vp_29', name: '盐田海风骑', region: '中国 · 深圳盐田', flag: '🇨🇳',
    skinId: 'skin_classic', equippedGear: {},
    rating: 900, power: 500, totalStars: 240, wins: 9, losses: 15, accuracy: 0.53, avgAnswerSec: 9.0,
    title: '海滨见习骑', taunt: '刚领完初始 8 件蓝装，请手下留情！',
  },
  {
    id: 'vp_30', name: 'Bangkok_Pim', region: '泰国 · 曼谷', flag: '🇹🇭',
    skinId: 'skin_classic', equippedGear: {},
    rating: 880, power: 460, totalStars: 185, wins: 8, losses: 15, accuracy: 0.52, avgAnswerSec: 9.2,
    title: '湄南新兵', taunt: '今天也要认真读题不粗心！',
  },
  {
    id: 'vp_31', name: '武汉樱花盾', region: '中国 · 武汉', flag: '🇨🇳',
    skinId: 'skin_classic', equippedGear: {},
    rating: 860, power: 420, totalStars: 135, wins: 6, losses: 14, accuracy: 0.50, avgAnswerSec: 9.5,
    title: '见习守卫', taunt: '新手切磋，赢了我就能涨胜率哦！',
  },
  {
    id: 'vp_32', name: 'Athens_Nikos', region: '希腊 · 雅典', flag: '🇬🇷',
    skinId: 'skin_classic', equippedGear: {},
    rating: 840, power: 380, totalStars: 90, wins: 5, losses: 13, accuracy: 0.48, avgAnswerSec: 9.8,
    title: '奥林匹亚学徒', taunt: '第一场 PK 最适合找我练手啦！',
  },
];

export type LeaderboardKind = 'rating' | 'power' | 'stars';

/**
 * 构建包含真实玩家在内的全球虚拟排行榜
 */
export function buildGlobalLeaderboard(
  profile: LearnerProfile,
  kind: LeaderboardKind
): { rows: LeaderboardRow[]; playerRow: LeaderboardRow; beatPct: number } {
  const playerPower = computeHeroPower(profile);
  const pvp = profile.pvp || { rating: 1000, wins: 0, losses: 0, streak: 0, bestStreak: 0, history: [] };
  const playerTotal = pvp.wins + pvp.losses;
  const playerWinRate = playerTotal > 0 ? Math.round((pvp.wins / playerTotal) * 100) : 0;
  const playerTier = getPvpRankTier(pvp.rating);

  const all: Omit<LeaderboardRow, 'rank'>[] = [
    ...GLOBAL_VIRTUAL_PALADINS.map((vp) => ({
      id: vp.id,
      name: vp.name,
      region: vp.region,
      flag: vp.flag,
      skinId: vp.skinId,
      equippedGear: vp.equippedGear,
      rating: vp.rating,
      power: vp.power,
      totalStars: vp.totalStars,
      wins: vp.wins,
      losses: vp.losses,
      winRate: Math.round((vp.wins / Math.max(1, vp.wins + vp.losses)) * 100),
      title: vp.title,
      rivalRef: vp,
    })),
    {
      id: '__player__',
      name: `${profile.nickname}（我）`,
      region: '中国 · 深圳',
      flag: '🇨🇳',
      skinId: profile.equippedSkinId,
      equippedGear: profile.equippedGear,
      rating: pvp.rating,
      power: playerPower,
      totalStars: profile.totalStarsEarned,
      wins: pvp.wins,
      losses: pvp.losses,
      winRate: playerWinRate,
      title: playerTier.title,
      isPlayer: true,
    },
  ];

  all.sort((a, b) => {
    if (kind === 'rating') return b.rating - a.rating || b.power - a.power;
    if (kind === 'power') return b.power - a.power || b.rating - a.rating;
    return b.totalStars - a.totalStars || b.rating - a.rating;
  });

  const rows: LeaderboardRow[] = all.map((r, i) => ({ ...r, rank: i + 1 }));
  const playerRow = rows.find((r) => r.isPlayer)!;
  const beatPct = Math.max(1, Math.min(99, Math.round(((rows.length - playerRow.rank) / Math.max(1, rows.length - 1)) * 100)));

  return { rows, playerRow, beatPct };
}

/**
 * 为玩家智能匹配实力相近的虚拟对手（同段位上下浮动 ±140 分，越打越强！）
 */
export function matchVirtualOpponent(playerRating: number): VirtualPaladin {
  const near = GLOBAL_VIRTUAL_PALADINS.filter(
    (vp) => Math.abs(vp.rating - playerRating) <= 160
  );
  const pool = near.length > 0 ? near : GLOBAL_VIRTUAL_PALADINS.slice(-8);
  return pool[Math.floor(Math.random() * pool.length)];
}
