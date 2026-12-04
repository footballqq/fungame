export const COLS = 10;
export const ROWS = 20;

export type ScreenState = 'title' | 'playing' | 'gameover';
export type BlockTier = 'standard' | 'tricky' | 'cursed' | 'custom';
export type AITier = 'rookie' | 'tactical' | 'tactical_plus' | 'pro' | 'master' | 'singularity';

export type SpecialTrait = 'none' | 'armored' | 'frost' | 'split' | 'wide';

export interface CellCoord {
  x: number;
  y: number;
}

export interface BlockTemplate {
  id: string;
  name: string;
  subtitle: string;
  tier: BlockTier;
  color: string;
  glow: string;
  cells: CellCoord[];
  trait: SpecialTrait;
  cooldownTurns?: number;
  difficultyStars: 1 | 2 | 3;
}

export interface CardOffer {
  template: BlockTemplate;
  rotatedCells: CellCoord[];
  cooldownLeft: number;
}

export interface BoardCell {
  filled: boolean;
  color: string;
  glow: string;
  hp: number; // 1 normal, 2 armored (stone)
  frozenTurns: number; // >0 cannot clear row until thawed
  isGarbage?: boolean;
}

export type EventType =
  | 'gravity_surge'
  | 'rising_garbage'
  | 'frost_lock'
  | 'mutation_round'
  | 'fog_glitch'
  | 'magnetic_drift';

export interface ActiveEvent {
  type: EventType;
  name: string;
  description: string;
  turnsLeft: number;
}

export interface LevelConfig {
  id: number;
  name: string;
  aiName: string;
  aiTier: AITier;
  aiLabel: string;
  description: string;
  turnLimit: number;
  presetGarbageRows: number;
  eventInterval: number;
  mistakeChance: number; // probability of picking suboptimal placement
  evalNoise: number; // evaluation noise added to placement scores (higher = weaker AI)
  mistakeSpread: number; // max rank among suboptimal candidates when mistake triggers
  thinkSeconds: number;
  stepInterval: number; // seconds per horizontal/rotate step
  dropSpeed: number; // rows per second during drop
  weights: {
    height: number;
    maxHeight: number;
    holes: number;
    bumpiness: number;
    lines: number;
    rowTrans: number;
    colTrans: number;
    wells: number;
  };
}

export interface ActivePiece {
  template: BlockTemplate;
  rotIndex: number;
  rotations: CellCoord[][];
  x: number;
  y: number; // float row during smooth fall
  targetX: number;
  targetRot: number;
  targetY: number;
  phase: 'thinking' | 'aligning' | 'dropping';
  thinkTimer: number;
  stepTimer: number;
  driftApplied: boolean;
  trail: { x: number; y: number; alpha: number }[];
}

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  life: number;
  maxLife: number;
}

export interface Shockwave {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  color: string;
  life: number;
  maxLife: number;
}

export interface FloatingPopup {
  x: number;
  y: number;
  text: string;
  color: string;
  life: number;
  maxLife: number;
}

export interface LeaderboardEntry {
  id: string;
  initials: string; // 3-character arcade handle e.g. NEO, KAI
  score: number;
  timeSeconds: number; // completion/run duration in seconds
  stage: number; // highest stage cleared/reached (1..12)
  clearedStage?: boolean; // true if stage was won
  clearedAll: boolean; // true if cleared final stage
  isPlayer?: boolean;
  createdAt: number;
}

export interface SaveData {
  schemaVersion: number;
  highScore: number;
  bestTimeSeconds: number | null;
  unlockedLevel: number;
  muted: boolean;
  lastInitials: string;
  leaderboard: LeaderboardEntry[];
}

export interface GameHandle {
  state: {
    screen: ScreenState;
    outcome: 'none' | 'victory' | 'defeat';
    score: number;
    highScore: number;
    bestTimeSeconds: number | null;
    runTimeSeconds: number;
    stageTimeSeconds: number;
    level: number;
    lives: number;
    turnsUsed: number;
    turnLimit: number;
    linesCleared: number;
    stackHeightPct: number;
    holes: number;
    paused: boolean;
    activeEvent: string | null;
    player: {
      energy: number;
      cardsCount: number;
      hoardCount: number;
    };
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  selectCard(index: number): boolean;
  hoardCard(index: number): boolean;
  useHoard(slotIndex: number): boolean;
}

declare global {
  interface Window {
    game?: GameHandle;
    pillowfort?: {
      storage?: {
        get<T = unknown>(key: string, defaultValue?: T): Promise<T | null>;
        set<T>(key: string, value: T): Promise<T>;
        delete(key: string): Promise<void>;
        onAutoSave?: (
          cb: (reason: string) => Record<string, unknown> | void,
          opts?: { intervalMs?: number }
        ) => () => void;
      };
      gamepad?: {
        setControls(controls: unknown): void;
      };
    };
  }
}
