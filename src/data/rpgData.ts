import { AchievementDef, AdventureChapter, KnowledgeCard, LearnerProfile } from '../types';

// ================= 6 大冒险地图章节 + 守关大 Boss =================
export const ADVENTURE_CHAPTERS: AdventureChapter[] = [
  {
    id: 'chap-1',
    order: 1,
    name: '第一站：迷雾书屋',
    subtitle: '英语·第三人称单数 & Be / Have-Has',
    emoji: '🏰',
    subject: 'english',
    skills: ['eng_third_person', 'eng_be_have_there'],
    themeColor: '#2563EB',
    bgGradient: 'linear-gradient(135deg, #EFF6FF, #DBEAFE)',
    bossName: '偷帽怪大王',
    bossEmoji: '🎩',
    bossTitle: '语法帽子收集狂',
    bossHp: 4,
    bossTaunt: '嘿嘿！我专门偷走动词后面的 s 小帽子，你抓得到我吗？',
    bossDefeatLine: '哎呀！你的放大镜连 doesn\'t 照妖镜都看穿了，帽子还给你！',
    requiredCasesToUnlockBoss: 2,
    chestStars: 32,
    chestTreats: 2,
    unlockCardId: 'card-eng-does',
  },
  {
    id: 'chap-2',
    order: 2,
    name: '第二站：深圳湾跑道',
    subtitle: '数学·审题防粗心大闯关',
    emoji: '🌊',
    subject: 'math',
    skills: ['math_trap_reading'],
    themeColor: '#059669',
    bgGradient: 'linear-gradient(135deg, #ECFDF5, #D1FAE5)',
    bossName: '迷雾幻影狐王',
    bossEmoji: '🦊',
    bossTitle: '往返与单位陷阱大师',
    bossHp: 4,
    bossTaunt: '哈哈，我藏了“往返”“两端植树”“米和厘米”三重陷阱，看你上不上当！',
    bossDefeatLine: '可恶！你竟然先用放大镜把所有关键词全圈出来了，我认输！',
    requiredCasesToUnlockBoss: 2,
    chestStars: 60,
    chestTreats: 3,
    unlockCardId: 'card-math-roundtrip',
  },
  {
    id: 'chap-3',
    order: 3,
    name: '第三站：魔法时钟塔',
    subtitle: '英语·现在进行时 & 介词与复数',
    emoji: '🕰️',
    subject: 'english',
    skills: ['eng_present_prog', 'eng_prep_plural'],
    themeColor: '#7C3AED',
    bgGradient: 'linear-gradient(135deg, #F5F3FF, #EDE9FE)',
    bossName: '时间冻结博士',
    bossEmoji: '⏳',
    bossTitle: '偷走 be 动词与问号的怪博士',
    bossHp: 4,
    bossTaunt: 'Look! 我把 be 动词藏起来了，还偷偷改了句尾标点，哈哈！',
    bossDefeatLine: '哇！be+ing 双胞胎和 in/on/at 全被你识破，时钟恢复运转啦！',
    requiredCasesToUnlockBoss: 2,
    chestStars: 65,
    chestTreats: 4,
    unlockCardId: 'card-eng-prog',
  },
  {
    id: 'chap-4',
    order: 4,
    name: '第四站：乐高运算城',
    subtitle: '数学·运算律巧算 & 线段图逻辑',
    emoji: '🧱',
    subject: 'math',
    skills: ['math_calc_laws', 'math_word_logic'],
    themeColor: '#D97706',
    bgGradient: 'linear-gradient(135deg, #FFFBEB, #FEF3C7)',
    bossName: '竖式巨像怪',
    bossEmoji: '🤖',
    bossTitle: '逼人硬算大数字的钢铁巨人',
    bossHp: 5,
    bossTaunt: '来硬算 125×24 和 36×99+36 吧！画不出线段图就别想过桥！',
    bossDefeatLine: '轰隆！你的 25×4 黄金搭档和线段图直接把我拆成积木块啦！',
    requiredCasesToUnlockBoss: 3,
    chestStars: 75,
    chestTreats: 4,
    unlockCardId: 'card-math-dist',
  },
  {
    id: 'chap-5',
    order: 5,
    name: '第五站：平衡天空神殿',
    subtitle: '数学·方程天平 / 几何角 / 小数对齐',
    emoji: '⚖️',
    subject: 'math',
    skills: ['math_eq_geo_dec'],
    themeColor: '#0284C7',
    bgGradient: 'linear-gradient(135deg, #F0F9FF, #E0F2FE)',
    bossName: '歪斜天平领主',
    bossEmoji: '🐉',
    bossTitle: '小数点错位与角度守护龙',
    bossHp: 5,
    bossTaunt: '未知数 x 和 180° 三角形迷阵，敢挑战神殿的天平吗？',
    bossDefeatLine: '神殿天平恢复完美平衡！你已经掌握四年级下册最核心的数学魔法！',
    requiredCasesToUnlockBoss: 3,
    chestStars: 85,
    chestTreats: 5,
    unlockCardId: 'card-math-eq',
  },
  {
    id: 'chap-6',
    order: 6,
    name: '终极站：深圳智慧灯塔',
    subtitle: '英数全能终极试炼（四年级大满贯）',
    emoji: '🗼',
    subject: 'mixed',
    skills: [
      'eng_third_person',
      'eng_be_have_there',
      'eng_present_prog',
      'eng_prep_plural',
      'math_trap_reading',
      'math_word_logic',
      'math_calc_laws',
      'math_eq_geo_dec',
    ],
    themeColor: '#DC2626',
    bgGradient: 'linear-gradient(135deg, #FFF1F2, #FFE4E6)',
    bossName: '粗心暗影大魔王',
    bossEmoji: '👾',
    bossTitle: '全学科终极 Boss',
    bossHp: 6,
    bossTaunt: '只要有一丝马虎，我就永远统治粗心星球！放马过来吧小神探！',
    bossDefeatLine: '耀眼的光芒！粗心暗影彻底消散，你就是真正的深圳四年级传奇大侦探！',
    requiredCasesToUnlockBoss: 4,
    chestStars: 75,
    chestTreats: 5,
    unlockCardId: 'card-ssr-master',
  },
];

