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
  accuracy: number;     // 0.50 ~ 0.93 模拟高难 PK 答题正确率
  avgAnswerSec: number; // 8 ~ 24 秒（适配 35s 高难题深度思考节奏）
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
  if (rating >= 2300) return { title: '太古巅峰圣帝', badge: '🌌', color: '#22D3EE' };
  if (rating >= 1950) return { title: '暗金传奇王者', badge: '👑', color: '#FB923C' };
  if (rating >= 1650) return { title: '钻石审判领主', badge: '💎', color: '#A855F7' };
  if (rating >= 1350) return { title: '黄金十字军', badge: '🥇', color: '#FACC15' };
  if (rating >= 1100) return { title: '白银猎魔骑士', badge: '🥈', color: '#93C5FD' };
  return { title: '青铜见习圣徒', badge: '🥉', color: '#FDBA74' };
}

// 精选前 12 名殿堂级全球高手
const TOP_FLAGSHIP_PALADINS: VirtualPaladin[] = [
  {
    id: 'vp_001', name: 'Aether_Leo', region: '瑞士 · 苏黎世', flag: '🇨🇭',
    skinId: 'skin_mecha', equippedGear: { hat: 'gear_hat_mecha', tool: 'gear_tool_lightsaber', badge: 'gear_badge_diamond', cape: 'gear_cape_flame' },
    rating: 2680, power: 3820, totalStars: 6200, wins: 186, losses: 21, accuracy: 0.92, avgAnswerSec: 9.5,
    title: '世界第 1 圣帝', taunt: '12 题硬核压轴大对决，敢挑战全球榜首吗？',
  },
  {
    id: 'vp_002', name: '南山小剑圣', region: '中国 · 深圳南山', flag: '🇨🇳',
    skinId: 'skin_gold_king', equippedGear: { hat: 'gear_hat_crown', tool: 'gear_tool_gold', badge: 'gear_badge_diamond', cape: 'gear_cape_flame' },
    rating: 2590, power: 3640, totalStars: 5850, wins: 172, losses: 25, accuracy: 0.90, avgAnswerSec: 10.2,
    title: '深圳湾区冠军', taunt: '同城四年级巅峰长盘赛，比比谁压轴题更稳！',
  },
  {
    id: 'vp_003', name: 'Sakura_Knight', region: '日本 · 东京', flag: '🇯🇵',
    skinId: 'skin_astronaut', equippedGear: { hat: 'gear_hat_headset', tool: 'gear_tool_lightsaber', badge: 'gear_badge_clover', cape: 'gear_cape_star' },
    rating: 2510, power: 3490, totalStars: 5420, wins: 160, losses: 28, accuracy: 0.89, avgAnswerSec: 10.6,
    title: '正义大天使', taunt: '英语长句改错和时态陷阱，一招都别想骗过我！',
  },
  {
    id: 'vp_004', name: 'Storm_Lucas', region: '美国 · 纽约', flag: '🇺🇸',
    skinId: 'skin_dragon', equippedGear: { hat: 'gear_hat_crown', tool: 'gear_tool_gold', badge: 'gear_badge_diamond', cape: 'gear_cape_flame' },
    rating: 2440, power: 3350, totalStars: 5100, wins: 149, losses: 30, accuracy: 0.88, avgAnswerSec: 11.0,
    title: '狱火屠龙者', taunt: '准备打满 12 回合高难压轴吗？来战！',
  },
  {
    id: 'vp_005', name: '福田奥数王', region: '中国 · 深圳福田', flag: '🇨🇳',
    skinId: 'skin_mecha', equippedGear: { hat: 'gear_hat_mecha', tool: 'gear_tool_wand', badge: 'gear_badge_diamond' },
    rating: 2375, power: 3210, totalStars: 4860, wins: 141, losses: 31, accuracy: 0.87, avgAnswerSec: 11.4,
    title: '福田逻辑之王', taunt: '盈亏、追及、倒扣分鸡兔同笼我全都能秒杀！',
  },
  {
    id: 'vp_006', name: 'Merlion_Kai', region: '新加坡', flag: '🇸🇬',
    skinId: 'skin_gold_king', equippedGear: { hat: 'gear_hat_headset', tool: 'gear_tool_lightsaber', badge: 'gear_badge_clover' },
    rating: 2310, power: 3090, totalStars: 4620, wins: 134, losses: 32, accuracy: 0.86, avgAnswerSec: 11.8,
    title: '狮城双语圣骑', taunt: '英数双修才是真正的全球十强！',
  },
  {
    id: 'vp_007', name: 'Thames_Arthur', region: '英国 · 伦敦', flag: '🇬🇧',
    skinId: 'skin_astronaut', equippedGear: { hat: 'gear_hat_crown', tool: 'gear_tool_lightsaber', badge: 'gear_badge_clover' },
    rating: 2255, power: 2980, totalStars: 4380, wins: 127, losses: 33, accuracy: 0.85, avgAnswerSec: 12.1,
    title: '皇家骑士团长', taunt: '牛津高阶语法对决，让我们认真较量一番！',
  },
  {
    id: 'vp_008', name: '魔都闪电侠', region: '中国 · 上海', flag: '🇨🇳',
    skinId: 'skin_ninja', equippedGear: { hat: 'gear_hat_wizard', tool: 'gear_tool_gold', badge: 'gear_badge_diamond' },
    rating: 2200, power: 2870, totalStars: 4160, wins: 121, losses: 34, accuracy: 0.84, avgAnswerSec: 11.5,
    title: '暗影瞬杀者', taunt: '既要快又要准，看谁在长盘 PK 中不失误！',
  },
  {
    id: 'vp_009', name: 'HanRiver_Min', region: '韩国 · 首尔', flag: '🇰🇷',
    skinId: 'skin_wizard', equippedGear: { hat: 'gear_hat_wizard', tool: 'gear_tool_wand', badge: 'gear_badge_clover' },
    rating: 2150, power: 2770, totalStars: 3940, wins: 115, losses: 34, accuracy: 0.84, avgAnswerSec: 12.4,
    title: '秘法雷霆骑士', taunt: '奥术魔法阵展开，欢迎来到世界前十门槛！',
  },
  {
    id: 'vp_010', name: '香江圣光骑', region: '中国 · 香港', flag: '🇭🇰',
    skinId: 'skin_gold_king', equippedGear: { hat: 'gear_hat_classic', tool: 'gear_tool_lightsaber', badge: 'gear_badge_clover' },
    rating: 2100, power: 2680, totalStars: 3740, wins: 109, losses: 35, accuracy: 0.83, avgAnswerSec: 12.6,
    title: '维港守望者', taunt: '粤港澳大湾区四年级强强对话，请出招！',
  },
  {
    id: 'vp_011', name: 'Maple_Noah', region: '加拿大 · 多伦多', flag: '🇨🇦',
    skinId: 'skin_ice', equippedGear: { hat: 'gear_hat_headset', tool: 'gear_tool_lightsaber' },
    rating: 2055, power: 2590, totalStars: 3560, wins: 104, losses: 35, accuracy: 0.82, avgAnswerSec: 12.8,
    title: '凛冬冰霜骑士', taunt: '沉着画图计算，绝不掉进粗心陷阱！',
  },
  {
    id: 'vp_012', name: '宝安暴风盾', region: '中国 · 深圳宝安', flag: '🇨🇳',
    skinId: 'skin_dragon', equippedGear: { hat: 'gear_hat_classic', tool: 'gear_tool_wand', badge: 'gear_badge_diamond' },
    rating: 2010, power: 2510, totalStars: 3390, wins: 99, losses: 35, accuracy: 0.82, avgAnswerSec: 13.0,
    title: '不破圣盾领主', taunt: '来试试能不能用压轴题击穿我的暴风之盾！',
  },
];

