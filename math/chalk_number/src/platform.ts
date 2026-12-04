import { Card, EnemyDef, ModuleDef } from './types';

const memFallback = new Map<string, unknown>();

export interface LifetimeRecords {
  highScore: number;
  bestRound: number;
  discoveredProps: string[];
}

export interface SavedRunProgress {
  version: number;
  savedAt: number;
  phase: 'playing' | 'shop';
  round: number;
  score: number;
  coins: number;
  combo: number;
  overclockLevel: number;
  bestSingleHit: number;
  enemy: EnemyDef;
  enemyHp: number;
  deck: Card[];
  discardPile: Card[];
  hand: Card[];
  playsLeft: number;
  discardsLeft: number;
  modules: ModuleDef[];
  shopOffers: (ModuleDef & { sold?: boolean })[];
}

const RUN_PROGRESS_KEY = 'run_progress';

const DEFAULT_RECORDS: LifetimeRecords = {
  highScore: 0,
  bestRound: 1,
  discoveredProps: [],
};

export async function storageGet<T>(key: string, fallback: T): Promise<T> {
  try {
    const pf = window.pillowfort?.storage;
    if (pf) {
      const val = await Promise.race([
        pf.get<T>(key, fallback),
        new Promise<T>((resolve) => setTimeout(() => resolve(fallback), 350)),
      ]);
      return val ?? fallback;
    }
  } catch {
    // ignore
  }
  try {
    const raw = window.localStorage.getItem(`cc_${key}`);
    if (raw !== null) return JSON.parse(raw) as T;
  } catch {
    // sandboxed iframe localStorage throws SecurityError
  }
  return memFallback.has(key) ? (memFallback.get(key) as T) : fallback;
}

export async function storageSet<T>(key: string, value: T): Promise<void> {
  memFallback.set(key, value);
  try {
    const pf = window.pillowfort?.storage;
    if (pf) {
      await pf.set(key, value);
      return;
    }
  } catch {
    // ignore
  }
  try {
    window.localStorage.setItem(`cc_${key}`, JSON.stringify(value));
  } catch {
    // ignore
  }
}

export async function loadRecords(): Promise<LifetimeRecords> {
  const highScore = await storageGet<number>('high_score', 0);
  const bestRound = await storageGet<number>('best_round', 1);
  const discoveredProps = await storageGet<string[]>('discovered_props', []);
  return {
    highScore: Number.isFinite(highScore) ? highScore : DEFAULT_RECORDS.highScore,
    bestRound: Number.isFinite(bestRound) ? bestRound : DEFAULT_RECORDS.bestRound,
    discoveredProps: Array.isArray(discoveredProps) ? discoveredProps : [],
  };
}

export async function saveRecords(records: LifetimeRecords): Promise<void> {
  await Promise.all([
    storageSet('high_score', records.highScore),
    storageSet('best_round', records.bestRound),
    storageSet('discovered_props', records.discoveredProps),
  ]);
}

function isValidSavedProgress(data: unknown): data is SavedRunProgress {
  if (!data || typeof data !== 'object') return false;
  const p = data as Partial<SavedRunProgress>;
  return (
    p.version === 1 &&
    (p.phase === 'playing' || p.phase === 'shop') &&
    typeof p.round === 'number' &&
    Number.isFinite(p.round) &&
    p.round >= 1 &&
    typeof p.score === 'number' &&
    typeof p.coins === 'number' &&
    typeof p.enemyHp === 'number' &&
    Boolean(p.enemy && typeof p.enemy === 'object' && typeof p.enemy.maxHp === 'number') &&
    Array.isArray(p.deck) &&
    Array.isArray(p.discardPile) &&
    Array.isArray(p.hand) &&
    Array.isArray(p.modules)
  );
}

export async function loadRunProgress(): Promise<SavedRunProgress | null> {
  const raw = await storageGet<unknown>(RUN_PROGRESS_KEY, null);
  return isValidSavedProgress(raw) ? raw : null;
}

export async function saveRunProgress(progress: SavedRunProgress): Promise<void> {
  await storageSet(RUN_PROGRESS_KEY, progress);
}

export async function clearRunProgress(): Promise<void> {
  memFallback.delete(RUN_PROGRESS_KEY);
  try {
    const pf = window.pillowfort?.storage;
    if (pf?.delete) {
      await pf.delete(RUN_PROGRESS_KEY);
    }
  } catch {
    // ignore
  }
  try {
    window.localStorage.removeItem(`cc_${RUN_PROGRESS_KEY}`);
  } catch {
    // ignore
  }
}
