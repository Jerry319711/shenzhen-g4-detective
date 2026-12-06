import { AttemptRecord, DetectiveCase, ErrorCause, LearnerProfile, SkillCategory, Subject } from '../types';
import { KNOWLEDGE_CARDS } from '../data/rpgData';
import { createStarterLootBag } from '../data/lootData';
import { DAILY_GRIND_SP_CAP } from '../data/seasonData';

const STORAGE_KEY = 'detective_academy_g4_profile_v1';

export function getTodayStr(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/**
 * 辅助函数：将自由刷题/试卷/BOSS/PK 产出的 SP 严格限制在每日 200 SP 上限内（防 20 分钟速通月度通行证！）
 */
export function applyCappedGrindSp(
  profile: Pick<LearnerProfile, 'seasonPoints' | 'dailyGrindSp'>,
  rawSp: number
): { addedSp: number; nextSeasonPoints: number; nextDailyGrindSp: number } {
  const curDaily = profile.dailyGrindSp || 0;
  const remaining = Math.max(0, DAILY_GRIND_SP_CAP - curDaily);
  const addedSp = Math.min(remaining, Math.max(0, rawSp));
  return {
    addedSp,
    nextSeasonPoints: (profile.seasonPoints || 0) + addedSp,
    nextDailyGrindSp: curDaily + addedSp,
  };
}

export function createDefaultProfile(): LearnerProfile {
  const starter = createStarterLootBag();
  return {
    nickname: 'Henry',
    stars: 10, // 新手起步 10⭐，需认真刷怪攒星买套装与开盲盒！
    totalStarsEarned: 10,
    xp: 0,
    treats: 2,
    bondPoints: 10,
    currentCombo: 0,
    maxCombo: 0,
    streakDays: 1,
    lastActiveDate: getTodayStr(),
    dailyGoal: 3,
    todayCompletedIds: [],
    solvedCaseIds: [],
    attempts: [],
    fugitives: [],
    unlockedGearIds: ['gear_magnifier_basic'],
    equippedGear: { tool: 'gear_magnifier_basic' },
    gearBag: starter.gearBag,
    equippedLoot: starter.equippedLoot,
    lootPity: {
      sinceLastDrop: 0,
      purplePity: 0,
      orangePity: 0,
    },
    unlockedSkinIds: ['skin_classic'],
    equippedSkinId: 'skin_classic',
    skinShards: 0,
    inventory: {
      item_scanner: 1,
      item_fifty: 1,
      item_double_star: 1,
      item_boss_bomb: 1,
      box_bronze: 1,
    },
    seasonPoints: 0,
    dailyGrindSp: 0,
    seasonEliteUnlocked: false,
    claimedFreeTiers: [],
    claimedEliteTiers: [],
    dailyQuestProgress: {
      casesSolved: 0,
      englishSolved: 0,
      mathSolved: 0,
      cluesAllFound: 0,
      examsDone: 0,
      bossHits: 0,
      pvpWins: 0,
    },
    claimedDailyQuestIds: [],
    defeatedBossIds: [],
    collectedCardIds: [],
    claimedAchievementIds: [],
    pvp: {
      rating: 1000,
      wins: 0,
      losses: 0,
      streak: 0,
      bestStreak: 0,
      history: [],
    },
    soundEnabled: true,
    geminiApiKey: '',
    customCases: [],
    examHistory: [],
  };
}

export function loadProfile(): LearnerProfile {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createDefaultProfile();
    const parsed = JSON.parse(raw) as Partial<LearnerProfile>;
    const base = createDefaultProfile();
    const hasBag = Array.isArray(parsed.gearBag) && parsed.gearBag.length > 0;
    const merged: LearnerProfile = {
      ...base,
      ...parsed,
      equippedGear: { ...base.equippedGear, ...(parsed.equippedGear || {}) },
      gearBag: hasBag ? parsed.gearBag! : base.gearBag,
      equippedLoot: hasBag ? { ...(parsed.equippedLoot || {}) } : base.equippedLoot,
      lootPity: {
        ...base.lootPity,
        ...(parsed.lootPity || {}),
      },
      unlockedSkinIds: parsed.unlockedSkinIds?.length ? parsed.unlockedSkinIds : base.unlockedSkinIds,
      equippedSkinId: parsed.equippedSkinId || base.equippedSkinId,
      skinShards: parsed.skinShards ?? 0,
      inventory: parsed.inventory ? { ...parsed.inventory } : base.inventory,
      seasonPoints: parsed.seasonPoints ?? base.seasonPoints,
      dailyGrindSp: parsed.dailyGrindSp ?? 0,
      seasonEliteUnlocked: parsed.seasonEliteUnlocked ?? false,
      claimedFreeTiers: parsed.claimedFreeTiers || [],
      claimedEliteTiers: parsed.claimedEliteTiers || [],
      dailyQuestProgress: {
        ...base.dailyQuestProgress,
        ...(parsed.dailyQuestProgress || {}),
      },
      claimedDailyQuestIds: parsed.claimedDailyQuestIds || [],
      defeatedBossIds: parsed.defeatedBossIds || [],
      collectedCardIds: parsed.collectedCardIds || [],
      claimedAchievementIds: parsed.claimedAchievementIds || [],
      pvp: {
        ...base.pvp,
        ...(parsed.pvp || {}),
        history: parsed.pvp?.history || [],
      },
      examHistory: parsed.examHistory || [],
      xp: parsed.xp ?? base.xp,
      treats: parsed.treats ?? base.treats,
      bondPoints: parsed.bondPoints ?? base.bondPoints,
      currentCombo: parsed.currentCombo ?? 0,
      maxCombo: parsed.maxCombo ?? 0,
    };

    const today = getTodayStr();
    if (merged.lastActiveDate !== today) {
      const prev = new Date(merged.lastActiveDate);
      const curr = new Date(today);
      const diffDays = Math.round((curr.getTime() - prev.getTime()) / (1000 * 60 * 60 * 24));
      merged.streakDays = diffDays === 1 ? merged.streakDays + 1 : 1;
      merged.lastActiveDate = today;
      merged.todayCompletedIds = [];
      merged.dailyGrindSp = 0;
      merged.dailyQuestProgress = {
        casesSolved: 0,
        englishSolved: 0,
        mathSolved: 0,
        cluesAllFound: 0,
        examsDone: 0,
        bossHits: 0,
        pvpWins: 0,
      };
      merged.claimedDailyQuestIds = [];
    }
    return merged;
  } catch {
    return createDefaultProfile();
  }
}

