import {
  ALL_OPERATOR_SPELL_IDS,
  CARD_BY_ID,
  CARD_POOL,
  OPERATOR_SPELLS,
  TIER_CONFIG,
  TOKEN_POOL,
} from '../data/cards';
import { ALL_MENTOR_IDS, MENTOR_DEFS } from '../data/mentors';
import { pickBanter, t } from '../data/i18n';
import { sfx } from '../audio/sfx';
import {
  createDefaultCareerStats,
  loadCareerStatsSync,
  saveCareerStats,
} from '../platform';
import type {
  BanterEvent,
  BgMode,
  CareerStats,
  CombatLogEntry,
  CombatSpeed,
  FloatingText,
  GameState,
  Keyword,
  Lang,
  ManagerMood,
  MentorId,
  MinionInstance,
  MinionSnapshot,
  OperatorSpellId,
  RoundHistoryRecord,
  ShopSlot,
  TableThemeId,
} from '../types';

export const MAX_BOARD = 6;
export const MAX_HAND = 8;
export const BUY_COST = 3;
export const SELL_GAIN = 1;
export const REROLL_COST = 1;
export const ALL_TABLE_THEMES: TableThemeId[] = [
  'chalkboard',
  'observatory',
  'alchemist_oak',
  'botanical',
];

let uidCounter = 1;
function nextUid(prefix: string): string {
  uidCounter += 1;
  return `${prefix}_${uidCounter}`;
}

export function createMinionFromCard(
  cardId: string,
  isGolden = false,
  atkBuff = 0,
  hpBuff = 0,
  bonusKeywords: Keyword[] = []
): MinionInstance {
  const def = CARD_BY_ID[cardId];
  if (!def) {
    throw new Error(`Unknown cardId: ${cardId}`);
  }
  const mult = isGolden ? 2 : 1;
  const baseAtk = def.atk;
  const baseHp = def.hp;
  const atk = baseAtk * mult + atkBuff;
  const hp = baseHp * mult + hpBuff;

  const keywords = new Set<Keyword>(def.keywords);
  if (isGolden && cardId === 'einstein') {
    keywords.add('absolute');
  }
  for (const kw of bonusKeywords) {
    keywords.add(kw);
  }

  return {
    uid: nextUid('m'),
    cardId,
    isGolden,
    tier: def.tier,
    baseAtk,
    baseHp,
    atkBuff,
    hpBuff,
    atk,
    hp,
    maxHp: hp,
    keywords: Array.from(keywords),
    bonusKeywords: Array.from(new Set(bonusKeywords)),
    shieldBroken: false,
    rebornUsed: false,
  };
}

/**
 * CRITICAL: Deep-clones a board array so combat mutations NEVER leak back to playerBoard.
 */
export function deepCloneBoard(board: MinionInstance[]): MinionInstance[] {
  return board.map((m) => ({
    ...m,
    keywords: [...m.keywords],
    bonusKeywords: [...m.bonusKeywords],
    shieldBroken: false,
    rebornUsed: false,
    hasAttackedThisCycle: false,
    justDamaged: 0,
    justBuffed: false,
  }));
}

export function snapshotBoard(board: MinionInstance[]): MinionSnapshot[] {
  return board.map((m) => ({
    cardId: m.cardId,
    isGolden: m.isGolden,
    tier: m.tier,
    atk: m.atk,
    hp: m.hp,
    keywords: [...m.keywords],
  }));
}

interface CombatRuntime {
  stage: 'start_of_combat' | 'fighting' | 'resolve_round' | 'done';
  startQueue: Array<{ side: 'player' | 'enemy'; uid: string }>;
  activeSide: 'player' | 'enemy';
  playerNextIdx: number;
  enemyNextIdx: number;
  pendingSecondAttack: { side: 'player' | 'enemy'; uid: string } | null;
  timer: number;
  safetyTurns: number;
}

export class GameEngine {
  state: GameState;
  careerStats: CareerStats;
  floatingTexts: FloatingText[] = [];
  toastMessage: { text: string; until: number } | null = null;
  private listeners = new Set<() => void>();
  private combat: CombatRuntime | null = null;
  private idleTimer = 0;
  private paused = false;

  constructor(initialLang: Lang = 'zh') {
    this.careerStats = loadCareerStatsSync();
    this.state = this.createInitialState(initialLang);
  }

  hydrateCareerStats(loaded: CareerStats): void {
    const cur = this.careerStats;
    const curActivity =
      cur.gamesPlayed +
      cur.totalDamageDealt +
      Object.values(cur.mentorPicks).reduce((a, b) => a + b, 0) +
      Object.values(cur.cardPicks).reduce((a, b) => a + b, 0);
    const loadedActivity =
      loaded.gamesPlayed +
      loaded.totalDamageDealt +
      Object.values(loaded.mentorPicks).reduce((a, b) => a + b, 0) +
      Object.values(loaded.cardPicks).reduce((a, b) => a + b, 0);

    if (curActivity === 0 && loadedActivity > 0) {
      this.careerStats = loaded;
      this.emit();
    }
  }

  resetCareerStats(): void {
    this.careerStats = createDefaultCareerStats();
    saveCareerStats(this.careerStats);
    this.showToast('statsResetDone');
    this.emit();
  }

  private drawMentorChoices(): MentorId[] {
    return [...ALL_MENTOR_IDS].sort(() => Math.random() - 0.5).slice(0, 3);
  }

  private pickRandomTheme(exclude?: TableThemeId): TableThemeId {
    const pool = exclude
      ? ALL_TABLE_THEMES.filter((id) => id !== exclude)
      : ALL_TABLE_THEMES;
    return pool[Math.floor(Math.random() * pool.length)];
  }

  private createInitialState(
    lang: Lang,
    prevTheme?: TableThemeId,
    bgMode: BgMode = 'dark'
  ): GameState {
    const tier1Cost = TIER_CONFIG[2].baseUpgradeCost;
    const state: GameState = {
      started: false,
      lang,
      tableTheme: this.pickRandomTheme(prevTheme),
      bgMode,
      phase: 'MENTOR_SELECT',
      round: 1,
      maxRounds: 10,
      playerHp: 30,
      aiHp: 30,
      playerTier: 1,
      aiTier: 1,
      upgradeCost: tier1Cost,
      compute: 3,
      maxCompute: 3,
      shop: [],
      shopFrozen: false,
      playerBoard: [],
      playerHand: [],
      mentorChoices: this.drawMentorChoices(),
      selectedMentor: null,
      mentorSkillUsed: false,
      mentorTargeting: false,
      discoveryStep: null,
      discoveryMinionChoices: [],
      discoveryChoices: [],
      combatPlayerBoard: [],
      combatEnemyBoard: [],
      combatAnim: {
        attackerUid: null,
        defenderUids: [],
        primaryDefenderUid: null,
        attackerSide: null,
        attackType: null,
        shieldBrokenUids: [],
        rebornUids: [],
        strikeSeq: 0,
        effectBanner: null,
        lastDamageDealt: null,
      },
      combatSpeed: 1,
      roundHistory: [],
      winner: null,
      gameOverReason: '',
      banterText: pickBanter('start', lang),
      banterEvent: 'start',
      managerMood: 'smirk',
      banterTimestamp: Date.now(),
      selectedHandUid: null,
      selectedBoardUid: null,
      triplesMerged: 0,
      battlesWon: 0,
      musicEnabled: sfx.isMusicEnabled(),
      voiceEnabled: sfx.isVoiceEnabled(),
    };
    state.shop = this.rollShopSlots(1);
    return state;
  }

