import React, { useState } from 'react';
import { Check, Crown, Flame, Gift, Lock, ShieldCheck, Sparkles, Star } from 'lucide-react';
import { LearnerProfile, SeasonReward } from '../types';
import {
  DAILY_GRIND_SP_CAP,
  DAILY_SEASON_QUESTS,
  ELITE_PASS_UNLOCK_STARS,
  SEASON_TIERS,
  getSeasonTierInfo,
} from '../data/seasonData';
import { DetectiveAvatar } from './DetectiveAvatar';
import { ConfettiBurst } from './ConfettiBurst';
import { sound } from '../utils/sound';

interface Props {
  profile: LearnerProfile;
  onUnlockElitePass: () => void;
  onClaimTierReward: (tier: number, track: 'free' | 'elite', reward: SeasonReward) => string | void;
  onClaimDailyQuest: (questId: string, rewardSp: number, rewardStars: number) => void;
}

export const SeasonPassView: React.FC<Props> = ({
  profile,
  onUnlockElitePass,
  onClaimTierReward,
  onClaimDailyQuest,
}) => {
  const [celebrateMsg, setCelebrateMsg] = useState('');
  const [tierView, setTierView] = useState<'nearby' | 'milestones' | 'all'>('nearby');
  const sp = profile.seasonPoints || 0;
  const info = getSeasonTierInfo(sp);
  const dailyGrindSp = profile.dailyGrindSp || 0;
  const grindPct = Math.min(100, Math.round((dailyGrindSp / DAILY_GRIND_SP_CAP) * 100));

  const pvpWins = profile.pvp?.wins || 0;
  const canFreeUnlockElite =
    profile.totalStarsEarned >= ELITE_PASS_UNLOCK_STARS ||
    (profile.defeatedBossIds || []).length >= 6 ||
    pvpWins >= 25;
  const eliteActive = Boolean(profile.seasonEliteUnlocked);

  const claimedFree = new Set(profile.claimedFreeTiers || []);
  const claimedElite = new Set(profile.claimedEliteTiers || []);
  const claimedQuests = new Set(profile.claimedDailyQuestIds || []);
  const dqp = profile.dailyQuestProgress || {
    casesSolved: 0, englishSolved: 0, mathSolved: 0, cluesAllFound: 0, examsDone: 0, bossHits: 0, pvpWins: 0,
  };

  // 按视图筛选 90 级轨道，让平板端滚动流畅且绝不漏领任何可领奖励
  const visibleTiers = SEASON_TIERS.filter((t) => {
    if (tierView === 'all') return true;
    if (tierView === 'milestones') return t.tier % 5 === 0;
    const reached = sp >= t.requiredSp;
    const hasUnclaimed =
      reached && (!claimedFree.has(t.tier) || (eliteActive && !claimedElite.has(t.tier)));
    const start = Math.max(1, info.currentTier - 2);
    const end = Math.min(info.totalTiers, Math.max(12, info.currentTier + 10));
    return hasUnclaimed || (t.tier >= start && t.tier <= end);
  });

  const triggerToast = (msg: string) => {
    setCelebrateMsg(msg);
    setTimeout(() => setCelebrateMsg(''), 3800);
  };

  return (
    <div className="fade-in" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {celebrateMsg && <ConfettiBurst />}

      {/* 暗黑4 原版 90 级长线赛季通行证主视觉横幅 */}
      <div
        className="card"
        style={{
          background: 'linear-gradient(135deg, #1E1B4B 0%, #312E81 55%, #0E7490 100%)',
          borderColor: '#38BDF8',
          color: '#FFFFFF',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 18,
          flexWrap: 'wrap',
        }}
      >
        <div style={{ flex: 1, minWidth: 250 }}>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 8 }}>
            <span className="pill" style={{ background: '#FACC15', color: '#713F12' }}>
              🏆 S1 暗黑4 · 90级长线赛季通行证
            </span>
            <span className="pill" style={{ background: 'rgba(56,189,248,0.22)', color: '#E0F2FE', border: '1px solid #38BDF8' }}>
              每天坚持打卡 · 约 90 天满级 90 级
            </span>
          </div>

          <h2 style={{ margin: '4px 0', fontSize: 24, fontWeight: 900 }}>
            当前赛季等级：Lv.{info.currentTier} / {info.totalTiers}
          </h2>
          <p style={{ margin: '4px 0 10px', fontSize: 13, color: '#CBD5E1', fontWeight: 600 }}>
            每天自由刷题/试炼卷/PK 最多计入 <strong>{DAILY_GRIND_SP_CAP} SP</strong>，加上每日 5 个悬赏 <strong>200 SP</strong>（合计 400 SP/天）。直冲 Lv.20 泰瑞尔大天使、Lv.50 狱火屠龙、Lv.90 终极神话【🌌 太古星穹圣帝套装】！
          </p>

          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, fontWeight: 800, color: '#BAE6FD', marginBottom: 5 }}>
            <span>⚡ 累计赛季点：{sp.toLocaleString()} / 36,000 SP</span>
            <span>
              {info.maxReached
                ? '🎉 已达 90 级暗黑赛季大满贯！'
                : `距 Lv.${info.nextTier.tier} 还差 ${Math.max(0, info.nextTier.requiredSp - sp)} SP`}
            </span>
          </div>
          <div className="progress-track" style={{ background: 'rgba(255,255,255,0.18)', height: 13 }}>
            <div
              className="progress-fill"
              style={{
                width: `${info.pct}%`,
                background: 'linear-gradient(90deg, #38BDF8, #FACC15)',
              }}
            />
          </div>

          {/* 今日刷题 SP 上限槽（清晰可见，杜绝速通！） */}
          <div
            style={{
              marginTop: 10,
              padding: '8px 12px',
              borderRadius: 12,
              background: 'rgba(15, 23, 42, 0.55)',
              border: '1px solid rgba(148, 163, 184, 0.35)',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, fontWeight: 800, color: '#FDE68A', marginBottom: 4 }}>
              <span>
                <ShieldCheck size={13} style={{ verticalAlign: 'middle', marginRight: 4 }} />
                今日自由刷怪/试炼/PK 赛季经验上限
              </span>
              <span>
                {dailyGrindSp} / {DAILY_GRIND_SP_CAP} SP {dailyGrindSp >= DAILY_GRIND_SP_CAP ? '（今日已满，明天刷新！）' : ''}
              </span>
            </div>
            <div className="progress-track" style={{ height: 7, background: 'rgba(255,255,255,0.14)' }}>
              <div
                className="progress-fill"
                style={{
                  width: `${grindPct}%`,
                  background: dailyGrindSp >= DAILY_GRIND_SP_CAP ? '#10B981' : '#F59E0B',
                }}
              />
            </div>
          </div>

          {/* 免费激活精英轨按钮 */}
          <div style={{ marginTop: 12 }}>
            {eliteActive ? (
              <span className="pill" style={{ background: 'linear-gradient(90deg, #F59E0B, #FACC15)', color: '#78350F', padding: '6px 14px', fontSize: 13 }}>
                <Crown size={15} /> 精英暗金双轨已激活！（90 层双倍领极品橙装与神话套装）
              </span>
            ) : (
              <button
                className="btn-primary"
                disabled={!canFreeUnlockElite}
                onClick={() => {
                  sound.playCaseSolved();
                  onUnlockElitePass();
                  triggerToast('👑 恭喜免费激活【精英暗金双轨】！整条 90 级黄金轨道奖励已为你解锁！');
                }}
              >
                <Crown size={17} />
                {canFreeUnlockElite
                  ? '免费激活【精英暗金双轨】！'
                  : `累计 ${ELITE_PASS_UNLOCK_STARS} ⭐（${profile.totalStarsEarned}）或 胜 25 场 PK（${pvpWins}）或 击败 6 位 BOSS 免费解锁`}
              </button>
            )}
          </div>
        </div>

        {/* 90级终极神话套装预览 */}
        <div
          style={{
            background: 'rgba(255,255,255,0.1)',
            border: '2px solid rgba(56,189,248,0.6)',
            borderRadius: 20,
            padding: '12px 16px',
            textAlign: 'center',
          }}
        >
          <div style={{ fontSize: 11, fontWeight: 900, color: '#67E8F9', marginBottom: 4 }}>
            ✨ Lv.90 满级终极神话套装
          </div>
          <DetectiveAvatar
            mood="celebrating"
            skinId="skin_mecha"
            equippedGear={{ hat: 'gear_hat_mecha', tool: 'gear_tool_lightsaber', badge: 'gear_badge_diamond', cape: 'gear_cape_flame' }}
            size={122}
          />
          <div style={{ fontSize: 13, fontWeight: 900, color: '#FDE047', marginTop: 4 }}>
            🌌 太古星穹圣帝套装
          </div>
        </div>
      </div>

      {celebrateMsg && (
        <div
          className="card fade-in"
          style={{
            background: 'linear-gradient(90deg, rgba(234,88,12,0.34), rgba(217,119,6,0.3))',
            borderColor: '#F59E0B',
            textAlign: 'center',
            fontWeight: 900,
            fontSize: 15.5,
            color: '#FEF08A',
            padding: 14,
          }}
        >
          🎉 {celebrateMsg}
        </div>
      )}

      {/* 每日赛季悬赏任务（每天刷新，共 200 SP，不受刷题上限限制） */}
      <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
          <h3 style={{ margin: 0, fontSize: 18, fontWeight: 900, display: 'flex', alignItems: 'center', gap: 7, color: '#FDE68A' }}>
            <Flame size={20} color="#EA580C" /> 今日赛季悬赏（每天 0 点刷新 · 合计 +200 SP）
          </h3>
          <span className="pill pill-amber">独立于每日刷题上限！坚持打卡必满级</span>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 10 }}>
          {DAILY_SEASON_QUESTS.map((q) => {
            const cur = Math.min(q.target, q.getCurrent(dqp));
            const done = cur >= q.target;
            const claimed = claimedQuests.has(q.id);
            return (
              <div
                key={q.id}
                style={{
                  background: claimed ? 'rgba(6,78,59,0.35)' : done ? 'rgba(120,53,15,0.35)' : '#120F18',
                  border: `1.5px solid ${claimed ? '#34D399' : done ? '#F59E0B' : '#332940'}`,
                  borderRadius: 14,
                  padding: '12px 14px',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  gap: 8,
                }}
              >
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontWeight: 800, fontSize: 14, color: '#F5EFE4' }}>
                    <span>{q.emoji} {q.title}</span>
                    <span style={{ color: done ? '#34D399' : '#B6A995' }}>{cur}/{q.target}</span>
                  </div>
                  <div className="progress-track" style={{ height: 7, marginTop: 6 }}>
                    <div
                      className="progress-fill"
                      style={{
                        width: `${Math.round((cur / q.target) * 100)}%`,
                        background: done ? '#10B981' : '#3B82F6',
                      }}
                    />
                  </div>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: 12, fontWeight: 800, color: '#FDE047' }}>
                    +{q.rewardSp} SP · ⭐+{q.rewardStars}
                  </span>
                  {claimed ? (
                    <span className="pill pill-green"><Check size={12} /> 已领取</span>
                  ) : done ? (
                    <button
                      className="btn-primary"
                      style={{ padding: '5px 12px', fontSize: 12 }}
                      onClick={() => {
                        sound.playUnlock();
                        onClaimDailyQuest(q.id, q.rewardSp, q.rewardStars);
                        triggerToast(`完成今日悬赏！获得 +${q.rewardSp} SP 与 ⭐+${q.rewardStars}！`);
                      }}
                    >
                      领取奖励！
                    </button>
                  ) : (
                    <span style={{ fontSize: 12, color: '#94A3B8', fontWeight: 700 }}>进行中...</span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 90 级双轨长线奖励路线 + 快捷筛选 */}
      <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
          <h3 style={{ margin: 0, fontSize: 18, fontWeight: 900, display: 'flex', alignItems: 'center', gap: 8, color: '#FDE68A' }}>
            <Gift size={20} color="#D97706" /> S1 暗黑 90 级双轨奖励路线（蓝/紫/橙/太古神装 + 3 套限定全身套装）
          </h3>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {(
              [
                { id: 'nearby', label: '📍 当前进度附近' },
                { id: 'milestones', label: '🌟 里程碑大奖 (18层)' },
                { id: 'all', label: '📜 全部 90 级' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                className="btn-soft"
                style={{
                  padding: '6px 11px',
                  fontSize: 12,
                  background: tierView === tab.id ? '#D97706' : '#1E182B',
                  color: tierView === tab.id ? '#1C1008' : '#FDE68A',
                  borderColor: tierView === tab.id ? '#FACC15' : '#453953',
                }}
                onClick={() => setTierView(tab.id)}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 12 }}>
          {visibleTiers.map((t) => {
            const reached = sp >= t.requiredSp;
            const freeClaimed = claimedFree.has(t.tier);
            const eliteClaimed = claimedElite.has(t.tier);
            const isMajorSet = t.tier === 20 || t.tier === 50 || t.tier === 90;
            const isMilestone = t.tier % 5 === 0;

            return (
              <div
                key={t.tier}
                style={{
                  borderRadius: 16,
                  padding: 14,
                  background: isMajorSet
                    ? 'linear-gradient(145deg, #3B1B47, #1E1A36)'
                    : isMilestone
                    ? 'linear-gradient(145deg, #2B1D35, #1E1728)'
                    : '#120F18',
                  border: `2px solid ${isMajorSet ? '#38BDF8' : reached ? '#F59E0B' : '#332940'}`,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 10,
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span className={`pill ${isMajorSet || reached ? 'pill-amber' : 'pill-blue'}`} style={{ fontSize: 13 }}>
                    Lv.{t.tier} {isMajorSet ? '👑 限定全身套装' : isMilestone ? '🌟 里程碑大奖' : ''}
                  </span>
                  <span style={{ fontSize: 12, fontWeight: 800, color: reached ? '#34D399' : '#B6A995' }}>
                    {reached ? '✓ 已达成' : `需 ${t.requiredSp.toLocaleString()} SP`}
                  </span>
                </div>

                {/* 基础轨 */}
                <div
                  style={{
                    background: '#1C1726',
                    borderRadius: 11,
                    padding: '9px 11px',
                    border: '1.5px solid #3B304D',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 8,
                  }}
                >
                  <div>
                    <div style={{ fontSize: 11, fontWeight: 800, color: '#93C5FD' }}>🌟 基础轨</div>
                    <div style={{ fontSize: 14, fontWeight: 900, color: '#F5EFE4' }}>
                      {t.freeReward.emoji} {t.freeReward.label}
                    </div>
                  </div>
                  {freeClaimed ? (
                    <span className="pill pill-green"><Check size={12} /> 已领</span>
                  ) : reached ? (
                    <button
                      className="btn-mint"
                      style={{ padding: '6px 11px', fontSize: 12 }}
                      onClick={() => {
                        sound.playCaseSolved();
                        const extra = onClaimTierReward(t.tier, 'free', t.freeReward);
                        triggerToast(extra || `领取 Lv.${t.tier} 奖励：${t.freeReward.emoji} ${t.freeReward.label}！`);
                      }}
                    >
                      领取
                    </button>
                  ) : (
                    <Lock size={15} color="#786D5F" />
                  )}
                </div>

                {/* 精英轨 */}
                <div
                  style={{
                    background: 'linear-gradient(90deg, rgba(120,53,15,0.42), rgba(154,52,18,0.35))',
                    borderRadius: 11,
                    padding: '9px 11px',
                    border: '1.5px solid #D97706',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 8,
                  }}
                >
                  <div>
                    <div style={{ fontSize: 11, fontWeight: 800, color: '#FACC15', display: 'flex', alignItems: 'center', gap: 3 }}>
                      <Crown size={11} /> 精英暗金轨
                    </div>
                    <div style={{ fontSize: 14, fontWeight: 900, color: '#FEF3C7' }}>
                      {t.eliteReward.emoji} {t.eliteReward.label}
                    </div>
                  </div>
                  {eliteClaimed ? (
                    <span className="pill pill-green"><Check size={12} /> 已领</span>
                  ) : reached && eliteActive ? (
                    <button
                      className="btn-primary"
                      style={{ padding: '6px 11px', fontSize: 12 }}
                      onClick={() => {
                        sound.playCaseSolved();
                        const extra = onClaimTierReward(t.tier, 'elite', t.eliteReward);
                        triggerToast(extra || `领取精英大奖：${t.eliteReward.emoji} ${t.eliteReward.label}！`);
                      }}
                    >
                      <Sparkles size={12} /> 领取
                    </button>
                  ) : (
                    <span style={{ fontSize: 11, fontWeight: 800, color: '#FDBA74', display: 'flex', alignItems: 'center', gap: 3 }}>
                      <Lock size={13} /> {eliteActive ? '待升级' : '未激活'}
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div style={{ textAlign: 'center', fontSize: 13, color: 'var(--ink-muted)', fontWeight: 600 }}>
        <Star size={14} style={{ verticalAlign: 'middle' }} /> 暗黑4原版 90 级季度通行证 100% 免费，鼓励孩子每天坚持学习 20 分钟、一整个季度冲击 Lv.90 大满贯！
      </div>
    </div>
  );
};