// 确定性生成其余 108 名全球与全国各地四年级圣骑士（总计 120 名虚拟对手 + 玩家 = 121 人全球榜单！）
const REGION_POOL: { region: string; flag: string; names: string[] }[] = [
  { region: '中国 · 深圳龙华', flag: '🇨🇳', names: ['龙华小火龙', '北站圣光骑', '民治神算子', '观澜雷霆盾', '龙华铁甲侠', '大浪剑圣'] },
  { region: '中国 · 深圳南山', flag: '🇨🇳', names: ['蛇口冰霜骑', '前海黄金甲', '科技园学霸', '后海魔导师', '华侨城战神', '西丽小审判'] },
  { region: '中国 · 深圳福田', flag: '🇨🇳', names: ['莲花山骑士', '香蜜湖圣盾', '车公庙疾风', '梅林奥数侠', '笔架山剑客'] },
  { region: '中国 · 深圳罗湖', flag: '🇨🇳', names: ['梧桐山圣徒', '东门小军帽', '翠竹审判官', '洪湖圣光剑'] },
  { region: '中国 · 深圳龙岗', flag: '🇨🇳', names: ['大运圣骑士', '坂田量子甲', '龙城屠龙手', '布吉破魔盾'] },
  { region: '中国 · 深圳盐田', flag: '🇨🇳', names: ['盐田海风骑', '大小梅沙剑', '东部圣光盾'] },
  { region: '中国 · 深圳光明', flag: '🇨🇳', names: ['科学城战神', '光明小天平', '虹桥圣骑'] },
  { region: '中国 · 北京', flag: '🇨🇳', names: ['帝都小军帽', '海淀神算王', '中关村光剑', '朝阳十字军', '西城奥数骑'] },
  { region: '中国 · 上海', flag: '🇨🇳', names: ['浦东星穹骑', '徐汇秘法王', '静安大领主', '黄浦黄金盾', '闵行疾风剑'] },
  { region: '中国 · 广州', flag: '🇨🇳', names: ['羊城圣骑士', '天河闪电盾', '越秀小神探', '番禺屠龙者', '海珠圣光侠'] },
  { region: '中国 · 杭州', flag: '🇨🇳', names: ['西湖圣光剑', '钱塘雷霆锤', '滨江智慧骑', '余杭暗影侠'] },
  { region: '中国 · 成都', flag: '🇨🇳', names: ['锦官熊猫骑', '天府小战神', '武侯圣殿甲', '高新秘法骑'] },
  { region: '中国 · 南京', flag: '🇨🇳', names: ['金陵圣光徒', '玄武冰霜盾', '秦淮铁甲骑'] },
  { region: '中国 · 武汉', flag: '🇨🇳', names: ['江城樱花盾', '光谷神兵手', '东湖十字军'] },
  { region: '中国 · 台北', flag: '🇨🇳', names: ['信义圣殿骑', '淡水小光剑', '台中暴风盾'] },
  { region: '美国 · 旧金山', flag: '🇺🇸', names: ['Bay_Ethan', 'Golden_Maya', 'Silicon_Liam', 'Pacific_Zoe'] },
  { region: '美国 · 波士顿', flag: '🇺🇸', names: ['Beacon_Owen', 'Charles_Eva', 'Harvard_Sam', 'Frost_Nora'] },
  { region: '英国 · 剑桥', flag: '🇬🇧', names: ['Cam_Oliver', 'Crown_Lily', 'Oxford_Jack', 'Royal_Chloe'] },
  { region: '法国 · 巴黎', flag: '🇫🇷', names: ['Seine_Chloe', 'Eiffel_Hugo', 'Lumiere_Leo', 'Lyon_Emma'] },
  { region: '德国 · 柏林', flag: '🇩🇪', names: ['Berlin_Felix', 'Rhine_Lukas', 'Munich_Hannah', 'Alps_Paul'] },
  { region: '日本 · 大阪', flag: '🇯🇵', names: ['Osaka_Haruto', 'Kyoto_Yui', 'Fuji_Ren', 'Hokkaido_Sora'] },
  { region: '韩国 · 釜山', flag: '🇰🇷', names: ['Busan_Jihoon', 'Jeju_Seoyeon', 'Incheon_Doyun'] },
  { region: '澳大利亚 · 悉尼', flag: '🇦🇺', names: ['Sydney_Max', 'Melbourne_Ruby', 'Perth_Cooper', 'Brisbane_Isla'] },
  { region: '加拿大 · 温哥华', flag: '🇨🇦', names: ['Van_Aiden', 'Ottawa_Grace', 'Montreal_Theo'] },
  { region: '瑞典 · 斯德哥尔摩', flag: '🇸🇪', names: ['Nordic_Freya', 'Viking_Oscar', 'Fjord_Astrid'] },
  { region: '荷兰 · 阿姆斯特丹', flag: '🇳🇱', names: ['Tulip_Bram', 'Canal_Mila', 'Wind_Daan'] },
  { region: '西班牙 · 马德里', flag: '🇪🇸', names: ['Madrid_Diego', 'Barca_Sofia', 'Sevilla_Mateo'] },
  { region: '意大利 · 罗马', flag: '🇮🇹', names: ['Roma_Marco', 'Venice_Giulia', 'Milano_Luca'] },
  { region: '新西兰 · 奥克兰', flag: '🇳🇿', names: ['Auckland_Mia', 'Kiwi_James', 'Queenstown_Ella'] },
  { region: '巴西 · 里约', flag: '🇧🇷', names: ['Rio_Matheus', 'Samba_Clara', 'Amazon_Pedro'] },
  { region: '阿联酋 · 迪拜', flag: '🇦🇪', names: ['Dubai_Zayd', 'Oasis_Layla', 'Falcon_Omar'] },
  { region: '泰国 · 曼谷', flag: '🇹🇭', names: ['Bangkok_Pim', 'Chiang_Nont'] },
  { region: '希腊 · 雅典', flag: '🇬🇷', names: ['Athens_Nikos', 'Olympus_Elena'] },
];

