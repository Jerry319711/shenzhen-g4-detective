import React, { useMemo, useState } from 'react';
import {
  ArrowUpDown,
  Award,
  Check,
  Gift,
  Heart,
  Lock,
  Package,
  Shield,
  ShoppingBag,
  Sparkles,
  Trash2,
  Trophy,
  Unlock,
  Wand2,
} from 'lucide-react';
import {
  EquipmentItem,
  GearSetId,
  LearnerProfile,
  LootGearInstance,
  LootGearSlot,
  PropItemId,
  SkinDef,
  SkinId,
} from '../types';
import { EQUIPMENT_CATALOG, RANK_TIERS, getRankForStars } from '../data/rewards';
import { ACHIEVEMENTS, KNOWLEDGE_CARDS, getBondLevel, getLevelFromXp } from '../data/rpgData';
import {
  MYSTERY_BOX_CATALOG,
  MysteryBoxDef,
  PROP_CATALOG,
  SKIN_CATALOG,
  getTotalBoxesInInventory,
} from '../data/seasonData';
import {
  GEAR_SETS,
  GEAR_SET_LIST,
  LOOT_RARITY_META,
  LOOT_SLOT_META,
  LOOT_TEMPLATES,
  LootTemplate,
  MYTHIC_UNIQUE_PITY_MAX,
  ORANGE_PITY_MAX,
  PURPLE_PITY_MAX,
  computeHeroPower,
  getActiveSetBonuses,
  getEquippedLootMap,
} from '../data/lootData';
import { DetectiveAvatar, AvatarMood } from './DetectiveAvatar';
import { GearArtwork } from './GearArtwork';
import { ConfettiBurst } from './ConfettiBurst';
import { sound } from '../utils/sound';

interface Props {
  profile: LearnerProfile;
  onUnlockGear: (item: EquipmentItem) => void;
  onEquipGear: (item: EquipmentItem) => void;
  onEquipLoot: (uid: string) => void;
  onUnequipLootSlot: (slot: LootGearSlot) => void;
  onAutoBestEquip: () => number;
  onToggleLockLoot: (uid: string) => void;
  onSalvageLoot: (uids: string[]) => { stars: number; shards: number; count: number };
  onOrganizeBag: (mode: 'rarity' | 'power' | 'slot') => void;
  onUnlockSkin: (skin: SkinDef) => void;
  onCraftSkin: (skin: SkinDef) => void;
  onEquipSkin: (skinId: SkinId) => void;
  onBuyProp: (propId: PropItemId, cost: number) => void;
  onOpenMysteryBox: (boxId: MysteryBoxDef['id']) => string;
  onFeedPet: () => void;
  onClaimAchievement: (achId: string, rewardStars: number) => void;
}

const LEFT_SLOTS: LootGearSlot[] = ['hat', 'armor', 'pants', 'boots'];
const RIGHT_SLOTS: LootGearSlot[] = ['tool', 'badge', 'gloves', 'cape'];

const RARITY_STYLES = {
  R: { border: '#3B82F6', badge: 'pill-blue', label: 'R · 魔法' },
  SR: { border: '#A855F7', badge: 'pill-purple', label: 'SR · 史诗' },
  SSR: { border: '#F59E0B', badge: 'pill-amber', label: 'SSR · 暗金传奇' },
  MYTHIC: { border: '#06B6D4', badge: 'pill-purple', label: 'MYTHIC · 太古神话' },
};

