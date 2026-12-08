export type Lang = 'zh' | 'en';

export type GamePhase =
  | 'MENTOR_SELECT'
  | 'SHOP_PHASE'
  | 'DISCOVERY_MODAL'
  | 'COMBAT_PHASE'
  | 'GAME_OVER';

export type MentorId =
  | 'archimedes'
  | 'hypatia'
  | 'ada_lovelace'
  | 'ibn_al_haytham'
  | 'zhu_chongzhi';

export interface MentorDef {
  id: MentorId;
  name: string;
  nameZh: string;
  title: string;
  titleZh: string;
  skillName: string;
  skillNameZh: string;
  skillDesc: string;
  skillDescZh: string;
  kind: 'active' | 'passive';
  cost: number;
  needsTarget: boolean;
  color: string;
  svgMotif: string;
}

export type Keyword =
  | 'absolute'
  | 'annihilator'
  | 'second_derivative'
  | 'attractor'
  | 'recursion'
  | 'convolution'
  | 'battlecry'
  | 'deathrattle';

export type Faction =
  | 'Mathematics'
  | 'Chemistry'
  | 'Biology'
  | 'Economics'
  | 'Physics'
  | 'Philosophy';

export type OperatorSpellId =
  | 'absolute_op'
  | 'second_derivative_op'
  | 'annihilator_op'
  | 'attractor_op'
  | 'laplace_transform'
  | 'taylor_expansion';

export interface CardDefinition {
  id: string;
  name: string;
  nameZh: string;
  faction: Faction;
  color: string;
  tier: 1 | 2 | 3 | 4;
  atk: number;
  hp: number;
  keywords: Keyword[];
  ability: string;
  abilityZh: string;
  goldenAbility: string;
  goldenAbilityZh: string;
  svgMotif: string;
  isToken?: boolean;
}

export interface OperatorSpellDef {
  id: OperatorSpellId;
  symbol: string;
  name: string;
  nameZh: string;
  desc: string;
  descZh: string;
  color: string;
  grantKeyword?: Keyword;
}

export interface MinionInstance {
  uid: string;
  cardId: string;
  isGolden: boolean;
  tier: 1 | 2 | 3 | 4;
  baseAtk: number;
  baseHp: number;
  /** Permanent accumulated ATK buffs (for golden triple merge formula) */
  atkBuff: number;
  /** Permanent accumulated HP buffs (for golden triple merge formula) */
  hpBuff: number;
  /** Current effective ATK */
  atk: number;
  /** Current effective HP */
  hp: number;
  /** Current max HP */
  maxHp: number;
  /** Active keywords on this unit */
  keywords: Keyword[];
  /** Operator-granted keywords preserved through triple merges */
  bonusKeywords: Keyword[];
  /** Temporary Absolute (Divine Shield) for the next combat only (e.g., Ibn al-Haytham) */
  tempAbsolute?: boolean;
  /** Combat-only state (only mutated on deep-cloned combat entities) */
  shieldBroken?: boolean;
  rebornUsed?: boolean;
  hasAttackedThisCycle?: boolean;
  justDamaged?: number;
  justBuffed?: boolean;
}

export type HandItem =
  | { kind: 'minion'; uid: string; minion: MinionInstance }
  | { kind: 'spell'; uid: string; spellId: OperatorSpellId };

export interface ShopSlot {
  uid: string;
  cardId: string;
  frozen: boolean;
}

export type BanterEvent =
  | 'start'
  | 'buy'
  | 'sell'
  | 'reroll'
  | 'freeze'
  | 'upgrade'
  | 'triple'
  | 'spell'
  | 'combatStart'
  | 'combatWin'
  | 'combatLoss'
  | 'combatTie'
  | 'idle'
  | 'click'
  | 'victory'
  | 'defeat';

export type ManagerMood = 'neutral' | 'smirk' | 'amazed' | 'wink';

export interface FloatingText {
  id: string;
  targetUid: string;
  text: string;
  color: string;
  createdAt: number;
}

export type CombatSpeed = 0.5 | 1 | 2 | 4;

export type TableThemeId = 'chalkboard' | 'observatory' | 'alchemist_oak' | 'botanical';

export type BgMode = 'dark' | 'beige';

export interface CombatAnimationState {
  attackerUid: string | null;
  defenderUids: string[];
  primaryDefenderUid: string | null;
  attackerSide: 'player' | 'enemy' | null;
  attackType: 'melee' | 'cleave' | 'radiation' | 'buff' | null;
  shieldBrokenUids: string[];
  rebornUids: string[];
  strikeSeq: number;
  effectBanner: string | null;
  lastDamageDealt: {
    winner: 'player' | 'enemy' | 'tie';
    damage: number;
  } | null;
}

export interface MinionSnapshot {
  cardId: string;
  isGolden: boolean;
  tier: 1 | 2 | 3 | 4;
  atk: number;
  hp: number;
  keywords: Keyword[];
}

