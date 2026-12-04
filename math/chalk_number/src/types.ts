export type CardKind = 'number' | 'operator';
export type OperatorType = '+' | '-' | '×' | '÷' | 'concat';

export interface Card {
  id: string;
  kind: CardKind;
  value: number;
  operator?: OperatorType;
  label: string;
  subLabel: string;
}

export type PropertyCategory = 'geometry' | 'divisor' | 'digit' | 'sequence';
export type PropertyRarity = '普通' | '进阶' | '稀有' | '传说';

export type PropertyId =
  | 'prime'
  | 'semiprime'
  | 'hypotenuse'
  | 'pythagoreanPrime'
  | 'centeredHex'
  | 'pentagonal'
  | 'hexagonal'
  | 'centeredSquare'
  | 'squareTriangular'
  | 'triangular'
  | 'square'
  | 'cube'
  | 'perfect'
  | 'highlyComposite'
  | 'amicable'
  | 'palindrome'
  | 'palindromicPrime'
  | 'emirp'
  | 'automorphic'
  | 'kaprekar'
  | 'kaprekarConst'
  | 'factorion'
  | 'vampire'
  | 'smith'
  | 'keith'
  | 'cyclic'
  | 'harshad'
  | 'happy'
  | 'narcissistic'
  | 'twinPrime'
  | 'factorial'
  | 'catalan'
  | 'mersennePrime'
  | 'fermatPrime'
  | 'fibonacci'
  | 'powerOf2'
  | 'taxicab';

export interface PropertyDef {
  id: PropertyId;
  name: string;
  category: PropertyCategory;
  rarity: PropertyRarity;
  baseBonus: number;
  multBonus: number;
  color: string;
  rule: string;
  examples: string;
}

export interface ModuleDef {
  id: string;
  name: string;
  rarity: '普通' | '稀有';
  cost: number;
  description: string;
  shortTag: string;
  accent: string;
}

export interface SecondaryShieldCond {
  type: 'minValue' | 'minProps' | 'mod2';
  threshold?: number;
  modBase?: number;
  modTarget?: number;
  label: string;
}

export type EnemyDefenseType =
  | 'composite_barrier'
  | 'prime_barrier'
  | 'parity_odd'
  | 'parity_even'
  | 'trait_trial'
  | 'value_barrier'
  | 'congruence_regen';

export interface EnemyDefenseState {
  type: EnemyDefenseType;
  name: string;
  shortDesc: string;
  threshold?: number;
  blockFactor?: number;
  regenPct?: number;
  accent: string;
}

export interface EnemyDef {
  round: number;
  name: string;
  tag: string;
  maxHp: number;
  modBase: number;
  modTarget: number;
  secondCond?: SecondaryShieldCond;
  defenses: EnemyDefenseState[];
  staticDefenses?: EnemyDefenseState[];
  defenseCycle?: EnemyDefenseState[];
  defenseCycleIndex?: number;
  rewardCoins: number;
  sigilType: 'triangle' | 'pentagon' | 'square' | 'spiral' | 'nonagon' | 'matrix';
  isBoss?: boolean;
}

export interface EvalResult {
  valid: boolean;
  value: number | null;
  expression: string;
  usedConcat: boolean;
  concatCount: number;
  errorHint: string;
}

export interface BreakdownStep {
  label: string;
  detail: string;
  color: string;
  baseDelta: number;
  multDelta: number;
  multFactor?: number;
  isShieldBreak?: boolean;
  isDefenseBreak?: boolean;
  isDefenseBlock?: boolean;
}

export interface DefenseEvalResult {
  state: EnemyDefenseState;
  countered: boolean;
  damageFactor: number;
  statusText: string;
  triggersRegen: boolean;
  regenAmount: number;
}

export interface AttackBreakdown {
  craftedValue: number;
  expression: string;
  properties: PropertyDef[];
  droppedProperties: PropertyDef[];
  resonateLimited: boolean;
  congruenceExact: boolean;
  congruenceNear: boolean;
  secondCondMet: boolean;
  dualShieldBroken: boolean;
  steps: BreakdownStep[];
  finalBase: number;
  preShieldMult: number;
  shieldFactor: number;
  finalMult: number;
  defenseResults: DefenseEvalResult[];
  defenseFactor: number;
  defenseBrokenCount: number;
  defenseBlockedCount: number;
  regenTriggered: boolean;
  regenAmount: number;
  totalDamage: number;
  bonusCoins: number;
}

export type GamePhase = 'title' | 'playing' | 'resolving' | 'shop' | 'victory' | 'gameover';

export interface GameStateSnapshot {
  screen: 'title' | 'playing' | 'gameover';
  phase: GamePhase;
  score: number;
  lives: number;
  round: number;
  totalRounds: number;
  hp: number;
  maxHp: number;
  coins: number;
  combo: number;
  enemyDefenses: string[];
  player: {
    handCount: number;
    selectedCount: number;
    craftedValue: number | null;
    moduleCount: number;
    discardsLeft: number;
    deckCount: number;
  };
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  selectCardIndex(index: number): void;
  playSelected(): void;
  discardSelected(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
    pillowfort?: {
      storage?: {
        get<T = unknown>(key: string, defaultValue?: T): Promise<T | null>;
        set<T>(key: string, value: T): Promise<T>;
        delete(key: string): Promise<void>;
        onAutoSave?(
          cb: (reason: string) => Record<string, unknown> | void,
          options?: { intervalMs?: number }
        ): () => void;
      };
      gamepad?: {
        setControls(controls: unknown): void;
      };
    };
  }
}
