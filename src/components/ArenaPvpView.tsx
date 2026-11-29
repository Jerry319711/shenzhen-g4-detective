import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Crown,
  Flame,
  Globe,
  RefreshCw,
  Shield,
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
  PvpMatchRecord,
} from '../types';
import {
  LeaderboardKind,
  VirtualPaladin,
  buildGlobalLeaderboard,
  getPvpRankTier,
  matchVirtualOpponent,
} from '../data/arenaData';
import {
  LOOT_RARITY_META,
  LOOT_SLOT_META,
  computeHeroPower,
  getEquippedLootMap,
  rollPvpLoot,
} from '../data/lootData';
import { DetectiveAvatar } from './DetectiveAvatar';
import { MathVisualizer } from './MathVisualizer';
import { ConfettiBurst } from './ConfettiBurst';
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
    missedCases: DetectiveCase[];
  }) => void;
  onEquipLoot: (uid: string) => void;
}

const TOTAL_ROUNDS = 5;
const ROUND_TIME_SEC = 20;

export const ArenaPvpView: React.FC<Props> = ({
  profile,
  allCases,
  onFinishPvp,
  onEquipLoot,
}) => {
  const [subTab, setSubTab] = useState<'pk' | 'rank'>('pk');
  const [rankKind, setRankKind] = useState<LeaderboardKind>('rating');
  const [subjectMode, setSubjectMode] = useState<'mixed' | 'english' | 'math'>('mixed');

  // 匹配 & 对战状态
  const [matching, setMatching] = useState(false);
  const [rival, setRival] = useState<VirtualPaladin | null>(null);
  const [matchCases, setMatchCases] = useState<DetectiveCase[]>([]);
  const [roundIdx, setRoundIdx] = useState(0);
  const [timeLeft, setTimeLeft] = useState(ROUND_TIME_SEC);
  const [myHp, setMyHp] = useState(500);
  const [oppHp, setOppHp] = useState(500);
  const [myScore, setMyScore] = useState(0);
  const [oppScore, setOppScore] = useState(0);
  const [myPicked, setMyPicked] = useState<number | null>(null);
  const [myCorrect, setMyCorrect] = useState<boolean | null>(null);
  const [oppState, setOppState] = useState<'thinking' | 'correct' | 'wrong'>('thinking');
  const [roundDone, setRoundDone] = useState(false);
  const [dmgText, setDmgText] = useState('');
  const [oppShake, setOppShake] = useState(false);
  const [missedList, setMissedList] = useState<DetectiveCase[]>([]);

  // 结算状态
  const [settlement, setSettlement] = useState<{
    record: PvpMatchRecord;
    earnedStars: number;
    earnedXp: number;
    droppedGear: LootGearInstance | null;
    equippedDrop: boolean;
  } | null>(null);

  const oppTimerRef = useRef<number | null>(null);
  const tickRef = useRef<number | null>(null);

  const pvp = profile.pvp || { rating: 1000, wins: 0, losses: 0, streak: 0, bestStreak: 0, history: [] };
  const totalGames = pvp.wins + pvp.losses;
  const winRate = totalGames > 0 ? Math.round((pvp.wins / totalGames) * 100) : 0;
  const myTier = getPvpRankTier(pvp.rating);
  const myPower = useMemo(() => computeHeroPower(profile), [profile]);
  const equippedLootMap = useMemo(() => getEquippedLootMap(profile), [profile]);

  const board = useMemo(
    () => buildGlobalLeaderboard(profile, rankKind),
    [profile, rankKind]
  );

  // 清理定时器
  const clearTimers = () => {
    if (oppTimerRef.current) {
      window.clearTimeout(oppTimerRef.current);
      oppTimerRef.current = null;
    }
    if (tickRef.current) {
      window.clearInterval(tickRef.current);
      tickRef.current = null;
    }
  };

  useEffect(() => () => clearTimers(), []);

  const pickFiveCases = (mode: 'mixed' | 'english' | 'math'): DetectiveCase[] => {
    const pool = allCases.filter((c) => (mode === 'mixed' ? true : c.subject === mode));
    const shuffled = [...pool].sort(() => Math.random() - 0.5);
    if (mode === 'mixed') {
      const eng = shuffled.filter((c) => c.subject === 'english').slice(0, 3);
      const math = shuffled.filter((c) => c.subject === 'math').slice(0, 2);
      return [...eng, ...math].sort(() => Math.random() - 0.5);
    }
    return shuffled.slice(0, TOTAL_ROUNDS);
  };

  const startBattleWith = (target: VirtualPaladin) => {
    clearTimers();
    sound.playStepSuccess();
    const picked = pickFiveCases(subjectMode);
    setRival(target);
    setMatchCases(picked);
    setRoundIdx(0);
    setTimeLeft(ROUND_TIME_SEC);
    setMyHp(500);
    setOppHp(500);
    setMyScore(0);
    setOppScore(0);
    setMyPicked(null);
    setMyCorrect(null);
    setOppState('thinking');
    setRoundDone(false);
    setDmgText('');
    setMissedList([]);
    setSettlement(null);
    setSubTab('pk');
  };

  const handleQuickMatch = () => {
    setMatching(true);
    sound.playClueFound();
    window.setTimeout(() => {
      setMatching(false);
      const opp = matchVirtualOpponent(pvp.rating);
      startBattleWith(opp);
    }, 650);
  };

  // 每回合倒计时 + 虚拟对手实时作答模拟
  useEffect(() => {
    if (!rival || settlement || roundDone || matchCases.length === 0) return;

    clearTimers();
    setTimeLeft(ROUND_TIME_SEC);
    setOppState('thinking');

    // 虚拟对手在 avgAnswerSec 附近作答
    const delayMs = Math.max(
      2600,
      Math.min(
        (ROUND_TIME_SEC - 2) * 1000,
        Math.round((rival.avgAnswerSec + (Math.random() * 4 - 2)) * 1000)
      )
    );

    oppTimerRef.current = window.setTimeout(() => {
      const oppOk = Math.random() < rival.accuracy;
      setOppState(oppOk ? 'correct' : 'wrong');
    }, delayMs);

    tickRef.current = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearTimers();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearTimers();
  }, [rival, roundIdx, settlement, roundDone, matchCases.length]);

  // 当倒计时归零且玩家还没选时，自动结算本回合
  useEffect(() => {
    if (!rival || settlement || roundDone || timeLeft > 0) return;
    resolveRound(-1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [timeLeft]);

  const resolveRound = (choiceIdx: number) => {
    if (!rival || roundDone) return;
    clearTimers();
    const curCase = matchCases[roundIdx];
    const step = curCase.steps[curCase.steps.length - 1];
    const playerOk = choiceIdx === step.correctIndex;

    // 如果对手还没答完，立刻判定对手本轮结果
    let finalOppOk = oppState === 'correct';
    if (oppState === 'thinking') {
      finalOppOk = Math.random() < rival.accuracy;
      setOppState(finalOppOk ? 'correct' : 'wrong');
    }

    setMyPicked(choiceIdx);
    setMyCorrect(playerOk);
    setRoundDone(true);

    // 计算装备战力压制加成（最多 +25 暴击伤）
    const powerBonus = myPower >= rival.power ? Math.min(25, Math.round((myPower - rival.power) / 40)) : 0;

    if (playerOk) {
      sound.playStepSuccess();
      const speedBonus = timeLeft >= 13 ? 25 : timeLeft >= 8 ? 10 : 0;
      const dmg = (finalOppOk ? 70 : 120) + speedBonus + powerBonus;
      setMyScore((s) => s + 1);
      setOppHp((h) => Math.max(0, h - dmg));
      setOppShake(true);
      setDmgText(speedBonus > 0 ? `⚡ 先手暴击 -${dmg} HP!` : `⚔️ 圣光斩击 -${dmg} HP!`);
      window.setTimeout(() => {
        setOppShake(false);
        setDmgText('');
      }, 900);
    } else {
      sound.playGentleOops();
      setMissedList((prev) => [...prev, curCase]);
    }

    if (finalOppOk) {
      setOppScore((s) => s + 1);
      const taken = playerOk ? 35 : 95;
      setMyHp((h) => Math.max(20, h - taken));
    }
  };

  const handleNextRound = () => {
    if (!rival) return;
    if (roundIdx < matchCases.length - 1) {
      setRoundIdx((i) => i + 1);
      setMyPicked(null);
      setMyCorrect(null);
      setRoundDone(false);
      return;
    }

    // 5 轮结束，正式结算！平局时剩余血量高（或战力高）者胜
    const won = myScore > oppScore || (myScore === oppScore && myHp >= oppHp);
    const ratingDelta = won
      ? Math.max(18, Math.min(36, 24 + Math.round((rival.rating - pvp.rating) / 40)))
      : -Math.max(5, Math.min(12, 8 + Math.round((pvp.rating - rival.rating) / 80)));

    const droppedGear = rollPvpLoot(won, rival.rating, rival.name);
    const earnedStars = won ? 18 : 6;
    const earnedXp = won ? 55 : 25;
    const rawSp = won ? 25 : 10;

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

    onFinishPvp({
      record,
      earnedStars,
      earnedXp,
      rawSp,
      droppedGear,
      missedCases: missedList,
    });

    setSettlement({
      record,
      earnedStars,
      earnedXp,
      droppedGear,
      equippedDrop: false,
    });
  };

  // ================= 现场 PK 结算面板 =================
  if (rival && settlement) {
    const { record, earnedStars, earnedXp, droppedGear, equippedDrop } = settlement;
    const rarityMeta = droppedGear ? LOOT_RARITY_META[droppedGear.rarity] : null;
    const nextWins = pvp.wins;
    const nextTotal = pvp.wins + pvp.losses;
    const nextWinRate = nextTotal > 0 ? Math.round((nextWins / nextTotal) * 100) : 0;

    return (
      <div className="fade-in" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        {record.won && <ConfettiBurst />}
        <div className="card card-warm" style={{ textAlign: 'center', padding: '26px 20px' }}>
          <div style={{ marginBottom: 10 }}>
            <span className="stamp-closed">
              {record.won ? '🏆 竞技场斩杀胜利！' : '🛡️ 虽败犹荣 · 越战越勇！'}
            </span>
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
              <div style={{ fontSize: 22, fontWeight: 900, color: '#34D399' }}>{record.myScore} 分</div>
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
              <div style={{ fontSize: 22, fontWeight: 900, color: '#FDBA74' }}>{record.oppScore} 分</div>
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
          </div>

          {/* 竞技场战利品掉装光柱卡 */}
          {droppedGear && rarityMeta && (
            <div
              className="loot-beam-card"
              style={{
                maxWidth: 460,
                margin: '0 auto 16px',
                border: `2px solid ${rarityMeta.border}`,
                boxShadow: rarityMeta.glow,
                textAlign: 'left',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                <span className="pill" style={{ background: rarityMeta.bg, color: rarityMeta.color, border: `1px solid ${rarityMeta.border}` }}>
                  ✨ PK 战利品爆装 · {rarityMeta.label}
                </span>
                <span className="pill pill-amber">⚔️ 战力 {droppedGear.power}</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap' }}>
                <div>
                  <div style={{ fontSize: 18, fontWeight: 900, color: rarityMeta.color }}>
                    {droppedGear.emoji} {droppedGear.name}
                  </div>
                  <div style={{ fontSize: 12.5, color: '#D6C7B2', marginTop: 2 }}>
                    部位：{LOOT_SLOT_META[droppedGear.slot].label} ·{' '}
                    {droppedGear.stats.map((s) => `${s.label}+${s.value}`).join(' / ')}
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
                maxWidth: 580,
                margin: '0 auto 16px',
                background: '#120F18',
                border: '1.5px solid #453953',
                borderRadius: 14,
                padding: '12px 14px',
              }}
            >
              <div style={{ fontWeight: 900, fontSize: 14, color: '#FDBA74', marginBottom: 6 }}>
                💡 赛后复盘秘籍（已自动收入复仇通缉榜，下次绝不再错！）：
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
              <Globe size={16} /> 查看最新全球排名
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ================= 现场 5 回合实时 PK 战斗画面 =================
  if (rival && matchCases[roundIdx]) {
    const curCase = matchCases[roundIdx];
    const step = curCase.steps[curCase.steps.length - 1];

    return (
      <div className="fade-in" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
          <button
            className="btn-soft"
            onClick={() => {
              clearTimers();
              setRival(null);
            }}
          >
            <ArrowLeft size={16} /> 撤出竞技场
          </button>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
            <span className="pill pill-amber">⚔️ 第 {roundIdx + 1} / {TOTAL_ROUNDS} 回合</span>
            <span
              className="pill"
              style={{
                background: timeLeft <= 5 ? 'rgba(220,38,38,0.35)' : 'rgba(37,99,235,0.28)',
                color: timeLeft <= 5 ? '#FCA5A5' : '#93C5FD',
                border: `1px solid ${timeLeft <= 5 ? '#EF4444' : '#3B82F6'}`,
              }}
            >
              ⏱ {timeLeft}s
            </span>
          </div>
        </div>

        {/* 双圣骑士实时对决舞台 */}
        <div className="combat-arena" style={{ borderColor: '#F59E0B' }}>
          {dmgText && <div className="dmg-popup">{dmgText}</div>}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr auto 1fr', gap: 12, alignItems: 'center' }}>
            {/* 我方圣骑士 */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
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
                <div className="hp-bar-shell" style={{ height: 13, marginTop: 4 }}>
                  <div className="hp-bar-fill" style={{ width: `${Math.round((myHp / 500) * 100)}%`, background: 'linear-gradient(90deg, #059669, #34D399)' }} />
                </div>
                <div style={{ fontSize: 12, fontWeight: 800, color: '#6EE7B7', marginTop: 3 }}>
                  已得分：{myScore} · HP {myHp}/500
                </div>
              </div>
            </div>

            <div style={{ textAlign: 'center', fontWeight: 900, fontSize: 20, color: '#FACC15' }}>VS</div>

            {/* 虚拟对手圣骑士 */}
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
                <div className="hp-bar-shell" style={{ height: 13, marginTop: 4 }}>
                  <div className="hp-bar-fill" style={{ width: `${Math.round((oppHp / 500) * 100)}%` }} />
                </div>
                <div style={{ fontSize: 12, fontWeight: 800, color: '#FDBA74', marginTop: 3 }}>
                  {oppState === 'thinking'
                    ? '🤔 对手正在读题思考…'
                    : oppState === 'correct'
                    ? `⚡ 对手已出招（得分 ${oppScore}）`
                    : `💨 对手答错啦！（得分 ${oppScore}）`}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* 题目作答区 */}
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            <div>
              <span className={`pill ${curCase.subject === 'english' ? 'pill-blue' : 'pill-green'}`}>
                {curCase.subject === 'english' ? '🇬🇧 英语语法 PK' : '🧮 数学逻辑 PK'} · {curCase.textbookRef}
              </span>
              <h3 style={{ margin: '6px 0 0', fontSize: 19, fontWeight: 900, color: '#FDE68A' }}>
                {curCase.title}
              </h3>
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
            🎯 {step.prompt}
          </div>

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

          {roundDone && (
            <div
              className="fade-in"
              style={{
                background: myCorrect ? 'rgba(6,78,59,0.45)' : 'rgba(124,45,18,0.38)',
                border: `1.5px solid ${myCorrect ? '#34D399' : '#FB923C'}`,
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
                <div style={{ fontWeight: 900, fontSize: 15, color: myCorrect ? '#6EE7B7' : '#FDBA74' }}>
                  {myCorrect
                    ? '⚔️ 漂亮！圣光精准命中对手！'
                    : `🛡️ 圣盾格挡！正确答案是【${step.options[step.correctIndex]}】`}
                </div>
                <div style={{ fontSize: 13, color: '#F5EFE4', marginTop: 4 }}>
                  📜 口诀：{curCase.goldenRule}
                </div>
              </div>
              <button className="btn-primary" onClick={handleNextRound}>
                {roundIdx < matchCases.length - 1 ? '下一回合 →' : '查看 PK 胜负与爆装！'}
              </button>
            </div>
          )}
        </div>
      </div>
    );
  }

  // ================= 主界面：PK 竞技场大厅 & 全球虚拟排行榜 =================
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
              <span className="pill pill-purple">🌍 全球第 #{board.playerRow.rank} 名</span>
              <span className="pill pill-green">超越全球 {board.beatPct}% 圣骑士</span>
            </div>
            <h2 style={{ margin: '2px 0', fontSize: 22, fontWeight: 900, color: '#FDE68A' }}>
              庇护所全球 PK 竞技场 & 世界天梯榜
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

      {/* 双页签切换：实时 PK 对决 / 全球排名榜 */}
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
          <Swords size={16} /> 现场实时 PK 对决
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
          <Globe size={16} /> 全球圣骑士排行榜（Top 33）
        </button>
      </div>

      {/* ================= Tab 1: 现场实时 PK 大厅 ================= */}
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
              ⚔️ 5 题快节奏实时对决 · 装备战力触发暴击压制 · 胜场 55% 概率爆蓝/紫/橙装！
            </div>
            <h3 style={{ margin: '0 0 14px', fontSize: 22, fontWeight: 900, color: '#FDE68A' }}>
              选择你的 PK 竞技场专场
            </h3>

            <div style={{ display: 'flex', justifyContent: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 18 }}>
              {(
                [
                  { id: 'mixed', label: '🏆 英数全能（推荐）' },
                  { id: 'english', label: '🇬🇧 英语语法专场' },
                  { id: 'math', label: '🧮 数学逻辑专场' },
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
                <>🔍 正在全球服务器匹配同段位圣骑士...</>
              ) : (
                <>
                  <Zap size={19} /> 极速匹配同段位对手，现场开打！
                </>
              )}
            </button>

            <p style={{ margin: '12px 0 0', fontSize: 12.5, color: '#B6A995' }}>
              💡 也可以切到「🌍 全球圣骑士排行榜」直接点名挑战任意国家的四年级高手！
            </p>
          </div>

          {/* 最近 PK 战报 */}
          <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <h3 style={{ margin: 0, fontSize: 17, fontWeight: 900, color: '#FDE68A', display: 'flex', alignItems: 'center', gap: 7 }}>
              <Trophy size={18} color="#F59E0B" /> 最近 PK 战绩记录（共 {totalGames} 场 · 胜率 {winRate}%）
            </h3>
            {(pvp.history || []).length === 0 ? (
              <div style={{ fontSize: 13.5, color: '#B6A995', padding: '10px 0' }}>
                还没有 PK 记录！点上方红色按钮立刻匹配你的第一位全球对手吧！
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {pvp.history.slice(0, 8).map((h) => (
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

      {/* ================= Tab 2: 全球虚拟圣骑士排行榜 ================= */}
      {subTab === 'rank' && (
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
            <h3 style={{ margin: 0, fontSize: 18, fontWeight: 900, color: '#FDE68A', display: 'flex', alignItems: 'center', gap: 7 }}>
              <Crown size={20} color="#FACC15" /> 庇护所全球四年级圣骑士榜单
            </h3>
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

          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {board.rows.map((row) => {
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
                        width: 34,
                        textAlign: 'center',
                        fontWeight: 900,
                        fontSize: row.rank <= 3 ? 22 : 14,
                        color: row.isPlayer ? '#FDE047' : '#D6C7B2',
                      }}
                    >
                      {medal}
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