const SKIN_ROTATION: SkinId[] = [
  'skin_mecha',
  'skin_gold_king',
  'skin_dragon',
  'skin_astronaut',
  'skin_wizard',
  'skin_ninja',
  'skin_ice',
  'skin_classic',
];

const TAUNT_POOL = [
  '12 题硬核长盘 PK，比比谁能把压轴题全做对！',
  '我刚在试炼卷爆了极品橙装，来场势均力敌的对决吧！',
  '别怕难题，打开草稿纸画图，咱们公平切磋！',
  '听说你很擅长英语语法和数学逻辑，敢接招吗？',
  '为了冲进全球前 50 名，这局我一定会全力以赴！',
  '不比手瞎蒙，比谁审题细心、逻辑更稳！',
];

const EXTRA_SUFFIXES = [
  '一式', '二号', '锋刃', '圣辉', '星辰', '烈焰', '冰霜', '疾风', '雷霆', '曙光',
  '破晓', '苍穹', '战魂', '神盾', '圣剑', '审判', '龙骑士', '猎魔者', '守护者', '先驱',
];

function buildAll999Paladins(): VirtualPaladin[] {
  const list: VirtualPaladin[] = [...TOP_FLAGSHIP_PALADINS];

  // 展平全球城市/姓名种子池
  const flatEntries: { name: string; region: string; flag: string }[] = [];
  const maxLen = Math.max(...REGION_POOL.map((r) => r.names.length));
  for (let round = 0; round < maxLen; round++) {
    for (const r of REGION_POOL) {
      if (r.names[round]) {
        flatEntries.push({ name: r.names[round], region: r.region, flag: r.flag });
      }
    }
  }

  const countNeeded = 999 - list.length; // 987 名 + 12 名旗舰 = 999 名虚拟对手（加玩家正好 1000 位！）
  for (let i = 0; i < countNeeded; i++) {
    const base = flatEntries[i % flatEntries.length];
    const cycle = Math.floor(i / flatEntries.length);
    const displayName =
      cycle === 0
        ? base.name
        : /^[A-Za-z]/.test(base.name)
        ? `${base.name}_${cycle + 1}K`
        : `${base.name}·${EXTRA_SUFFIXES[(i + cycle * 3) % EXTRA_SUFFIXES.length]}`;

    const progress = i / (countNeeded - 1); // 0 -> 1 (rank #13 -> #999)
    // 天梯分从 2005 平滑递减到 660
    const rating = Math.round(2005 - progress * 1345 + ((i * 7) % 9) - 4);
    const power = Math.round(2480 - progress * 2120 + ((i * 19) % 35));
    const totalStars = Math.round(3350 - progress * 3270 + ((i * 23) % 45));
    const winRateTarget = 0.80 - progress * 0.42; // 80% -> 38%
    const totalGames = Math.max(10, Math.round(140 - progress * 124));
    const wins = Math.max(4, Math.round(totalGames * winRateTarget));
    const losses = Math.max(3, totalGames - wins);
    const accuracy = Number((0.82 - progress * 0.36).toFixed(2)); // 0.82 -> 0.46
    const avgAnswerSec = Number((12.0 + progress * 13.0).toFixed(1)); // 12.0s -> 25.0s

    const tier = getPvpRankTier(rating);
    const skinIdx = Math.min(
      SKIN_ROTATION.length - 1,
      Math.floor(progress * SKIN_ROTATION.length)
    );
    const skinId = SKIN_ROTATION[skinIdx];

    const equippedGear: Partial<Record<EquipmentItem['slot'], string>> = {};
    if (rating >= 1750) {
      equippedGear.hat = i % 2 === 0 ? 'gear_hat_crown' : 'gear_hat_mecha';
      equippedGear.tool = i % 2 === 0 ? 'gear_tool_lightsaber' : 'gear_tool_gold';
      equippedGear.badge = 'gear_badge_diamond';
      equippedGear.cape = 'gear_cape_flame';
    } else if (rating >= 1350) {
      equippedGear.hat = i % 2 === 0 ? 'gear_hat_headset' : 'gear_hat_wizard';
      equippedGear.tool = i % 2 === 0 ? 'gear_tool_wand' : 'gear_tool_gold';
      equippedGear.badge = 'gear_badge_clover';
    } else if (rating >= 1050) {
      equippedGear.hat = 'gear_hat_classic';
      equippedGear.tool = 'gear_magnifier_basic';
    }

    list.push({
      id: `vp_${String(list.length + 1).padStart(4, '0')}`,
      name: displayName,
      region: base.region,
      flag: base.flag,
      skinId,
      equippedGear,
      rating,
      power,
      totalStars,
      wins,
      losses,
      accuracy,
      avgAnswerSec,
      title: tier.title,
      taunt: TAUNT_POOL[i % TAUNT_POOL.length],
    });
  }

  return list;
}