export function saveProfile(profile: LearnerProfile): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
  } catch {
    // ignore quota errors
  }
}

export function recordCaseCompletion(
  profile: LearnerProfile,
  detectiveCase: DetectiveCase,
  stats: {
    wrongAttempts: number;
    hintsUsed: number;
    cluesFoundBeforeAnswer: boolean;
    durationSec: number;
    bonusStars: number;
    doubleStarsActive?: boolean;
    luckyCloverActive?: boolean;
  }
): {
  updated: LearnerProfile;
  earnedStars: number;
  earnedXp: number;
  earnedSp: number;
  newCombo: number;
  unlockedCardId?: string;
  diagnosedCause?: ErrorCause;
} {
  const firstTryPerfect = stats.wrongAttempts === 0;

  let diagnosedCause: ErrorCause | undefined;
  if (stats.wrongAttempts > 0) {
    if (!stats.cluesFoundBeforeAnswer && stats.hintsUsed === 0) {
      diagnosedCause = 'careless';
    } else if (stats.durationSec < 8 && stats.wrongAttempts === 1) {
      diagnosedCause = 'careless';
    } else {
      diagnosedCause = 'concept';
    }
  }

  const keepCombo = firstTryPerfect || (Boolean(stats.luckyCloverActive) && stats.wrongAttempts <= 1);
  const newCombo = keepCombo ? (profile.currentCombo || 0) + 1 : 0;
  const maxCombo = Math.max(profile.maxCombo || 0, newCombo);
  const comboBonus = newCombo >= 3 ? Math.min(5, newCombo) : 0;

  // 防盲猜惩罚 + 防通胀星星产出：
  // 0 错：全额奖励 + 连杀；错 1 次：6 折奖励；连续猜错 ≥2 次：触发防猜题惩罚（扣 1⭐、0 经验、0 赛季点！）
  const isGuessPenalty = stats.wrongAttempts >= 2;
  const clueReward = stats.bonusStars >= 5 ? 3 : stats.bonusStars > 0 ? 1 : 0;
  const rawBaseStars = Math.min(12, detectiveCase.rewardStars) + clueReward + (firstTryPerfect ? 3 : 0) + comboBonus;
  const earnedStars = isGuessPenalty
    ? -1
    : stats.wrongAttempts === 1
    ? Math.max(2, Math.round((stats.doubleStarsActive ? rawBaseStars * 2 : rawBaseStars) * 0.6))
    : stats.doubleStarsActive
    ? rawBaseStars * 2
    : rawBaseStars;
  const earnedXp = isGuessPenalty
    ? 0
    : stats.wrongAttempts === 1
    ? Math.round((detectiveCase.difficulty * 12 + 6) * 0.6)
    : detectiveCase.difficulty * 12 + 12;
  const rawSp = isGuessPenalty ? 0 : 8 + (firstTryPerfect ? 4 : 0) + (stats.bonusStars >= 5 ? 2 : 0);
  const spResult = applyCappedGrindSp(profile, rawSp);
  const earnedSp = spResult.addedSp;
  const earnedTreats = firstTryPerfect && newCombo > 0 && newCombo % 3 === 0 ? 1 : 0;

  const attempt: AttemptRecord = {
    caseId: detectiveCase.id,
    skill: detectiveCase.skill,
    subject: detectiveCase.subject,
    timestamp: Date.now(),
    firstTryPerfect,
    cluesFoundBeforeAnswer: stats.cluesFoundBeforeAnswer,
    hintsUsed: stats.hintsUsed,
    wrongAttempts: stats.wrongAttempts,
    errorCause: diagnosedCause,
    durationSec: stats.durationSec,
  };

  const solvedCaseIds = profile.solvedCaseIds.includes(detectiveCase.id)
    ? profile.solvedCaseIds
    : [...profile.solvedCaseIds, detectiveCase.id];

  const todayCompletedIds = profile.todayCompletedIds.includes(detectiveCase.id)
    ? profile.todayCompletedIds
    : [...profile.todayCompletedIds, detectiveCase.id];

  let unlockedCardId: string | undefined;
  const collectedCardIds = [...(profile.collectedCardIds || [])];
  const candidateCardId =
    detectiveCase.cardId ||
    KNOWLEDGE_CARDS.find((c) => c.skill === detectiveCase.skill && !collectedCardIds.includes(c.id))?.id;
  if (candidateCardId && !collectedCardIds.includes(candidateCardId)) {
    collectedCardIds.push(candidateCardId);
    unlockedCardId = candidateCardId;
  }

  const fugitives = [...profile.fugitives];
  const existingIdx = fugitives.findIndex((f) => f.caseId === detectiveCase.id);

  if (stats.wrongAttempts > 0) {
    if (existingIdx >= 0) {
      fugitives[existingIdx] = {
        ...fugitives[existingIdx],
        cause: diagnosedCause || 'concept',
        status: 'at_large',
        addedAt: Date.now(),
      };
    } else {
      fugitives.unshift({
        caseId: detectiveCase.id,
        suspectName: detectiveCase.suspectName,
        skill: detectiveCase.skill,
        subject: detectiveCase.subject,
        cause: diagnosedCause || 'concept',
        addedAt: Date.now(),
        capturedCount: 0,
        status: 'at_large',
      });
    }
  } else if (existingIdx >= 0 && fugitives[existingIdx].status === 'at_large') {
    fugitives[existingIdx] = {
      ...fugitives[existingIdx],
      status: 'captured',
      capturedCount: fugitives[existingIdx].capturedCount + 1,
    };
  }

  const dqp = profile.dailyQuestProgress || {
    casesSolved: 0, englishSolved: 0, mathSolved: 0, cluesAllFound: 0, examsDone: 0, bossHits: 0, pvpWins: 0,
  };

  const updated: LearnerProfile = {
    ...profile,
    stars: Math.max(0, profile.stars + earnedStars),
    totalStarsEarned: profile.totalStarsEarned + Math.max(0, earnedStars),
    xp: (profile.xp || 0) + earnedXp,
    seasonPoints: spResult.nextSeasonPoints,
    dailyGrindSp: spResult.nextDailyGrindSp,
    treats: (profile.treats || 0) + earnedTreats,
    currentCombo: newCombo,
    maxCombo,
    solvedCaseIds,
    todayCompletedIds,
    collectedCardIds,
    dailyQuestProgress: {
      ...dqp,
      casesSolved: dqp.casesSolved + 1,
      englishSolved: dqp.englishSolved + (detectiveCase.subject === 'english' ? 1 : 0),
      mathSolved: dqp.mathSolved + (detectiveCase.subject === 'math' ? 1 : 0),
      cluesAllFound: dqp.cluesAllFound + (stats.bonusStars >= 5 ? 1 : 0),
    },
    attempts: [attempt, ...profile.attempts].slice(0, 300),
    fugitives,
  };

  return { updated, earnedStars, earnedXp, earnedSp, newCombo, unlockedCardId, diagnosedCause };
}