export const WardrobeView: React.FC<Props> = ({
  profile,
  onEquipLoot,
  onUnequipLootSlot,
  onAutoBestEquip,
  onToggleLockLoot,
  onSalvageLoot,
  onOrganizeBag,
  onUnlockSkin,
  onCraftSkin,
  onEquipSkin,
  onBuyProp,
  onOpenMysteryBox,
  onFeedPet,
  onClaimAchievement,
}) => {
  const [subTab, setSubTab] = useState<'backpack' | 'boxes' | 'skins' | 'pet' | 'cards' | 'achievements'>('backpack');
  const [bagMode, setBagMode] = useState<'gear' | 'items' | 'codex'>('gear');
  const [slotFilter, setSlotFilter] = useState<'all' | LootGearSlot>('all');
  const [sortMode, setSortMode] = useState<'rarity' | 'power' | 'slot'>('rarity');
  const [selectedUid, setSelectedUid] = useState<string | null>(null);
  const [previewOverlay, setPreviewOverlay] = useState<Partial<Record<LootGearSlot, LootGearInstance>>>({});
  const [codexSetFilter, setCodexSetFilter] = useState<'all' | 'mythic_unique' | 'classic' | GearSetId>('all');

  const [previewSkinId, setPreviewSkinId] = useState<SkinId>(profile.equippedSkinId);
  const [stageMood, setStageMood] = useState<AvatarMood>('happy');
  const [toastMsg, setToastMsg] = useState('');
  const [showConfetti, setShowConfetti] = useState(false);

  const rank = getRankForStars(profile.totalStarsEarned);
  const lvl = getLevelFromXp(profile.xp || 0);
  const bond = getBondLevel(profile.bondPoints || 0);
  const heroPower = useMemo(() => computeHeroPower(profile), [profile]);
  const equippedLootMap = useMemo(() => getEquippedLootMap(profile), [profile]);
  const hasPreview = Object.keys(previewOverlay).length > 0;
  const activeDisplayLoot = useMemo(
    () => (hasPreview ? { ...equippedLootMap, ...previewOverlay } : equippedLootMap),
    [equippedLootMap, previewOverlay, hasPreview]
  );
  const activeSetBonuses = useMemo(() => getActiveSetBonuses(activeDisplayLoot), [activeDisplayLoot]);

  const templateToPreviewItem = (tpl: LootTemplate): LootGearInstance => ({
    uid: `preview_${tpl.id}`,
    templateId: tpl.id,
    setId: tpl.setId,
    name: tpl.name,
    slot: tpl.slot,
    rarity: tpl.minRarity,
    power: LOOT_RARITY_META[tpl.minRarity].powerRange[1],
    stats: [],
    emoji: tpl.emoji,
    accentColor: tpl.accentColor,
    secondaryColor: tpl.secondaryColor,
    visualStyle: tpl.visualStyle,
    description: tpl.description,
    obtainedFrom: '图鉴试穿预览',
    obtainedAt: 0,
  });

  const handleTrySetPreview = (setId: GearSetId) => {
    const def = GEAR_SETS[setId];
    const next: Partial<Record<LootGearSlot, LootGearInstance>> = {};
    LOOT_TEMPLATES.filter((t) => t.setId === setId).forEach((tpl) => {
      next[tpl.slot] = templateToPreviewItem(tpl);
    });
    setPreviewOverlay(next);
    sound.playCaseSolved();
    popToast(`🔥 正在试穿整套【${def.emoji} ${def.name}】(8/8件套装共鸣激活)！左侧圣骑士已切换写实套装原画！`);
  };

  const handleTryFullOrangePreview = () => {
    handleTrySetPreview('set_inferno');
  };
  const equippedUidSet = useMemo(
    () => new Set(Object.values(profile.equippedLoot || {}).filter(Boolean) as string[]),
    [profile.equippedLoot]
  );

  const collectedSet = new Set(profile.collectedCardIds || []);
  const claimedSet = new Set(profile.claimedAchievementIds || []);
  const unlockedSkins = new Set(profile.unlockedSkinIds || ['skin_classic']);
  const inv = profile.inventory || {};
  const shards = profile.skinShards || 0;
  const gearBag = profile.gearBag || [];

  const claimableCount = ACHIEVEMENTS.filter((a) => a.check(profile) && !claimedSet.has(a.id)).length;
  const totalBoxes = getTotalBoxesInInventory(inv);

  const previewSkin = SKIN_CATALOG.find((s) => s.id === previewSkinId) || SKIN_CATALOG[0];
  const isPreviewOwned = unlockedSkins.has(previewSkin.id);
  const isPreviewEquipped = profile.equippedSkinId === previewSkin.id;

  const filteredBag = useMemo(() => {
    const list = slotFilter === 'all' ? [...gearBag] : gearBag.filter((g) => g.slot === slotFilter);
    return list;
  }, [gearBag, slotFilter]);

  const selectedGear: LootGearInstance | null = useMemo(() => {
    if (selectedUid) {
      const found = gearBag.find((g) => g.uid === selectedUid);
      if (found) return found;
    }
    return filteredBag[0] || gearBag[0] || null;
  }, [selectedUid, gearBag, filteredBag]);

  const salvageableBlueUids = useMemo(
    () =>
      gearBag
        .filter((g) => g.rarity === 'blue' && !equippedUidSet.has(g.uid) && !g.locked)
        .map((g) => g.uid),
    [gearBag, equippedUidSet]
  );

  // 低等级/低战力未穿戴的蓝装+紫装一键分解（自动保护已穿戴、已锁定以及所有珍稀橙装/太古神装！）
  const salvageableLowTierUids = useMemo(
    () =>
      gearBag
        .filter((g) => {
          if (equippedUidSet.has(g.uid) || g.locked) return false;
          if (g.rarity === 'orange' || g.rarity === 'mythic' || g.rarity === 'mythic_unique') return false;
          const worn = equippedLootMap[g.slot];
          return g.rarity === 'blue' || (worn ? g.power <= worn.power : false);
        })
        .map((g) => g.uid),
    [gearBag, equippedUidSet, equippedLootMap]
  );

  const popToast = (msg: string, confetti = false) => {
    setToastMsg(msg);
    if (confetti) {
      setShowConfetti(true);
      setTimeout(() => setShowConfetti(false), 1800);
    }
    setTimeout(() => setToastMsg(''), 4200);
  };

  const renderPaperdollSlot = (slot: LootGearSlot) => {
    const item = activeDisplayLoot[slot];
    const meta = LOOT_SLOT_META[slot];
    const rm = item ? LOOT_RARITY_META[item.rarity] : null;
    const isSel = Boolean(item && selectedGear?.uid === item.uid);
    const rarityCls =
      item?.rarity === 'mythic_unique'
        ? 'mythic-unique-slot'
        : item?.rarity === 'orange'
        ? 'legendary-slot'
        : item?.rarity === 'mythic'
        ? 'mythic-slot'
        : '';

    return (
      <button
        key={slot}
        type="button"
        className={`equip-slot-btn ${rarityCls}`}
        style={{
          borderColor: isSel ? '#FACC15' : rm ? rm.border : '#3B304D',
          boxShadow: isSel ? '0 0 14px rgba(250, 204, 21, 0.5)' : rm ? rm.glow : undefined,
          background: rm ? rm.bg : '#100D17',
          width: 78,
          minHeight: 82,
        }}
        onClick={() => {
          sound.playClueFound();
          if (item && !item.uid.startsWith('preview_')) {
            setSelectedUid(item.uid);
          } else {
            setSlotFilter(slot);
            setBagMode('gear');
          }
        }}
        title={item ? `${meta.label}：${item.name}（战力 ${item.power}）` : `${meta.label}（空槽）`}
      >
        {item ? (
          <GearArtwork item={item} size={42} />
        ) : (
          <span style={{ fontSize: 22, lineHeight: 1 }}>{meta.emoji}</span>
        )}
        <span style={{ fontSize: 10, fontWeight: 900, color: rm ? rm.color : '#94A3B8', lineHeight: 1.1 }}>
          {meta.short} {item ? `⚔️${item.power}` : '空'}
        </span>
      </button>
    );
  };

  return (
    <div className="fade-in" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {showConfetti && <ConfettiBurst />}

      {toastMsg && (
        <div
          className="card fade-in"
          style={{
            background: 'linear-gradient(90deg, rgba(234,88,12,0.34), rgba(217,119,6,0.3))',
            borderColor: '#F59E0B',
            textAlign: 'center',
            fontWeight: 900,
            fontSize: 15,
            color: '#FEF08A',
            padding: '12px 16px',
            boxShadow: '0 0 22px rgba(245, 158, 11, 0.35)',
          }}
        >
          ✨ {toastMsg}
        </div>
      )}

      {/* 6 大基地页签 */}
      <div style={{ display: 'flex', gap: 7, flexWrap: 'wrap' }}>
        {(
          [
            { id: 'backpack', label: `🎒 8部位装备 & 背包 (${gearBag.length})` },
            { id: 'boxes', label: `🎁 4 档暗黑盲盒 & 补给 ${totalBoxes > 0 ? `(待拆${totalBoxes}!)` : ''}` },
            { id: 'skins', label: `🛡️ 全身套装 (${unlockedSkins.size}/${SKIN_CATALOG.length})` },
            { id: 'pet', label: '🔮 圣光灌注' },
            { id: 'cards', label: `🃏 符文图鉴 (${collectedSet.size}/${KNOWLEDGE_CARDS.length})` },
            { id: 'achievements', label: `🏆 成就 ${claimableCount > 0 ? `(可领${claimableCount}!)` : ''}` },
          ] as { id: typeof subTab; label: string }[]
        ).map((t) => (
          <button
            key={t.id}
            className="btn-soft"
            style={{
              background: subTab === t.id ? '#DC2626' : '#221C2C',
              color: subTab === t.id ? '#FEF3C7' : '#D6C7B2',
              borderColor: subTab === t.id ? '#F59E0B' : '#4A3D58',
              fontSize: 13,
              padding: '8px 12px',
            }}
            onClick={() => setSubTab(t.id)}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* ================= Tab 1: 8 部位角色纸娃娃 + 暗黑格子背包整理系统 ================= */}
      {subTab === 'backpack' && (
        <div className="paperdoll-layout">
          {/* 左侧：人类圣骑士 8 部位穿戴纸娃娃 */}
          <div className="card card-warm" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 6 }}>
              <div>
                <div style={{ fontSize: 17, fontWeight: 900, color: '#FDE68A' }}>
                  ⚔️ {profile.nickname} · 全身 8 部位圣装
                </div>
                <div style={{ fontSize: 12, color: '#B6A995', fontWeight: 700 }}>
                  {lvl.displayLabel} {rank.current.badge} {rank.current.title}
                </div>
              </div>
              <span className="pill pill-orange" style={{ fontSize: 13.5 }}>
                ⚔️ 总战力 {heroPower}
              </span>
            </div>

            <div className="paperdoll-grid">
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {LEFT_SLOTS.map(renderPaperdollSlot)}
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
                <DetectiveAvatar
                  mood={toastMsg ? 'celebrating' : stageMood}
                  skinId={profile.equippedSkinId}
                  equippedGear={profile.equippedGear}
                  equippedLoot={activeDisplayLoot}
                  preferGearArt={hasPreview || profile.equippedSkinId === 'skin_classic'}
                  size={162}
                />
                <div className="skin-pedestal" style={{ width: 130 }} />
                {hasPreview && (
                  <button
                    type="button"
                    className="btn-soft"
                    style={{ padding: '3px 10px', fontSize: 11, borderColor: '#F97316', color: '#FDBA74' }}
                    onClick={() => setPreviewOverlay({})}
                  >
                    👀 图鉴试穿中 · 点此恢复实穿
                  </button>
                )}
                <div style={{ display: 'flex', gap: 5, marginTop: 2, flexWrap: 'wrap', justifyContent: 'center' }}>
                  {(
                    [
                      { m: 'happy', label: '😊 战备' },
                      { m: 'celebrating', label: '⚔️ 欢呼' },
                    ] as { m: AvatarMood; label: string }[]
                  ).map((btn) => (
                    <button
                      key={btn.m}
                      type="button"
                      onClick={() => setStageMood(btn.m)}
                      style={{
                        padding: '3px 8px',
                        borderRadius: 999,
                        fontSize: 11,
                        fontWeight: 800,
                        background: stageMood === btn.m ? '#F59E0B' : 'rgba(255,255,255,0.12)',
                        color: stageMood === btn.m ? '#1C1008' : '#E2E8F0',
                      }}
                    >
                      {btn.label}
                    </button>
                  ))}
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {RIGHT_SLOTS.map(renderPaperdollSlot)}
              </div>
            </div>

            {/* 一键最强配装 */}
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <button
                className="btn-primary"
                style={{ flex: 1, padding: '10px 12px', fontSize: 13.5 }}
                onClick={() => {
                  const changed = onAutoBestEquip();
                  sound.playCaseSolved();
                  popToast(
                    changed > 0
                      ? `⚡ 已为你自动换上 ${changed} 件更强极品装备，总战力暴涨！`
                      : '✅ 你身上穿的已经是背包里最强 8 件神装啦！',
                    changed > 0
                  );
                }}
              >
                <Wand2 size={15} /> 一键穿戴最强 8 件装
              </button>
            </div>

            {/* 实时套装共鸣激活面板（2/4/6/8 件战力加成） */}
            {activeSetBonuses.items.length > 0 && (
              <div
                style={{
                  padding: '8px 11px',
                  borderRadius: 11,
                  background: 'rgba(15, 23, 42, 0.72)',
                  border: '1.5px solid #38BDF8',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 5,
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11.5, fontWeight: 900, color: '#67E8F9' }}>
                  <span>✨ 套装共鸣（{hasPreview ? '试穿效果' : '当前生效'}）</span>
                  <span style={{ color: '#FDE047' }}>
                    {activeSetBonuses.totalBonusPower > 0 ? `战力 +${activeSetBonuses.totalBonusPower}` : '凑齐2件激活'}
                  </span>
                </div>
                {activeSetBonuses.items.map((sb) => (
                  <div key={sb.set.id} style={{ fontSize: 11, color: sb.set.color, fontWeight: 800 }}>
                    {sb.set.emoji} {sb.set.shortName}（{sb.count}/8件）
                    {sb.activeTiers.length > 0 ? (
                      <span style={{ color: '#34D399', marginLeft: 5 }}>
                        ✓ {sb.activeTiers[sb.activeTiers.length - 1].label}
                      </span>
                    ) : (
                      <span style={{ color: '#94A3B8', marginLeft: 5 }}>再穿 1 件激活 2 件套</span>
                    )}
                  </div>
                ))}
              </div>
            )}

            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, color: '#B6A995', fontWeight: 700, padding: '6px 10px', borderRadius: 10, background: '#110D16' }}>
              <span>⭐ 战利品星：{profile.stars}</span>
              <span>🧩 套装碎片：{shards}</span>
              <span>🔮 圣光精粹：{profile.treats || 0}</span>
            </div>

            {/* 暗金橙装 & 史诗紫装保底幸运条 */}
            <div style={{ padding: '8px 11px', borderRadius: 11, background: '#110D16', border: '1.5px solid #7C2D12' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11.5, fontWeight: 900, color: '#FDBA74', marginBottom: 4 }}>
                <span>🔥 暗金橙装保底幸运：{profile.lootPity?.orangePity || 0} / {ORANGE_PITY_MAX}</span>
                <span style={{ color: '#C084FC' }}>💜 紫装保底：{profile.lootPity?.purplePity || 0}/{PURPLE_PITY_MAX}</span>
              </div>
              <div className="progress-track" style={{ height: 7 }}>
                <div
                  className="progress-fill"
                  style={{
                    width: `${Math.min(100, Math.round(((profile.lootPity?.orangePity || 0) / ORANGE_PITY_MAX) * 100))}%`,
                    background: 'linear-gradient(90deg, #F97316, #FACC15)',
                  }}
                />
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: '#F0ABFC', fontWeight: 800, marginTop: 5 }}>
                <span>👑 神话暗金天命：{profile.lootPity?.mythicUniquePity || 0} / {MYTHIC_UNIQUE_PITY_MAX}</span>
                <span style={{ color: '#FACC15' }}>仅 95+ 卷 / 16题巅峰PK 极稀产出</span>
              </div>
              <div style={{ fontSize: 11, color: '#94A3B8', marginTop: 4 }}>
                考 85+ 试炼卷 / 赢硬核 PK / 首杀世界 BOSS 涨幸运值，满 {ORANGE_PITY_MAX} 点必爆橙装（珍稀保底）！
              </div>
              <details style={{ marginTop: 6, fontSize: 11, color: '#CBD5E1' }}>
                <summary style={{ cursor: 'pointer', color: '#FDE68A', fontWeight: 800 }}>
                  🎲 查看透明随机掉率表（含极稀有「👑 神话暗金」）
                </summary>
                <div style={{ marginTop: 6, display: 'flex', flexDirection: 'column', gap: 3, lineHeight: 1.5, color: '#B6A995' }}>
                  <div>• 单题刷怪：精英8%蓝 / 暗金首领14%蓝+2%紫（0%橙，8连刷小保底1蓝装）</div>
                  <div>• 试炼卷 &lt;60分：35%蓝装（&lt;40分或平均&lt;5秒疑似盲猜 0 掉落并扣 5⭐）</div>
                  <div>• 试炼卷 60~84分：65%掉装（蓝85% / 紫15% / 橙0%，满6次必出紫）</div>
                  <div>• 试炼卷 85~94分：90%掉装（蓝71% / 紫28% / 橙1%），暗金幸运+1</div>
                  <div>• 试炼卷 95~100分：必掉装（紫67% / 橙2.7% / 太古0.3% / 👑神话暗金 0.15%）</div>
                  <div>• 12/16题硬核PK胜：净橙率0.8%~2.0%，16题巅峰胜极稀有 0.12% 👑神话暗金</div>
                  <div>• 世界BOSS：仅首杀给高阶盒+2%橙+幸运+1；复刷仅掉蓝装/青铜盒（0%橙）</div>
                  <div>• 盲盒：青铜/白银 0%橙 · 黄金盒 3.5%橙 · 神话盒 9%橙/1.5%太古/0.4%👑神话暗金</div>
                </div>
              </details>
            </div>
          </div>

          {/* 右侧：暗黑格子背包（整理装备 + 道具管理） */}
          <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
              <div style={{ display: 'flex', gap: 6 }}>
                <button
                  type="button"
                  className="btn-soft"
                  style={{
                    padding: '6px 12px',
                    fontSize: 13,
                    background: bagMode === 'gear' ? '#D97706' : '#1E182B',
                    color: bagMode === 'gear' ? '#1C1008' : '#FDE68A',
                    borderColor: bagMode === 'gear' ? '#FACC15' : '#453953',
                  }}
                  onClick={() => setBagMode('gear')}
                >
                  <Shield size={14} /> 装备背包 ({gearBag.length})
                </button>
                <button
                  type="button"
                  className="btn-soft"
                  style={{
                    padding: '6px 11px',
                    fontSize: 12.5,
                    background: bagMode === 'items' ? '#D97706' : '#1E182B',
                    color: bagMode === 'items' ? '#1C1008' : '#FDE68A',
                    borderColor: bagMode === 'items' ? '#FACC15' : '#453953',
                  }}
                  onClick={() => setBagMode('items')}
                >
                  <Package size={14} /> 道具 & 盲盒
                </button>
                <button
                  type="button"
                  className="btn-soft"
                  style={{
                    padding: '6px 11px',
                    fontSize: 12.5,
                    background: bagMode === 'codex' ? '#EA580C' : '#1E182B',
                    color: bagMode === 'codex' ? '#FEF3C7' : '#FDBA74',
                    borderColor: bagMode === 'codex' ? '#FACC15' : '#7C2D12',
                  }}
                  onClick={() => setBagMode('codex')}
                >
                  <Sparkles size={14} /> 88件神装 & 神话暗金
                </button>
              </div>

              {bagMode === 'gear' && (
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    className="btn-soft"
                    style={{ padding: '5px 10px', fontSize: 12 }}
                    onClick={() => {
                      const nextMode = sortMode === 'rarity' ? 'power' : sortMode === 'power' ? 'slot' : 'rarity';
                      setSortMode(nextMode);
                      onOrganizeBag(nextMode);
                      sound.playClueFound();
                      popToast(
                        `✨ 背包整理完成！当前排序：${
                          nextMode === 'rarity' ? '按品质（太古→橙→紫→蓝）' : nextMode === 'power' ? '按战力从高到低' : '按全身 8 部位分组'
                        }`
                      );
                    }}
                  >
                    <ArrowUpDown size={13} /> 一键整理（{sortMode === 'rarity' ? '品质' : sortMode === 'power' ? '战力' : '部位'}）
                  </button>
                  <button
                    type="button"
                    className="btn-soft"
                    style={{ padding: '5px 10px', fontSize: 12, borderColor: '#EA580C', color: '#FDBA74' }}
                    disabled={salvageableLowTierUids.length === 0}
                    onClick={() => {
                      const res = onSalvageLoot(salvageableLowTierUids);
                      sound.playUnlock();
                      popToast(`🔥 铁匠炉一键分解 ${res.count} 件低阶蓝/紫装，换得 ⭐+${res.stars}、🧩+${res.shards} 碎片！`);
                    }}
                    title={`含 ${salvageableBlueUids.length} 件多余蓝装及低于当前战力的未锁定紫装，橙装与已锁定装备永久受保护`}
                  >
                    <Trash2 size={13} /> 分解低阶蓝/紫装 ({salvageableLowTierUids.length})
                  </button>
                </div>
              )}
            </div>

            {bagMode === 'gear' ? (
              <>
                {/* 8 部位快速筛选胶囊 */}
                <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    onClick={() => setSlotFilter('all')}
                    style={{
                      padding: '4px 9px',
                      borderRadius: 999,
                      fontSize: 11.5,
                      fontWeight: 800,
                      background: slotFilter === 'all' ? '#3B82F6' : '#161220',
                      color: slotFilter === 'all' ? '#FFF' : '#B6A995',
                      border: '1px solid #3B304D',
                    }}
                  >
                    全部 ({gearBag.length})
                  </button>
                  {(Object.keys(LOOT_SLOT_META) as LootGearSlot[]).map((sl) => {
                    const cnt = gearBag.filter((g) => g.slot === sl).length;
                    return (
                      <button
                        key={sl}
                        type="button"
                        onClick={() => setSlotFilter(sl)}
                        style={{
                          padding: '4px 8px',
                          borderRadius: 999,
                          fontSize: 11.5,
                          fontWeight: 800,
                          background: slotFilter === sl ? '#3B82F6' : '#161220',
                          color: slotFilter === sl ? '#FFF' : '#B6A995',
                          border: '1px solid #3B304D',
                        }}
                      >
                        {LOOT_SLOT_META[sl].short}({cnt})
                      </button>
                    );
                  })}
                </div>

                {/* 暗黑格子背包主体（每件装备独立高清立绘 + 橙装粒子眩光！） */}
                <div className="bag-grid" style={{ maxHeight: 280, overflowY: 'auto', padding: 2 }}>
                  {filteredBag.map((g) => {
                    const rm = LOOT_RARITY_META[g.rarity];
                    const isEq = equippedUidSet.has(g.uid);
                    const isSel = selectedGear?.uid === g.uid;
                    const rarityCls =
                      g.rarity === 'orange' ? 'legendary-slot' : g.rarity === 'mythic' ? 'mythic-slot' : '';
                    return (
                      <button
                        key={g.uid}
                        type="button"
                        className={`bag-cell ${rarityCls}`}
                        style={{
                          borderColor: isSel ? '#FACC15' : rm.border,
                          background: rm.bg,
                          boxShadow: isSel ? '0 0 14px rgba(250,204,21,0.5)' : undefined,
                          minHeight: 102,
                        }}
                        onClick={() => {
                          sound.playClueFound();
                          setPreviewOverlay({});
                          setSelectedUid(g.uid);
                        }}
                      >
                        {isEq && (
                          <span
                            style={{
                              position: 'absolute',
                              top: 3,
                              left: 3,
                              zIndex: 2,
                              background: '#10B981',
                              color: '#022C22',
                              fontSize: 9.5,
                              fontWeight: 900,
                              padding: '1px 4px',
                              borderRadius: 5,
                            }}
                          >
                            已穿
                          </span>
                        )}
                        {g.locked && (
                          <span style={{ position: 'absolute', top: 3, right: 4, zIndex: 2, fontSize: 10 }}>🔒</span>
                        )}
                        <div style={{ marginTop: 4 }}>
                          <GearArtwork item={g} size={46} />
                        </div>
                        <span
                          style={{
                            fontSize: 10.5,
                            fontWeight: 800,
                            color: rm.color,
                            lineHeight: 1.15,
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            whiteSpace: 'nowrap',
                            width: '100%',
                          }}
                        >
                          {g.name}
                        </span>
                        <span style={{ fontSize: 10, fontWeight: 900, color: '#FDE68A' }}>
                          {LOOT_SLOT_META[g.slot].short} · ⚔️{g.power}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* 选中装备详细属性面板 */}
                {selectedGear && (() => {
                  const rm = LOOT_RARITY_META[selectedGear.rarity];
                  const sm = LOOT_SLOT_META[selectedGear.slot];
                  const isEq = equippedUidSet.has(selectedGear.uid);
                  const curSlotGear = equippedLootMap[selectedGear.slot];
                  const diff = curSlotGear ? selectedGear.power - curSlotGear.power : selectedGear.power;
                  const rarityCls =
                    selectedGear.rarity === 'orange' ? 'legendary-slot' : selectedGear.rarity === 'mythic' ? 'mythic-slot' : '';

                  return (
                    <div
                      className={rarityCls}
                      style={{
                        borderRadius: 14,
                        padding: 13,
                        background: '#120F18',
                        border: `2px solid ${rm.border}`,
                        display: 'flex',
                        flexDirection: 'column',
                        gap: 8,
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                          <GearArtwork item={selectedGear} size={54} />
                          <div>
                            <div style={{ fontWeight: 900, fontSize: 16, color: rm.color }}>
                              {selectedGear.name}
                            </div>
                            <div style={{ fontSize: 12, color: '#B6A995', marginTop: 2 }}>
                              部位：{sm.emoji} {sm.label} · 来源：{selectedGear.obtainedFrom}
                            </div>
                          </div>
                        </div>
                        <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                          <span className="pill" style={{ background: rm.bg, color: rm.color, border: `1px solid ${rm.border}` }}>
                            {rm.label}
                          </span>
                          <span className="pill pill-amber">
                            ⚔️ {selectedGear.power}
                            {!isEq && diff !== 0 && (
                              <span style={{ color: diff > 0 ? '#34D399' : '#FCA5A5', marginLeft: 4 }}>
                                ({diff > 0 ? `+${diff}↑` : `${diff}↓`})
                              </span>
                            )}
                          </span>
                        </div>
                      </div>

                      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                        {selectedGear.stats.map((st, idx) => (
                          <span key={idx} className="pill pill-blue" style={{ fontSize: 11.5 }}>
                            +{st.value} {st.label}
                          </span>
                        ))}
                      </div>

                      {(() => {
                        const sid =
                          selectedGear.setId ||
                          LOOT_TEMPLATES.find((t) => t.id === selectedGear.templateId)?.setId;
                        if (!sid) return null;
                        const sdef = GEAR_SETS[sid];
                        const wornCnt = activeSetBonuses.items.find((i) => i.set.id === sid)?.count || 0;
                        return (
                          <div
                            style={{
                              padding: '7px 10px',
                              borderRadius: 10,
                              background: sdef.bg,
                              border: `1px solid ${sdef.border}`,
                              fontSize: 11.5,
                            }}
                          >
                            <div style={{ fontWeight: 900, color: sdef.color, marginBottom: 3 }}>
                              {sdef.emoji} 归属套装：{sdef.name}（已穿 {wornCnt}/8 件）
                            </div>
                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                              {sdef.bonuses.map((b) => {
                                const on = wornCnt >= b.pieces;
                                return (
                                  <span
                                    key={b.pieces}
                                    style={{
                                      color: on ? '#34D399' : '#94A3B8',
                                      fontWeight: on ? 900 : 600,
                                    }}
                                  >
                                    {on ? '✓' : '○'} {b.pieces}件：{b.label}
                                  </span>
                                );
                              })}
                            </div>
                          </div>
                        );
                      })()}

                      <div style={{ display: 'flex', gap: 7, flexWrap: 'wrap', marginTop: 2 }}>
                        {isEq ? (
                          <button
                            className="btn-soft"
                            style={{ flex: 1, padding: '8px 10px', fontSize: 13 }}
                            onClick={() => {
                              sound.playClueFound();
                              onUnequipLootSlot(selectedGear.slot);
                              popToast(`已卸下【${selectedGear.name}】并放回背包。`);
                            }}
                          >
                            卸下放回背包
                          </button>
                        ) : (
                          <button
                            className="btn-primary"
                            style={{ flex: 1.2, padding: '8px 10px', fontSize: 13 }}
                            onClick={() => {
                              sound.playUnlock();
                              onEquipLoot(selectedGear.uid);
                              popToast(`圣骑士穿上【${selectedGear.name}】（${sm.short}）！战力更新！`, true);
                            }}
                          >
                            <Sparkles size={14} /> 穿上这件装备
                          </button>
                        )}

                        <button
                          className="btn-soft"
                          style={{ padding: '8px 10px', fontSize: 12.5 }}
                          onClick={() => {
                            sound.playClueFound();
                            onToggleLockLoot(selectedGear.uid);
                          }}
                        >
                          {selectedGear.locked ? <><Unlock size={13} /> 解锁</> : <><Lock size={13} /> 锁定</>}
                        </button>

                        {!isEq && !selectedGear.locked && (
                          <button
                            className="btn-soft"
                            style={{ padding: '8px 10px', fontSize: 12.5, borderColor: '#EA580C', color: '#FDBA74' }}
                            onClick={() => {
                              const res = onSalvageLoot([selectedGear.uid]);
                              sound.playUnlock();
                              popToast(`🔨 分解【${selectedGear.name}】获得 ⭐+${res.stars}、🧩+${res.shards} 碎片！`);
                            }}
                          >
                            <Trash2 size={13} /> 分解(⭐+{rm.salvageStars})
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })()}
              </>
            ) : bagMode === 'codex' ? (
              /* 80 件全神装 & 5 大完整 8 部位套装图鉴（点单件立刻换上身建模，或一键试穿整套 8 件！） */
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
                  <div style={{ fontSize: 12.5, color: '#FDBA74', fontWeight: 700 }}>
                    ✨ 点击任意 1 件立刻穿到左侧圣骑士身上看独立建模，或一键试穿 5 大完整 8 件套装！
                  </div>
                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                    {codexSetFilter !== 'all' && codexSetFilter !== 'classic' && codexSetFilter !== 'mythic_unique' ? (
                      <button
                        type="button"
                        className="btn-primary"
                        style={{ padding: '5px 11px', fontSize: 12 }}
                        onClick={() => handleTrySetPreview(codexSetFilter)}
                      >
                        ✨ 一键试穿整套【{GEAR_SETS[codexSetFilter].shortName}】
                      </button>
                    ) : (
                      <button
                        type="button"
                        className="btn-primary"
                        style={{ padding: '5px 10px', fontSize: 12 }}
                        onClick={handleTryFullOrangePreview}
                      >
                        🐉 一键试穿炎魔屠龙橙套
                      </button>
                    )}
                    {hasPreview && (
                      <button
                        type="button"
                        className="btn-soft"
                        style={{ padding: '5px 9px', fontSize: 12 }}
                        onClick={() => setPreviewOverlay({})}
                      >
                        恢复实穿
                      </button>
                    )}
                  </div>
                </div>

                {/* 👑 神话暗金 + 5 大套装 + 经典散件 快速筛选与一键试穿栏 */}
                <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    onClick={() => setCodexSetFilter('all')}
                    style={{
                      padding: '4px 9px',
                      borderRadius: 999,
                      fontSize: 11.5,
                      fontWeight: 800,
                      background: codexSetFilter === 'all' ? '#D97706' : '#161220',
                      color: codexSetFilter === 'all' ? '#1C1008' : '#E2E8F0',
                      border: '1px solid #453953',
                    }}
                  >
                    全部 ({LOOT_TEMPLATES.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setCodexSetFilter('mythic_unique');
                      const next: Partial<Record<LootGearSlot, LootGearInstance>> = {};
                      LOOT_TEMPLATES.filter((t) => t.minRarity === 'mythic_unique').forEach((tpl) => {
                        next[tpl.slot] = templateToPreviewItem(tpl);
                      });
                      setPreviewOverlay(next);
                      sound.playCaseSolved();
                      popToast('👑 正在全息瞻仰 8 件至高【神话暗金 · 绝世孤品】！（极度稀有，仅 95+ 卷 / 16 题巅峰 PK / 神话盲盒有微概率爆出！）');
                    }}
                    style={{
                      padding: '4px 10px',
                      borderRadius: 999,
                      fontSize: 11.5,
                      fontWeight: 900,
                      background: codexSetFilter === 'mythic_unique' ? '#D946EF' : '#260A30',
                      color: codexSetFilter === 'mythic_unique' ? '#FEF08A' : '#F0ABFC',
                      border: '1.5px solid #D946EF',
                    }}
                  >
                    👑 神话暗金 (8件·极稀有)
                  </button>
                  {GEAR_SET_LIST.map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => {
                        setCodexSetFilter(s.id);
                        handleTrySetPreview(s.id);
                      }}
                      style={{
                        padding: '4px 9px',
                        borderRadius: 999,
                        fontSize: 11.5,
                        fontWeight: 800,
                        background: codexSetFilter === s.id ? s.border : '#161220',
                        color: codexSetFilter === s.id ? '#FFFFFF' : s.color,
                        border: `1px solid ${s.border}`,
                      }}
                    >
                      {s.emoji} {s.shortName} (8件)
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => setCodexSetFilter('classic')}
                    style={{
                      padding: '4px 9px',
                      borderRadius: 999,
                      fontSize: 11.5,
                      fontWeight: 800,
                      background: codexSetFilter === 'classic' ? '#3B82F6' : '#161220',
                      color: codexSetFilter === 'classic' ? '#FFF' : '#93C5FD',
                      border: '1px solid #3B82F6',
                    }}
                  >
                    🛡️ 经典散件 (40)
                  </button>
                </div>

                {/* 选中神话暗金或某个套装时展示说明卡 */}
                {codexSetFilter === 'mythic_unique' && (
                  <div
                    className="mythic-unique-slot"
                    style={{
                      padding: '9px 12px',
                      borderRadius: 12,
                      background: 'linear-gradient(135deg, rgba(112, 26, 117, 0.55), rgba(146, 64, 14, 0.4))',
                      border: '1.5px solid #D946EF',
                      fontSize: 12,
                      color: '#FEF08A',
                      fontWeight: 800,
                    }}
                  >
                    👑 暗黑 4 至高品级「神话暗金 Mythic Unique」：全服最稀有孤品（单件战力 560~680 + 5 条太古词条）！仅 95+ 分试炼卷（0.15%）、16 题巅峰 PK 胜（0.12%）、传说神话盲盒（0.4%）极微概率爆出，或满 120 次天命保底必得 1 件！
                  </div>
                )}
                {codexSetFilter !== 'all' && codexSetFilter !== 'classic' && codexSetFilter !== 'mythic_unique' && (() => {
                  const sdef = GEAR_SETS[codexSetFilter];
                  return (
                    <div
                      style={{
                        padding: '8px 11px',
                        borderRadius: 12,
                        background: sdef.bg,
                        border: `1.5px solid ${sdef.border}`,
                        fontSize: 11.5,
                      }}
                    >
                      <div style={{ fontWeight: 900, color: sdef.color, marginBottom: 2 }}>
                        {sdef.emoji} {sdef.name} · {sdef.tagline}
                      </div>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, color: '#E2E8F0', fontWeight: 700 }}>
                        {sdef.bonuses.map((b) => (
                          <span key={b.pieces}>
                            【{b.pieces}件】{b.label}
                          </span>
                        ))}
                      </div>
                    </div>
                  );
                })()}

                <div className="bag-grid" style={{ maxHeight: 360, overflowY: 'auto', padding: 2 }}>
                  {LOOT_TEMPLATES.filter((t) => {
                    if (codexSetFilter === 'all') return true;
                    if (codexSetFilter === 'mythic_unique') return t.minRarity === 'mythic_unique';
                    if (codexSetFilter === 'classic') return !t.setId && t.minRarity !== 'mythic_unique';
                    return t.setId === codexSetFilter;
                  })
                    .sort((a, b) =>
                      codexSetFilter !== 'all' && codexSetFilter !== 'classic'
                        ? LOOT_SLOT_META[a.slot].order - LOOT_SLOT_META[b.slot].order
                        : LOOT_RARITY_META[b.minRarity].rank - LOOT_RARITY_META[a.minRarity].rank
                    )
                    .map((tpl) => {
                      const rm = LOOT_RARITY_META[tpl.minRarity];
                      const sm = LOOT_SLOT_META[tpl.slot];
                      const owned = gearBag.some((g) => g.templateId === tpl.id);
                      const isPreviewed = previewOverlay[tpl.slot]?.templateId === tpl.id;
                      const rarityCls =
                        tpl.minRarity === 'mythic_unique'
                          ? 'mythic-unique-slot'
                          : tpl.minRarity === 'orange'
                          ? 'legendary-slot'
                          : tpl.minRarity === 'mythic'
                          ? 'mythic-slot'
                          : '';
                      return (
                        <button
                          key={tpl.id}
                          type="button"
                          className={`bag-cell ${rarityCls}`}
                          style={{
                            borderColor: isPreviewed ? '#FACC15' : rm.border,
                            background: rm.bg,
                            minHeight: 104,
                            opacity: owned || isPreviewed ? 1 : 0.88,
                          }}
                          onClick={() => {
                            sound.playClueFound();
                            setPreviewOverlay((prev) => ({
                              ...prev,
                              [tpl.slot]: templateToPreviewItem(tpl),
                            }));
                            popToast(`👀 已试穿【${tpl.name}】(${sm.short})！左侧写实圣骑士已同步更新！`);
                          }}
                        >
                          <span
                            style={{
                              position: 'absolute',
                              top: 3,
                              left: 3,
                              zIndex: 2,
                              background: owned ? '#10B981' : '#1E1B2E',
                              color: owned ? '#022C22' : rm.color,
                              fontSize: 9,
                              fontWeight: 900,
                              padding: '1px 4px',
                              borderRadius: 5,
                            }}
                          >
                            {owned ? '已拥有' : rm.short}
                          </span>
                          <div style={{ marginTop: 6 }}>
                            <GearArtwork
                              item={{
                                templateId: tpl.id,
                                slot: tpl.slot,
                                rarity: tpl.minRarity,
                                accentColor: tpl.accentColor,
                                secondaryColor: tpl.secondaryColor,
                                visualStyle: tpl.visualStyle,
                                name: tpl.name,
                              }}
                              size={46}
                            />
                          </div>
                          <span
                            style={{
                              fontSize: 10,
                              fontWeight: 800,
                              color: rm.color,
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                              whiteSpace: 'nowrap',
                              width: '100%',
                            }}
                          >
                            {tpl.name}
                          </span>
                          <span style={{ fontSize: 9.5, color: '#CBD5E1', fontWeight: 700 }}>{sm.short}</span>
                        </button>
                      );
                    })}
                </div>
              </div>
            ) : (
              /* 道具 & 盲盒整理背包 */
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <div style={{ fontSize: 12.5, color: '#B6A995', fontWeight: 700 }}>
                  📦 所有盲盒、战斗药水、圣光精粹与套装碎片都在这里分类收纳，点击即可直接使用！
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(210px, 1fr))', gap: 10 }}>
                  {/* 盲盒类 */}
                  {MYSTERY_BOX_CATALOG.map((box) => {
                    const qty = (inv[box.id] || 0) + (box.id === 'box_bronze' ? inv.item_mystery_box || 0 : 0);
                    return (
                      <div
                        key={box.id}
                        style={{
                          padding: 11,
                          borderRadius: 12,
                          background: '#120F18',
                          border: `1.5px solid ${qty > 0 ? box.borderColor : '#2E263D'}`,
                          opacity: qty > 0 ? 1 : 0.55,
                          display: 'flex',
                          flexDirection: 'column',
                          justifyContent: 'space-between',
                          gap: 6,
                        }}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <span style={{ fontWeight: 900, fontSize: 14, color: '#FDE68A' }}>{box.emoji} {box.name}</span>
                          <span className="pill pill-amber">×{qty}</span>
                        </div>
                        <button
                          className="btn-primary"
                          style={{ padding: '6px 8px', fontSize: 12 }}
                          disabled={qty <= 0}
                          onClick={() => {
                            sound.playCaseSolved();
                            const res = onOpenMysteryBox(box.id);
                            popToast(`${box.emoji} 拆开【${box.name}】：${res}`, true);
                          }}
                        >
                          <Gift size={13} /> {qty > 0 ? '拆开 1 个' : '去盲盒商店购入'}
                        </button>
                      </div>
                    );
                  })}

                  {/* 圣光精粹 */}
                  <div
                    style={{
                      padding: 11,
                      borderRadius: 12,
                      background: '#120F18',
                      border: '1.5px solid #A855F7',
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'space-between',
                      gap: 6,
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontWeight: 900, fontSize: 14, color: '#E9D5FF' }}>🔮 圣光精粹</span>
                      <span className="pill pill-purple">×{profile.treats || 0}</span>
                    </div>
                    <button
                      className="btn-sky"
                      style={{ padding: '6px 8px', fontSize: 12 }}
                      disabled={(profile.treats || 0) <= 0}
                      onClick={() => {
                        sound.playUnlock();
                        onFeedPet();
                        popToast('🔮 灌注圣光精粹成功！圣光祝福 +15、经验 +20 XP！');
                      }}
                    >
                      立即灌注 1 颗
                    </button>
                  </div>

                  {/* 5 种实战道具 */}
                  {PROP_CATALOG.map((prop) => {
                    const qty = inv[prop.id] || 0;
                    return (
                      <div
                        key={prop.id}
                        style={{
                          padding: 11,
                          borderRadius: 12,
                          background: '#120F18',
                          border: `1.5px solid ${qty > 0 ? prop.accentColor : '#2E263D'}`,
                          opacity: qty > 0 ? 1 : 0.55,
                        }}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <span style={{ fontWeight: 900, fontSize: 13.5, color: '#F5EFE4' }}>{prop.emoji} {prop.name}</span>
                          <span className="pill pill-blue">×{qty}</span>
                        </div>
                        <div style={{ fontSize: 11.5, color: '#94A3B8', marginTop: 4 }}>
                          {prop.usableIn === 'boss' ? '在世界 BOSS 战中使用' : '在做题/刷怪战斗中使用'}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ================= Tab 2: 4 档暗黑盲盒抽卡池 + 5 种实战道具 ================= */}
      {subTab === 'boxes' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(290px, 1fr))', gap: 14 }}>
            {MYSTERY_BOX_CATALOG.map((box) => {
              const ownedQty =
                (inv[box.id] || 0) + (box.id === 'box_bronze' ? inv.item_mystery_box || 0 : 0);
              const canBuy = profile.stars >= box.cost;
              const st = RARITY_STYLES[box.rarity];

              return (
                <div
                  key={box.id}
                  className="card"
                  style={{
                    borderColor: box.borderColor,
                    padding: 16,
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    gap: 10,
                    background: 'linear-gradient(155deg, #211A2B, #130F1A)',
                  }}
                >
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                      <span style={{ fontSize: 34 }}>{box.emoji}</span>
                      <div style={{ display: 'flex', gap: 5 }}>
                        <span className={`pill ${st.badge}`}>{st.label}</span>
                        <span className="pill pill-amber">持有：{ownedQty}</span>
                      </div>
                    </div>
                    <div style={{ fontSize: 18, fontWeight: 900, color: '#FDE68A' }}>{box.name}</div>
                    <div style={{ fontSize: 13, color: '#D6C7B2', fontWeight: 600, marginTop: 4 }}>{box.tagline}</div>
                    <div style={{ fontSize: 12, color: '#93C5FD', marginTop: 6, background: '#110E18', padding: '7px 10px', borderRadius: 10, border: '1px solid #2D263B' }}>
                      🎲 {box.oddsText}
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: 8 }}>
                    <button
                      className="btn-primary"
                      style={{ flex: 1.2, padding: '9px 10px', fontSize: 13.5 }}
                      disabled={ownedQty <= 0}
                      onClick={() => {
                        sound.playCaseSolved();
                        const res = onOpenMysteryBox(box.id);
                        popToast(`${box.emoji} 拆开【${box.name}】：${res}`, true);
                      }}
                    >
                      <Gift size={15} /> 拆 1 个
                    </button>
                    <button
                      className="btn-soft"
                      style={{ flex: 1, padding: '9px 8px', fontSize: 13 }}
                      disabled={!canBuy}
                      onClick={() => {
                        sound.playClueFound();
                        onBuyProp(box.id, box.cost);
                        popToast(`购入 ${box.emoji} ${box.name} ×1，快点“拆 1 个”看爆什么！`);
                      }}
                    >
                      ⭐ {box.cost} 买 1 个
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <h3 style={{ margin: 0, fontSize: 17, fontWeight: 900, color: '#FDE68A' }}>
              🎒 实战药水与破盾道具补给站
            </h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: 12 }}>
              {PROP_CATALOG.map((prop) => {
                const qty = inv[prop.id] || 0;
                const canBuy = profile.stars >= prop.cost;
                return (
                  <div
                    key={prop.id}
                    style={{
                      padding: 14,
                      borderRadius: 14,
                      background: '#120F18',
                      border: `1.5px solid ${qty > 0 ? prop.accentColor : '#332940'}`,
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'space-between',
                      gap: 8,
                    }}
                  >
                    <div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 5 }}>
                        <span style={{ fontSize: 28 }}>{prop.emoji}</span>
                        <span className="pill pill-amber">背包：{qty}</span>
                      </div>
                      <div style={{ fontSize: 15, fontWeight: 900, color: '#F5EFE4' }}>{prop.name}</div>
                      <p style={{ margin: '4px 0 0', fontSize: 12.5, color: 'var(--ink-muted)' }}>{prop.description}</p>
                    </div>
                    <button
                      className="btn-soft"
                      style={{ width: '100%', padding: '8px 10px', fontSize: 13 }}
                      disabled={!canBuy}
                      onClick={() => {
                        sound.playUnlock();
                        onBuyProp(prop.id, prop.cost);
                        popToast(`购入 ${prop.emoji} ${prop.name} ×1！战斗中可直接点击释放！`);
                      }}
                    >
                      <ShoppingBag size={14} /> {canBuy ? `⭐ ${prop.cost} 补货 1 个` : `还差 ${prop.cost - profile.stars} ⭐`}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* ================= Tab 3: 8 套暗黑全身套装 + 全息试穿舞台 ================= */}
      {subTab === 'skins' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div
            className="skin-stage"
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 20,
              flexWrap: 'wrap',
            }}
          >
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', minWidth: 185, margin: '0 auto' }}>
              <DetectiveAvatar
                mood={toastMsg ? 'celebrating' : stageMood}
                skinId={previewSkinId}
                equippedGear={profile.equippedGear}
                equippedLoot={equippedLootMap}
                renderMode="portrait"
                size={162}
              />
              <div className="skin-pedestal" />
            </div>

            <div style={{ flex: 1, minWidth: 250, display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                <span className="pill pill-purple">🧩 套装碎片：{shards} 枚</span>
                <span className="pill pill-blue">
                  {isPreviewEquipped ? '✅ 穿戴中' : isPreviewOwned ? '👀 试穿（已拥有）' : '👀 全息试穿中'}
                </span>
              </div>
              <div>
                <h2 style={{ margin: '2px 0', fontSize: 22, fontWeight: 900, color: '#FDE68A' }}>
                  {previewSkin.emoji} {previewSkin.name}
                </h2>
                <p style={{ margin: '4px 0 0', fontSize: 13, color: '#D6C7B2', fontWeight: 600 }}>
                  {previewSkin.description}
                </p>
              </div>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
                {isPreviewOwned ? (
                  <button
                    className={isPreviewEquipped ? 'btn-mint' : 'btn-primary'}
                    disabled={isPreviewEquipped}
                    onClick={() => {
                      sound.playUnlock();
                      onEquipSkin(previewSkin.id);
                      popToast(`圣骑士换上全身套装【${previewSkin.name}】出战！`, true);
                    }}
                  >
                    {isPreviewEquipped ? <><Check size={16} /> 已出战穿戴</> : <><Sparkles size={16} /> 换上这套全身套装出战！</>}
                  </button>
                ) : previewSkin.passOnly ? (
                  <span className="pill pill-purple" style={{ padding: '7px 12px', fontSize: 12.5 }}>
                    🏆 {previewSkin.passTierHint}
                  </span>
                ) : (
                  <>
                    <button
                      className="btn-primary"
                      disabled={profile.stars < previewSkin.cost}
                      onClick={() => {
                        sound.playCaseSolved();
                        onUnlockSkin(previewSkin);
                        popToast(`解锁全身套装【${previewSkin.name}】！`, true);
                      }}
                    >
                      {profile.stars >= previewSkin.cost ? `⭐ ${previewSkin.cost} 购买` : <><Lock size={14} /> 需 {previewSkin.cost} ⭐</>}
                    </button>
                    {previewSkin.shardCost && (
                      <button
                        className="btn-sky"
                        disabled={shards < previewSkin.shardCost}
                        onClick={() => {
                          sound.playCaseSolved();
                          onCraftSkin(previewSkin);
                          popToast(`🧩 碎片保底合成【${previewSkin.name}】！`, true);
                        }}
                      >
                        🧩 {previewSkin.shardCost} 碎片合成（已有 {shards}）
                      </button>
                    )}
                  </>
                )}
              </div>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(235px, 1fr))', gap: 14 }}>
            {SKIN_CATALOG.map((skin) => {
              const owned = unlockedSkins.has(skin.id);
              const equipped = profile.equippedSkinId === skin.id;
              const isSelected = previewSkinId === skin.id;
              const st = RARITY_STYLES[skin.rarity];
              const canBuy = !skin.passOnly && profile.stars >= skin.cost;
              const canCraft = Boolean(skin.shardCost && shards >= skin.shardCost);

              return (
                <div
                  key={skin.id}
                  className="card"
                  onClick={() => {
                    sound.playClueFound();
                    setPreviewSkinId(skin.id);
                  }}
                  style={{
                    cursor: 'pointer',
                    padding: 15,
                    borderColor: isSelected ? '#FACC15' : equipped ? '#10B981' : st.border,
                    boxShadow: isSelected ? '0 0 18px rgba(250, 204, 21, 0.35)' : undefined,
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    gap: 10,
                  }}
                >
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                      <span className={`pill ${st.badge}`}>{st.label}</span>
                      {equipped ? (
                        <span className="pill pill-green">出战中 ✓</span>
                      ) : isSelected ? (
                        <span className="pill pill-amber">👀 试穿中</span>
                      ) : null}
                    </div>
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'center',
                        padding: '8px 0',
                        borderRadius: 14,
                        background: 'radial-gradient(circle, #2A1F3D 0%, #100D16 100%)',
                        margin: '4px 0 8px',
                      }}
                    >
                      <DetectiveAvatar
                        mood="happy"
                        skinId={skin.id}
                        equippedGear={profile.equippedGear}
                        equippedLoot={equippedLootMap}
                        renderMode="portrait"
                        size={114}
                        animated={false}
                      />
                    </div>
                    <div style={{ fontWeight: 900, fontSize: 16, textAlign: 'center', color: '#FDE68A' }}>
                      {skin.emoji} {skin.name}
                    </div>
                    <p style={{ margin: '4px 0 0', fontSize: 12, color: 'var(--ink-muted)', textAlign: 'center' }}>
                      {skin.description}
                    </p>
                  </div>

                  {owned ? (
                    <button
                      className={equipped ? 'btn-mint' : 'btn-primary'}
                      style={{ width: '100%', padding: '9px 10px', fontSize: 13.5 }}
                      disabled={equipped}
                      onClick={(e) => {
                        e.stopPropagation();
                        sound.playUnlock();
                        setPreviewSkinId(skin.id);
                        onEquipSkin(skin.id);
                        popToast(`圣骑士换上全身套装【${skin.name}】出战！`, true);
                      }}
                    >
                      {equipped ? <><Check size={14} /> 正在穿戴</> : <><Sparkles size={14} /> 换上这套套装</>}
                    </button>
                  ) : skin.passOnly ? (
                    <button
                      type="button"
                      className="btn-soft"
                      style={{ width: '100%', padding: '8px 8px', fontSize: 12 }}
                      onClick={(e) => {
                        e.stopPropagation();
                        sound.playClueFound();
                        setPreviewSkinId(skin.id);
                      }}
                    >
                      👀 试穿 · {skin.passTierHint}
                    </button>
                  ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                      <button
                        className="btn-primary"
                        style={{ width: '100%', padding: '8px 10px', fontSize: 13 }}
                        disabled={!canBuy}
                        onClick={(e) => {
                          e.stopPropagation();
                          sound.playCaseSolved();
                          setPreviewSkinId(skin.id);
                          onUnlockSkin(skin);
                          popToast(`解锁全身套装【${skin.name}】！`, true);
                        }}
                      >
                        {canBuy ? `⭐ ${skin.cost} 购买` : <><Lock size={13} /> 需 {skin.cost} ⭐</>}
                      </button>
                      {skin.shardCost && (
                        <button
                          className="btn-sky"
                          style={{ width: '100%', padding: '7px 10px', fontSize: 12 }}
                          disabled={!canCraft}
                          onClick={(e) => {
                            e.stopPropagation();
                            sound.playCaseSolved();
                            setPreviewSkinId(skin.id);
                            onCraftSkin(skin);
                            popToast(`🧩 消耗 ${skin.shardCost} 碎片合成【${skin.name}】！`, true);
                          }}
                        >
                          🧩 {skin.shardCost} 碎片保底合成（已有 {shards}）
                        </button>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ================= Tab 4: 圣光精粹灌注 & 段位之路 ================= */}
      {subTab === 'pet' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div className="card" style={{ textAlign: 'center', padding: '26px 20px' }}>
            <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 10 }}>
              <DetectiveAvatar
                mood={toastMsg ? 'celebrating' : 'happy'}
                skinId={profile.equippedSkinId}
                equippedGear={profile.equippedGear}
                equippedLoot={equippedLootMap}
                size={140}
              />
            </div>
            <h3 style={{ margin: '4px 0', fontSize: 21, fontWeight: 900, color: '#FDE68A' }}>
              <Heart size={20} fill="#F59E0B" color="#FACC15" style={{ verticalAlign: 'middle', marginRight: 6 }} />
              圣光祝福 Lv.{bond.level} · {bond.title}
            </h3>
            <p style={{ margin: '6px auto 14px', maxWidth: 460, fontSize: 14, color: 'var(--ink-muted)' }}>
              开盲盒、打赢世界 BOSS 和完成试炼卷都能赢取「🔮 圣光精粹」，灌注给圣骑士提升圣光境界、英雄经验与总战力！
            </p>
            <div style={{ maxWidth: 420, margin: '0 auto 16px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, fontWeight: 800, color: '#FDE68A', marginBottom: 4 }}>
                <span>当前圣光祝福值：{profile.bondPoints || 0}</span>
                <span>下一阶：{bond.nextNeed}</span>
              </div>
              <div className="progress-track">
                <div
                  className="progress-fill"
                  style={{
                    width: `${Math.min(100, Math.round(((profile.bondPoints || 0) / bond.nextNeed) * 100))}%`,
                    background: 'linear-gradient(90deg, #F59E0B, #FDE047)',
                  }}
                />
              </div>
            </div>
            <button
              className="btn-primary"
              disabled={(profile.treats || 0) <= 0}
              onClick={() => {
                sound.playUnlock();
                onFeedPet();
                popToast('圣光涌动！圣骑士高举神剑：“为了庇护所！圣光祝福 +15、经验 +20 XP！” ✨');
              }}
            >
              🔮 灌注 1 颗圣光精粹（剩余 {profile.treats || 0} 颗）
            </button>
          </div>

          <div className="card">
            <h3 style={{ margin: '0 0 12px', fontSize: 17, fontWeight: 900, color: '#FDE68A' }}>🏅 庇护所段位晋升之路</h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(145px, 1fr))', gap: 10 }}>
              {RANK_TIERS.map((tier) => {
                const reached = profile.totalStarsEarned >= tier.minStars;
                return (
                  <div
                    key={tier.level}
                    style={{
                      padding: 12,
                      borderRadius: 12,
                      textAlign: 'center',
                      background: reached ? 'rgba(217, 119, 6, 0.22)' : '#120F18',
                      border: `2px solid ${reached ? '#F59E0B' : '#332940'}`,
                      opacity: reached ? 1 : 0.6,
                    }}
                  >
                    <div style={{ fontSize: 26 }}>{tier.badge}</div>
                    <div style={{ fontWeight: 900, fontSize: 13.5, marginTop: 4, color: '#FDE68A' }}>{tier.title}</div>
                    <div style={{ fontSize: 12, color: '#B6A995', fontWeight: 700 }}>{tier.minStars} 累计⭐</div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* ================= Tab 5: 符文图鉴 ================= */}
      {subTab === 'cards' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 14 }}>
          {KNOWLEDGE_CARDS.map((card) => {
            const owned = collectedSet.has(card.id);
            const st = RARITY_STYLES[card.rarity];
            return (
              <div
                key={card.id}
                className="card"
                style={{
                  padding: 15,
                  borderColor: owned ? st.border : '#332940',
                  opacity: owned ? 1 : 0.65,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 8,
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: 28 }}>{owned ? card.emoji : '🔒'}</span>
                  <span className={`pill ${owned ? st.badge : 'pill-amber'}`}>{owned ? st.label : '待掉落'}</span>
                </div>
                <div style={{ fontSize: 16, fontWeight: 900, color: '#FDE68A' }}>{card.title}</div>
                {owned ? (
                  <>
                    <div style={{ fontSize: 13, fontWeight: 600, color: '#F5EFE4', lineHeight: 1.55 }}>{card.rule}</div>
                    <div style={{ fontSize: 12, fontWeight: 700, color: '#93C5FD', background: '#110E18', padding: '6px 9px', borderRadius: 9 }}>
                      例：{card.example}
                    </div>
                  </>
                ) : (
                  <div style={{ fontSize: 13, color: 'var(--ink-muted)' }}>
                    击杀对应考点的小怪或世界 BOSS 即可掉落并永久点亮这张符文卡！
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* ================= Tab 6: 成就勋章 ================= */}
      {subTab === 'achievements' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 14 }}>
          {ACHIEVEMENTS.map((ach) => {
            const unlocked = ach.check(profile);
            const claimed = claimedSet.has(ach.id);
            return (
              <div
                key={ach.id}
                className="card"
                style={{
                  padding: 15,
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  gap: 10,
                  borderColor: claimed ? '#10B981' : unlocked ? '#F59E0B' : '#332940',
                }}
              >
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                    <span style={{ fontSize: 28 }}>{ach.emoji}</span>
                    <span className={`pill ${claimed ? 'pill-green' : unlocked ? 'pill-orange' : 'pill-amber'}`}>
                      {claimed ? '已领取 ✓' : `⭐ +${Math.round(ach.rewardStars * 0.6)}`}
                    </span>
                  </div>
                  <div style={{ fontWeight: 900, fontSize: 16, color: '#FDE68A' }}>{ach.title}</div>
                  <div style={{ fontSize: 13, color: 'var(--ink-muted)', marginTop: 3 }}>{ach.description}</div>
                </div>

                {unlocked && !claimed ? (
                  <button
                    className="btn-primary"
                    style={{ width: '100%', padding: '8px 12px', fontSize: 13.5 }}
                    onClick={() => {
                      const amt = Math.round(ach.rewardStars * 0.6);
                      sound.playCaseSolved();
                      onClaimAchievement(ach.id, amt);
                      popToast(`领取成就【${ach.title}】奖励 ⭐+${amt}！`, true);
                    }}
                  >
                    <Trophy size={15} /> 领取 ⭐ +{Math.round(ach.rewardStars * 0.6)}！
                  </button>
                ) : (
                  <div style={{ fontSize: 12, fontWeight: 800, color: claimed ? '#34D399' : '#786D5F', display: 'flex', alignItems: 'center', gap: 5 }}>
                    <Award size={14} /> {claimed ? '荣誉已入库' : '继续讨伐即可解锁'}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* 保持 EQUIPMENT_CATALOG 引用的兼容检查 */}
      {EQUIPMENT_CATALOG.length < 0 && null}
    </div>
  );
};