  subscribe(fn: () => void): () => void {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  private emit(): void {
    for (const fn of this.listeners) {
      fn();
    }
  }

  setPaused(p: boolean): void {
    this.paused = p;
  }

  setLanguage(lang: Lang): void {
    if (this.state.lang === lang) return;
    this.state.lang = lang;
    this.state.banterText = pickBanter(this.state.banterEvent, lang);
    this.emit();
  }

  cycleTableTheme(): TableThemeId {
    const idx = ALL_TABLE_THEMES.indexOf(this.state.tableTheme);
    const next = ALL_TABLE_THEMES[(idx + 1) % ALL_TABLE_THEMES.length];
    this.state.tableTheme = next;
    this.showToast(`theme_${next}`);
    this.emit();
    return next;
  }

  setBgMode(mode: BgMode): void {
    if (this.state.bgMode === mode) return;
    this.state.bgMode = mode;
    this.emit();
  }

  toggleBgMode(): BgMode {
    const next: BgMode = this.state.bgMode === 'dark' ? 'beige' : 'dark';
    this.state.bgMode = next;
    this.showToast(next === 'beige' ? 'bgModeSwitchedBeige' : 'bgModeSwitchedDark');
    this.emit();
    return next;
  }

  setMusicEnabled(enabled: boolean): void {
    this.state.musicEnabled = enabled;
    sfx.setMusicEnabled(enabled);
    this.emit();
  }

  toggleMusic(): boolean {
    sfx.unlock();
    const next = !this.state.musicEnabled;
    this.state.musicEnabled = next;
    sfx.setMusicEnabled(next);
    this.emit();
    return next;
  }

  setVoiceEnabled(enabled: boolean): void {
    this.state.voiceEnabled = enabled;
    sfx.setVoiceEnabled(enabled);
    this.emit();
  }

  toggleVoice(): boolean {
    sfx.unlock();
    const next = !this.state.voiceEnabled;
    this.state.voiceEnabled = next;
    sfx.setVoiceEnabled(next);
    this.emit();
    return next;
  }

  toggleCombatSpeed(): void {
    const order: CombatSpeed[] = [0.5, 1, 2, 4];
    const idx = order.indexOf(this.state.combatSpeed);
    this.state.combatSpeed = order[(idx + 1) % order.length];
    this.emit();
  }

  startGame(): void {
    sfx.unlock();
    this.state.started = true;
    if (!this.state.selectedMentor) {
      this.state.phase = 'MENTOR_SELECT';
      if (this.state.mentorChoices.length === 0) {
        this.state.mentorChoices = this.drawMentorChoices();
      }
    }
    this.say('start', 'smirk', true);
    this.emit();
  }

  restartGame(): void {
    sfx.unlock();
    const lang = this.state.lang;
    const prevTheme = this.state.tableTheme;
    const bgMode = this.state.bgMode;
    const musicEnabled = this.state.musicEnabled;
    const voiceEnabled = this.state.voiceEnabled;
    const speed = this.state.combatSpeed;
    this.combat = null;
    this.floatingTexts = [];
    this.toastMessage = null;
    this.idleTimer = 0;
    this.state = this.createInitialState(lang, prevTheme, bgMode);
    this.state.started = true;
    this.state.musicEnabled = musicEnabled;
    this.state.voiceEnabled = voiceEnabled;
    this.state.combatSpeed = speed;
    this.say('start', 'smirk', true);
    this.emit();
  }

  // ===================== MENTOR SELECTION & SKILLS =====================

  selectMentor(mentorId: MentorId): boolean {
    if (this.state.phase !== 'MENTOR_SELECT') return false;
    if (!this.state.mentorChoices.includes(mentorId)) return false;

    this.state.selectedMentor = mentorId;
    this.state.mentorChoices = [];
    this.state.mentorSkillUsed = false;
    this.state.mentorTargeting = false;

    // Record career mentor pick & highest round
    this.careerStats.mentorPicks[mentorId] = (this.careerStats.mentorPicks[mentorId] ?? 0) + 1;
    this.careerStats.highestRound = Math.max(this.careerStats.highestRound, this.state.round);
    saveCareerStats(this.careerStats);

    // Apply Round 1 passive mentor bonuses immediately
    if (mentorId === 'ada_lovelace') {
      this.state.maxCompute = 4;
      this.state.compute = 4;
    } else if (mentorId === 'zhu_chongzhi') {
      this.state.upgradeCost = Math.max(0, TIER_CONFIG[2].baseUpgradeCost - 1);
    }

    this.state.phase = 'SHOP_PHASE';
    sfx.upgrade();
    const def = MENTOR_DEFS[mentorId];
    this.showToast(
      this.state.lang === 'zh'
        ? `${def.nameZh} · ${def.skillNameZh}`
        : `${def.name} · ${def.skillName}`,
      false
    );
    this.emit();
    return true;
  }

  cancelMentorTargeting(): void {
    if (!this.state.mentorTargeting) return;
    this.state.mentorTargeting = false;
    this.emit();
  }

  activateMentorSkill(): boolean {
    if (this.state.phase !== 'SHOP_PHASE') return false;
    const mentorId = this.state.selectedMentor;
    if (!mentorId) return false;
    const def = MENTOR_DEFS[mentorId];
    if (def.kind !== 'active') return false;

    if (this.state.mentorTargeting) {
      this.state.mentorTargeting = false;
      this.emit();
      return true;
    }

    if (this.state.mentorSkillUsed) {
      sfx.error();
      this.emit();
      return false;
    }

    if (this.state.compute < def.cost) {
      sfx.error();
      this.showToast('notEnoughCompute');
      this.emit();
      return false;
    }

    // Immediate non-targeted active skill: Hypatia free shop refresh
    if (!def.needsTarget) {
      if (mentorId === 'hypatia') {
        this.state.compute -= def.cost;
        this.state.mentorSkillUsed = true;
        this.state.shopFrozen = false;
        this.state.shop = this.rollShopSlots(this.state.playerTier);

        // Keynes trigger on shop refresh
        let keynesTriggered = false;
        for (const m of this.state.playerBoard) {
          if (m.cardId === 'keynes') {
            const gain = m.isGolden ? 2 : 1;
            this.applyPermanentBuff(m, gain, gain);
            this.pushFloat(m.uid, `+${gain}/+${gain}`, '#FBBF24');
            keynesTriggered = true;
          }
        }

        sfx.reroll();
        if (keynesTriggered) sfx.buff();
        this.showToast(
          this.state.lang === 'zh' ? def.skillNameZh : def.skillName,
          false
        );
        this.say('reroll', keynesTriggered ? 'amazed' : 'wink');
        this.emit();
        return true;
      }
      return false;
    }

    // Targeted active skills: Archimedes (+1/+1) & Ibn al-Haytham (Absolute for next combat)
    if (this.state.playerBoard.length === 0) {
      sfx.error();
      this.showToast('mentorNoTargets');
      this.emit();
      return false;
    }

    this.state.selectedHandUid = null;
    this.state.selectedBoardUid = null;
    this.state.mentorTargeting = true;
    this.emit();
    return true;
  }

  applyMentorSkillToTarget(targetBoardUid: string): boolean {
    if (this.state.phase !== 'SHOP_PHASE') return false;
    if (!this.state.mentorTargeting || this.state.mentorSkillUsed) return false;
    const mentorId = this.state.selectedMentor;
    if (!mentorId) return false;
    const def = MENTOR_DEFS[mentorId];
    if (def.kind !== 'active' || !def.needsTarget) return false;

    const target = this.state.playerBoard.find((m) => m.uid === targetBoardUid);
    if (!target) return false;

    if (this.state.compute < def.cost) {
      sfx.error();
      this.showToast('notEnoughCompute');
      this.state.mentorTargeting = false;
      this.emit();
      return false;
    }

    this.state.compute -= def.cost;
    this.state.mentorSkillUsed = true;
    this.state.mentorTargeting = false;

    if (mentorId === 'archimedes') {
      this.applyPermanentBuff(target, 1, 1);
      this.pushFloat(target.uid, '+1/+1', '#FBBF24');
      sfx.buff();
    } else if (mentorId === 'ibn_al_haytham') {
      target.tempAbsolute = true;
      this.pushFloat(target.uid, '|x|', '#38BDF8');
      sfx.spell();
    }

    this.showToast(
      this.state.lang === 'zh' ? def.skillNameZh : def.skillName,
      false
    );
    this.say('spell', 'wink');
    this.emit();
    return true;
  }

  say(event: BanterEvent, mood: ManagerMood = 'neutral', speakAloud = true): void {
    this.state.banterEvent = event;
    this.state.banterText = pickBanter(event, this.state.lang);
    this.state.managerMood = mood;
    this.state.banterTimestamp = Date.now();
    this.idleTimer = 0;
    if (speakAloud && this.state.started) {
      sfx.speak(this.state.banterText, this.state.lang);
    }
  }

  pokeManager(): void {
    sfx.unlock();
    const moods: ManagerMood[] = ['wink', 'smirk', 'amazed'];
    const mood = moods[Math.floor(Math.random() * moods.length)];
    this.say('click', mood, true);
    sfx.buff();
    this.emit();
  }

  notifyToast(keyOrText: string, isKey = true): void {
    this.showToast(keyOrText, isKey);
    this.emit();
  }

  private showToast(keyOrText: string, isKey = true): void {
    const text = isKey ? t(keyOrText, this.state.lang) : keyOrText;
    this.toastMessage = { text, until: Date.now() + 2100 };
  }

  private pushFloat(targetUid: string, text: string, color: string): void {
    this.floatingTexts.push({
      id: nextUid('ft'),
      targetUid,
      text,
      color,
      createdAt: Date.now(),
    });
    if (this.floatingTexts.length > 24) {
      this.floatingTexts.shift();
    }
  }

  private rollShopSlots(tier: 1 | 2 | 3 | 4): ShopSlot[] {
    const eligible = CARD_POOL.filter((c) => c.tier <= tier);
    const count = TIER_CONFIG[tier].shopSlots;
    const slots: ShopSlot[] = [];
    for (let i = 0; i < count; i++) {
      const pick = eligible[Math.floor(Math.random() * eligible.length)];
      slots.push({
        uid: nextUid('shop'),
        cardId: pick.id,
        frozen: false,
      });
    }
    return slots;
  }

  // ===================== SHOP ACTIONS =====================

  buyFromShop(shopUid: string): boolean {
    if (this.state.phase !== 'SHOP_PHASE') return false;
    const idx = this.state.shop.findIndex((s) => s.uid === shopUid);
    if (idx === -1) return false;

    if (this.state.compute < BUY_COST) {
      sfx.error();
      this.showToast('notEnoughCompute');
      this.emit();
      return false;
    }

    const slot = this.state.shop[idx];
    // Allow buying if hand has room OR if this purchase immediately triggers a triple merge
    const wouldTriple = this.countNonGoldenCopies(slot.cardId) >= 2;
    if (this.state.playerHand.length >= MAX_HAND && !wouldTriple) {
      sfx.error();
      this.showToast('handFull');
      this.emit();
      return false;
    }

    this.state.compute -= BUY_COST;
    this.state.shop.splice(idx, 1);

    const minion = createMinionFromCard(slot.cardId, false);
    this.state.playerHand.push({ kind: 'minion', uid: minion.uid, minion });
    this.state.selectedHandUid = null;
    this.state.selectedBoardUid = null;

    // Record career card recruit
    this.careerStats.cardPicks[slot.cardId] = (this.careerStats.cardPicks[slot.cardId] ?? 0) + 1;
    saveCareerStats(this.careerStats);

    sfx.buy();
    const merged = this.checkAndPerformTripleMerge(slot.cardId);
    if (!merged) {
      this.say('buy', 'smirk');
    }
    this.emit();
    return true;
  }

  rerollShop(): boolean {
    if (this.state.phase !== 'SHOP_PHASE') return false;
    if (this.state.compute < REROLL_COST) {
      sfx.error();
      this.showToast('notEnoughCompute');
      this.emit();
      return false;
    }
    this.state.compute -= REROLL_COST;
    this.state.shopFrozen = false;
    this.state.shop = this.rollShopSlots(this.state.playerTier);

    // Keynes trigger: whenever you Reroll the shop, permanently gain +1/+1 (+2/+2 if Golden)
    let keynesTriggered = false;
    for (const m of this.state.playerBoard) {
      if (m.cardId === 'keynes') {
        const gain = m.isGolden ? 2 : 1;
        this.applyPermanentBuff(m, gain, gain);
        this.pushFloat(m.uid, `+${gain}/+${gain}`, '#FBBF24');
        keynesTriggered = true;
      }
    }

    sfx.reroll();
    if (keynesTriggered) sfx.buff();
    this.say('reroll', keynesTriggered ? 'amazed' : 'wink');
    this.emit();
    return true;
  }

  toggleFreezeShop(): boolean {
    if (this.state.phase !== 'SHOP_PHASE') return false;
    this.state.shopFrozen = !this.state.shopFrozen;
    for (const slot of this.state.shop) {
      slot.frozen = this.state.shopFrozen;
    }
    sfx.freeze();
    if (this.state.shopFrozen) {
      this.say('freeze', 'wink');
    }
    this.emit();
    return true;
  }

  upgradeTier(): boolean {
    if (this.state.phase !== 'SHOP_PHASE') return false;
    if (this.state.playerTier >= 4) return false;
    if (this.state.compute < this.state.upgradeCost) {
      sfx.error();
      this.showToast('notEnoughCompute');
      this.emit();
      return false;
    }
    this.state.compute -= this.state.upgradeCost;
    this.state.playerTier = (this.state.playerTier + 1) as 1 | 2 | 3 | 4;
    if (this.state.playerTier < 4) {
      const nextTier = (this.state.playerTier + 1) as 2 | 3 | 4;
      const discount = this.state.selectedMentor === 'zhu_chongzhi' ? 1 : 0;
      this.state.upgradeCost = Math.max(0, TIER_CONFIG[nextTier].baseUpgradeCost - discount);
    } else {
      this.state.upgradeCost = 0;
    }

    sfx.upgrade();
    this.say('upgrade', 'amazed');
    this.emit();
    return true;
  }

  sellBoardMinion(minionUid: string): boolean {
    if (this.state.phase !== 'SHOP_PHASE') return false;
    const idx = this.state.playerBoard.findIndex((m) => m.uid === minionUid);
    if (idx === -1) return false;
    this.state.playerBoard.splice(idx, 1);
    this.state.compute = Math.min(10, this.state.compute + SELL_GAIN);
    if (this.state.selectedBoardUid === minionUid) {
      this.state.selectedBoardUid = null;
    }
    sfx.sell();
    this.say('sell', 'smirk');
    this.emit();
    return true;
  }

  reorderBoard(fromIndex: number, toIndex: number): boolean {
    if (this.state.phase !== 'SHOP_PHASE') return false;
    const board = this.state.playerBoard;
    if (
      fromIndex < 0 ||
      fromIndex >= board.length ||
      toIndex < 0 ||
      toIndex >= board.length ||
      fromIndex === toIndex
    ) {
      return false;
    }
    const [moved] = board.splice(fromIndex, 1);
    board.splice(toIndex, 0, moved);
    sfx.deploy();
    this.emit();
    return true;
  }

  playHandMinion(handUid: string, insertIndex?: number): boolean {
    if (this.state.phase !== 'SHOP_PHASE') return false;
    const handIdx = this.state.playerHand.findIndex((h) => h.uid === handUid);
    if (handIdx === -1) return false;
    const item = this.state.playerHand[handIdx];
    if (item.kind !== 'minion') return false;

    if (this.state.playerBoard.length >= MAX_BOARD) {
      sfx.error();
      this.showToast('boardFull');
      this.emit();
      return false;
    }

    this.state.playerHand.splice(handIdx, 1);
    const minion = item.minion;
    const clampedIdx =
      insertIndex === undefined
        ? this.state.playerBoard.length
        : Math.max(0, Math.min(this.state.playerBoard.length, insertIndex));
    this.state.playerBoard.splice(clampedIdx, 0, minion);
    this.state.selectedHandUid = null;
    this.state.selectedBoardUid = null;

    sfx.deploy();

    // Trigger Battlecry (respecting Aristotle aura)
    this.triggerBattlecry(minion, clampedIdx);

    // If Golden minion played onto board -> immediately open DISCOVERY_MODAL
    if (minion.isGolden) {
      this.openDiscoveryModal();
    }

    this.emit();
    return true;
  }

  private getBattlecryMultiplier(): number {
    let mult = 1;
    for (const m of this.state.playerBoard) {
      if (m.cardId === 'aristotle') {
        mult = Math.max(mult, m.isGolden ? 3 : 2);
      }
    }
    return mult;
  }

  private triggerBattlecry(minion: MinionInstance, boardIdx: number): void {
    const def = CARD_BY_ID[minion.cardId];
    if (!def || !minion.keywords.includes('battlecry')) return;
    const repeats = this.getBattlecryMultiplier();

    for (let r = 0; r < repeats; r++) {
      if (minion.cardId === 'adam_smith') {
        const gain = minion.isGolden ? 2 : 1;
        this.state.compute = Math.min(12, this.state.compute + gain);
        this.pushFloat(minion.uid, `+${gain} ⚡`, '#FACC15');
        sfx.buff();
      } else if (minion.cardId === 'mendel') {
        const count = minion.isGolden ? 2 : 1;
        const peaDef = TOKEN_POOL.dominant_pea;
        for (let c = 0; c < count; c++) {
          if (this.state.playerBoard.length >= MAX_BOARD) break;
          const pea = createMinionFromCard(peaDef.id, minion.isGolden);
          const currentIdx = this.state.playerBoard.indexOf(minion);
          const targetIdx = currentIdx >= 0 ? currentIdx + 1 : boardIdx + 1;
          this.state.playerBoard.splice(targetIdx, 0, pea);
          this.pushFloat(pea.uid, `+${pea.atk}/${pea.hp}`, '#4ADE80');
        }
        sfx.buff();
      } else if (minion.cardId === 'gauss') {
        const gain = minion.isGolden ? 2 : 1;
        const count = this.state.playerBoard.length;
        for (let i = 0; i < count; i++) {
          if (this.state.playerBoard.length === 0) break;
          const ally =
            this.state.playerBoard[Math.floor(Math.random() * this.state.playerBoard.length)];
          this.applyPermanentBuff(ally, gain, gain);
          this.pushFloat(ally.uid, `+${gain}/+${gain}`, '#60A5FA');
        }
        sfx.buff();
      }
    }
  }

  // ===================== TRIPLE MERGE & DISCOVERY =====================

  private countNonGoldenCopies(cardId: string): number {
    let count = 0;
    for (const m of this.state.playerBoard) {
      if (m.cardId === cardId && !m.isGolden) count += 1;
    }
    for (const h of this.state.playerHand) {
      if (h.kind === 'minion' && h.minion.cardId === cardId && !h.minion.isGolden) {
        count += 1;
      }
    }
    return count;
  }

  private checkAndPerformTripleMerge(cardId: string): boolean {
    const def = CARD_BY_ID[cardId];
    if (!def || def.isToken) return false;
    if (this.countNonGoldenCopies(cardId) < 3) return false;

    const collected: MinionInstance[] = [];

    // Collect from hand first, then board (up to 3)
    for (let i = this.state.playerHand.length - 1; i >= 0 && collected.length < 3; i--) {
      const h = this.state.playerHand[i];
      if (h.kind === 'minion' && h.minion.cardId === cardId && !h.minion.isGolden) {
        collected.push(h.minion);
        this.state.playerHand.splice(i, 1);
      }
    }
    for (let i = this.state.playerBoard.length - 1; i >= 0 && collected.length < 3; i--) {
      const m = this.state.playerBoard[i];
      if (m.cardId === cardId && !m.isGolden) {
        collected.push(m);
        this.state.playerBoard.splice(i, 1);
      }
    }

    const sumAtkBuff = collected.reduce((acc, m) => acc + m.atkBuff, 0);
    const sumHpBuff = collected.reduce((acc, m) => acc + m.hpBuff, 0);
    const mergedBonusKeywords = new Set<Keyword>();
    for (const m of collected) {
      for (const kw of m.bonusKeywords) mergedBonusKeywords.add(kw);
    }

    const golden = createMinionFromCard(
      cardId,
      true,
      sumAtkBuff,
      sumHpBuff,
      Array.from(mergedBonusKeywords)
    );
    this.state.playerHand.push({ kind: 'minion', uid: golden.uid, minion: golden });
    this.state.triplesMerged += 1;

    // Record career golden theorem merge
    this.careerStats.triplesMerged += 1;
    saveCareerStats(this.careerStats);

    sfx.triple();
    this.showToast('tripleBanner');
    this.say('triple', 'amazed');
    return true;
  }

  private openDiscoveryModal(): void {
    const targetTier = Math.min(4, this.state.playerTier + 1) as 1 | 2 | 3 | 4;
    const primaryPool = CARD_POOL.filter((c) => c.tier === targetTier).map((c) => c.id);
    const shuffledPrimary = [...primaryPool].sort(() => Math.random() - 0.5);

    const minionChoices: string[] = [...shuffledPrimary.slice(0, 3)];
    // If targetTier has fewer than 3 distinct scholars (e.g., Tier 3 or Tier 4 has 2),
    // fill the remaining slot(s) from the tier right below so players always get 3 unique choices.
    if (minionChoices.length < 3) {
      const fallbackPool = CARD_POOL.filter(
        (c) => c.tier === Math.max(1, targetTier - 1) && !minionChoices.includes(c.id)
      )
        .map((c) => c.id)
        .sort(() => Math.random() - 0.5);
      for (const id of fallbackPool) {
        if (minionChoices.length >= 3) break;
        minionChoices.push(id);
      }
    }

    const shuffledSpells = [...ALL_OPERATOR_SPELL_IDS].sort(() => Math.random() - 0.5);
    this.state.discoveryStep = 'minion';
    this.state.discoveryMinionChoices = minionChoices;
    this.state.discoveryChoices = shuffledSpells.slice(0, 3);
    this.state.phase = 'DISCOVERY_MODAL';
    sfx.triple();
  }

  pickDiscoveryMinion(cardId: string): boolean {
    if (this.state.phase !== 'DISCOVERY_MODAL' || this.state.discoveryStep !== 'minion') {
      return false;
    }
    if (!this.state.discoveryMinionChoices.includes(cardId)) return false;

    const minion = createMinionFromCard(cardId, false);
    // Always add discovered scholar even if hand is full so reward is never lost
    this.state.playerHand.push({
      kind: 'minion',
      uid: minion.uid,
      minion,
    });
    // Record career card recruit from discovery
    this.careerStats.cardPicks[cardId] = (this.careerStats.cardPicks[cardId] ?? 0) + 1;
    saveCareerStats(this.careerStats);

    this.checkAndPerformTripleMerge(cardId);

    this.state.discoveryMinionChoices = [];
    this.state.discoveryStep = 'spell';
    sfx.buy();
    this.emit();
    return true;
  }

  pickDiscoverySpell(spellId: OperatorSpellId): boolean {
    if (this.state.phase !== 'DISCOVERY_MODAL' || this.state.discoveryStep !== 'spell') {
      return false;
    }
    if (!this.state.discoveryChoices.includes(spellId)) return false;

    // Always add discovered spell even if hand is at 8 so reward is never lost
    this.state.playerHand.push({
      kind: 'spell',
      uid: nextUid('sp'),
      spellId,
    });

    this.state.discoveryStep = null;
    this.state.discoveryMinionChoices = [];
    this.state.discoveryChoices = [];
    this.state.phase = 'SHOP_PHASE';
    sfx.spell();
    this.emit();
    return true;
  }

  applyOperatorSpell(spellHandUid: string, targetBoardUid: string): boolean {
    if (this.state.phase !== 'SHOP_PHASE') return false;
    const hIdx = this.state.playerHand.findIndex((h) => h.uid === spellHandUid);
    if (hIdx === -1) return false;
    const item = this.state.playerHand[hIdx];
    if (item.kind !== 'spell') return false;

    const target = this.state.playerBoard.find((m) => m.uid === targetBoardUid);
    if (!target) return false;

    const spell = OPERATOR_SPELLS[item.spellId];
    this.state.playerHand.splice(hIdx, 1);
    this.state.selectedHandUid = null;

    switch (item.spellId) {
      case 'absolute_op':
        this.grantPermanentKeyword(target, 'absolute');
        this.pushFloat(target.uid, '|x|', '#38BDF8');
        break;
      case 'second_derivative_op':
        this.grantPermanentKeyword(target, 'second_derivative');
        this.pushFloat(target.uid, "f''", '#C084FC');
        break;
      case 'annihilator_op':
        this.grantPermanentKeyword(target, 'annihilator');
        this.pushFloat(target.uid, '×0', '#34D399');
        break;
      case 'attractor_op':
        this.grantPermanentKeyword(target, 'attractor');
        this.applyPermanentBuff(target, 0, 3);
        this.pushFloat(target.uid, '◎ +0/+3', '#FBBF24');
        break;
      case 'laplace_transform': {
        const oldAtk = target.atk;
        const oldHp = target.hp;
        const newAtk = oldHp + 2;
        const newHp = oldAtk + 2;
        const mult = target.isGolden ? 2 : 1;
        target.atk = newAtk;
        target.hp = newHp;
        target.maxHp = newHp;
        target.atkBuff = newAtk - target.baseAtk * mult;
        target.hpBuff = newHp - target.baseHp * mult;
        this.pushFloat(target.uid, `ℒ ${newAtk}/${newHp}`, '#F472B6');
        break;
      }
      case 'taylor_expansion':
        this.applyPermanentBuff(target, 3, 3);
        this.pushFloat(target.uid, '+3/+3', '#FB923C');
        break;
    }

    sfx.spell();
    this.say('spell', 'wink');
    this.showToast(`${this.state.lang === 'zh' ? spell.nameZh : spell.name}`, false);
    this.emit();
    return true;
  }

  private applyPermanentBuff(minion: MinionInstance, dAtk: number, dHp: number): void {
    minion.atk += dAtk;
    minion.hp += dHp;
    minion.maxHp += dHp;
    minion.atkBuff += dAtk;
    minion.hpBuff += dHp;
  }

  private grantPermanentKeyword(minion: MinionInstance, kw: Keyword): void {
    if (!minion.keywords.includes(kw)) {
      minion.keywords.push(kw);
    }
    if (!minion.bonusKeywords.includes(kw)) {
      minion.bonusKeywords.push(kw);
    }
  }

  // ===================== SELECTION HELPERS =====================

  selectHandItem(uid: string | null): void {
    if (this.state.phase !== 'SHOP_PHASE') return;
    this.state.mentorTargeting = false;
    this.state.selectedBoardUid = null;
    this.state.selectedHandUid = this.state.selectedHandUid === uid ? null : uid;
    this.emit();
  }

  selectBoardMinion(uid: string | null): void {
    if (this.state.phase !== 'SHOP_PHASE') return;
    // If a targeted Mentor Skill is active, tapping a friendly board minion casts it!
    if (this.state.mentorTargeting && uid) {
      this.applyMentorSkillToTarget(uid);
      return;
    }
    // If a spell is currently selected in hand, tapping a board minion casts the spell!
    if (this.state.selectedHandUid && uid) {
      const handItem = this.state.playerHand.find((h) => h.uid === this.state.selectedHandUid);
      if (handItem?.kind === 'spell') {
        this.applyOperatorSpell(handItem.uid, uid);
        return;
      }
    }
    this.state.selectedHandUid = null;
    this.state.selectedBoardUid = this.state.selectedBoardUid === uid ? null : uid;
    this.emit();
  }

  // ===================== AI BUDGET GENERATOR =====================

  private generateAiBoard(round: number): MinionInstance[] {
    // Stronger, varied AI tier scaling: reaches Tier 4 by Round 7
    const aiTier = Math.min(4, Math.max(1, Math.ceil(round / 2.2))) as 1 | 2 | 3 | 4;
    this.state.aiTier = aiTier;

    const eligible = CARD_POOL.filter((c) => c.tier <= aiTier);
    const topTierPool = eligible.filter((c) => c.tier === aiTier);
    const highTierPool = eligible.filter((c) => c.tier >= Math.max(1, aiTier - 1));

    let budget = Math.round(round * 3.5 + 3);
    const board: MinionInstance[] = [];

    // Mix higher-tier scholars when affordable for competitive, varied matchups
    while (budget >= BUY_COST && board.length < MAX_BOARD) {
      const roll = Math.random();
      let pick = eligible[Math.floor(Math.random() * eligible.length)];
      if (roll < 0.35 && topTierPool.length > 0) {
        pick = topTierPool[Math.floor(Math.random() * topTierPool.length)];
      } else if (roll < 0.7 && highTierPool.length > 0) {
        pick = highTierPool[Math.floor(Math.random() * highTierPool.length)];
      }

      const unit = createMinionFromCard(pick.id, false);
      board.push(unit);
      budget -= BUY_COST;
    }

    // Spend remaining virtual Compute on synergy stat buffs scaling with round
    while (budget >= 2 && board.length > 0) {
      const target = board[Math.floor(Math.random() * board.length)];
      const bonus = round >= 6 ? 2 : 1;
      this.applyPermanentBuff(target, bonus, bonus);
      budget -= 2;
    }

    // Occasional extra scaling stat buffs from Round 2+ so AI boards scale cleanly
    if (round >= 2 && board.length > 0) {
      const extraBuffs = Math.floor(round / 2);
      for (let i = 0; i < extraBuffs; i++) {
        const target = board[Math.floor(Math.random() * board.length)];
        const dAtk = Math.random() < 0.65 ? 1 : 2;
        const dHp = Math.random() < 0.65 ? 1 : 2;
        this.applyPermanentBuff(target, dAtk, dHp);
      }
    }

    // From Round 3 onward: 35% chance to upgrade one random unit to Golden + attach a random Operator keyword
    const opKeywords: Keyword[] = ['absolute', 'second_derivative', 'annihilator', 'attractor'];
    if (round >= 3 && board.length > 0 && Math.random() < 0.35) {
      const idx = Math.floor(Math.random() * board.length);
      const old = board[idx];
      const extraKw = opKeywords[Math.floor(Math.random() * opKeywords.length)];
      const golden = createMinionFromCard(old.cardId, true, old.atkBuff, old.hpBuff, [extraKw]);
      board[idx] = golden;
    }

    // Shuffle board order slightly so attractors & cleaves vary across matches
    board.sort(() => Math.random() - 0.5);
    return board;
  }

  private getCurrentRoundRecord(): RoundHistoryRecord | null {
    const hist = this.state.roundHistory;
    if (hist.length === 0) return null;
    const last = hist[hist.length - 1];
    return last.round === this.state.round ? last : null;
  }

  private pushCombatLog(entry: Omit<CombatLogEntry, 'id'>): void {
    const rec = this.getCurrentRoundRecord();
    if (!rec) return;
    rec.logs.push({
      ...entry,
      id: nextUid('log'),
    });
  }

  // ===================== COMBAT PHASE =====================

  startCombat(): boolean {
    if (this.state.phase !== 'SHOP_PHASE') return false;
    sfx.unlock();

    this.state.selectedHandUid = null;
    this.state.selectedBoardUid = null;
    this.state.mentorTargeting = false;

    // MANDATORY DEEP-CLONE COMBAT ISOLATION
    this.state.combatPlayerBoard = deepCloneBoard(this.state.playerBoard);
    for (const m of this.state.combatPlayerBoard) {
      if (m.tempAbsolute && !m.keywords.includes('absolute')) {
        m.keywords.push('absolute');
      }
    }
    this.state.combatEnemyBoard = this.generateAiBoard(this.state.round);

    // Record Round History & Opponent Lineup Memory snapshot before combat mutations
    this.state.roundHistory.push({
      round: this.state.round,
      playerTier: this.state.playerTier,
      aiTier: this.state.aiTier,
      playerLineup: snapshotBoard(this.state.combatPlayerBoard),
      enemyLineup: snapshotBoard(this.state.combatEnemyBoard),
      logs: [],
      outcome: null,
      damage: 0,
      playerHpAfter: this.state.playerHp,
      aiHpAfter: this.state.aiHp,
    });

    this.state.phase = 'COMBAT_PHASE';
    this.state.combatAnim = {
      attackerUid: null,
      defenderUids: [],
      primaryDefenderUid: null,
      attackerSide: null,
      attackType: null,
      shieldBrokenUids: [],
      rebornUids: [],
      strikeSeq: 0,
      effectBanner: t('startOfCombat', this.state.lang),
      lastDamageDealt: null,
    };

    // Determine who attacks first: higher unit count attacks first; random on tie
    const pCount = this.state.combatPlayerBoard.length;
    const eCount = this.state.combatEnemyBoard.length;
    const activeSide: 'player' | 'enemy' =
      pCount > eCount ? 'player' : eCount > pCount ? 'enemy' : Math.random() < 0.5 ? 'player' : 'enemy';

    // Queue all Start of Combat triggers (Euclid Golden, Curie, Einstein)
    const startQueue: Array<{ side: 'player' | 'enemy'; uid: string }> = [];
    const pushStartTriggers = (side: 'player' | 'enemy', board: MinionInstance[]) => {
      for (const m of board) {
        if (
          (m.cardId === 'euclid' && m.isGolden) ||
          m.cardId === 'curie' ||
          m.cardId === 'einstein'
        ) {
          startQueue.push({ side, uid: m.uid });
        }
      }
    };
    if (activeSide === 'player') {
      pushStartTriggers('player', this.state.combatPlayerBoard);
      pushStartTriggers('enemy', this.state.combatEnemyBoard);
    } else {
      pushStartTriggers('enemy', this.state.combatEnemyBoard);
      pushStartTriggers('player', this.state.combatPlayerBoard);
    }

    this.combat = {
      stage: startQueue.length > 0 ? 'start_of_combat' : 'fighting',
      startQueue,
      activeSide,
      playerNextIdx: 0,
      enemyNextIdx: 0,
      pendingSecondAttack: null,
      timer: 0.45,
      safetyTurns: 0,
    };

    this.say('combatStart', 'smirk');
    sfx.attack();
    this.emit();
    return true;
  }

  tick(dt: number): void {
    if (this.paused || !this.state.started) return;

    // Clean expired floating texts (scaled gently by combat speed)
    const now = Date.now();
    const floatLifetime = this.state.phase === 'COMBAT_PHASE' ? Math.max(450, 1100 / this.state.combatSpeed) : 1100;
    if (this.floatingTexts.length > 0) {
      this.floatingTexts = this.floatingTexts.filter((f) => now - f.createdAt < floatLifetime);
    }
    if (this.toastMessage && now > this.toastMessage.until) {
      this.toastMessage = null;
      this.emit();
    }

    // Periodic idle banter during shop phase (quiet text update so it doesn't interrupt user)
    if (this.state.phase === 'SHOP_PHASE') {
      this.idleTimer += dt;
      if (this.idleTimer >= 18) {
        this.idleTimer = 0;
        this.say('idle', 'wink', false);
        this.emit();
      }
      return;
    }

    // Step deterministic combat
    if (this.state.phase === 'COMBAT_PHASE' && this.combat) {
      this.combat.timer -= dt * this.state.combatSpeed;
      if (this.combat.timer <= 0) {
        this.stepCombat();
      }
    }
  }

  private stepCombat(): void {
    if (!this.combat) return;
    const c = this.combat;

    // Clear per-step visual highlights
    this.state.combatAnim.attackerUid = null;
    this.state.combatAnim.defenderUids = [];
    this.state.combatAnim.primaryDefenderUid = null;
    this.state.combatAnim.attackerSide = null;
    this.state.combatAnim.attackType = null;
    this.state.combatAnim.shieldBrokenUids = [];
    this.state.combatAnim.rebornUids = [];
    this.state.combatAnim.effectBanner = null;

    if (c.stage === 'start_of_combat') {
      if (this.isCombatOver()) {
        c.stage = 'resolve_round';
        c.timer = 0.55;
        this.emit();
        return;
      }

      const next = c.startQueue.shift();
      if (!next) {
        c.stage = 'fighting';
        c.timer = 0.35;
        this.emit();
        return;
      }

      const myBoard =
        next.side === 'player' ? this.state.combatPlayerBoard : this.state.combatEnemyBoard;
      const oppBoard =
        next.side === 'player' ? this.state.combatEnemyBoard : this.state.combatPlayerBoard;
      const unitIdx = myBoard.findIndex((m) => m.uid === next.uid && m.hp > 0);
      if (unitIdx === -1) {
        c.timer = 0.05;
        return;
      }
      const unit = myBoard[unitIdx];

      if (unit.cardId === 'euclid' && unit.isGolden) {
        const rightAlly = myBoard[unitIdx + 1];
        if (rightAlly && !rightAlly.keywords.includes('absolute')) {
          rightAlly.keywords.push('absolute');
          rightAlly.shieldBroken = false;
          this.state.combatAnim.attackerUid = unit.uid;
          this.state.combatAnim.defenderUids = [rightAlly.uid];
          this.state.combatAnim.primaryDefenderUid = rightAlly.uid;
          this.state.combatAnim.attackerSide = next.side;
          this.state.combatAnim.attackType = 'buff';
          this.state.combatAnim.strikeSeq += 1;
          this.pushFloat(rightAlly.uid, '+|x|', '#38BDF8');
          this.pushCombatLog({
            kind: 'start_buff',
            actorSide: next.side,
            actorCardId: unit.cardId,
            actorGolden: unit.isGolden,
            targetSide: next.side,
            targetCardId: rightAlly.cardId,
            targetGolden: rightAlly.isGolden,
          });
          sfx.buff();
        }
        c.timer = 0.55;
      } else if (unit.cardId === 'curie') {
        const shots = unit.isGolden ? 2 : 1;
        const targetSide = next.side === 'player' ? 'enemy' : 'player';
        for (let s = 0; s < shots; s++) {
          const livingOpp = oppBoard.filter((e) => e.hp > 0);
          if (livingOpp.length === 0) break;
          const target = livingOpp[Math.floor(Math.random() * livingOpp.length)];
          this.state.combatAnim.attackerUid = unit.uid;
          this.state.combatAnim.defenderUids = [target.uid];
          this.state.combatAnim.primaryDefenderUid = target.uid;
          this.state.combatAnim.attackerSide = next.side;
          this.state.combatAnim.attackType = 'radiation';
          this.state.combatAnim.strikeSeq += 1;
          const res = this.dealDamage(unit, target, 1, targetSide, true);
          this.pushCombatLog({
            kind: 'start_radiation',
            actorSide: next.side,
            actorCardId: unit.cardId,
            actorGolden: unit.isGolden,
            targetSide,
            targetCardId: target.cardId,
            targetGolden: target.isGolden,
            damage: res.dealt,
            shieldBroken: res.shieldBroken,
            lethal: res.lethal,
          });
          this.cleanupDeaths();
        }
        c.timer = 0.72;
      } else if (unit.cardId === 'einstein') {
        if (oppBoard.some((e) => e.hp > 0)) {
          this.performSingleStrike(next.side, unit);
          this.cleanupDeaths();
        }
        c.timer = 0.78;
      } else {
        c.timer = 0.1;
      }

      if (c.startQueue.length === 0 && c.stage === 'start_of_combat') {
        c.stage = 'fighting';
      }
      this.emit();
      return;
    }

    if (c.stage === 'fighting') {
      c.safetyTurns += 1;
      if (this.isCombatOver() || c.safetyTurns > 80) {
        c.stage = 'resolve_round';
        c.timer = 0.65;
        this.emit();
        return;
      }

      // Check Windfury (2nd Derivative) pending second strike
      if (c.pendingSecondAttack) {
        const pending = c.pendingSecondAttack;
        c.pendingSecondAttack = null;
        const board =
          pending.side === 'player' ? this.state.combatPlayerBoard : this.state.combatEnemyBoard;
        const attacker = board.find((m) => m.uid === pending.uid && m.hp > 0 && m.atk > 0);
        if (attacker && !this.isCombatOver()) {
          this.performSingleStrike(pending.side, attacker);
          this.cleanupDeaths();
          c.timer = 0.78;
          this.emit();
          return;
        }
      }

      // Pick next attacker for activeSide (if no valid attacker on activeSide, try other side)
      let side = c.activeSide;
      let attacker = this.pickNextAttacker(side);
      if (!attacker) {
        side = side === 'player' ? 'enemy' : 'player';
        attacker = this.pickNextAttacker(side);
      }
      if (!attacker) {
        c.stage = 'resolve_round';
        c.timer = 0.6;
        this.emit();
        return;
      }

      this.performSingleStrike(side, attacker);
      this.cleanupDeaths();

      // If attacker has 2nd Derivative and survived, queue second strike immediately
      const attackerBoard =
        side === 'player' ? this.state.combatPlayerBoard : this.state.combatEnemyBoard;
      const stillAlive = attackerBoard.find((m) => m.uid === attacker!.uid && m.hp > 0);
      if (stillAlive && stillAlive.keywords.includes('second_derivative') && !this.isCombatOver()) {
        c.pendingSecondAttack = { side, uid: stillAlive.uid };
      }

      // Alternate turns
      c.activeSide = side === 'player' ? 'enemy' : 'player';
      c.timer = 0.84;
      this.emit();
      return;
    }

    if (c.stage === 'resolve_round') {
      this.resolveCombatOutcome();
      c.stage = 'done';
      c.timer = 1.35;
      this.emit();
      return;
    }

    if (c.stage === 'done') {
      this.finishCombatAndTransition();
    }
  }

  private pickNextAttacker(side: 'player' | 'enemy'): MinionInstance | null {
    if (!this.combat) return null;
    const board =
      side === 'player' ? this.state.combatPlayerBoard : this.state.combatEnemyBoard;
    const valid = board.filter((m) => m.hp > 0 && m.atk > 0);
    if (valid.length === 0) return null;

    const idxKey = side === 'player' ? 'playerNextIdx' : 'enemyNextIdx';
    let idx = this.combat[idxKey];
    if (idx >= board.length) idx = 0;

    // Scan from idx wrapping around
    for (let offset = 0; offset < board.length; offset++) {
      const i = (idx + offset) % board.length;
      if (board[i].hp > 0 && board[i].atk > 0) {
        this.combat[idxKey] = (i + 1) % Math.max(1, board.length);
        return board[i];
      }
    }
    return null;
  }

  private performSingleStrike(attackerSide: 'player' | 'enemy', attacker: MinionInstance): void {
    const defenderSide = attackerSide === 'player' ? 'enemy' : 'player';
    const defBoard =
      defenderSide === 'player' ? this.state.combatPlayerBoard : this.state.combatEnemyBoard;
    const livingDefs = defBoard.filter((m) => m.hp > 0);
    if (livingDefs.length === 0) return;

    // Attractor (Taunt) check
    const attractors = livingDefs.filter((m) => m.keywords.includes('attractor'));
    const pool = attractors.length > 0 ? attractors : livingDefs;
    const target = pool[Math.floor(Math.random() * pool.length)];
    const targetIdx = defBoard.indexOf(target);

    // Socrates pre-attack trigger: reduce attacker ATK by 2 (4 if Golden), min 1
    if (target.cardId === 'socrates') {
      const reduction = target.isGolden ? 4 : 2;
      attacker.atk = Math.max(1, attacker.atk - reduction);
      this.pushFloat(attacker.uid, `-${reduction} ATK`, '#94A3B8');
      this.pushCombatLog({
        kind: 'socrates',
        actorSide: defenderSide,
        actorCardId: target.cardId,
        actorGolden: target.isGolden,
        targetSide: attackerSide,
        targetCardId: attacker.cardId,
        targetGolden: attacker.isGolden,
        value: reduction,
      });
    }

    const targets: MinionInstance[] = [target];
    let isCleave = false;
    // Convolution (Cleave): also hits immediate left and right neighbors
    if (attacker.keywords.includes('convolution') && targetIdx !== -1) {
      const left = defBoard[targetIdx - 1];
      const right = defBoard[targetIdx + 1];
      if (left && left.hp > 0) targets.push(left);
      if (right && right.hp > 0) targets.push(right);
      isCleave = true;
    }

    this.state.combatAnim.attackerUid = attacker.uid;
    this.state.combatAnim.defenderUids = targets.map((m) => m.uid);
    this.state.combatAnim.primaryDefenderUid = target.uid;
    this.state.combatAnim.attackerSide = attackerSide;
    this.state.combatAnim.attackType = isCleave ? 'cleave' : 'melee';
    this.state.combatAnim.strikeSeq += 1;

    if (isCleave) {
      sfx.cleave();
    } else {
      sfx.attack();
    }

    // Primary & cleave damage from attacker -> defender(s)
    for (let i = 0; i < targets.length; i++) {
      const def = targets[i];
      const res = this.dealDamage(attacker, def, attacker.atk, defenderSide, false);
      this.pushCombatLog({
        kind: isCleave ? 'cleave' : 'attack',
        actorSide: attackerSide,
        actorCardId: attacker.cardId,
        actorGolden: attacker.isGolden,
        targetSide: defenderSide,
        targetCardId: def.cardId,
        targetGolden: def.isGolden,
        damage: res.dealt,
        shieldBroken: res.shieldBroken,
        lethal: res.lethal,
      });
    }

    // Simultaneous counter-attack from primary target -> attacker
    if (target.atk > 0) {
      const res = this.dealDamage(target, attacker, target.atk, attackerSide, false);
      this.pushCombatLog({
        kind: 'counter',
        actorSide: defenderSide,
        actorCardId: target.cardId,
        actorGolden: target.isGolden,
        targetSide: attackerSide,
        targetCardId: attacker.cardId,
        targetGolden: attacker.isGolden,
        damage: res.dealt,
        shieldBroken: res.shieldBroken,
        lethal: res.lethal,
      });
    }
  }

  private dealDamage(
    source: MinionInstance,
    target: MinionInstance,
    amount: number,
    targetSide: 'player' | 'enemy',
    isAbilityDamage: boolean
  ): { dealt: number; shieldBroken: boolean; lethal: boolean } {
    if (amount <= 0) return { dealt: 0, shieldBroken: false, lethal: false };

    // Absolute (Divine Shield) negates first damage instance
    if (target.keywords.includes('absolute') && !target.shieldBroken) {
      target.shieldBroken = true;
      target.keywords = target.keywords.filter((k) => k !== 'absolute');
      this.state.combatAnim.shieldBrokenUids.push(target.uid);
      sfx.shieldBreak();
      this.pushFloat(target.uid, `|x| ${t('blockedText', this.state.lang)}`, '#38BDF8');
      return { dealt: 0, shieldBroken: true, lethal: false };
    }

    target.hp -= amount;
    target.justDamaged = amount;
    this.pushFloat(target.uid, `-${amount}`, '#F87171');

    let lethal = false;
    // Annihilator (Poisonous): any damage > 0 destroys minion instantly
    if (source.keywords.includes('annihilator')) {
      target.hp = Math.min(target.hp, 0);
      lethal = true;
      sfx.poison();
      this.pushFloat(target.uid, `×0 ${t('lethalText', this.state.lang)}`, '#34D399');
    }

    // Newton thorns: whenever Newton takes damage, deal 2 (4 if Golden) back to attacker
    if (target.cardId === 'newton' && !isAbilityDamage && source.hp > 0) {
      const thorns = target.isGolden ? 4 : 2;
      const sourceSide = targetSide === 'player' ? 'enemy' : 'player';
      const thornsRes = this.dealDamage(target, source, thorns, sourceSide, true);
      this.pushCombatLog({
        kind: 'thorns',
        actorSide: targetSide,
        actorCardId: target.cardId,
        actorGolden: target.isGolden,
        targetSide: sourceSide,
        targetCardId: source.cardId,
        targetGolden: source.isGolden,
        damage: thornsRes.dealt,
        shieldBroken: thornsRes.shieldBroken,
        lethal: thornsRes.lethal,
      });
    }

    return { dealt: amount, shieldBroken: false, lethal };
  }

  private cleanupDeaths(): void {
    const processSide = (side: 'player' | 'enemy') => {
      const board =
        side === 'player' ? this.state.combatPlayerBoard : this.state.combatEnemyBoard;
      const deadList: Array<{ unit: MinionInstance; index: number }> = [];

      for (let i = board.length - 1; i >= 0; i--) {
        if (board[i].hp <= 0) {
          deadList.push({ unit: board[i], index: i });
          board.splice(i, 1);
        }
      }

      if (deadList.length === 0) return;

      for (const { unit, index } of deadList) {
        // Lavoisier Deathrattle: transfer current ATK (or DOUBLE if Golden) to a random living ally
        if (unit.cardId === 'lavoisier') {
          const living = board.filter((m) => m.hp > 0);
          if (living.length > 0) {
            const ally = living[Math.floor(Math.random() * living.length)];
            const transfer = Math.max(0, unit.atk) * (unit.isGolden ? 2 : 1);
            if (transfer > 0) {
              ally.atk += transfer;
              this.pushFloat(ally.uid, `+${transfer} ATK`, '#34D399');
              this.pushCombatLog({
                kind: 'deathrattle',
                actorSide: side,
                actorCardId: 'lavoisier',
                actorGolden: unit.isGolden,
                targetSide: side,
                targetCardId: ally.cardId,
                targetGolden: ally.isGolden,
                value: transfer,
              });
              sfx.buff();
            }
          }
        }

        // Darwin trigger: whenever a friendly unit dies in combat, all living allies gain +2/+2 (+4/+4 if Golden)
        for (const ally of board) {
          if (ally.cardId === 'darwin' && ally.hp > 0) {
            const gain = ally.isGolden ? 4 : 2;
            let buffedAny = false;
            for (const recipient of board) {
              if (recipient.hp > 0) {
                recipient.atk += gain;
                recipient.hp += gain;
                recipient.maxHp += gain;
                this.pushFloat(recipient.uid, `+${gain}/+${gain}`, '#F59E0B');
                buffedAny = true;
              }
            }
            if (buffedAny) {
              this.pushCombatLog({
                kind: 'deathrattle',
                actorSide: side,
                actorCardId: 'darwin',
                actorGolden: ally.isGolden,
                value: gain,
              });
            }
            sfx.buff();
          }
        }

        // Recursion (Reborn): first time this unit dies, resummon with 1 HP (without recursion)
        if (unit.keywords.includes('recursion') && !unit.rebornUsed && board.length < MAX_BOARD) {
          const reborn = createMinionFromCard(unit.cardId, unit.isGolden);
          reborn.hp = 1;
          reborn.maxHp = 1;
          reborn.keywords = reborn.keywords.filter((k) => k !== 'recursion');
          reborn.rebornUsed = true;
          const insertAt = Math.min(index, board.length);
          board.splice(insertAt, 0, reborn);
          this.state.combatAnim.rebornUids.push(reborn.uid);
          this.pushFloat(reborn.uid, t('rebornText', this.state.lang), '#FBBF24');
          this.pushCombatLog({
            kind: 'reborn',
            actorSide: side,
            actorCardId: unit.cardId,
            actorGolden: unit.isGolden,
          });
          sfx.reborn();
        }
      }
    };

    processSide('player');
    processSide('enemy');
  }

  private isCombatOver(): boolean {
    const pAlive = this.state.combatPlayerBoard.some((m) => m.hp > 0);
    const eAlive = this.state.combatEnemyBoard.some((m) => m.hp > 0);
    return !pAlive || !eAlive;
  }

  private resolveCombatOutcome(): void {
    const pSurv = this.state.combatPlayerBoard.filter((m) => m.hp > 0);
    const eSurv = this.state.combatEnemyBoard.filter((m) => m.hp > 0);
    const rec = this.getCurrentRoundRecord();

    if (pSurv.length > 0 && eSurv.length === 0) {
      const dmg =
        this.state.playerTier + pSurv.reduce((sum, m) => sum + m.tier, 0);
      this.state.aiHp = Math.max(0, this.state.aiHp - dmg);
      this.state.battlesWon += 1;
      this.state.combatAnim.lastDamageDealt = { winner: 'player', damage: dmg };
      this.state.combatAnim.effectBanner = `${t('roundWinBanner', this.state.lang)} -${dmg}`;

      // Record career combat damage & highest round
      this.careerStats.totalDamageDealt += dmg;
      this.careerStats.maxRoundDamage = Math.max(this.careerStats.maxRoundDamage, dmg);
      this.careerStats.highestRound = Math.max(this.careerStats.highestRound, this.state.round);
      saveCareerStats(this.careerStats);

      if (rec) {
        rec.outcome = 'player';
        rec.damage = dmg;
        rec.playerHpAfter = this.state.playerHp;
        rec.aiHpAfter = this.state.aiHp;
      }
      this.pushCombatLog({
        kind: 'outcome',
        actorSide: 'system',
        outcome: 'player',
        damage: dmg,
      });
      this.say('combatWin', 'amazed');
      sfx.victory();
    } else if (eSurv.length > 0 && pSurv.length === 0) {
      const dmg =
        this.state.aiTier + eSurv.reduce((sum, m) => sum + m.tier, 0);
      this.state.playerHp = Math.max(0, this.state.playerHp - dmg);
      this.state.combatAnim.lastDamageDealt = { winner: 'enemy', damage: dmg };
      this.state.combatAnim.effectBanner = `${t('roundLossBanner', this.state.lang)} -${dmg}`;
      if (this.state.round > this.careerStats.highestRound) {
        this.careerStats.highestRound = this.state.round;
        saveCareerStats(this.careerStats);
      }
      if (rec) {
        rec.outcome = 'enemy';
        rec.damage = dmg;
        rec.playerHpAfter = this.state.playerHp;
        rec.aiHpAfter = this.state.aiHp;
      }
      this.pushCombatLog({
        kind: 'outcome',
        actorSide: 'system',
        outcome: 'enemy',
        damage: dmg,
      });
      this.say('combatLoss', 'neutral');
      sfx.defeat();
    } else {
      this.state.combatAnim.lastDamageDealt = { winner: 'tie', damage: 0 };
      this.state.combatAnim.effectBanner = t('roundTieBanner', this.state.lang);
      if (this.state.round > this.careerStats.highestRound) {
        this.careerStats.highestRound = this.state.round;
        saveCareerStats(this.careerStats);
      }
      if (rec) {
        rec.outcome = 'tie';
        rec.damage = 0;
        rec.playerHpAfter = this.state.playerHp;
        rec.aiHpAfter = this.state.aiHp;
      }
      this.pushCombatLog({
        kind: 'outcome',
        actorSide: 'system',
        outcome: 'tie',
        damage: 0,
      });
      this.say('combatTie', 'smirk');
    }
  }

  private finishCombatAndTransition(): void {
    // CRITICAL: Discard combat clones cleanly; untouched original playerBoard is preserved!
    this.state.combatPlayerBoard = [];
    this.state.combatEnemyBoard = [];
    this.combat = null;
    this.state.combatAnim = {
      attackerUid: null,
      defenderUids: [],
      primaryDefenderUid: null,
      attackerSide: null,
      attackType: null,
      shieldBrokenUids: [],
      rebornUids: [],
      strikeSeq: 0,
      effectBanner: null,
      lastDamageDealt: null,
    };

    // Check Win / Loss conditions
    if (this.state.aiHp <= 0) {
      this.state.phase = 'GAME_OVER';
      this.state.winner = 'player';
      this.state.gameOverReason = 'victoryByHp';
      this.careerStats.gamesPlayed += 1;
      this.careerStats.wins += 1;
      this.careerStats.highestRound = Math.max(this.careerStats.highestRound, this.state.round);
      saveCareerStats(this.careerStats);
      this.say('victory', 'amazed');
      sfx.victory();
      this.emit();
      return;
    }
    if (this.state.playerHp <= 0) {
      this.state.phase = 'GAME_OVER';
      this.state.winner = 'ai';
      this.state.gameOverReason = 'defeatByHp';
      this.careerStats.gamesPlayed += 1;
      this.careerStats.highestRound = Math.max(this.careerStats.highestRound, this.state.round);
      saveCareerStats(this.careerStats);
      this.say('defeat', 'neutral');
      sfx.defeat();
      this.emit();
      return;
    }
    if (this.state.round >= this.state.maxRounds) {
      this.state.phase = 'GAME_OVER';
      this.state.winner = 'player';
      this.state.gameOverReason = 'victoryByRounds';
      this.careerStats.gamesPlayed += 1;
      this.careerStats.wins += 1;
      this.careerStats.highestRound = Math.max(this.careerStats.highestRound, this.state.round);
      saveCareerStats(this.careerStats);
      this.say('victory', 'amazed');
      sfx.victory();
      this.emit();
      return;
    }

    // Clear temporary next-combat shields from Ibn al-Haytham
    for (const m of this.state.playerBoard) {
      if (m.tempAbsolute) {
        m.tempAbsolute = false;
      }
    }

    // Advance to next SHOP_PHASE round
    this.state.round += 1;
    if (this.state.round > this.careerStats.highestRound) {
      this.careerStats.highestRound = this.state.round;
      saveCareerStats(this.careerStats);
    }
    this.state.mentorSkillUsed = false;
    this.state.mentorTargeting = false;
    const baseMaxCompute = Math.min(10, this.state.round + 2);
    const adaBonus = this.state.selectedMentor === 'ada_lovelace' ? 1 : 0;
    this.state.maxCompute = baseMaxCompute + adaBonus;
    this.state.compute = this.state.maxCompute;

    // Upgrade cost decreases by 1 at start of every round (min 0)
    if (this.state.playerTier < 4) {
      this.state.upgradeCost = Math.max(0, this.state.upgradeCost - 1);
    }

    // Frozen shop cards persist into next round; otherwise refresh full shop
    if (this.state.shopFrozen) {
      const targetSlots = TIER_CONFIG[this.state.playerTier].shopSlots;
      const kept = this.state.shop.map((s) => ({ ...s, frozen: false }));
      const extraNeeded = Math.max(0, targetSlots - kept.length);
      if (extraNeeded > 0) {
        const fresh = this.rollShopSlots(this.state.playerTier).slice(0, extraNeeded);
        this.state.shop = [...kept, ...fresh];
      } else {
        this.state.shop = kept;
      }
      this.state.shopFrozen = false;
    } else {
      this.state.shop = this.rollShopSlots(this.state.playerTier);
    }

    this.state.phase = 'SHOP_PHASE';
    this.emit();
  }
}