// ================= 16 张可收集神探口诀卡牌图鉴 (R / SR / SSR) =================
export const KNOWLEDGE_CARDS: KnowledgeCard[] = [
  {
    id: 'card-eng-s',
    title: '三单小帽子',
    subject: 'english',
    skill: 'eng_third_person',
    rarity: 'R',
    emoji: '🧢',
    rule: '不是你(you)不是我(I)，单独一个人(he/she/it)做习惯动作，动词加 s/es！',
    example: 'She likes reading. / Kitty goes to school.',
  },
  {
    id: 'card-eng-does',
    title: 'does 照妖镜',
    subject: 'english',
    skill: 'eng_third_person',
    rarity: 'SSR',
    emoji: '🪞',
    rule: 'does / doesn\'t 是照妖镜！只要它出场，后面动词立刻现原形，绝不再加 s！',
    example: "Peter doesn't like carrots. / Does he play?",
  },
  {
    id: 'card-eng-there',
    title: '近视眼小狗 There be',
    subject: 'english',
    skill: 'eng_be_have_there',
    rarity: 'SR',
    emoji: '🐶',
    rule: 'There be 是只近视眼小狗，只看紧挨着它的第一个名词；单数/不可数用 is，复数用 are！',
    example: 'There is a pen and three books. / There is some milk.',
  },
  {
    id: 'card-eng-have',
    title: '拥有双子星 have/has',
    subject: 'english',
    skill: 'eng_be_have_there',
    rarity: 'R',
    emoji: '🎁',
    rule: 'I / you / we / they / 复数用 have；he / she / it / 单数用 has！',
    example: 'My dog has two big ears. / They have new bags.',
  },
  {
    id: 'card-eng-prog',
    title: '牵手双胞胎 be + V-ing',
    subject: 'english',
    skill: 'eng_present_prog',
    rarity: 'SR',
    emoji: '👯',
    rule: '看到 Look! / Listen! / now，be 动词与 V-ing 必须牵手上场；swim/run/sit 双写尾字母，哑巴 e 去掉！',
    example: 'Listen! The birds are singing. / He is running.',
  },
  {
    id: 'card-eng-can',
    title: '超级保镖 can & to',
    subject: 'english',
    skill: 'eng_prep_plural',
    rarity: 'R',
    emoji: '🛡️',
    rule: '情态动词 can 和 would like to / want to 后面，动词永远乖乖现原形！',
    example: 'Supergirl can fly. / I would like to visit Shenzhen.',
  },
  {
    id: 'card-eng-prep',
    title: '时间介词三剑客',
    subject: 'english',
    skill: 'eng_prep_plural',
    rarity: 'SR',
    emoji: '⏰',
    rule: '泛指早中晚/月份季节用 in；具体某一天（含星期几早中晚）用 on；具体几点用 at！',
    example: 'in the morning / on Monday afternoon / at 7:00',
  },
  {
    id: 'card-eng-plural',
    title: '调皮不规则复数',
    subject: 'english',
    skill: 'eng_prep_plural',
    rarity: 'SR',
    emoji: '🦶',
    rule: '牢记四大调皮变形金刚：child→children, foot→feet, tooth→teeth, mouse→mice！',
    example: 'five children / two big feet / some mice',
  },
  {
    id: 'card-math-roundtrip',
    title: '往返 ×2 防坑盾',
    subject: 'math',
    skill: 'math_trap_reading',
    rarity: 'SR',
    emoji: '🔄',
    rule: '见到“往返 / 来回”立刻圈起来！1 个往返 = 去 1 趟 + 回 1 趟 = 2 趟单程！',
    example: '跑道 450 米，2 个往返 = 450 × 2 × 2 = 1800 米',
  },
  {
    id: 'card-math-tree',
    title: '小手掌植树诀',
    subject: 'math',
    skill: 'math_trap_reading',
    rarity: 'R',
    emoji: '🌳',
    rule: '伸出手掌 5 根手指 4 个空：两端都种，棵数 = 间隔数 + 1！',
    example: '60 米每隔 10 米两端都种：60÷10 + 1 = 7 棵',
  },
  {
    id: 'card-math-unit',
    title: '单位变身卡',
    subject: 'math',
    skill: 'math_trap_reading',
    rarity: 'R',
    emoji: '📏',
    rule: '1 米 = 100 厘米，1 千米 = 1000 米，1 千克 = 1000 克；单位不同先变身再加减！',
    example: '2 米 - 65 厘米 = 200 - 65 = 135 厘米',
  },
  {
    id: 'card-math-ratio',
    title: '和差倍线段图',
    subject: 'math',
    skill: 'math_word_logic',
    rarity: 'SSR',
    emoji: '📊',
    rule: '和倍总份数 = 倍数 + 1；差倍差份数 = 倍数 - 1！先画 1 份，一眼看清！',
    example: '和 60、3 倍 → 60÷(3+1)=15；差 27、4 倍 → 27÷(4-1)=9',
  },
  {
    id: 'card-math-dist',
    title: '分配律发礼物 & 隐身1',
    subject: 'math',
    skill: 'math_calc_laws',
    rarity: 'SSR',
    emoji: '🧱',
    rule: 'a×(b+c)=a×b+a×c；黄金搭档 25×4=100、125×8=1000；见到 a×99+a 补上 ×1 变 a×100！',
    example: '36×99 + 36 = 36×(99+1) = 3600',
  },
  {
    id: 'card-math-eq',
    title: '魔法方程天平',
    subject: 'math',
    skill: 'math_eq_geo_dec',
    rarity: 'SSR',
    emoji: '⚖️',
    rule: '方程就像一架天平：左右两边同时加减同一个数、同时乘除同一个非零数，永远平衡！',
    example: '2x + 6 = 18 → 2x = 12 → x = 6',
  },
  {
    id: 'card-math-geo',
    title: '180° 几何铁律',
    subject: 'math',
    skill: 'math_eq_geo_dec',
    rarity: 'SR',
    emoji: '🔺',
    rule: '平角 = 180°，三角形内角和 = 180°，任意两边之和必须严格大于第三边！',
    example: '等腰顶角 80° → 底角 = (180°-80°)÷2 = 50°',
  },
  {
    id: 'card-ssr-master',
    title: '小数点笔直排队法',
    subject: 'math',
    skill: 'math_eq_geo_dec',
    rarity: 'SSR',
    emoji: '✨',
    rule: '小数加减小数点对齐，位数不够末尾补 0（整数补 .00）；右移变大，左移变小！',
    example: '20.00 - 13.65 = 6.35；4.5 右移两位 = 450',
  },
];

