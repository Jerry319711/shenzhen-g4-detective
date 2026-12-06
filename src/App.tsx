import React, { useEffect, useMemo, useState } from 'react';
import {
  Award,
  BookOpen,
  Calculator,
  ClipboardCheck,
  Compass,
  Crown,
  Flame,
  Home,
  Settings,
  Star,
  Swords,
  Target,
  Volume2,
  VolumeX,
  Wand2,
} from 'lucide-react';
import {
  AdventureChapter,
  DetectiveCase,
  EquipmentItem,
  ExamPaper,
  ExamRecord,
  LearnerProfile,
  LootGearInstance,
  LootGearSlot,
  LootPityState,
  PropItemId,
  PvpMatchRecord,
  SeasonReward,
  SkinDef,
  SkinId,
} from './types';
import { BUILTIN_CASES } from './data/curriculum';
import { ACHIEVEMENTS, getLevelFromXp } from './data/rpgData';
import {
  DAILY_SEASON_QUESTS,
  MysteryBoxDef,
  SEASON_TIERS,
  SKIN_CATALOG,
  getTotalBoxesInInventory,
} from './data/seasonData';
import {
  LOOT_RARITY_META,
  LOOT_SLOT_META,
  ORANGE_PITY_MAX,
  computeHeroPower,
  generateLootGear,
  getEquippedLootMap,
  rollCaseLoot,
} from './data/lootData';
import {
  applyCappedGrindSp,
  createDefaultProfile,
  loadProfile,
  recordCaseCompletion,
  saveProfile,
} from './utils/storage';
import { sound } from './utils/sound';
import { HomeView } from './components/HomeView';
import { CaseListView } from './components/CaseListView';
import { CasePlayView } from './components/CasePlayView';
import { FugitiveView } from './components/FugitiveView';
import { WardrobeView } from './components/WardrobeView';
import { AiTutorView } from './components/AiTutorView';
import { ExamView } from './components/ExamView';
import { AdventureMapView } from './components/AdventureMapView';
import { SeasonPassView } from './components/SeasonPassView';
import { ArenaPvpView } from './components/ArenaPvpView';
import { ParentDashboard } from './components/ParentDashboard';

type Tab =
  | 'home'
  | 'arena'
  | 'season'
  | 'map'
  | 'exams'
  | 'english'
  | 'math'
  | 'fugitive'
  | 'wardrobe'
  | 'tutor'
  | 'parent';

