import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Clock,
  Crown,
  Globe,
  PenTool,
  RefreshCw,
  Sparkles,
  Swords,
  Trophy,
  Volume2,
  Zap,
} from 'lucide-react';
import {
  DetectiveCase,
  LearnerProfile,
  LootGearInstance,
  LootPityState,
  PvpMatchRecord,
} from '../types';
import {
  LeaderboardKind,
  VirtualPaladin,
  buildGlobalLeaderboard,
  getLiveArenaNewsFeed,
  getPvpRankTier,
  matchVirtualOpponent,
} from '../data/arenaData';
import {
  LOOT_RARITY_META,
  LOOT_SLOT_META,
  MYTHIC_UNIQUE_PITY_MAX,
  ORANGE_PITY_MAX,
  computeHeroPower,
  getEquippedLootMap,
  rollPvpLoot,
} from '../data/lootData';
import { DetectiveAvatar } from './DetectiveAvatar';
import { GearArtwork } from './GearArtwork';
import { MathVisualizer } from './MathVisualizer';
import { ScratchpadDrawer } from './ScratchpadDrawer';
import { ConfettiBurst } from './ConfettiBurst';
import { checkFreeInputAnswer, isFreeInputStep } from '../utils/answerCheck';
import { sound, speakEnglish } from '../utils/sound';

interface Props {
  profile: LearnerProfile;
  allCases: DetectiveCase[];
  onFinishPvp: (payload: {
    record: PvpMatchRecord;
    earnedStars: number;
    earnedXp: number;
    rawSp: number;
    droppedGear: LootGearInstance | null;
    nextPity: LootPityState;
    consolationShards: number;
    missedCases: DetectiveCase[];
    guessPenaltyStars?: number;
  }) => void;
  onEquipLoot: (uid: string) => void;
}

type MatchLengthMode = 'standard12' | 'marathon16';
type RankViewScope = 'nearby' | 'top50' | 'paged';

const PAGE_SIZE = 50;
const ROUND_TIME_SEC = 60; // 充裕 60 秒深度思考与打草稿时间，鼓励孩子沉心审题、绝不急躁！
const WRONG_BASE_DMG = 120; // 答错基础扣血（连错 4~5 题血条清空直接判负！）
const CALM_HEAL_AMOUNT = 45; // 耐心连对 3 题触发圣光治愈回血！