// ================= 12 枚可领取奖励的游戏成就勋章 =================
export const ACHIEVEMENTS: (AchievementDef & { check: (p: LearnerProfile) => boolean })[] = [
  {
    id: 'ach-first-case',
    title: '初露锋芒',
    description: '成功破获第 1 宗探案案件',
    emoji: '🔍',
    rewardStars: 15,
    check: (p) => p.solvedCaseIds.length >= 1,
  },
  {
    id: 'ach-ten-cases',
    title: '十案神探',
    description: '累计攻克 10 宗不同案件',
    emoji: '🏅',
    rewardStars: 35,
    check: (p) => p.solvedCaseIds.length >= 10,
  },
  {
    id: 'ach-thirty-cases',
    title: '案件终结者',
    description: '累计攻克 30 宗不同案件',
    emoji: '🏆',
    rewardStars: 80,
    check: (p) => p.solvedCaseIds.length >= 30,
  },
  {
    id: 'ach-combo-3',
    title: '三连击火眼',
    description: '连续 3 题一次破案达成 3 连击',
    emoji: '🔥',
    rewardStars: 20,
    check: (p) => p.maxCombo >= 3,
  },
  {
    id: 'ach-combo-8',
    title: '八连击超神',
    description: '达成惊人的 8 连击火眼金睛！',
    emoji: '⚡',
    rewardStars: 50,
    check: (p) => p.maxCombo >= 8,
  },
  {
    id: 'ach-first-boss',
    title: 'Boss 猎人',
    description: '在冒险地图中击败任意 1 位守关大 Boss',
    emoji: '🐉',
    rewardStars: 40,
    check: (p) => (p.defeatedBossIds || []).length >= 1,
  },
  {
    id: 'ach-all-boss',
    title: '深圳岛传奇守护者',
    description: '击败冒险地图全部 6 位守关大 Boss！',
    emoji: '👑',
    rewardStars: 150,
    check: (p) => (p.defeatedBossIds || []).length >= 6,
  },
  {
    id: 'ach-first-exam',
    title: '从容应考',
    description: '完成任意 1 套深圳四年级模拟试卷',
    emoji: '📝',
    rewardStars: 30,
    check: (p) => (p.examHistory || []).length >= 1,
  },
  {
    id: 'ach-exam-90',
    title: '金牌模考王者',
    description: '在任意一套模拟试卷中取得 90 分及以上',
    emoji: '🎖️',
    rewardStars: 60,
    check: (p) => (p.examHistory || []).some((e) => e.score >= 90),
  },
  {
    id: 'ach-capture-3',
    title: '错题大克星',
    description: '成功复仇抓捕 3 个在逃陷阱归案',
    emoji: '🎯',
    rewardStars: 40,
    check: (p) => p.fugitives.filter((f) => f.status === 'captured').length >= 3,
  },
  {
    id: 'ach-cards-8',
    title: '秘籍收藏家',
    description: '点亮至少 8 张神探口诀卡牌',
    emoji: '🃏',
    rewardStars: 45,
    check: (p) => (p.collectedCardIds || []).length >= 8,
  },
  {
    id: 'ach-bond-5',
    title: '圣光祝福大师',
    description: '灌注圣光精粹让圣光祝福达到 Lv.3 以上',
    emoji: '🔮',
    rewardStars: 30,
    check: (p) => (p.bondPoints || 0) >= 60,
  },
];