export interface SkillMasterySummary {
  skill: SkillCategory;
  subject: Subject;
  attempts: number;
  masteryScore: number;
  carelessCount: number;
  conceptCount: number;
}

export function computeSkillMastery(attempts: AttemptRecord[], skills: { id: SkillCategory; subject: Subject }[]): SkillMasterySummary[] {
  return skills.map(({ id, subject }) => {
    const list = attempts.filter((a) => a.skill === id);
    if (list.length === 0) {
      return {
        skill: id,
        subject,
        attempts: 0,
        masteryScore: 50,
        carelessCount: 0,
        conceptCount: 0,
      };
    }
    const carelessCount = list.filter((a) => a.errorCause === 'careless').length;
    const conceptCount = list.filter((a) => a.errorCause === 'concept').length;
    let weightedSum = 0;
    let totalWeight = 0;
    list.slice(0, 12).forEach((a, idx) => {
      const w = Math.max(1, 12 - idx);
      let score = 100;
      if (a.wrongAttempts === 1) score = 68;
      else if (a.wrongAttempts >= 2) score = 40;
      if (a.hintsUsed >= 2) score = Math.max(35, score - 12);
      weightedSum += score * w;
      totalWeight += w;
    });
    return {
      skill: id,
      subject,
      attempts: list.length,
      masteryScore: Math.round(weightedSum / totalWeight),
      carelessCount,
      conceptCount,
    };
  });
}
