// Thin portable wrapper around window.pillowfort.storage with safe localStorage & memory fallbacks

import type { CareerStats } from './types';

export const CAREER_STATS_KEY = 'tavern_of_truths_stats_v1';

const memoryFallback = new Map<string, string>();

export function createDefaultCareerStats(): CareerStats {
  return {
    schemaVersion: 1,
    gamesPlayed: 0,
    wins: 0,
    totalDamageDealt: 0,
    maxRoundDamage: 0,
    highestRound: 0,
    triplesMerged: 0,
    mentorPicks: {},
    cardPicks: {},
  };
}

function sanitizeCountMap(raw: unknown): Record<string, number> {
  const out: Record<string, number> = {};
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return out;
  for (const [k, v] of Object.entries(raw as Record<string, unknown>)) {
    if (typeof k === 'string' && k.length > 0 && typeof v === 'number' && Number.isFinite(v) && v > 0) {
      out[k] = Math.floor(v);
    }
  }
  return out;
}

function toNonNegInt(val: unknown): number {
  return typeof val === 'number' && Number.isFinite(val) && val > 0 ? Math.floor(val) : 0;
}

export function normalizeCareerStats(raw: unknown): CareerStats {
  const def = createDefaultCareerStats();
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return def;
  const obj = raw as Record<string, unknown>;
  const gamesPlayed = toNonNegInt(obj.gamesPlayed);
  const wins = Math.min(gamesPlayed > 0 ? gamesPlayed : toNonNegInt(obj.wins), toNonNegInt(obj.wins));
  return {
    schemaVersion: 1,
    gamesPlayed,
    wins,
    totalDamageDealt: toNonNegInt(obj.totalDamageDealt),
    maxRoundDamage: toNonNegInt(obj.maxRoundDamage),
    highestRound: toNonNegInt(obj.highestRound),
    triplesMerged: toNonNegInt(obj.triplesMerged),
    mentorPicks: sanitizeCountMap(obj.mentorPicks),
    cardPicks: sanitizeCountMap(obj.cardPicks),
  };
}

export function loadCareerStatsSync(): CareerStats {
  try {
    const rawStr = window.localStorage.getItem(CAREER_STATS_KEY);
    if (rawStr) {
      const parsed: unknown = JSON.parse(rawStr);
      return normalizeCareerStats(parsed);
    }
  } catch {
    // Ignore SecurityError in sandboxed iframes or corrupted JSON
  }
  const mem = memoryFallback.get(CAREER_STATS_KEY);
  if (mem) {
    try {
      return normalizeCareerStats(JSON.parse(mem));
    } catch {
      // Ignore parse error
    }
  }
  return createDefaultCareerStats();
}

export async function loadCareerStatsAsync(): Promise<CareerStats | null> {
  try {
    const pfStorage = window.pillowfort?.storage;
    if (pfStorage?.get) {
      const result = await Promise.race([
        Promise.resolve(pfStorage.get<unknown>(CAREER_STATS_KEY, null)),
        new Promise<null>((resolve) => setTimeout(() => resolve(null), 400)),
      ]);
      if (result !== null && result !== undefined) {
        if (typeof result === 'string') {
          try {
            return normalizeCareerStats(JSON.parse(result));
          } catch {
            return null;
          }
        }
        return normalizeCareerStats(result);
      }
    }
  } catch {
    // Fall through
  }
  return null;
}

export function saveCareerStats(stats: CareerStats): void {
  const normalized = normalizeCareerStats(stats);
  const serialized = JSON.stringify(normalized);
  memoryFallback.set(CAREER_STATS_KEY, serialized);

  try {
    window.localStorage.setItem(CAREER_STATS_KEY, serialized);
  } catch {
    // Sandboxed iframe may block localStorage
  }

  try {
    const pfStorage = window.pillowfort?.storage;
    if (pfStorage?.set) {
      Promise.resolve(pfStorage.set(CAREER_STATS_KEY, normalized)).catch(() => {
        // Ignore quota/sandbox errors
      });
    } else if (pfStorage?.setItem) {
      Promise.resolve(pfStorage.setItem(CAREER_STATS_KEY, serialized)).catch(() => {
        // Ignore quota/sandbox errors
      });
    }
  } catch {
    // Ignore
  }
}

export function registerCareerStatsAutoSave(getStats: () => CareerStats): () => void {
  try {
    const pfStorage = window.pillowfort?.storage;
    if (pfStorage?.onAutoSave) {
      return pfStorage.onAutoSave(
        () => ({ [CAREER_STATS_KEY]: normalizeCareerStats(getStats()) }),
        { intervalMs: 15000 }
      );
    }
  } catch {
    // Ignore
  }
  return () => {};
}

export async function loadSetting(key: string): Promise<string | null> {
  try {
    const pfStorage = window.pillowfort?.storage;
    if (pfStorage?.get) {
      const result = await Promise.race([
        Promise.resolve(pfStorage.get<unknown>(key, null)),
        new Promise<null>((resolve) => setTimeout(() => resolve(null), 300)),
      ]);
      if (result !== null && result !== undefined) {
        return String(result);
      }
    } else if (pfStorage?.getItem) {
      const result = await Promise.race([
        Promise.resolve(pfStorage.getItem(key)),
        new Promise<null>((resolve) => setTimeout(() => resolve(null), 300)),
      ]);
      if (result !== null && result !== undefined) {
        return String(result);
      }
    }
  } catch {
    // Fall through to localStorage / memory
  }

  try {
    const val = window.localStorage.getItem(key);
    if (val !== null) return val;
  } catch {
    // Sandboxed iframe may block localStorage
  }

  return memoryFallback.get(key) ?? null;
}

export function saveSetting(key: string, value: string): void {
  memoryFallback.set(key, value);

  try {
    window.localStorage.setItem(key, value);
  } catch {
    // Sandboxed iframe may block localStorage
  }

  try {
    const pfStorage = window.pillowfort?.storage;
    if (pfStorage?.set) {
      Promise.resolve(pfStorage.set(key, value)).catch(() => {
        // Ignore quota/sandbox errors
      });
    } else if (pfStorage?.setItem) {
      Promise.resolve(pfStorage.setItem(key, value)).catch(() => {
        // Ignore quota/sandbox errors
      });
    }
  } catch {
    // Ignore
  }
}