export const MAX_HERO_LEVEL = 60;
export const MAX_PARAGON_LEVEL = 300;
export const PARAGON_XP_PER_LEVEL = 15000;

/**
 * 暗黑破坏神 4 风格真实长线英雄等级曲线：
 * - 基础等级 Lv.1 ~ Lv.60（每级所需 XP 随等级递增：Lv.1→2 需 250 XP，Lv.10 需 ~2158 XP，Lv.30 需 ~11038 XP）
 * - 达成 Lv.60 满级后自动解锁暗黑 4 巅峰等级（Paragon P1 ~ P300，每 15,000 XP 升 1 级巅峰！）
 */
export function getXpNeedForLevel(level: number): number {
  const n = Math.max(0, level - 1);
  return Math.round(250 + n * 140 + n * n * 8);
}

export function getLevelFromXp(xp: number): {
  level: number;
  paragon: number;
  displayLabel: string;
  currentXp: number;
  neededXp: number;
  pct: number;
  isMaxBase: boolean;
} {
  const safeXp = Math.max(0, xp || 0);
  let level = 1;
  let remaining = safeXp;

  while (level < MAX_HERO_LEVEL) {
    const need = getXpNeedForLevel(level);
    if (remaining < need) {
      return {
        level,
        paragon: 0,
        displayLabel: `Lv.${level}`,
        currentXp: remaining,
        neededXp: need,
        pct: Math.round((remaining / need) * 100),
        isMaxBase: false,
      };
    }
    remaining -= need;
    level += 1;
  }

  // Lv.60 满级后进入巅峰等级 Paragon 1 ~ 300
  const paragon = Math.min(MAX_PARAGON_LEVEL, Math.floor(remaining / PARAGON_XP_PER_LEVEL));
  const currentXp = paragon >= MAX_PARAGON_LEVEL ? PARAGON_XP_PER_LEVEL : remaining % PARAGON_XP_PER_LEVEL;
  return {
    level: MAX_HERO_LEVEL,
    paragon,
    displayLabel: paragon > 0 ? `Lv.60 · 巅峰 P${paragon}` : 'Lv.60 · 巅峰启程',
    currentXp,
    neededXp: PARAGON_XP_PER_LEVEL,
    pct: Math.min(100, Math.round((currentXp / PARAGON_XP_PER_LEVEL) * 100)),
    isMaxBase: true,
  };
}

export function getBondLevel(bondPoints: number): { level: number; title: string; nextNeed: number } {
  const pts = bondPoints || 0;
  if (pts >= 150) return { level: 5, title: '圣光大天使契约', nextNeed: 150 };
  if (pts >= 100) return { level: 4, title: '阿克汉黄金圣辉', nextNeed: 150 };
  if (pts >= 60) return { level: 3, title: '萨卡兰姆圣光护体', nextNeed: 100 };
  if (pts >= 25) return { level: 2, title: '圣殿骑士共鸣', nextNeed: 60 };
  return { level: 1, title: '初受圣光洗礼', nextNeed: 25 };
}
