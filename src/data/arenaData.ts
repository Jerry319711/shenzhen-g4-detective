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
  rankDelta: number; // >0 上升名次，❤️<0 下降名次，0 持平（让榜单真正实时活起来！）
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
  if (rating >= 3800) return { title: '神话暗金至高帝', badge: '👑', color: '#F0ABFC' };
  if (rating >= 3000) return { title: '太古巅峰圣帝', badge: '🌌', color: '#22D3EE' };
  if (rating >= 2300) return { title: '暗金传奇王者', badge: '🔥', color: '#FB923C' };
  if (rating >= 1750) return { title: '钻石审判领主', badge: '💎', color: '#A855F7' };
  if (rating >= 1350) return { title: '黄金十字军', badge: '🥇', color: '#FACC15' };
  if (rating >= 1100) return { title: '白银猎魔骑士', badge: '🥈', color: '#93C5FD' };
  return { title: '青铜见习圣徒', badge: '🥉', color: '#FDBA74' };
}

// 精选前 12 名殿堂级全球高手（天花板对标暗黑4 巅峰 300 + 神话暗金长线天梯，彻底杜绝一天登顶！）
const TOP_FLAGSHIP_PALADINS: VirtualPaladin[] = [
  {
    id: 'vp_001', name: 'Aether_Leo', region: '瑞士 · 苏黎世', flag: '🇨🇭',
    skinId: 'skin_mecha', equippedGear: { hat: 'gear_hat_mecha', tool: 'gear_tool_lightsaber', badge: 'gear_badge_diamond', cape: 'gear_cape_flame' },
    rating: 4280, power: 14800, totalStars: 28500, wins: 412, losses: 38, accuracy: 0.94, avgAnswerSec: 11.5,
    title: '世界第 1 神话圣帝', taunt: '4280 分全球榜首！只有沉心刷完上百局压轴硬核赛才有资格登顶！',
  },
  {
    id: 'vp_002', name: '南山小剑圣', region: '中国 · 深圳南山', flag: '🇨🇳',
    skinId: 'skin_gold_king', equippedGear: { hat: 'gear_hat_crown', tool: 'gear_tool_gold', badge: 'gear_badge_diamond', cape: 'gear_cape_flame' },
    rating: 4120, power: 13950, totalStars: 26200, wins: 388, losses: 42, accuracy: 0.93, avgAnswerSec: 12.0,
    title: '深圳湾区总冠军', taunt: '同城四年级巅峰长盘赛，比比谁奥数应用题零失误！',
  },
  {
    id: 'vp_003', name: 'Sakura_Knight', region: '日本 · 东京', flag: '🇯🇵',
    skinId: 'skin_astronaut', equippedGear: { hat: 'gear_hat_headset', tool: 'gear_tool_lightsaber', badge: 'gear_badge_clover', cape: 'gear_cape_star' },
    rating: 3980, power: 13180, totalStars: 24100, wins: 365, losses: 46, accuracy: 0.92, avgAnswerSec: 12.4,
    title: '正义大天使', taunt: '英语高阶语法陷阱和时态转换，一招都别想骗过我！',
  },
  {
    id: 'vp_004', name: 'Storm_Lucas', region: '美国 · 纽约', flag: '🇺🇸',
    skinId: 'skin_dragon', equippedGear: { hat: 'gear_hat_crown', tool: 'gear_tool_gold', badge: 'gear_badge_diamond', cape: 'gear_cape_flame' },
    rating: 3850, power: 12450, totalStars: 22400, wins: 344, losses: 49, accuracy: 0.91, avgAnswerSec: 12.8,
    title: '狱火屠龙者', taunt: '16 题巅峰压轴大师赛，敢来真刀真枪拼血条吗？',
  },
  {
    id: 'vp_005', name: '福田奥数王', region: '中国 · 深圳福田', flag: '🇨🇳',
    skinId: 'skin_mecha', equippedGear: { hat: 'gear_hat_mecha', tool: 'gear_tool_wand', badge: 'gear_badge_diamond' },
    rating: 3730, power: 11820, totalStars: 20900, wins: 326, losses: 52, accuracy: 0.90, avgAnswerSec: 13.1,
    title: '福田逻辑之王', taunt: '手填应用题无选项防猜！盈亏、追及、倒扣分我全能手算！',
  },
  {
    id: 'vp_006', name: 'Merlion_Kai', region: '新加坡', flag: '🇸🇬',
    skinId: 'skin_gold_king', equippedGear: { hat: 'gear_hat_headset', tool: 'gear_tool_lightsaber', badge: 'gear_badge_clover' },
    rating: 3620, power: 11260, totalStars: 19600, wins: 309, losses: 54, accuracy: 0.89, avgAnswerSec: 13.4,
    title: '狮城双语圣骑', taunt: '英数双修才是真正的全球十强！',
  },
  {
    id: 'vp_007', name: 'Thames_Arthur', region: '英国 · 伦敦', flag: '🇬🇧',
    skinId: 'skin_astronaut', equippedGear: { hat: 'gear_hat_crown', tool: 'gear_tool_lightsaber', badge: 'gear_badge_clover' },
    rating: 3520, power: 10720, totalStars: 18400, wins: 294, losses: 56, accuracy: 0.89, avgAnswerSec: 13.6,
    title: '皇家骑士团长', taunt: '牛津高阶语法对决，让我们沉着较量一番！',
  },
  {
    id: 'vp_008', name: '魔都闪电侠', region: '中国 · 上海', flag: '🇨🇳',
    skinId: 'skin_ninja', equippedGear: { hat: 'gear_hat_wizard', tool: 'gear_tool_gold', badge: 'gear_badge_diamond' },
    rating: 3425, power: 10240, totalStars: 17300, wins: 280, losses: 58, accuracy: 0.88, avgAnswerSec: 13.2,
    title: '暗影瞬杀者', taunt: '不比手快瞎猜，比谁在长盘 PK 里满血零失误！',
  },
  {
    id: 'vp_009', name: 'HanRiver_Min', region: '韩国 · 首尔', flag: '🇰🇷',
    skinId: 'skin_wizard', equippedGear: { hat: 'gear_hat_wizard', tool: 'gear_tool_wand', badge: 'gear_badge_clover' },
    rating: 3340, power: 9810, totalStars: 16200, wins: 268, losses: 60, accuracy: 0.88, avgAnswerSec: 13.8,
    title: '秘法雷霆骑士', taunt: '奥术魔法阵展开，欢迎来到世界前十门槛！',
  },
  {
    id: 'vp_010', name: '香江圣光骑', region: '中国 · 香港', flag: '🇭🇰',
    skinId: 'skin_gold_king', equippedGear: { hat: 'gear_hat_classic', tool: 'gear_tool_lightsaber', badge: 'gear_badge_clover' },
    rating: 3260, power: 9400, totalStars: 15200, wins: 256, losses: 61, accuracy: 0.87, avgAnswerSec: 14.0,
    title: '维港守望者', taunt: '粤港澳大湾区四年级强强对话，请出招！',
  },
  {
    id: 'vp_011', name: 'Maple_Noah', region: '加拿大 · 多伦多', flag: '🇨🇦',
    skinId: 'skin_ice', equippedGear: { hat: 'gear_hat_headset', tool: 'gear_tool_lightsaber' },
    rating: 3185, power: 9020, totalStars: 14300, wins: 245, losses: 62, accuracy: 0.86, avgAnswerSec: 14.2,
    title: '凛冬冰霜骑士', taunt: '沉着画图计算，绝不掉进粗心陷阱！',
  },
  {
    id: 'vp_012', name: '宝安暴风盾', region: '中国 · 深圳宝安', flag: '🇨🇳',
    skinId: 'skin_dragon', equippedGear: { hat: 'gear_hat_classic', tool: 'gear_tool_wand', badge: 'gear_badge_diamond' },
    rating: 3115, power: 8680, totalStars: 13500, wins: 235, losses: 64, accuracy: 0.86, avgAnswerSec: 14.4,
    title: '不破圣盾领主', taunt: '来试试能不能用奥数应用题击穿我的暴风之盾！',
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
    // 使用指数陡峭曲线：前 100 名高不可攀（2400~3100分 / 6500~8600战力），中游 1000~1700 分竞争极其激烈！
    const curve = Math.pow(1 - progress, 1.65);
    const rating = Math.round(720 + curve * 2380 + ((i * 7) % 13) - 6);
    const power = Math.round(420 + curve * 8150 + ((i * 19) % 55));
    const totalStars = Math.round(120 + curve * 13100 + ((i * 23) % 65));
    const winRateTarget = 0.84 - progress * 0.44; // 84% -> 40%
    const totalGames = Math.max(12, Math.round(220 - progress * 204));
    const wins = Math.max(5, Math.round(totalGames * winRateTarget));
    const losses = Math.max(3, totalGames - wins);
    const accuracy = Number((0.86 - progress * 0.36).toFixed(2)); // 0.86 -> 0.50
    const avgAnswerSec = Number((13.0 + progress * 14.0).toFixed(1)); // 13.0s -> 27.0s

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
 * 确定性伪随机哈希，用于让 999 名全球圣骑士随时间（每 10 分钟 + 每日）真实动态冲榜波动！
 */
function seededDrift(index: number, epoch: number): number {
  const x = Math.sin((index + 1) * 12.9898 + (epoch + 7) * 78.233) * 43758.5453;
  return x - Math.floor(x); // 0..1
}

export function getLiveLeaderboardEpoch(manualBump = 0): number {
  // 每 10 分钟自然跳动一次全球战况，加上玩家手动点击“刷新实时战况”或打完一局 PK 后的即时更新
  return Math.floor(Date.now() / (10 * 60 * 1000)) + manualBump;
}

function getLiveVirtualPaladins(epoch: number): VirtualPaladin[] {
  // 按天缓慢自然增长（模拟全球 999 名同学每天也在学习做题涨分！）
  const dayOffset = Math.max(0, Math.floor((Date.now() - Date.UTC(2026, 11, 1)) / 86400000));
  return GLOBAL_VIRTUAL_PALADINS.map((vp, idx) => {
    const r1 = seededDrift(idx, epoch);
    const r2 = seededDrift(idx + 331, epoch);
    const ratingSwing = Math.round((r1 - 0.46) * 58) + Math.min(260, Math.round(dayOffset * (idx < 100 ? 4.5 : 2.2)));
    const powerSwing = Math.round((r2 - 0.44) * 140) + Math.min(600, Math.round(dayOffset * (idx < 100 ? 12 : 6)));
    const starSwing = Math.round(r1 * 45) + Math.min(1200, dayOffset * 18);
    const extraWins = Math.max(0, Math.round(r1 * 6) + Math.min(35, Math.floor(dayOffset * 0.8)));
    const extraLosses = Math.max(0, Math.round((1 - r1) * 4) + Math.min(20, Math.floor(dayOffset * 0.4)));
    const nextRating = Math.max(620, vp.rating + ratingSwing);
    return {
      ...vp,
      rating: nextRating,
      power: Math.max(300, vp.power + powerSwing),
      totalStars: Math.max(50, vp.totalStars + starSwing),
      wins: vp.wins + extraWins,
      losses: vp.losses + extraLosses,
      title: getPvpRankTier(nextRating).title,
    };
  });
}

/**
 * 实时全球战报滚条（每 10 分钟或手动刷新即时变化）
 */
export function getLiveArenaNewsFeed(epoch: number): string[] {
  const live = getLiveVirtualPaladins(epoch);
  const pick = (offset: number) => live[Math.floor(seededDrift(offset, epoch) * Math.min(180, live.length))];
  const a1 = pick(11);
  const b1 = pick(29);
  const a2 = pick(47);
  const a3 = pick(73);
  const gain = 14 + Math.floor(seededDrift(91, epoch) * 9);
  return [
    `⚔️ 刚刚：${a1.flag} ${a1.name} 在 12 题硬核 PK 战胜 ${b1.flag} ${b1.name}，天梯分 +${gain}！`,
    `🔥 冲榜快讯：${a2.flag} ${a2.name} 战力飙升至 ${a2.power.toLocaleString()}，连升名次！`,
    `📝 考场捷报：${a3.flag} ${a3.name} 攻克 20 题奥数手填压轴大卷，喜提 95+ 高分！`,
  ];
}

/**
 * 构建包含真实玩家在内的 1,000 人实时动态全球排行榜（含相对上一时段的排名升降 ▲/▼！）
 */
export function buildGlobalLeaderboard(
  profile: LearnerProfile,
  kind: LeaderboardKind,
  manualBump = 0
): { rows: LeaderboardRow[]; playerRow: LeaderboardRow; beatPct: number; totalCount: number; epoch: number } {
  const epoch = getLiveLeaderboardEpoch(manualBump);
  const playerPower = computeHeroPower(profile);
  const pvp = profile.pvp || { rating: 1000, wins: 0, losses: 0, streak: 0, bestStreak: 0, history: [] };
  const playerTotal = pvp.wins + pvp.losses;
  const playerWinRate = playerTotal > 0 ? Math.round((pvp.wins / playerTotal) * 100) : 0;
  const playerTier = getPvpRankTier(pvp.rating);

  const buildRankedIds = (ep: number) => {
    const liveNpcs = getLiveVirtualPaladins(ep);
    const items = [
      ...liveNpcs.map((vp) => ({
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
    items.sort((a, b) => {
      if (kind === 'rating') return b.rating - a.rating || b.power - a.power;
      if (kind === 'power') return b.power - a.power || b.rating - a.rating;
      return b.totalStars - a.totalStars || b.rating - a.rating;
    });
    return items;
  };

  const prevRankMap = new Map<string, number>();
  buildRankedIds(epoch - 1).forEach((item, idx) => prevRankMap.set(item.id, idx + 1));

  const currentItems = buildRankedIds(epoch);
  const rows: LeaderboardRow[] = currentItems.map((r, i) => {
    const curRank = i + 1;
    const prevRank = prevRankMap.get(r.id) ?? curRank;
    return { ...r, rank: curRank, rankDelta: prevRank - curRank };
  });

  const playerRow = rows.find((r) => r.isPlayer)!;
  const beatPct = Math.max(
    1,
    Math.min(99, Math.round(((rows.length - playerRow.rank) / Math.max(1, rows.length - 1)) * 100))
  );

  return { rows, playerRow, beatPct, totalCount: rows.length, epoch };
}

/**
 * 为玩家智能匹配同段位对手（上下浮动 ±140 分，实时榜单动态对手！）
 */
export function matchVirtualOpponent(playerRating: number, manualBump = 0): VirtualPaladin {
  const live = getLiveVirtualPaladins(getLiveLeaderboardEpoch(manualBump));
  const near = live.filter((vp) => Math.abs(vp.rating - playerRating) <= 140);
  const pool = near.length > 0 ? near : live.slice(-25);
  return pool[Math.floor(Math.random() * pool.length)];
}