export function App() {
  const [profile, setProfile] = useState<LearnerProfile>(() => loadProfile());
  const [activeTab, setActiveTab] = useState<Tab>('home');
  const [activeCase, setActiveCase] = useState<DetectiveCase | null>(null);

  useEffect(() => {
    sound.enabled = profile.soundEnabled;
    saveProfile(profile);
  }, [profile]);

  const allCases = useMemo(
    () => [...profile.customCases, ...BUILTIN_CASES],
    [profile.customCases]
  );

  const atLargeCount = useMemo(
    () => profile.fugitives.filter((f) => f.status === 'at_large').length,
    [profile.fugitives]
  );

  const claimableAchCount = useMemo(() => {
    const claimed = new Set(profile.claimedAchievementIds || []);
    return ACHIEVEMENTS.filter((a) => a.check(profile) && !claimed.has(a.id)).length;
  }, [profile]);

  const totalBoxes = useMemo(() => getTotalBoxesInInventory(profile.inventory), [profile.inventory]);

  const claimableSeasonCount = useMemo(() => {
    const sp = profile.seasonPoints || 0;
    const cf = new Set(profile.claimedFreeTiers || []);
    const ce = new Set(profile.claimedEliteTiers || []);
    let count = 0;
    SEASON_TIERS.forEach((t) => {
      if (sp >= t.requiredSp) {
        if (!cf.has(t.tier)) count += 1;
        if (profile.seasonEliteUnlocked && !ce.has(t.tier)) count += 1;
      }
    });
    const cq = new Set(profile.claimedDailyQuestIds || []);
    const dqp = profile.dailyQuestProgress || {
      casesSolved: 0, englishSolved: 0, mathSolved: 0, cluesAllFound: 0, examsDone: 0, bossHits: 0, pvpWins: 0,
    };
    DAILY_SEASON_QUESTS.forEach((q) => {
      if (!cq.has(q.id) && q.getCurrent(dqp) >= q.target) count += 1;
    });
    return count;
  }, [profile]);

  const lvl = getLevelFromXp(profile.xp || 0);
  const heroPower = useMemo(() => computeHeroPower(profile), [profile]);

  const handleToggleSound = () => {
    setProfile((prev) => ({ ...prev, soundEnabled: !prev.soundEnabled }));
  };

  const handleCaseComplete = (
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
  ) => {
    const res = recordCaseCompletion(profile, detectiveCase, stats);
    let droppedLootText: string | undefined;
    const roll = Math.random();
    const nextProf: LearnerProfile = {
      ...res.updated,
      inventory: { ...(res.updated.inventory || {}) },
      gearBag: [...(res.updated.gearBag || [])],
    };

    // 防盲猜惩罚：若单题连续猜错 ≥ 2 次，直接取消本关装备与盲盒掉落！
    if (stats.wrongAttempts >= 2) {
      droppedLootText = '⚠️ 连续猜错 ≥ 2 次触发防猜题惩罚（0 经验 · 0 掉装 · 扣 1⭐）！下次先找线索看清题目再选！';
    } else {
      // 单题刷怪掉落（含 8 连刷小保底蓝装，绝不掉橙装，杜绝刷水题毕业）
      const caseLoot = rollCaseLoot(
        detectiveCase.difficulty,
        stats.wrongAttempts,
        detectiveCase.suspectName,
        nextProf.lootPity
      );
      nextProf.lootPity = caseLoot.nextPity;

      if (caseLoot.gear) {
        const g = caseLoot.gear;
        nextProf.gearBag = [g, ...nextProf.gearBag];
        droppedLootText = `${caseLoot.hitSmallPity ? '🎯 8连战保底爆装！' : '✨ 怪物掉落'} ${LOOT_RARITY_META[g.rarity].short}【${g.emoji} ${g.name}】(战力 ${g.power})！已收入背包！`;
      } else if (roll < 0.20) {
        nextProf.inventory.box_bronze = (nextProf.inventory.box_bronze || 0) + 1;
        droppedLootText = '怪物掉落【🥉 青铜探案盲盒 ×1】！';
      } else if (roll < 0.45) {
        const shardGain = detectiveCase.difficulty === 3 ? 2 : 1;
        nextProf.skinShards = (nextProf.skinShards || 0) + shardGain;
        droppedLootText = `怪物掉落【🧩 万能套装碎片 ×${shardGain}】！`;
      }
    }

    setProfile(nextProf);
    return {
      earnedStars: res.earnedStars,
      earnedXp: res.earnedXp,
      earnedSp: res.earnedSp,
      newCombo: res.newCombo,
      unlockedCardId: res.unlockedCardId,
      droppedLootText,
    };
  };

  const handleNextCase = () => {
    if (!activeCase) return;
    const sameSubjectUnsolved = allCases.filter(
      (c) =>
        c.subject === activeCase.subject &&
        c.id !== activeCase.id &&
        !profile.solvedCaseIds.includes(c.id)
    );
    const pool =
      sameSubjectUnsolved.length > 0
        ? sameSubjectUnsolved
        : allCases.filter((c) => c.id !== activeCase.id);
    if (pool.length > 0) setActiveCase(pool[0]);
    else setActiveCase(null);
  };

  const handleUnlockGear = (item: EquipmentItem) => {
    setProfile((prev) => {
      if (prev.stars < item.cost || prev.unlockedGearIds.includes(item.id)) return prev;
      return {
        ...prev,
        stars: prev.stars - item.cost,
        unlockedGearIds: [...prev.unlockedGearIds, item.id],
        equippedGear: { ...prev.equippedGear, [item.slot]: item.id },
      };
    });
  };

  const handleEquipGear = (item: EquipmentItem) => {
    setProfile((prev) => {
      const currentlyEquipped = prev.equippedGear[item.slot] === item.id;
      const nextGear = { ...prev.equippedGear };
      if (currentlyEquipped) delete nextGear[item.slot];
      else nextGear[item.slot] = item.id;
      return { ...prev, equippedGear: nextGear };
    });
  };

  // ================= 8 部位暗黑背包核心操作 =================
  const handleEquipLoot = (uid: string) => {
    setProfile((prev) => {
      const item = (prev.gearBag || []).find((g) => g.uid === uid);
      if (!item) return prev;
      return {
        ...prev,
        equippedLoot: { ...(prev.equippedLoot || {}), [item.slot]: item.uid },
      };
    });
  };

  const handleUnequipLootSlot = (slot: LootGearSlot) => {
    setProfile((prev) => {
      const next = { ...(prev.equippedLoot || {}) };
      delete next[slot];
      return { ...prev, equippedLoot: next };
    });
  };

  const handleAutoBestEquip = (): number => {
    let changed = 0;
    setProfile((prev) => {
      const bag = prev.gearBag || [];
      const nextEq = { ...(prev.equippedLoot || {}) };
      (Object.keys(LOOT_SLOT_META) as LootGearSlot[]).forEach((slot) => {
        const candidates = bag.filter((g) => g.slot === slot);
        if (candidates.length === 0) return;
        candidates.sort((a, b) => b.power - a.power);
        if (nextEq[slot] !== candidates[0].uid) {
          nextEq[slot] = candidates[0].uid;
          changed += 1;
        }
      });
      return { ...prev, equippedLoot: nextEq };
    });
    return changed;
  };

  const handleToggleLockLoot = (uid: string) => {
    setProfile((prev) => ({
      ...prev,
      gearBag: (prev.gearBag || []).map((g) => (g.uid === uid ? { ...g, locked: !g.locked } : g)),
    }));
  };

  const handleSalvageLoot = (uids: string[]): { stars: number; shards: number; count: number } => {
    let totalStars = 0;
    let totalShards = 0;
    let count = 0;
    const targetSet = new Set(uids);
    setProfile((prev) => {
      const eqSet = new Set(Object.values(prev.equippedLoot || {}).filter(Boolean) as string[]);
      const kept: LootGearInstance[] = [];
      (prev.gearBag || []).forEach((g) => {
        if (targetSet.has(g.uid) && !eqSet.has(g.uid) && !g.locked) {
          const rm = LOOT_RARITY_META[g.rarity];
          totalStars += rm.salvageStars;
          totalShards += rm.salvageShards;
          count += 1;
        } else {
          kept.push(g);
        }
      });
      return {
        ...prev,
        gearBag: kept,
        stars: prev.stars + totalStars,
        totalStarsEarned: prev.totalStarsEarned + totalStars,
        skinShards: (prev.skinShards || 0) + totalShards,
      };
    });
    return { stars: totalStars, shards: totalShards, count };
  };

  const handleOrganizeBag = (mode: 'rarity' | 'power' | 'slot') => {
    setProfile((prev) => {
      const eqSet = new Set(Object.values(prev.equippedLoot || {}).filter(Boolean) as string[]);
      const sorted = [...(prev.gearBag || [])].sort((a, b) => {
        // 已穿戴始终排在最前面便于查看
        const eqDiff = (eqSet.has(b.uid) ? 1 : 0) - (eqSet.has(a.uid) ? 1 : 0);
        if (eqDiff !== 0) return eqDiff;
        if (mode === 'rarity') {
          return (
            LOOT_RARITY_META[b.rarity].rank - LOOT_RARITY_META[a.rarity].rank ||
            b.power - a.power
          );
        }
        if (mode === 'power') {
          return b.power - a.power;
        }
        return (
          LOOT_SLOT_META[a.slot].order - LOOT_SLOT_META[b.slot].order ||
          b.power - a.power
        );
      });
      return { ...prev, gearBag: sorted };
    });
  };

  const handleUnlockSkin = (skin: SkinDef) => {
    setProfile((prev) => {
      if (prev.stars < skin.cost || (prev.unlockedSkinIds || []).includes(skin.id)) return prev;
      return {
        ...prev,
        stars: prev.stars - skin.cost,
        unlockedSkinIds: [...(prev.unlockedSkinIds || ['skin_classic']), skin.id],
        equippedSkinId: skin.id,
      };
    });
  };

  const handleCraftSkin = (skin: SkinDef) => {
    setProfile((prev) => {
      const need = skin.shardCost || 999;
      if ((prev.skinShards || 0) < need || (prev.unlockedSkinIds || []).includes(skin.id)) return prev;
      return {
        ...prev,
        skinShards: (prev.skinShards || 0) - need,
        unlockedSkinIds: [...(prev.unlockedSkinIds || ['skin_classic']), skin.id],
        equippedSkinId: skin.id,
      };
    });
  };

  const handleEquipSkin = (skinId: SkinId) => {
    setProfile((prev) => ({ ...prev, equippedSkinId: skinId }));
  };

  const handleBuyProp = (propId: PropItemId, cost: number) => {
    setProfile((prev) => {
      if (prev.stars < cost) return prev;
      const cur = prev.inventory?.[propId] || 0;
      return {
        ...prev,
        stars: prev.stars - cost,
        inventory: { ...(prev.inventory || {}), [propId]: cur + 1 },
      };
    });
  };

  const handleConsumeProp = (propId: PropItemId) => {
    setProfile((prev) => {
      const cur = prev.inventory?.[propId] || 0;
      if (cur <= 0) return prev;
      return {
        ...prev,
        inventory: { ...(prev.inventory || {}), [propId]: cur - 1 },
      };
    });
  };

  // 4 档盲盒不再送 SP（彻底堵住 20 分钟速通月度通行证漏洞），改为爆 8 部位蓝/紫/橙/太古装备 + 套装 + 碎片！
  const handleOpenMysteryBox = (boxId: MysteryBoxDef['id']): string => {
    let resultText = '';
    setProfile((prev) => {
      const inv = { ...(prev.inventory || {}) };
      if (boxId === 'box_bronze' && (inv.box_bronze || 0) <= 0 && (inv.item_mystery_box || 0) > 0) {
        inv.item_mystery_box = (inv.item_mystery_box || 0) - 1;
      } else if ((inv[boxId] || 0) > 0) {
        inv[boxId] = (inv[boxId] || 0) - 1;
      } else {
        return prev;
      }

      const roll = Math.random();
      const unownedShopSkins = SKIN_CATALOG.filter(
        (s) => !s.passOnly && s.cost > 0 && !(prev.unlockedSkinIds || []).includes(s.id)
      );

      const next: LearnerProfile = {
        ...prev,
        inventory: inv,
        gearBag: [...(prev.gearBag || [])],
        unlockedSkinIds: [...(prev.unlockedSkinIds || ['skin_classic'])],
      };

      if (boxId === 'box_bronze') {
        const shardGain = 1 + Math.floor(Math.random() * 2);
        next.skinShards = (next.skinShards || 0) + shardGain;
        if (roll < 0.37) {
          const g = generateLootGear(roll < 0.02 ? 'purple' : 'blue', '青铜探案盲盒');
          next.gearBag = [g, ...next.gearBag];
          resultText = `爆出 ${LOOT_RARITY_META[g.rarity].short}【${g.emoji} ${g.name}】(战力 ${g.power}) + 🧩 ${shardGain} 碎片！`;
        } else if (roll < 0.72) {
          inv.item_scanner = (inv.item_scanner || 0) + 1;
          inv.item_fifty = (inv.item_fifty || 0) + 1;
          resultText = `获得 🔦 破盾扫描×1 + ✂️ 破魔剪刀×1 + 🧩 ${shardGain} 套装碎片！`;
        } else {
          next.treats = (next.treats || 0) + 2;
          resultText = `获得 🔮 圣光精粹×2 + 🧩 ${shardGain} 套装碎片！`;
        }
      } else if (boxId === 'box_silver') {
        const shardGain = 2 + Math.floor(Math.random() * 3);
        next.skinShards = (next.skinShards || 0) + shardGain;
        // 白银盲盒：0% 橙装（蓝75% / 紫25%），杜绝低价抽橙
        const g = generateLootGear(roll < 0.25 ? 'purple' : 'blue', '白银装备盲盒');
        next.gearBag = [g, ...next.gearBag];
        inv.item_double_star = (inv.item_double_star || 0) + 1;
        resultText = `⚔️ 银光爆装！获得 ${LOOT_RARITY_META[g.rarity].short}【${g.emoji} ${g.name}】(战力 ${g.power}) + 🧪 双倍药水×1 + 🧩 ${shardGain} 碎片！`;
      } else if (boxId === 'box_gold') {
        const shardGain = 5 + Math.floor(Math.random() * 4);
        next.skinShards = (next.skinShards || 0) + shardGain;
        if (roll < 0.10 && unownedShopSkins.length > 0) {
          const sk = unownedShopSkins[Math.floor(Math.random() * unownedShopSkins.length)];
          next.unlockedSkinIds.push(sk.id);
          next.equippedSkinId = sk.id;
          resultText = `🌟 暗金冲天光柱！！欧皇直出全身套装【${sk.emoji} ${sk.name}】 + 🧩 ${shardGain} 碎片！`;
        } else {
          // 黄金盲盒大幅收紧：仅 3.5% 出珍稀橙装，其余 96.5% 为史诗紫装！
          const g = generateLootGear(roll < 0.135 ? 'orange' : 'purple', '黄金套装盲盒');
          next.gearBag = [g, ...next.gearBag];
          next.treats = (next.treats || 0) + 2;
          resultText = `🔥 金光闪耀！爆出 ${LOOT_RARITY_META[g.rarity].short}【${g.emoji} ${g.name}】(战力 ${g.power}) + 🔮 2 圣光精粹 + 🧩 ${shardGain} 碎片！`;
        }
      } else {
        const shardGain = 10 + Math.floor(Math.random() * 6);
        next.skinShards = (next.skinShards || 0) + shardGain;
        if (roll < 0.12 && unownedShopSkins.length > 0) {
          const sk = unownedShopSkins[Math.floor(Math.random() * unownedShopSkins.length)];
          next.unlockedSkinIds.push(sk.id);
          next.equippedSkinId = sk.id;
          resultText = `🌌 太古紫光降临！！直出顶级全身套装【${sk.emoji} ${sk.name}】 + 🧩 ${shardGain} 碎片！`;
        } else {
          // 神话盲盒大幅收紧：仅 0.4% 极其稀有「👑 神话暗金」/ 1.5% 太古 / 9% 橙装 / 89.1% 史诗紫装！
          const g = generateLootGear(
            roll < 0.124 ? 'mythic_unique' : roll < 0.139 ? 'mythic' : roll < 0.229 ? 'orange' : 'purple',
            '传说神话盲盒'
          );
          next.gearBag = [g, ...next.gearBag];
          inv.item_boss_bomb = (inv.item_boss_bomb || 0) + 1;
          resultText = `🌌 神话箱爆装！【${g.emoji} ${g.name}】(${LOOT_RARITY_META[g.rarity].short} · 战力 ${g.power}) + 💣 暴击弹×1 + 🧩 ${shardGain} 碎片！`;
        }
      }

      return next;
    });
    return resultText || '获得庇护所战利品礼包！';
  };

  const handleUnlockElitePass = () => {
    setProfile((prev) => ({ ...prev, seasonEliteUnlocked: true }));
  };

  const handleClaimTierReward = (tier: number, track: 'free' | 'elite', reward: SeasonReward): string => {
    let customMsg = '';
    setProfile((prev) => {
      const cf = prev.claimedFreeTiers || [];
      const ce = prev.claimedEliteTiers || [];
      if (track === 'free' && cf.includes(tier)) return prev;
      if (track === 'elite' && ce.includes(tier)) return prev;

      const next: LearnerProfile = {
        ...prev,
        claimedFreeTiers: track === 'free' ? [...cf, tier] : cf,
        claimedEliteTiers: track === 'elite' ? [...ce, tier] : ce,
        inventory: { ...(prev.inventory || {}) },
        gearBag: [...(prev.gearBag || [])],
        unlockedGearIds: [...prev.unlockedGearIds],
        unlockedSkinIds: [...(prev.unlockedSkinIds || ['skin_classic'])],
      };

      if (reward.kind === 'stars') {
        const amt = reward.amount || 20;
        next.stars += amt;
        next.totalStarsEarned += amt;
      } else if (reward.kind === 'treats') {
        next.treats = (next.treats || 0) + (reward.amount || 2);
      } else if (reward.kind === 'prop' && reward.itemId) {
        const pid = reward.itemId as PropItemId;
        next.inventory[pid] = (next.inventory[pid] || 0) + (reward.amount || 1);
      } else if (reward.kind === 'skin' && reward.itemId) {
        const sid = reward.itemId as SkinId;
        if (!next.unlockedSkinIds.includes(sid)) next.unlockedSkinIds.push(sid);
        next.equippedSkinId = sid;
      } else if (reward.kind === 'gear' && reward.itemId) {
        if (!next.unlockedGearIds.includes(reward.itemId)) next.unlockedGearIds.push(reward.itemId);
      } else if (reward.kind === 'loot_gear') {
        const g = generateLootGear(reward.rarity || 'purple', `S1 暗黑90级通行证 Lv.${tier}`);
        next.gearBag = [g, ...next.gearBag];
        customMsg = `领取 Lv.${tier} 装备大奖：【${g.emoji} ${g.name}】(${LOOT_RARITY_META[g.rarity].short} · 战力 ${g.power}) 已放入背包！`;
      }
      return next;
    });
    return customMsg;
  };

  const handleClaimDailyQuest = (questId: string, rewardSp: number, rewardStars: number) => {
    setProfile((prev) => {
      const cq = prev.claimedDailyQuestIds || [];
      if (cq.includes(questId)) return prev;
      return {
        ...prev,
        seasonPoints: (prev.seasonPoints || 0) + rewardSp,
        stars: prev.stars + rewardStars,
        totalStarsEarned: prev.totalStarsEarned + rewardStars,
        claimedDailyQuestIds: [...cq, questId],
      };
    });
  };

  const handleFeedPet = () => {
    setProfile((prev) => {
      if ((prev.treats || 0) <= 0) return prev;
      return {
        ...prev,
        treats: prev.treats - 1,
        bondPoints: (prev.bondPoints || 0) + 15,
        xp: (prev.xp || 0) + 20,
      };
    });
  };

  const handleClaimAchievement = (achId: string, rewardStars: number) => {
    setProfile((prev) => {
      if ((prev.claimedAchievementIds || []).includes(achId)) return prev;
      return {
        ...prev,
        stars: prev.stars + rewardStars,
        totalStarsEarned: prev.totalStarsEarned + rewardStars,
        claimedAchievementIds: [...(prev.claimedAchievementIds || []), achId],
      };
    });
  };

  const handleDefeatBoss = (chap: AdventureChapter) => {
    setProfile((prev) => {
      const isFirstKill = !(prev.defeatedBossIds || []).includes(chap.id);
      const defeatedBossIds = isFirstKill
        ? [...(prev.defeatedBossIds || []), chap.id]
        : prev.defeatedBossIds;
      const collectedCardIds = (prev.collectedCardIds || []).includes(chap.unlockCardId)
        ? prev.collectedCardIds
        : [...(prev.collectedCardIds || []), chap.unlockCardId];
      const dqp = prev.dailyQuestProgress || {
        casesSolved: 0, englishSolved: 0, mathSolved: 0, cluesAllFound: 0, examsDone: 0, bossHits: 0, pvpWins: 0,
      };
      const inv = { ...(prev.inventory || {}) };
      // 彻底堵死复刷 BOSS 刷橙装漏洞：仅首杀给高阶盲盒与极低 2% 橙装机会；复刷只掉青铜盲盒 + 过渡蓝/紫装（0% 橙！）
      const dropBox: PropItemId = isFirstKill
        ? chap.order >= 5
          ? 'box_gold'
          : chap.order >= 3
          ? 'box_silver'
          : 'box_bronze'
        : 'box_bronze';
      inv[dropBox] = (inv[dropBox] || 0) + 1;

      const prevPity = prev.lootPity || { sinceLastDrop: 0, purplePity: 0, orangePity: 0 };
      let bossRarity: 'blue' | 'purple' | 'orange' = 'blue';
      let nextOrangePity = prevPity.orangePity;

      if (isFirstKill) {
        const hitOrangePity = prevPity.orangePity >= ORANGE_PITY_MAX;
        if (hitOrangePity) {
          bossRarity = 'orange';
          nextOrangePity = 0;
        } else if (chap.order >= 5 && Math.random() < 0.02) {
          bossRarity = 'orange';
          nextOrangePity = 0;
        } else {
          bossRarity = chap.order >= 3 ? 'purple' : Math.random() < 0.35 ? 'purple' : 'blue';
          nextOrangePity = Math.min(ORANGE_PITY_MAX, prevPity.orangePity + 1);
        }
      } else {
        bossRarity = Math.random() < 0.08 ? 'purple' : 'blue';
      }

      const bossGear = generateLootGear(
        bossRarity,
        `${isFirstKill ? '首杀' : '重战'}世界 BOSS【${chap.bossName}】`
      );
      const nextPity: LootPityState = {
        sinceLastDrop: 0,
        purplePity: bossRarity === 'blue' ? prevPity.purplePity : 0,
        orangePity: nextOrangePity,
      };
      const spRes = applyCappedGrindSp(prev, 40);

      return {
        ...prev,
        stars: prev.stars + (isFirstKill ? chap.chestStars : Math.round(chap.chestStars * 0.45)),
        totalStarsEarned: prev.totalStarsEarned + (isFirstKill ? chap.chestStars : Math.round(chap.chestStars * 0.45)),
        treats: (prev.treats || 0) + (isFirstKill ? chap.chestTreats : 1),
        xp: (prev.xp || 0) + (isFirstKill ? 100 : 45),
        seasonPoints: spRes.nextSeasonPoints,
        dailyGrindSp: spRes.nextDailyGrindSp,
        inventory: inv,
        gearBag: [bossGear, ...(prev.gearBag || [])],
        lootPity: nextPity,
        dailyQuestProgress: { ...dqp, bossHits: dqp.bossHits + 1 },
        defeatedBossIds,
        collectedCardIds,
      };
    });
  };

  const handleAddCustomCase = (newCase: DetectiveCase) => {
    setProfile((prev) => ({
      ...prev,
      customCases: [newCase, ...prev.customCases].slice(0, 30),
    }));
  };

  const handleFinishExam = ({
    record,
    missedCases,
    earnedStars,
    earnedTreats,
    droppedGears,
    nextPity,
    consolationShards,
    guessPenalty,
  }: {
    paper: ExamPaper;
    record: ExamRecord;
    missedCases: DetectiveCase[];
    earnedStars: number;
    earnedTreats: number;
    droppedGears: LootGearInstance[];
    nextPity: LootPityState;
    consolationShards: number;
    guessPenalty?: boolean;
  }) => {
    setProfile((prev) => {
      const nextFugitives = [...prev.fugitives];
      missedCases.forEach((mc) => {
        const idx = nextFugitives.findIndex((f) => f.caseId === mc.id);
        if (idx >= 0) {
          nextFugitives[idx] = { ...nextFugitives[idx], status: 'at_large', addedAt: Date.now() };
        } else {
          nextFugitives.unshift({
            caseId: mc.id,
            suspectName: mc.suspectName,
            skill: mc.skill,
            subject: mc.subject,
            cause: 'concept',
            addedAt: Date.now(),
            capturedCount: 0,
            status: 'at_large',
          });
        }
      });

      const dqp = prev.dailyQuestProgress || {
        casesSolved: 0, englishSolved: 0, mathSolved: 0, cluesAllFound: 0, examsDone: 0, bossHits: 0, pvpWins: 0,
      };
      const inv = { ...(prev.inventory || {}) };
      if (!guessPenalty) {
        if (record.score >= 85) inv.box_silver = (inv.box_silver || 0) + 1;
        else if (record.score >= 60) inv.box_bronze = (inv.box_bronze || 0) + 1;
      }

      const spRes = guessPenalty
        ? { nextSeasonPoints: prev.seasonPoints || 0, nextDailyGrindSp: prev.dailyGrindSp || 0 }
        : applyCappedGrindSp(prev, record.score >= 60 ? 35 : 15);
      const starDelta = guessPenalty ? -5 : Math.round(earnedStars * 0.65);

      return {
        ...prev,
        stars: Math.max(0, prev.stars + starDelta),
        totalStarsEarned: prev.totalStarsEarned + Math.max(0, starDelta),
        treats: (prev.treats || 0) + (guessPenalty ? 0 : earnedTreats),
        xp: (prev.xp || 0) + (guessPenalty ? 0 : 75),
        skinShards: (prev.skinShards || 0) + (guessPenalty ? 0 : consolationShards),
        seasonPoints: spRes.nextSeasonPoints,
        dailyGrindSp: spRes.nextDailyGrindSp,
        inventory: inv,
        gearBag: guessPenalty ? prev.gearBag || [] : [...droppedGears, ...(prev.gearBag || [])],
        lootPity: nextPity,
        dailyQuestProgress: { ...dqp, examsDone: dqp.examsDone + (guessPenalty ? 0 : 1) },
        fugitives: nextFugitives,
        examHistory: [record, ...(prev.examHistory || [])].slice(0, 60),
      };
    });
  };

  const handleFinishPvp = ({
    record,
    earnedStars,
    earnedXp,
    rawSp,
    droppedGear,
    nextPity,
    consolationShards,
    missedCases,
    guessPenaltyStars,
  }: {
    record: PvpMatchRecord;
    earnedStars: number;
    earnedXp: number;
    rawSp: number;
    droppedGear: LootGearInstance | null;
    nextPity: LootPityState;
    consolationShards: number;
    missedCases: DetectiveCase[];
    guessPenaltyStars?: number;
  }) => {
    setProfile((prev) => {
      const prevPvp = prev.pvp || { rating: 1000, wins: 0, losses: 0, streak: 0, bestStreak: 0, history: [] };
      const nextRating = Math.max(700, prevPvp.rating + record.ratingDelta);
      const nextWins = prevPvp.wins + (record.won ? 1 : 0);
      const nextLosses = prevPvp.losses + (record.won ? 0 : 1);
      const nextStreak = record.won ? prevPvp.streak + 1 : 0;
      const nextBestStreak = Math.max(prevPvp.bestStreak, nextStreak);

      const nextFugitives = [...prev.fugitives];
      missedCases.forEach((mc) => {
        const idx = nextFugitives.findIndex((f) => f.caseId === mc.id);
        if (idx >= 0) {
          nextFugitives[idx] = { ...nextFugitives[idx], status: 'at_large', addedAt: Date.now() };
        } else {
          nextFugitives.unshift({
            caseId: mc.id,
            suspectName: mc.suspectName,
            skill: mc.skill,
            subject: mc.subject,
            cause: 'concept',
            addedAt: Date.now(),
            capturedCount: 0,
            status: 'at_large',
          });
        }
      });

      const dqp = prev.dailyQuestProgress || {
        casesSolved: 0, englishSolved: 0, mathSolved: 0, cluesAllFound: 0, examsDone: 0, bossHits: 0, pvpWins: 0,
      };
      const spRes = applyCappedGrindSp(prev, rawSp);
      const netStars = earnedStars - (guessPenaltyStars || 0);

      return {
        ...prev,
        stars: Math.max(0, prev.stars + netStars),
        totalStarsEarned: prev.totalStarsEarned + Math.max(0, netStars),
        xp: (prev.xp || 0) + earnedXp,
        skinShards: (prev.skinShards || 0) + consolationShards,
        seasonPoints: spRes.nextSeasonPoints,
        dailyGrindSp: spRes.nextDailyGrindSp,
        gearBag: droppedGear ? [droppedGear, ...(prev.gearBag || [])] : prev.gearBag || [],
        lootPity: nextPity,
        fugitives: nextFugitives,
        dailyQuestProgress: {
          ...dqp,
          pvpWins: (dqp.pvpWins || 0) + (record.won ? 1 : 0),
        },
        pvp: {
          rating: nextRating,
          wins: nextWins,
          losses: nextLosses,
          streak: nextStreak,
          bestStreak: nextBestStreak,
          history: [record, ...(prevPvp.history || [])].slice(0, 30),
        },
      };
    });
  };

  return (
    <div className="app-shell">
      {/* 暗黑4 顶部庇护所 HUD */}
      <header className="top-bar">
        <button
          className="brand-pill"
          onClick={() => {
            setActiveCase(null);
            setActiveTab('home');
          }}
        >
          <div className="brand-logo">⚔️</div>
          <div>
            <div className="brand-title">暗黑智慧 IV</div>
            <div className="brand-sub">深圳四年级庇护所猎魔学院</div>
          </div>
        </button>

        <div className="top-stats">
          <div className="stat-chip" style={{ borderColor: '#F97316', color: '#FDBA74' }} title="圣骑士总战力">
            ⚔️ {heroPower}
          </div>
          <div className="stat-chip" style={{ borderColor: '#A855F7', color: '#E9D5FF' }} title="暗黑4英雄等级（Lv.1~60 + 巅峰P1~P300）">
            {lvl.displayLabel}
          </div>
          <div className="stat-chip star" title="战利品星币">
            <Star size={15} fill="#FACC15" color="#D97706" />
            <span>{profile.stars}</span>
          </div>
          <div className="stat-chip streak" title="连续试炼天数 / 连杀">
            <Flame size={15} fill="#EF4444" color="#F97316" />
            <span>{profile.currentCombo >= 2 ? `${profile.currentCombo}连杀` : `${profile.streakDays}天`}</span>
          </div>
          <button
            className="icon-btn"
            onClick={() => {
              setActiveCase(null);
              setActiveTab('fugitive');
            }}
            title="复仇通缉榜（错题怪）"
            style={{ position: 'relative' }}
          >
            <Target size={17} />
            {atLargeCount > 0 && <span className="badge-dot" style={{ top: -5, right: -5 }}>{atLargeCount}</span>}
          </button>
          <button
            className="icon-btn"
            onClick={() => {
              setActiveCase(null);
              setActiveTab('tutor');
            }}
            title="圣光祭坛（问导师）"
          >
            <Wand2 size={17} />
          </button>
          <button
            className="icon-btn"
            onClick={handleToggleSound}
            title={profile.soundEnabled ? '关闭音效' : '开启音效'}
          >
            {profile.soundEnabled ? <Volume2 size={17} /> : <VolumeX size={17} />}
          </button>
          <button
            className="icon-btn"
            onClick={() => {
              setActiveCase(null);
              setActiveTab('parent');
            }}
            title="家长洞察控制台"
          >
            <Settings size={17} />
          </button>
        </div>
      </header>

      <main>
        {activeCase ? (
          <CasePlayView
            key={activeCase.id}
            detectiveCase={activeCase}
            nickname={profile.nickname}
            equippedGear={profile.equippedGear}
            equippedLoot={getEquippedLootMap(profile)}
            skinId={profile.equippedSkinId}
            inventory={profile.inventory || {}}
            onConsumeProp={handleConsumeProp}
            onBack={() => setActiveCase(null)}
            onComplete={(stats) => handleCaseComplete(activeCase, stats)}
            onNextCase={handleNextCase}
          />
        ) : activeTab === 'home' ? (
          <HomeView
            profile={profile}
            allCases={allCases}
            onStartCase={(c) => setActiveCase(c)}
            onNavigate={(t) => setActiveTab(t)}
          />
        ) : activeTab === 'arena' ? (
          <ArenaPvpView
            profile={profile}
            allCases={allCases}
            onFinishPvp={handleFinishPvp}
            onEquipLoot={handleEquipLoot}
          />
        ) : activeTab === 'season' ? (
          <SeasonPassView
            profile={profile}
            onUnlockElitePass={handleUnlockElitePass}
            onClaimTierReward={handleClaimTierReward}
            onClaimDailyQuest={handleClaimDailyQuest}
          />
        ) : activeTab === 'map' ? (
          <AdventureMapView
            profile={profile}
            allCases={allCases}
            equippedGear={profile.equippedGear}
            onStartCase={(c) => setActiveCase(c)}
            onDefeatBoss={handleDefeatBoss}
            onConsumeProp={handleConsumeProp}
          />
        ) : activeTab === 'exams' ? (
          <ExamView
            profile={profile}
            allCases={allCases}
            equippedGear={profile.equippedGear}
            onFinishExam={handleFinishExam}
            onEquipLoot={handleEquipLoot}
            onPracticeCase={(c) => setActiveCase(c)}
          />
        ) : activeTab === 'english' ? (
          <CaseListView
            subject="english"
            cases={allCases}
            solvedIds={profile.solvedCaseIds}
            onStartCase={(c) => setActiveCase(c)}
          />
        ) : activeTab === 'math' ? (
          <CaseListView
            subject="math"
            cases={allCases}
            solvedIds={profile.solvedCaseIds}
            onStartCase={(c) => setActiveCase(c)}
          />
        ) : activeTab === 'fugitive' ? (
          <FugitiveView
            fugitives={profile.fugitives}
            allCases={allCases}
            onStartCase={(c) => setActiveCase(c)}
          />
        ) : activeTab === 'wardrobe' ? (
          <WardrobeView
            profile={profile}
            onUnlockGear={handleUnlockGear}
            onEquipGear={handleEquipGear}
            onEquipLoot={handleEquipLoot}
            onUnequipLootSlot={handleUnequipLootSlot}
            onAutoBestEquip={handleAutoBestEquip}
            onToggleLockLoot={handleToggleLockLoot}
            onSalvageLoot={handleSalvageLoot}
            onOrganizeBag={handleOrganizeBag}
            onUnlockSkin={handleUnlockSkin}
            onCraftSkin={handleCraftSkin}
            onEquipSkin={handleEquipSkin}
            onBuyProp={handleBuyProp}
            onOpenMysteryBox={handleOpenMysteryBox}
            onFeedPet={handleFeedPet}
            onClaimAchievement={handleClaimAchievement}
          />
        ) : activeTab === 'tutor' ? (
          <AiTutorView
            profile={profile}
            equippedGear={profile.equippedGear}
            onAddCustomCase={handleAddCustomCase}
            onStartCase={(c) => setActiveCase(c)}
          />
        ) : (
          <ParentDashboard
            profile={profile}
            onUpdateProfile={(updater) => setProfile(updater)}
            onResetAll={() => {
              setProfile(createDefaultProfile());
              setActiveCase(null);
              setActiveTab('home');
            }}
            onBack={() => setActiveTab('home')}
          />
        )}
      </main>

      {!activeCase && activeTab !== 'parent' && (
        <nav className="bottom-nav" style={{ width: 'min(98vw, 790px)' }} aria-label="主导航">
          <button className={`nav-item ${activeTab === 'home' ? 'active' : ''}`} onClick={() => setActiveTab('home')}>
            <Home size={18} />
            <span>庇护所</span>
          </button>
          <button className={`nav-item ${activeTab === 'arena' ? 'active' : ''}`} onClick={() => setActiveTab('arena')}>
            <Swords size={18} />
            <span>PK排名</span>
          </button>
          <button className={`nav-item ${activeTab === 'exams' ? 'active' : ''}`} onClick={() => setActiveTab('exams')}>
            <ClipboardCheck size={18} />
            <span>试炼爆装</span>
          </button>
          <button className={`nav-item ${activeTab === 'season' ? 'active' : ''}`} onClick={() => setActiveTab('season')}>
            <Crown size={18} />
            <span>90级通行证</span>
            {claimableSeasonCount > 0 && <span className="badge-dot">{claimableSeasonCount}</span>}
          </button>
          <button className={`nav-item ${activeTab === 'map' ? 'active' : ''}`} onClick={() => setActiveTab('map')}>
            <Compass size={18} />
            <span>BOSS</span>
          </button>
          <button className={`nav-item ${activeTab === 'english' ? 'active' : ''}`} onClick={() => setActiveTab('english')}>
            <BookOpen size={18} />
            <span>英语窟</span>
          </button>
          <button className={`nav-item ${activeTab === 'math' ? 'active' : ''}`} onClick={() => setActiveTab('math')}>
            <Calculator size={18} />
            <span>数学牢</span>
          </button>
          <button className={`nav-item ${activeTab === 'wardrobe' ? 'active' : ''}`} onClick={() => setActiveTab('wardrobe')}>
            <Award size={18} />
            <span>装备背包</span>
            {(claimableAchCount > 0 || totalBoxes > 0) && (
              <span className="badge-dot">{claimableAchCount + totalBoxes}</span>
            )}
          </button>
        </nav>
      )}
    </div>
  );
}

export default App;