export type CombatLogKind =
  | 'start_buff'
  | 'start_radiation'
  | 'attack'
  | 'cleave'
  | 'counter'
  | 'thorns'
  | 'socrates'
  | 'reborn'
  | 'deathrattle'
  | 'outcome';

export interface CombatLogEntry {
  id: string;
  kind: CombatLogKind;
  actorSide: 'player' | 'enemy' | 'system';
  actorCardId?: string;
  actorGolden?: boolean;
  targetSide?: 'player' | 'enemy';
  targetCardId?: string;
  targetGolden?: boolean;
  damage?: number;
  shieldBroken?: boolean;
  lethal?: boolean;
  value?: number;
  outcome?: 'player' | 'enemy' | 'tie';
}

export interface RoundHistoryRecord {
  round: number;
  playerTier: 1 | 2 | 3 | 4;
  aiTier: 1 | 2 | 3 | 4;
  playerLineup: MinionSnapshot[];
  enemyLineup: MinionSnapshot[];
  logs: CombatLogEntry[];
  outcome: 'player' | 'enemy' | 'tie' | null;
  damage: number;
  playerHpAfter: number;
  aiHpAfter: number;
}

export interface GameState {
  started: boolean;
  lang: Lang;
  tableTheme: TableThemeId;
  bgMode: BgMode;
  phase: GamePhase;
  round: number;
  maxRounds: number;
  playerHp: number;
  aiHp: number;
  playerTier: 1 | 2 | 3 | 4;
  aiTier: 1 | 2 | 3 | 4;
  upgradeCost: number;
  compute: number;
  maxCompute: number;
  shop: ShopSlot[];
  shopFrozen: boolean;
  playerBoard: MinionInstance[];
  playerHand: HandItem[];
  /** Starting Mentor selection & per-round skill state */
  mentorChoices: MentorId[];
  selectedMentor: MentorId | null;
  mentorSkillUsed: boolean;
  mentorTargeting: boolean;
  discoveryStep: 'minion' | 'spell' | null;
  discoveryMinionChoices: string[];
  discoveryChoices: OperatorSpellId[];
  /** Deep-cloned combat boards — discarded at combat end */
  combatPlayerBoard: MinionInstance[];
  combatEnemyBoard: MinionInstance[];
  combatAnim: CombatAnimationState;
  combatSpeed: CombatSpeed;
  /** Per-round combat battle log & opponent lineup memory */
  roundHistory: RoundHistoryRecord[];
  /** Result info when phase === 'GAME_OVER' */
  winner: 'player' | 'ai' | null;
  gameOverReason: string;
  /** Tavern Manager banter state */
  banterText: string;
  banterEvent: BanterEvent;
  managerMood: ManagerMood;
  banterTimestamp: number;
  /** Selection for tap/click controls & mobile friendliness */
  selectedHandUid: string | null;
  selectedBoardUid: string | null;
  /** Stats for score / telemetry */
  triplesMerged: number;
  battlesWon: number;
  musicEnabled: boolean;
  voiceEnabled: boolean;
}

export interface CareerStats {
  schemaVersion: number;
  gamesPlayed: number;
  wins: number;
  totalDamageDealt: number;
  maxRoundDamage: number;
  highestRound: number;
  triplesMerged: number;
  mentorPicks: Record<string, number>;
  cardPicks: Record<string, number>;
}

export interface GameHandle {
  state: {
    screen: 'title' | 'playing' | 'gameover';
    score: number;
    lives: number;
    phase: GamePhase;
    round: number;
    playerHp: number;
    aiHp: number;
    compute: number;
    playerTier: number;
    boardCount: number;
    handCount: number;
    lang: Lang;
    tableTheme: TableThemeId;
    bgMode: BgMode;
    combatSpeed: CombatSpeed;
    musicEnabled: boolean;
    voiceEnabled: boolean;
    mentor: MentorId | null;
    mentorSkillUsed: boolean;
    historyRounds: number;
    careerStats: CareerStats;
    player: {
      hp: number;
      tier: number;
      compute: number;
      board: number;
      hand: number;
    };
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  getFullState(): GameState;
  getCareerStats(): CareerStats;
}

declare global {
  interface Window {
    game?: GameHandle;
    pillowfort?: {
      storage?: {
        get?<T = unknown>(key: string, defaultValue?: T): Promise<T | null>;
        set?<T>(key: string, value: T): Promise<T>;
        delete?(key: string): Promise<void>;
        onAutoSave?(
          callback: (reason: string) => Record<string, unknown> | unknown | void,
          options?: { intervalMs?: number; key?: string }
        ): () => void;
        getItem?(key: string): Promise<string | null> | string | null;
        setItem?(key: string, value: string): Promise<void> | void;
      };
      gamepad?: {
        setControls?(config: unknown): void;
      };
      multiplayer?: unknown;
    };
  }
}