// 共 999 名全球虚拟四年级圣骑士（含玩家正好 1,000 人全球总榜！）
export const GLOBAL_VIRTUAL_PALADINS: VirtualPaladin[] = buildAll999Paladins();

export type LeaderboardKind = 'rating' | 'power' | 'stars';

/**
 * 构建包含真实玩家在内的 121 人全球虚拟排行榜
 */
export function buildGlobalLeaderboard(
  profile: LearnerProfile,
  kind: LeaderboardKind
): { rows: LeaderboardRow[]; playerRow: LeaderboardRow; beatPct: number; totalCount: number } {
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
  const beatPct = Math.max(
    1,
    Math.min(99, Math.round(((rows.length - playerRow.rank) / Math.max(1, rows.length - 1)) * 100))
  );

  return { rows, playerRow, beatPct, totalCount: rows.length };
}

/**
 * 为玩家智能匹配同段位对手（上下浮动 ±120 分，120 人池里绝不重样！）
 */
export function matchVirtualOpponent(playerRating: number): VirtualPaladin {
  const near = GLOBAL_VIRTUAL_PALADINS.filter(
    (vp) => Math.abs(vp.rating - playerRating) <= 120
  );
  const pool = near.length > 0 ? near : GLOBAL_VIRTUAL_PALADINS.slice(-15);
  return pool[Math.floor(Math.random() * pool.length)];
}