function formatElapsed(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export const ArenaPvpView: React.FC<Props> = ({
  profile,
  allCases,
  onFinishPvp,
  onEquipLoot,
}) => {
  const [subTab, setSubTab] = useState<'pk' | 'rank'>('pk');
  const [rankKind, setRankKind] = useState<LeaderboardKind>('rating');
  const [rankScope, setRankScope] = useState<RankViewScope>('nearby');
  const [rankPage, setRankPage] = useState(1);
  const [liveBump, setLiveBump] = useState(0);
  const [subjectMode, setSubjectMode] = useState<'mixed' | 'english' | 'math'>('mixed');
  const [matchLength, setMatchLength] = useState<MatchLengthMode>('standard12');

  // 匹配 & 对战状态
  const [matching, setMatching] = useState(false);
  const [rival, setRival] = useState<VirtualPaladin | null>(null);
  const [matchCases, setMatchCases] = useState<DetectiveCase[]>([]);
  const [maxHp, setMaxHp] = useState(500);
  const [roundIdx, setRoundIdx] = useState(0);
  const [timeLeft, setTimeLeft] = useState(ROUND_TIME_SEC);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [myHp, setMyHp] = useState(500);
  const [oppHp, setOppHp] = useState(500);
  const [myScore, setMyScore] = useState(0);
  const [oppScore, setOppScore] = useState(0);
  const [calmStreak, setCalmStreak] = useState(0);
  const [rushedWrong, setRushedWrong] = useState(false);
  const [guessPenaltyStars, setGuessPenaltyStars] = useState(0);
  const [freeInput, setFreeInput] = useState('');
  const [lastRoundDmgTaken, setLastRoundDmgTaken] = useState(0);
  const [lastRoundHeal, setLastRoundHeal] = useState(0);
  const [myPicked, setMyPicked] = useState<number | null>(null);
  const [myCorrect, setMyCorrect] = useState<boolean | null>(null);
  const [oppState, setOppState] = useState<'thinking' | 'correct' | 'wrong'>('thinking');
  const [roundDone, setRoundDone] = useState(false);
  const [dmgText, setDmgText] = useState('');
  const [myShake, setMyShake] = useState(false);
  const [oppShake, setOppShake] = useState(false);
  const [missedList, setMissedList] = useState<DetectiveCase[]>([]);
  const [scratchOpen, setScratchOpen] = useState(false);

  // 结算状态
  const [settlement, setSettlement] = useState<{
    record: PvpMatchRecord;
    endReason: 'player_ko' | 'opp_ko' | 'rounds_done';
    earnedStars: number;
    earnedXp: number;
    durationSec: number;
    droppedGear: LootGearInstance | null;
    equippedDrop: boolean;
    pityOrangeGain: number;
    triggeredOrangePity: boolean;
    consolationShards: number;
    nextPity: LootPityState;
  } | null>(null);

  const oppTimerRef = useRef<number | null>(null);
  const tickRef = useRef<number | null>(null);
  const matchElapsedRef = useRef<number | null>(null);

  const pvp = profile.pvp || { rating: 1000, wins: 0, losses: 0, streak: 0, bestStreak: 0, history: [] };
  const totalGames = pvp.wins + pvp.losses;
  const winRate = totalGames > 0 ? Math.round((pvp.wins / totalGames) * 100) : 0;
  const myTier = getPvpRankTier(pvp.rating);
  const myPower = useMemo(() => computeHeroPower(profile), [profile]);
  const equippedLootMap = useMemo(() => getEquippedLootMap(profile), [profile]);

  const board = useMemo(
    () => buildGlobalLeaderboard(profile, rankKind, liveBump),
    [profile, rankKind, liveBump]
  );
  const liveNews = useMemo(() => getLiveArenaNewsFeed(board.epoch), [board.epoch]);

  // 根据视角筛选 1,000 人大榜（我附近 ±15 名 / 全球前 50 / 1000人分页浏览，丝滑不卡顿）
  const totalPages = Math.ceil(board.totalCount / PAGE_SIZE);
  const displayedBoardRows = useMemo(() => {
    if (rankScope === 'top50') return board.rows.slice(0, 50);
    if (rankScope === 'nearby') {
      const idx = Math.max(0, board.playerRow.rank - 1);
      const start = Math.max(0, idx - 15);
      const end = Math.min(board.rows.length, idx + 16);
      return board.rows.slice(start, end);
    }
    const safePage = Math.max(1, Math.min(totalPages, rankPage));
    const start = (safePage - 1) * PAGE_SIZE;
    return board.rows.slice(start, start + PAGE_SIZE);
  }, [board, rankScope, rankPage, totalPages]);

  const clearRoundTimers = () => {
    if (oppTimerRef.current) {
      window.clearTimeout(oppTimerRef.current);
      oppTimerRef.current = null;
    }
    if (tickRef.current) {
      window.clearInterval(tickRef.current);
      tickRef.current = null;
    }
  };

  const clearAllTimers = () => {
    clearRoundTimers();
    if (matchElapsedRef.current) {
      window.clearInterval(matchElapsedRef.current);
      matchElapsedRef.current = null;
    }
  };

  useEffect(() => () => clearAllTimers(), []);

  /**
   * 严选 PK 题目池：彻底剔除简单热身题 (difficulty === 1)！
   * 优先抽难度 3 压轴暗金题（≥ 65%）+ 难度 2 精英进阶题，保证每局 PK 含金量拉满！
   */
  const pickHardPkCases = (mode: 'mixed' | 'english' | 'math', count: number): DetectiveCase[] => {
    const subjectPool = allCases.filter((c) => (mode === 'mixed' ? true : c.subject === mode));
    const hardPool = subjectPool.filter((c) => c.difficulty === 3).sort(() => Math.random() - 0.5);
    const midPool = subjectPool.filter((c) => c.difficulty === 2).sort(() => Math.random() - 0.5);

    const pickFromSubject = (sub: 'english' | 'math', need: number): DetectiveCase[] => {
      const h = hardPool.filter((c) => c.subject === sub);
      const m = midPool.filter((c) => c.subject === sub);
      const wantHard = Math.min(h.length, Math.ceil(need * 0.68));
      const chosen = [...h.slice(0, wantHard), ...m.slice(0, Math.max(0, need - wantHard))];
      if (chosen.length < need) {
        const rest = [...h.slice(wantHard), ...m.slice(Math.max(0, need - wantHard))];
        chosen.push(...rest.slice(0, need - chosen.length));
      }
      return chosen.slice(0, need);
    };

    if (mode === 'mixed') {
      const half = Math.floor(count / 2);
      const eng = pickFromSubject('english', half);
      const math = pickFromSubject('math', count - half);
      return [...eng, ...math].sort(() => Math.random() - 0.5);
    }

    const wantHard = Math.min(hardPool.length, Math.ceil(count * 0.68));
    const chosen = [...hardPool.slice(0, wantHard), ...midPool.slice(0, Math.max(0, count - wantHard))];
    if (chosen.length < count) {
      const rest = [...hardPool.slice(wantHard), ...midPool.slice(Math.max(0, count - wantHard))];
      chosen.push(...rest.slice(0, count - chosen.length));
    }
    return chosen.slice(0, count).sort(() => Math.random() - 0.5);
  };

  const startBattleWith = (target: VirtualPaladin) => {
    clearAllTimers();
    sound.playStepSuccess();
    const totalRounds = matchLength === 'marathon16' ? 16 : 12;
    const hp = matchLength === 'marathon16' ? 600 : 500;
    const picked = pickHardPkCases(subjectMode, totalRounds);

    setRival(target);
    setMatchCases(picked);
    setMaxHp(hp);
    setRoundIdx(0);
    setTimeLeft(ROUND_TIME_SEC);
    setElapsedSec(0);
    setMyHp(hp);
    setOppHp(hp);
    setMyScore(0);
    setOppScore(0);
    setCalmStreak(0);
    setRushedWrong(false);
    setGuessPenaltyStars(0);
    setFreeInput('');
    setLastRoundDmgTaken(0);
    setLastRoundHeal(0);
    setMyPicked(null);
    setMyCorrect(null);
    setOppState('thinking');
    setRoundDone(false);
    setDmgText('');
    setMyShake(false);
    setOppShake(false);
    setMissedList([]);
    setScratchOpen(false);
    setSettlement(null);
    setSubTab('pk');
  };

  const handleQuickMatch = () => {
    setMatching(true);
    sound.playClueFound();
    window.setTimeout(() => {
      setMatching(false);
      const opp = matchVirtualOpponent(pvp.rating, liveBump);
      startBattleWith(opp);
    }, 650);
  };

  // 全场已用时间实时计时器
  useEffect(() => {
    if (!rival || settlement) {
      if (matchElapsedRef.current) {
        window.clearInterval(matchElapsedRef.current);
        matchElapsedRef.current = null;
      }
      return;
    }
    matchElapsedRef.current = window.setInterval(() => {
      setElapsedSec((s) => s + 1);
    }, 1000);
    return () => {
      if (matchElapsedRef.current) {
        window.clearInterval(matchElapsedRef.current);
        matchElapsedRef.current = null;
      }
    };
  }, [rival, settlement]);

  // 每回合倒计时 + 虚拟对手实时深度作答模拟
  useEffect(() => {
    if (!rival || settlement || roundDone || matchCases.length === 0) return;

    clearRoundTimers();
    setTimeLeft(ROUND_TIME_SEC);
    setOppState('thinking');

    const delayMs = Math.max(
      5500,
      Math.min(
        (ROUND_TIME_SEC - 3) * 1000,
        Math.round((rival.avgAnswerSec + (Math.random() * 6 - 3)) * 1000)
      )
    );

    oppTimerRef.current = window.setTimeout(() => {
      const oppOk = Math.random() < rival.accuracy;
      setOppState(oppOk ? 'correct' : 'wrong');
    }, delayMs);

    tickRef.current = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearRoundTimers();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearRoundTimers();
  }, [rival, roundIdx, settlement, roundDone, matchCases.length]);

  useEffect(() => {
    if (!rival || settlement || roundDone || timeLeft > 0) return;
    resolveRound(-1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [timeLeft]);

  const resolveRound = (choiceIdx: number, freeAnswerText?: string) => {
    if (!rival || roundDone) return;
    clearRoundTimers();
    const curCase = matchCases[roundIdx];
    const step = curCase.steps[curCase.steps.length - 1];
    const isFree = isFreeInputStep(step);
    const playerOk =
      choiceIdx === -1
        ? false
        : isFree
        ? checkFreeInputAnswer(freeAnswerText || '', step)
        : choiceIdx === step.correctIndex;
    const spentSec = ROUND_TIME_SEC - timeLeft;

    let finalOppOk = oppState === 'correct';
    if (oppState === 'thinking') {
      finalOppOk = Math.random() < rival.accuracy;
      setOppState(finalOppOk ? 'correct' : 'wrong');
    }

    setMyPicked(choiceIdx);
    setMyCorrect(playerOk);
    setRoundDone(true);

    const powerBonus = myPower >= rival.power ? Math.min(20, Math.round((myPower - rival.power) / 50)) : 0;

    if (playerOk) {
      sound.playStepSuccess();
      const nextStreak = calmStreak + 1;
      setCalmStreak(nextStreak);
      setRushedWrong(false);
      setLastRoundDmgTaken(0);

      // 不比手速、只奖励稳健耐心连对！答对 0 掉血，连对 3 题触发圣光治愈回血！
      const calmBonus = nextStreak >= 2 ? 20 : 0;
      const dmg = (finalOppOk ? 70 : 95) + calmBonus + powerBonus;
      setMyScore((s) => s + 1);
      setOppHp((h) => Math.max(0, h - dmg));
      setOppShake(true);

      let healAmt = 0;
      if (nextStreak % 3 === 0) {
        healAmt = CALM_HEAL_AMOUNT;
        setMyHp((h) => Math.min(maxHp, h + healAmt));
      }
      setLastRoundHeal(healAmt);

      setDmgText(
        healAmt > 0
          ? `💚 耐心3连对！重创 -${dmg} HP · 圣光回血 +${healAmt}！`
          : calmBonus > 0
          ? `🧘 沉着稳健连击 -${dmg} HP！`
          : `⚔️ 精准破题 -${dmg} HP！`
      );
      window.setTimeout(() => {
        setOppShake(false);
        setDmgText('');
      }, 1100);
    } else {
      sound.playGentleOops();
      setCalmStreak(0);
      setLastRoundHeal(0);
      const isRushed = choiceIdx !== -1 && spentSec <= 3;
      setRushedWrong(isRushed);
      setMissedList((prev) => [...prev, curCase]);

      // 答错/超时必掉血；若 3 秒内冲动盲猜答错，触发反盲猜重击 -180 HP + 扣 3⭐ 罚金！
      const taken = isRushed ? 180 : WRONG_BASE_DMG + (finalOppOk ? 20 : 0);
      if (isRushed) {
        setGuessPenaltyStars((p) => p + 3);
      }
      setLastRoundDmgTaken(taken);
      setMyHp((h) => Math.max(0, h - taken));
      setMyShake(true);
      setDmgText(
        choiceIdx === -1
          ? `⏰ 超时受伤 -${taken} HP！`
          : isRushed
          ? `⚠️ 3秒内盲猜重击 -180 HP（扣3⭐）！`
          : `💔 答错掉血 -${taken} HP！慢下来再看仔细~`
      );
      window.setTimeout(() => {
        setMyShake(false);
        setDmgText('');
      }, 1100);
    }

    if (finalOppOk) {
      setOppScore((s) => s + 1);
    }
  };

  const handleNextRound = () => {
    if (!rival) return;
    const playerKo = myHp <= 0;
    const oppKo = oppHp <= 0;
    const hasMoreRounds = roundIdx < matchCases.length - 1;

    if (!playerKo && !oppKo && hasMoreRounds) {
      setRoundIdx((i) => i + 1);
      setMyPicked(null);
      setMyCorrect(null);
      setRushedWrong(false);
      setFreeInput('');
      setLastRoundDmgTaken(0);
      setLastRoundHeal(0);
      setRoundDone(false);
      return;
    }

    clearAllTimers();
    const endReason: 'player_ko' | 'opp_ko' | 'rounds_done' = playerKo
      ? 'player_ko'
      : oppKo
      ? 'opp_ko'
      : 'rounds_done';
    const won = playerKo
      ? false
      : oppKo
      ? true
      : myScore > oppScore || (myScore === oppScore && myHp >= oppHp);
    const isMarathon = matchCases.length >= 16;
    // 严格 Elo 长线爬分（+12~+22 分/胜，-10~-18 分/负），彻底杜绝一天刷到榜首！
    const ratingDelta = won
      ? Math.max(12, Math.min(22, (isMarathon ? 18 : 14) + Math.round((rival.rating - pvp.rating) / 60)))
      : -Math.max(10, Math.min(18, (playerKo ? 15 : 11) + Math.round((pvp.rating - rival.rating) / 80)));

    // 珍稀爆装 + 双保底幸运值引擎：赢局涨暗金幸运值，16 题巅峰胜有极稀有 0.12% 神话暗金！
    const lootRes = rollPvpLoot(won, rival.rating, rival.name, isMarathon, profile.lootPity);
    const droppedGear = lootRes.drops[0] || null;
    const earnedStars = won ? (isMarathon ? 36 : 26) : (isMarathon ? 12 : 8);
    const earnedXp = won ? (isMarathon ? 95 : 70) : 35;
    const rawSp = won ? (isMarathon ? 40 : 30) : 12;

    const record: PvpMatchRecord = {
      id: `pvp_${Date.now()}`,
      opponentName: rival.name,
      opponentFlag: rival.flag,
      opponentRating: rival.rating,
      subject: subjectMode,
      won,
      myScore,
      oppScore,
      ratingDelta,
      droppedGearName: droppedGear?.name,
      timestamp: Date.now(),
    };

    if (won) sound.playCaseSolved();
    else sound.playHint();

    setLiveBump((b) => b + 1);
    onFinishPvp({
      record,
      earnedStars,
      earnedXp,
      rawSp,
      droppedGear,
      nextPity: lootRes.nextPity,
      consolationShards: lootRes.consolationShards,
      missedCases: missedList,
      guessPenaltyStars,
    });

    setSettlement({
      record,
      endReason,
      earnedStars,
      earnedXp,
      durationSec: elapsedSec,
      droppedGear,
      equippedDrop: false,
      pityOrangeGain: lootRes.pityOrangeGain,
      triggeredOrangePity: lootRes.triggeredOrangePity,
      consolationShards: lootRes.consolationShards,
      nextPity: lootRes.nextPity,
    });
  };

  // ================= 现场 PK 结算面板 =================
  if (rival && settlement) {
    const { record, endReason, earnedStars, earnedXp, durationSec, droppedGear, equippedDrop } = settlement;
    const rarityMeta = droppedGear ? LOOT_RARITY_META[droppedGear.rarity] : null;
    const nextTotal = pvp.wins + pvp.losses;
    const nextWinRate = nextTotal > 0 ? Math.round((pvp.wins / nextTotal) * 100) : 0;

    return (
      <div className="fade-in" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        {record.won && <ConfettiBurst />}
        <div className="card card-warm" style={{ textAlign: 'center', padding: '26px 20px' }}>
          <div style={{ marginBottom: 10 }}>
            <span className="stamp-closed">
              {endReason === 'opp_ko'
                ? '🏆 提前清空对手血条 · 沉着斩杀 KO！'
                : endReason === 'player_ko'
                ? '💔 生命值归零遗憾落败 · 慢下来就能赢！'
                : record.won
                ? '🏆 硬核排位稳健胜利！'
                : '🛡️ 虽败犹荣 · 越战越勇！'}
            </span>
          </div>

          <div
            style={{
              maxWidth: 540,
              margin: '0 auto 10px',
              padding: '8px 14px',
              borderRadius: 12,
              background: record.won ? 'rgba(6, 78, 59, 0.35)' : 'rgba(124, 45, 18, 0.32)',
              border: `1px solid ${record.won ? '#34D399' : '#FB923C'}`,
              fontSize: 13,
              fontWeight: 700,
              color: record.won ? '#A7F3D0' : '#FED7AA',
            }}
          >
            {record.won
              ? '🧘 太棒了！你沉住气仔细审题，不急不躁，稳稳拿下了这场硬核 PK！'
              : endReason === 'player_ko'
              ? '💙 别灰心！这次因为答错掉光了血量，说明有些题点得有点急哦~ 先看看下面整理的错题思路，下局每题多花 10 秒读清关键词，一定能满血反杀！'
              : '💙 已经非常棒了！把下面这几道难题看懂记住，下次沉着应战稳稳赢回来！'}
          </div>

          <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 24, margin: '12px 0', flexWrap: 'wrap' }}>
            <div style={{ textAlign: 'center' }}>
              <DetectiveAvatar
                mood={record.won ? 'celebrating' : 'encouraging'}
                skinId={profile.equippedSkinId}
                equippedGear={profile.equippedGear}
                equippedLoot={equippedLootMap}
                size={104}
              />
              <div style={{ fontWeight: 900, fontSize: 15, color: '#FDE68A' }}>{profile.nickname}</div>
              <div style={{ fontSize: 22, fontWeight: 900, color: '#34D399' }}>
                {record.myScore} / {matchCases.length}
              </div>
            </div>

            <div style={{ fontSize: 24, fontWeight: 900, color: '#F59E0B' }}>VS</div>

            <div style={{ textAlign: 'center' }}>
              <DetectiveAvatar
                mood={record.won ? 'thinking' : 'celebrating'}
                skinId={rival.skinId}
                equippedGear={rival.equippedGear}
                size={104}
              />
              <div style={{ fontWeight: 900, fontSize: 15, color: '#FCA5A5' }}>
                {rival.flag} {rival.name}
              </div>
              <div style={{ fontSize: 22, fontWeight: 900, color: '#FDBA74' }}>
                {record.oppScore} / {matchCases.length}
              </div>
            </div>
          </div>

          <div
            style={{
              display: 'inline-flex',
              gap: 12,
              flexWrap: 'wrap',
              justifyContent: 'center',
              background: '#120F18',
              padding: '10px 18px',
              borderRadius: 14,
              border: '1.5px solid #8C6229',
              marginBottom: 14,
              fontSize: 13.5,
              fontWeight: 800,
            }}
          >
            <span style={{ color: record.ratingDelta >= 0 ? '#34D399' : '#FDBA74' }}>
              🏆 天梯分 {record.ratingDelta >= 0 ? `+${record.ratingDelta}` : record.ratingDelta}（当前 {pvp.rating}）
            </span>
            <span style={{ color: '#60A5FA' }}>📊 总胜率 {nextWinRate}%</span>
            <span style={{ color: '#FDE047' }}>⭐ +{earnedStars}</span>
            <span style={{ color: '#C084FC' }}>⚡ +{earnedXp} XP</span>
            <span style={{ color: '#94A3B8' }}>⏱ 鏖战 {formatElapsed(durationSec)}</span>
            {settlement.consolationShards > 0 && (
              <span style={{ color: '#A855F7' }}>🧩 +{settlement.consolationShards} 碎片</span>
            )}
          </div>

          <div style={{ maxWidth: 480, margin: '0 auto 12px', padding: '7px 12px', borderRadius: 11, background: '#120F18', border: '1.5px solid #9A3412', fontSize: 12.5, fontWeight: 800, color: '#FDBA74' }}>
            {settlement.triggeredOrangePity
              ? '🌟 保底幸运值蓄满触发！本场 100% 必爆极品高阶装备！'
              : `🔥 暗金幸运值：${settlement.nextPity.orangePity} / ${ORANGE_PITY_MAX} · 👑 神话暗金天命：${settlement.nextPity.mythicUniquePity || 0} / ${MYTHIC_UNIQUE_PITY_MAX}`}
          </div>

          {droppedGear && rarityMeta && (
            <div
              className={`loot-beam-card ${
                droppedGear.rarity === 'mythic_unique'
                  ? 'mythic-unique-slot'
                  : droppedGear.rarity === 'orange'
                  ? 'legendary-slot'
                  : droppedGear.rarity === 'mythic'
                  ? 'mythic-slot'
                  : ''
              }`}
              style={{
                maxWidth: 480,
                margin: '0 auto 16px',
                border: `2px solid ${rarityMeta.border}`,
                boxShadow: rarityMeta.glow,
                textAlign: 'left',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                <span className="pill" style={{ background: rarityMeta.bg, color: rarityMeta.color, border: `1px solid ${rarityMeta.border}` }}>
                  ✨ PK 战利品爆装 · {rarityMeta.label}
                </span>
                <span className="pill pill-amber">⚔️ 战力 {droppedGear.power}</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <GearArtwork item={droppedGear} size={56} />
                  <div>
                    <div style={{ fontSize: 17, fontWeight: 900, color: rarityMeta.color }}>
                      {droppedGear.name}
                    </div>
                    <div style={{ fontSize: 12.5, color: '#D6C7B2', marginTop: 2 }}>
                      部位：{LOOT_SLOT_META[droppedGear.slot].label} ·{' '}
                      {droppedGear.stats.map((s) => `${s.label}+${s.value}`).join(' / ')}
                    </div>
                  </div>
                </div>
                <button
                  className={equippedDrop ? 'btn-mint' : 'btn-primary'}
                  style={{ padding: '8px 14px', fontSize: 13 }}
                  disabled={equippedDrop}
                  onClick={() => {
                    sound.playUnlock();
                    onEquipLoot(droppedGear.uid);
                    setSettlement((prev) => (prev ? { ...prev, equippedDrop: true } : null));
                  }}
                >
                  {equippedDrop ? '✓ 已穿上身' : '一键穿上身！'}
                </button>
              </div>
            </div>
          )}

          {missedList.length > 0 && (
            <div
              style={{
                textAlign: 'left',
                maxWidth: 620,
                margin: '0 auto 16px',
                background: '#120F18',
                border: '1.5px solid #453953',
                borderRadius: 14,
                padding: '12px 14px',
              }}
            >
              <div style={{ fontWeight: 900, fontSize: 14, color: '#FDBA74', marginBottom: 6 }}>
                💡 本场高难错题复盘（已自动收入复仇通缉榜）：
              </div>
              {missedList.map((mc) => (
                <div key={mc.id} style={{ fontSize: 13, color: '#E2E8F0', marginBottom: 6 }}>
                  • <strong>{mc.title}</strong>：{mc.goldenRule}
                </div>
              ))}
            </div>
          )}

          <div style={{ display: 'flex', justifyContent: 'center', gap: 10, flexWrap: 'wrap' }}>
            <button className="btn-primary" onClick={() => startBattleWith(rival)}>
              <RefreshCw size={16} /> 再战 {rival.name}！
            </button>
            <button className="btn-sky" onClick={handleQuickMatch}>
              <Swords size={16} /> 匹配新对手
            </button>
            <button
              className="btn-soft"
              onClick={() => {
                setRival(null);
                setSettlement(null);
                setSubTab('rank');
              }}
            >
              <Globe size={16} /> 查看全球 {board.totalCount} 人最新排名
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ================= 现场 12~16 回合深度高难 PK 战斗画面 =================
  if (rival && matchCases[roundIdx]) {
    const curCase = matchCases[roundIdx];
    const step = curCase.steps[curCase.steps.length - 1];
    const totalRounds = matchCases.length;

    return (
      <div className="fade-in" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
          <button
            className="btn-soft"
            onClick={() => {
              clearAllTimers();
              setRival(null);
            }}
          >
            <ArrowLeft size={16} /> 撤出竞技场
          </button>
          <div style={{ display: 'flex', gap: 7, alignItems: 'center', flexWrap: 'wrap' }}>
            <span className="pill pill-amber">⚔️ 第 {roundIdx + 1} / {totalRounds} 题</span>
            <span className="pill pill-purple">
              <Clock size={12} /> 已战 {formatElapsed(elapsedSec)}
            </span>
            <span
              className="pill"
              style={{
                background: timeLeft <= 7 ? 'rgba(220,38,38,0.35)' : 'rgba(37,99,235,0.28)',
                color: timeLeft <= 7 ? '#FCA5A5' : '#93C5FD',
                border: `1px solid ${timeLeft <= 7 ? '#EF4444' : '#3B82F6'}`,
              }}
            >
              ⏱ 本题剩余 {timeLeft}s
            </span>
            {curCase.subject === 'math' && (
              <button className="btn-soft" style={{ padding: '5px 11px', fontSize: 12.5 }} onClick={() => setScratchOpen(true)}>
                <PenTool size={14} /> 打草稿
              </button>
            )}
          </div>
        </div>

        {/* 双圣骑士实时对决舞台（真实扣血，血空判负！） */}
        <div className="combat-arena" style={{ borderColor: myHp <= maxHp * 0.35 ? '#EF4444' : '#F59E0B' }}>
          {dmgText && <div className="dmg-popup">{dmgText}</div>}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr auto 1fr', gap: 12, alignItems: 'center' }}>
            <div
              className={myShake ? 'monster-hit' : undefined}
              style={{ display: 'flex', alignItems: 'center', gap: 10 }}
            >
              <DetectiveAvatar
                mood={myCorrect === true ? 'celebrating' : myCorrect === false ? 'encouraging' : 'happy'}
                skinId={profile.equippedSkinId}
                equippedGear={profile.equippedGear}
                equippedLoot={equippedLootMap}
                size={84}
              />
              <div style={{ flex: 1, minWidth: 100 }}>
                <div style={{ fontWeight: 900, fontSize: 14.5, color: '#FDE68A' }}>
                  {profile.nickname}（战力 {myPower}）
                </div>
                <div className="hp-bar-shell" style={{ height: 14, marginTop: 4 }}>
                  <div
                    className="hp-bar-fill"
                    style={{
                      width: `${Math.round((myHp / maxHp) * 100)}%`,
                      background:
                        myHp <= maxHp * 0.3
                          ? 'linear-gradient(90deg, #DC2626, #F87171)'
                          : myHp <= maxHp * 0.6
                          ? 'linear-gradient(90deg, #D97706, #FACC15)'
                          : 'linear-gradient(90deg, #059669, #34D399)',
                    }}
                  />
                </div>
                <div style={{ fontSize: 12, fontWeight: 800, color: myHp <= maxHp * 0.3 ? '#FCA5A5' : '#6EE7B7', marginTop: 3 }}>
                  ❤️ HP {myHp}/{maxHp} · 已对 {myScore} 题{calmStreak >= 1 ? ` · 🧘连对${calmStreak}` : ''}
                </div>
              </div>
            </div>

            <div style={{ textAlign: 'center', fontWeight: 900, fontSize: 20, color: '#FACC15' }}>VS</div>

            <div
              className={oppShake ? 'monster-hit' : undefined}
              style={{ display: 'flex', alignItems: 'center', gap: 10, flexDirection: 'row-reverse' }}
            >
              <DetectiveAvatar
                mood={oppState === 'correct' ? 'celebrating' : 'thinking'}
                skinId={rival.skinId}
                equippedGear={rival.equippedGear}
                size={84}
              />
              <div style={{ flex: 1, minWidth: 100, textAlign: 'right' }}>
                <div style={{ fontWeight: 900, fontSize: 14.5, color: '#FCA5A5' }}>
                  {rival.flag} {rival.name}（战力 {rival.power}）
                </div>
                <div className="hp-bar-shell" style={{ height: 14, marginTop: 4 }}>
                  <div className="hp-bar-fill" style={{ width: `${Math.round((oppHp / maxHp) * 100)}%` }} />
                </div>
                <div style={{ fontSize: 12, fontWeight: 800, color: '#FDBA74', marginTop: 3 }}>
                  ❤️ HP {oppHp}/{maxHp} ·{' '}
                  {oppState === 'thinking'
                    ? '🤔 对手正在演算…'
                    : oppState === 'correct'
                    ? `⚡ 对手答对（${oppScore}分）`
                    : `💨 对手答错（${oppScore}分）`}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* 鼓励耐心审题、切忌急躁横幅 */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 8,
            padding: '8px 14px',
            borderRadius: 12,
            background: 'rgba(14, 116, 144, 0.22)',
            border: '1px solid rgba(56, 189, 248, 0.45)',
            fontSize: 12.5,
            fontWeight: 800,
            color: '#BAE6FD',
          }}
        >
          <span>
            🧘 圣骑士稳健心法：<strong>答错掉血（血空即输）</strong>，答对 0 掉血！不比手速，60 秒充裕审题，连对 3 题触发 <strong>💚 圣光回血 +{CALM_HEAL_AMOUNT} HP</strong>！
          </span>
          {!roundDone && ROUND_TIME_SEC - timeLeft < 3 && (
            <span className="pill pill-amber" style={{ fontSize: 11.5 }}>
              👀 先默读完题目再选，别着急哦~
            </span>
          )}
        </div>

        {/* 题目作答区（仅中高难题！） */}
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            <div>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                <span className={`pill ${curCase.subject === 'english' ? 'pill-blue' : 'pill-green'}`}>
                  {curCase.subject === 'english' ? '🇬🇧 英语高难 PK' : '🧮 数学压轴 PK'} · {curCase.textbookRef}
                </span>
                <span className={`pill ${curCase.difficulty === 3 ? 'pill-orange' : 'pill-purple'}`}>
                  {curCase.difficulty === 3 ? '🔥 暗金压轴首领题' : '⚡ 精英进阶题'}
                </span>
              </div>
              <h3 style={{ margin: '6px 0 0', fontSize: 19, fontWeight: 900, color: '#FDE68A' }}>
                {curCase.title}
              </h3>
              <div style={{ fontSize: 13, color: '#B6A995', marginTop: 2 }}>{curCase.storyIntro}</div>
            </div>
            {curCase.readAloudText && (
              <button className="btn-soft" onClick={() => speakEnglish(curCase.readAloudText!)}>
                <Volume2 size={15} /> 朗读
              </button>
            )}
          </div>

          <div className="clue-board" style={{ fontSize: 18 }}>
            {curCase.tokens.map((tok, i) => (
              <span key={i} className={`clue-token ${tok.isBlank ? 'blank-slot' : ''}`}>
                {tok.isBlank ? (roundDone ? step.options[step.correctIndex] : '___') : tok.text}
              </span>
            ))}
          </div>

          {curCase.visual && (
            <div className="math-visual-light">
              <MathVisualizer spec={curCase.visual} stage={roundDone ? 1 : 0} />
            </div>
          )}

          <div style={{ fontSize: 16, fontWeight: 800, color: '#FEF3C7' }}>
            🎯 {curCase.steps.length > 1 ? `综合决胜：${step.prompt.replace(/^第[二三]步（.*?）：|^第[二三]步：/, '')}` : step.prompt}
          </div>

          {isFreeInputStep(step) ? (
            <div
              style={{
                background: '#120F18',
                border: '2px solid #10B981',
                borderRadius: 14,
                padding: '12px 14px',
                display: 'flex',
                flexDirection: 'column',
                gap: 9,
              }}
            >
              <div style={{ fontSize: 12.5, fontWeight: 800, color: '#6EE7B7' }}>
                📝 真实手填应用题 PK（无选项防盲猜！请用草稿纸算准再输入答案）
              </div>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
                <input
                  type="text"
                  inputMode={curCase.subject === 'math' ? 'decimal' : 'text'}
                  disabled={roundDone}
                  value={freeInput}
                  onChange={(e) => setFreeInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && freeInput.trim()) resolveRound(0, freeInput);
                  }}
                  placeholder={step.inputPlaceholder || '请输入计算结果…'}
                  style={{
                    flex: 1,
                    minWidth: 160,
                    padding: '11px 13px',
                    borderRadius: 11,
                    border: '2px solid #3B304D',
                    background: '#1C1726',
                    color: '#FEF3C7',
                    fontSize: 18,
                    fontWeight: 900,
                    outline: 'none',
                  }}
                />
                {step.inputUnit && (
                  <span className="pill pill-amber" style={{ fontSize: 14, padding: '7px 11px' }}>
                    {step.inputUnit}
                  </span>
                )}
                <button
                  type="button"
                  className="btn-primary"
                  disabled={roundDone || !freeInput.trim()}
                  onClick={() => resolveRound(0, freeInput)}
                  style={{ padding: '11px 18px', fontSize: 14.5 }}
                >
                  ⚔️ 提交答案
                </button>
              </div>
            </div>
          ) : (
            <div className="option-grid">
              {step.options.map((opt, idx) => {
                const isRight = roundDone && idx === step.correctIndex;
                const isWrongMine = roundDone && myPicked === idx && !isRight;
                return (
                  <button
                    key={idx}
                    type="button"
                    disabled={roundDone}
                    onClick={() => resolveRound(idx)}
                    className={`option-btn ${isRight ? 'correct' : isWrongMine ? 'tried-wrong' : ''}`}
                  >
                    <span className="option-letter">{['A', 'B', 'C', 'D'][idx]}</span>
                    <span>{opt}</span>
                  </button>
                );
              })}
            </div>
          )}

          {roundDone && (
            <div
              className="fade-in"
              style={{
                background: myHp <= 0 ? 'rgba(153, 27, 27, 0.45)' : myCorrect ? 'rgba(6,78,59,0.45)' : 'rgba(124,45,18,0.42)',
                border: `1.5px solid ${myHp <= 0 ? '#EF4444' : myCorrect ? '#34D399' : '#FB923C'}`,
                borderRadius: 14,
                padding: '12px 14px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 12,
                flexWrap: 'wrap',
              }}
            >
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 900, fontSize: 15, color: myHp <= 0 ? '#FCA5A5' : myCorrect ? '#6EE7B7' : '#FDBA74' }}>
                  {myCorrect
                    ? lastRoundHeal > 0
                      ? `💚 太沉着了！连续耐心做对 3 题，重创对手并圣光回血 +${lastRoundHeal} HP！`
                      : '🧘 沉着稳健！答对 0 掉血，成功重创对手！'
                    : myHp <= 0
                    ? `💔 答错扣血 -${lastRoundDmgTaken} HP，生命值已归零！正确答案是【${step.options[step.correctIndex]}】`
                    : `💔 答错掉血 -${lastRoundDmgTaken} HP（剩余 ${myHp} HP）！正确答案是【${step.options[step.correctIndex]}】`}
                </div>
                {!myCorrect && (
                  <div style={{ fontSize: 12.5, color: '#FEF08A', fontWeight: 700, marginTop: 4 }}>
                    {myHp <= 0
                      ? '💙 别气馁！慢下来把下面这条核心思路看懂，下一局沉住气一定赢回来！'
                      : rushedWrong
                      ? '⏱️ 刚才 3 秒内点太急啦！我们不比手速、只比稳准，下一题先默读一遍再选，连对 3 题就能把血回回来！'
                      : '🧘 稳住别急躁！深呼吸看清题目关键词，只要接下来耐心连对 3 题就能触发圣光回血 +45 HP！'}
                  </div>
                )}
                <div style={{ fontSize: 13, color: '#F5EFE4', marginTop: 4 }}>
                  📜 核心思路：{curCase.goldenRule}
                </div>
              </div>
              <button className="btn-primary" onClick={handleNextRound}>
                {myHp <= 0
                  ? '💔 血量耗尽 · 查看复盘与鼓励 →'
                  : oppHp <= 0
                  ? '🏆 对手血空 KO！领取胜利与爆装 →'
                  : roundIdx < totalRounds - 1
                  ? `稳住打下一题 (${roundIdx + 2}/${totalRounds}) →`
                  : '查看 PK 胜负与爆装！'}
              </button>
            </div>
          )}
        </div>

        <ScratchpadDrawer open={scratchOpen} onClose={() => setScratchOpen(false)} />
      </div>
    );
  }

  // ================= 主界面：PK 竞技场大厅 & 全球 121 人虚拟排行榜 =================
  return (
    <div className="fade-in" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {/* 顶部全球排名与 PK 战绩总览横幅 */}
      <div
        className="card card-warm"
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 16,
          flexWrap: 'wrap',
          borderColor: '#F59E0B',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <DetectiveAvatar
            mood="happy"
            skinId={profile.equippedSkinId}
            equippedGear={profile.equippedGear}
            equippedLoot={equippedLootMap}
            size={92}
          />
          <div>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 4 }}>
              <span className="pill pill-amber">{myTier.badge} {myTier.title}</span>
              <span className="pill pill-purple">🌍 全球第 #{board.playerRow.rank} / {board.totalCount} 名</span>
              <span className="pill pill-green">超越全球 {board.beatPct}% 圣骑士</span>
            </div>
            <h2 style={{ margin: '2px 0', fontSize: 22, fontWeight: 900, color: '#FDE68A' }}>
              庇护所全球 PK 竞技场 & 1000 人世界天梯榜
            </h2>
            <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap', fontSize: 13.5, fontWeight: 800, color: '#D6C7B2', marginTop: 4 }}>
              <span>🏆 天梯分：<strong style={{ color: '#FDE047' }}>{pvp.rating}</strong></span>
              <span>⚔️ 总战力：<strong style={{ color: '#FB923C' }}>{myPower}</strong></span>
              <span>📊 胜率：<strong style={{ color: '#34D399' }}>{winRate}%</strong>（{pvp.wins}胜 {pvp.losses}负）</span>
              <span>🔥 连胜：<strong style={{ color: '#FCA5A5' }}>{pvp.streak}</strong>（最高 {pvp.bestStreak}）</span>
            </div>
          </div>
        </div>
      </div>

      {/* 双页签切换 */}
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        <button
          className="btn-soft"
          style={{
            background: subTab === 'pk' ? '#DC2626' : '#221C2C',
            color: subTab === 'pk' ? '#FEF3C7' : '#D6C7B2',
            borderColor: subTab === 'pk' ? '#F59E0B' : '#4A3D58',
            padding: '9px 16px',
            fontSize: 14,
          }}
          onClick={() => setSubTab('pk')}
        >
          <Swords size={16} /> 现场硬核 PK 对决（5~10分钟）
        </button>
        <button
          className="btn-soft"
          style={{
            background: subTab === 'rank' ? '#DC2626' : '#221C2C',
            color: subTab === 'rank' ? '#FEF3C7' : '#D6C7B2',
            borderColor: subTab === 'rank' ? '#F59E0B' : '#4A3D58',
            padding: '9px 16px',
            fontSize: 14,
          }}
          onClick={() => setSubTab('rank')}
        >
          <Globe size={16} /> 全球圣骑士排行榜（Top {board.totalCount}）
        </button>
      </div>

      {/* ================= Tab 1: 现场硬核 PK 大厅 ================= */}
      {subTab === 'pk' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div
            className="card"
            style={{
              background: 'radial-gradient(circle at 50% 20%, #341422 0%, #161121 68%)',
              borderColor: '#DC2626',
              textAlign: 'center',
              padding: '24px 18px',
            }}
          >
            <div style={{ fontSize: 13, fontWeight: 800, color: '#FCA5A5', marginBottom: 6 }}>
              ❤️ 真实血条对决：答错必掉血、血空即判负！答对 0 掉血 · 每题充裕 60 秒审题 · 连对 3 题圣光回血 +{CALM_HEAL_AMOUNT} HP！
            </div>
            <h3 style={{ margin: '0 0 14px', fontSize: 22, fontWeight: 900, color: '#FDE68A' }}>
              配置你的硬核 PK 排位赛
            </h3>

            {/* 赛制时长选择（5~10分钟） */}
            <div style={{ display: 'flex', justifyContent: 'center', gap: 10, flexWrap: 'wrap', marginBottom: 14 }}>
              <button
                type="button"
                className="btn-soft"
                style={{
                  background: matchLength === 'standard12' ? '#D97706' : '#1E182B',
                  borderColor: matchLength === 'standard12' ? '#FACC15' : '#453953',
                  color: matchLength === 'standard12' ? '#1C1008' : '#FDE68A',
                  padding: '9px 14px',
                }}
                onClick={() => setMatchLength('standard12')}
              >
                ⚔️ 12 题标准排位（❤️ 500 HP · 约 5~7 分钟）
              </button>
              <button
                type="button"
                className="btn-soft"
                style={{
                  background: matchLength === 'marathon16' ? '#D97706' : '#1E182B',
                  borderColor: matchLength === 'marathon16' ? '#FACC15' : '#453953',
                  color: matchLength === 'marathon16' ? '#1C1008' : '#FDE68A',
                  padding: '9px 14px',
                }}
                onClick={() => setMatchLength('marathon16')}
              >
                👑 16 题巅峰大师赛（❤️ 600 HP · 紫装高产 / 珍稀掉橙）
              </button>
            </div>

            {/* 科目选择 */}
            <div style={{ display: 'flex', justifyContent: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 18 }}>
              {(
                [
                  { id: 'mixed', label: '🏆 英数全能高难（推荐）' },
                  { id: 'english', label: '🇬🇧 英语压轴陷阱专场' },
                  { id: 'math', label: '🧮 数学奥数逻辑专场' },
                ] as const
              ).map((m) => (
                <button
                  key={m.id}
                  type="button"
                  className="btn-soft"
                  style={{
                    background: subjectMode === m.id ? '#7C3AED' : '#1E182B',
                    borderColor: subjectMode === m.id ? '#C084FC' : '#453953',
                    color: '#FEF3C7',
                  }}
                  onClick={() => setSubjectMode(m.id)}
                >
                  {m.label}
                </button>
              ))}
            </div>

            <button
              className="btn-primary"
              disabled={matching}
              style={{ padding: '14px 32px', fontSize: 17 }}
              onClick={handleQuickMatch}
            >
              {matching ? (
                <>🔍 正在全球 1000 名圣骑士中匹配同段位对手...</>
              ) : (
                <>
                  <Zap size={19} /> 匹配同段位对手，开启 {matchLength === 'marathon16' ? '16 题巅峰' : '12 题硬核'} PK！
                </>
              )}
            </button>

            <p style={{ margin: '12px 0 0', fontSize: 12.5, color: '#B6A995' }}>
              💡 也可切换「🌍 全球圣骑士排行榜（Top 1000）」直接点名挑战排名靠前的全球高手一路超车！
            </p>
          </div>

          {/* 最近 PK 战报 */}
          <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <h3 style={{ margin: 0, fontSize: 17, fontWeight: 900, color: '#FDE68A', display: 'flex', alignItems: 'center', gap: 7 }}>
              <Trophy size={18} color="#F59E0B" /> 最近 PK 战绩记录（共 {totalGames} 场 · 胜率 {winRate}%）
            </h3>
            {(pvp.history || []).length === 0 ? (
              <div style={{ fontSize: 13.5, color: '#B6A995', padding: '10px 0' }}>
                还没有 PK 记录！点上方红色按钮立刻开启你的第一场 12 题硬核排位赛吧！
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {pvp.history.slice(0, 10).map((h) => (
                  <div
                    key={h.id}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 10,
                      flexWrap: 'wrap',
                      padding: '10px 14px',
                      borderRadius: 12,
                      background: h.won ? 'rgba(6,78,59,0.28)' : 'rgba(124,45,18,0.22)',
                      border: `1.5px solid ${h.won ? '#10B981' : '#EA580C'}`,
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <span className={`pill ${h.won ? 'pill-green' : 'pill-orange'}`}>
                        {h.won ? '胜' : '惜败'}
                      </span>
                      <span style={{ fontWeight: 800, fontSize: 14 }}>
                        VS {h.opponentFlag} {h.opponentName}
                      </span>
                      <span style={{ fontSize: 12.5, color: '#B6A995' }}>
                        比分 {h.myScore}:{h.oppScore}
                      </span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12.5, fontWeight: 800 }}>
                      {h.droppedGearName && (
                        <span className="pill pill-purple">🎁 爆出 {h.droppedGearName}</span>
                      )}
                      <span style={{ color: h.ratingDelta >= 0 ? '#34D399' : '#FDBA74' }}>
                        {h.ratingDelta >= 0 ? `+${h.ratingDelta}` : h.ratingDelta} 分
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ================= Tab 2: 全球 1,000 人实时动态圣骑士排行榜 ================= */}
      {subTab === 'rank' && (
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
              <h3 style={{ margin: 0, fontSize: 18, fontWeight: 900, color: '#FDE68A', display: 'flex', alignItems: 'center', gap: 7 }}>
                <Crown size={20} color="#FACC15" /> 全球 {board.totalCount} 名圣骑士实时动态榜
              </h3>
              <button
                type="button"
                className="btn-soft"
                style={{ padding: '4px 10px', fontSize: 11.5, borderColor: '#34D399', color: '#6EE7B7' }}
                onClick={() => {
                  sound.playClueFound();
                  setLiveBump((b) => b + 1);
                }}
              >
                <RefreshCw size={12} /> 刷新实时战况
              </button>
            </div>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              {(
                [
                  { id: 'rating', label: '🏆 PK 天梯榜' },
                  { id: 'power', label: '⚔️ 装备战力榜' },
                  { id: 'stars', label: '⭐ 学霸总星榜' },
                ] as { id: LeaderboardKind; label: string }[]
              ).map((b) => (
                <button
                  key={b.id}
                  type="button"
                  className="btn-soft"
                  style={{
                    padding: '6px 11px',
                    fontSize: 12.5,
                    background: rankKind === b.id ? '#D97706' : '#1E182B',
                    color: rankKind === b.id ? '#1C1008' : '#FDE68A',
                    borderColor: rankKind === b.id ? '#FACC15' : '#453953',
                  }}
                  onClick={() => setRankKind(b.id)}
                >
                  {b.label}
                </button>
              ))}
            </div>
          </div>

          {/* 全球实时战报快讯（每 10 分钟与刷新动态更新！） */}
          <div
            style={{
              padding: '9px 12px',
              borderRadius: 12,
              background: 'rgba(15, 23, 42, 0.72)',
              border: '1px solid #334155',
              display: 'flex',
              flexDirection: 'column',
              gap: 4,
              fontSize: 12,
              fontWeight: 700,
              color: '#BAE6FD',
            }}
          >
            <div style={{ fontSize: 11, fontWeight: 900, color: '#34D399' }}>
              📡 全球 1000 人实时天梯动态（对手每日与每 10 分钟持续冲榜竞争！）
            </div>
            {liveNews.map((line, i) => (
              <div key={i}>{line}</div>
            ))}
          </div>

          {/* 快捷视角切换：我附近 / Top 50 / 1000 人分页全览 */}
          <div style={{ display: 'flex', gap: 7, flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', gap: 7, flexWrap: 'wrap' }}>
              {(
                [
                  { id: 'nearby', label: `📍 我附近对手（#${Math.max(1, board.playerRow.rank - 15)} ~ #${Math.min(board.totalCount, board.playerRow.rank + 15)}）` },
                  { id: 'top50', label: '👑 全球巅峰 Top 50' },
                  { id: 'paged', label: `🌍 分页浏览全部 ${board.totalCount} 人` },
                ] as { id: RankViewScope; label: string }[]
              ).map((sc) => (
                <button
                  key={sc.id}
                  type="button"
                  className="btn-soft"
                  style={{
                    padding: '5px 11px',
                    fontSize: 12,
                    background: rankScope === sc.id ? '#2563EB' : '#161220',
                    color: rankScope === sc.id ? '#FFFFFF' : '#CBD5E1',
                    borderColor: rankScope === sc.id ? '#60A5FA' : '#3B304D',
                  }}
                  onClick={() => setRankScope(sc.id)}
                >
                  {sc.label}
                </button>
              ))}
            </div>

            {rankScope === 'paged' && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, fontWeight: 800 }}>
                <button
                  type="button"
                  className="btn-soft"
                  style={{ padding: '4px 9px', fontSize: 12 }}
                  disabled={rankPage <= 1}
                  onClick={() => setRankPage((p) => Math.max(1, p - 1))}
                >
                  ← 上 50 名
                </button>
                <span style={{ color: '#FDE68A' }}>
                  第 {(rankPage - 1) * PAGE_SIZE + 1}~{Math.min(board.totalCount, rankPage * PAGE_SIZE)} 名 ({rankPage}/{totalPages})
                </span>
                <button
                  type="button"
                  className="btn-soft"
                  style={{ padding: '4px 9px', fontSize: 12 }}
                  disabled={rankPage >= totalPages}
                  onClick={() => setRankPage((p) => Math.min(totalPages, p + 1))}
                >
                  下 50 名 →
                </button>
              </div>
            )}
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {displayedBoardRows.map((row) => {
              const medal = row.rank === 1 ? '🥇' : row.rank === 2 ? '🥈' : row.rank === 3 ? '🥉' : `#${row.rank}`;
              const tier = getPvpRankTier(row.rating);
              return (
                <div
                  key={row.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 10,
                    flexWrap: 'wrap',
                    padding: '10px 14px',
                    borderRadius: 14,
                    background: row.isPlayer
                      ? 'linear-gradient(90deg, rgba(217,119,6,0.34), rgba(185,28,28,0.28))'
                      : row.rank <= 3
                      ? 'linear-gradient(90deg, rgba(120,53,15,0.28), #14101D)'
                      : '#120F18',
                    border: `2px solid ${row.isPlayer ? '#FACC15' : row.rank <= 3 ? '#D97706' : '#2E263D'}`,
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <div
                      style={{
                        width: 48,
                        textAlign: 'center',
                        fontWeight: 900,
                        fontSize: row.rank <= 3 ? 20 : 13.5,
                        color: row.isPlayer ? '#FDE047' : '#D6C7B2',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        lineHeight: 1.15,
                      }}
                    >
                      <span>{medal}</span>
                      {row.rankDelta !== 0 && (
                        <span
                          style={{
                            fontSize: 10,
                            fontWeight: 900,
                            color: row.rankDelta > 0 ? '#34D399' : '#F87171',
                          }}
                        >
                          {row.rankDelta > 0 ? `▲${row.rankDelta}` : `▼${Math.abs(row.rankDelta)}`}
                        </span>
                      )}
                    </div>
                    <DetectiveAvatar
                      mood="happy"
                      skinId={row.skinId}
                      equippedGear={row.equippedGear}
                      equippedLoot={row.isPlayer ? equippedLootMap : undefined}
                      size={48}
                      animated={false}
                    />
                    <div>
                      <div style={{ fontWeight: 900, fontSize: 15, color: row.isPlayer ? '#FEF08A' : '#F5EFE4' }}>
                        {row.flag} {row.name}{' '}
                        <span style={{ fontSize: 11.5, color: tier.color, fontWeight: 800 }}>
                          {tier.badge} {row.title}
                        </span>
                      </div>
                      <div style={{ fontSize: 12, color: '#B6A995', fontWeight: 600 }}>
                        {row.region} · 胜率 <strong style={{ color: '#34D399' }}>{row.winRate}%</strong>（{row.wins}胜{row.losses}负）
                      </div>
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                    <div style={{ textAlign: 'right', fontSize: 12.5, fontWeight: 800 }}>
                      <div style={{ color: '#FDE047' }}>
                        {rankKind === 'rating'
                          ? `🏆 ${row.rating} 分`
                          : rankKind === 'power'
                          ? `⚔️ ${row.power} 战力`
                          : `⭐ ${row.totalStars} 星`}
                      </div>
                      <div style={{ fontSize: 11.5, color: '#94A3B8' }}>
                        战力 {row.power} · 天梯 {row.rating}
                      </div>
                    </div>

                    {row.isPlayer ? (
                      <span className="pill pill-amber">
                        <Sparkles size={12} /> 你的位置
                      </span>
                    ) : Math.abs(row.rating - pvp.rating) > 260 ? (
                      <span className="pill" style={{ background: '#1F1A2B', color: '#94A3B8', border: '1px solid #3B304D', fontSize: 11.5 }}>
                        {row.rating > pvp.rating ? '🔒 段位过高（先升段）' : '段位过低'}
                      </span>
                    ) : (
                      <button
                        className="btn-primary"
                        style={{ padding: '6px 12px', fontSize: 12.5 }}
                        onClick={() => row.rivalRef && startBattleWith(row.rivalRef)}
                      >
                        <Swords size={13} /> 挑战 PK
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
