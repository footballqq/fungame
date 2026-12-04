import { LEVELS } from './levels';
import { LeaderboardEntry, SaveData } from './types';

const STORAGE_KEY = 'reverse_tetris_save_v1';
const LEADERBOARD_KEY = 'reverse_tetris_leaderboard_v1';
const memoryStore = new Map<string, unknown>();

export const DEFAULT_LEADERBOARD: LeaderboardEntry[] = [
  {
    id: 'rival-neo',
    initials: 'NEO',
    score: 26400,
    timeSeconds: 342.8,
    stage: 12,
    clearedStage: true,
    clearedAll: true,
    isPlayer: false,
    createdAt: 1700000001000,
  },
  {
    id: 'rival-vex',
    initials: 'VEX',
    score: 21800,
    timeSeconds: 318.5,
    stage: 11,
    clearedStage: true,
    clearedAll: false,
    isPlayer: false,
    createdAt: 1700000002000,
  },
  {
    id: 'rival-kai',
    initials: 'KAI',
    score: 16900,
    timeSeconds: 264.3,
    stage: 9,
    clearedStage: true,
    clearedAll: false,
    isPlayer: false,
    createdAt: 1700000003000,
  },
  {
    id: 'rival-zyn',
    initials: 'ZYN',
    score: 12450,
    timeSeconds: 205.8,
    stage: 7,
    clearedStage: true,
    clearedAll: false,
    isPlayer: false,
    createdAt: 1700000004000,
  },
  {
    id: 'rival-rex',
    initials: 'REX',
    score: 8600,
    timeSeconds: 148.4,
    stage: 5,
    clearedStage: true,
    clearedAll: false,
    isPlayer: false,
    createdAt: 1700000005000,
  },
  {
    id: 'rival-arc',
    initials: 'ARC',
    score: 5250,
    timeSeconds: 92.2,
    stage: 3,
    clearedStage: true,
    clearedAll: false,
    isPlayer: false,
    createdAt: 1700000006000,
  },
  {
    id: 'rival-pix',
    initials: 'PIX',
    score: 2600,
    timeSeconds: 48.5,
    stage: 1,
    clearedStage: true,
    clearedAll: false,
    isPlayer: false,
    createdAt: 1700000007000,
  },
];

const DEFAULT_SAVE: SaveData = {
  schemaVersion: 2,
  highScore: 0,
  bestTimeSeconds: null,
  unlockedLevel: 1,
  muted: false,
  lastInitials: 'ACE',
  leaderboard: DEFAULT_LEADERBOARD.map((e) => ({ ...e })),
};

export function sanitizeInitials(raw: unknown): string {
  if (typeof raw !== 'string') return 'ACE';
  const cleaned = raw.toUpperCase().replace(/[^A-Z0-9]/g, '');
  if (cleaned.length === 0) return 'ACE';
  return (cleaned + 'AAA').slice(0, 3);
}

function sanitizeLeaderboardEntry(raw: unknown, idx: number): LeaderboardEntry | null {
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Partial<LeaderboardEntry>;
  const score = Number.isFinite(obj.score) && (obj.score as number) >= 0 ? Math.floor(obj.score as number) : 0;
  const timeSeconds =
    Number.isFinite(obj.timeSeconds) && (obj.timeSeconds as number) > 0
      ? Math.round((obj.timeSeconds as number) * 10) / 10
      : 60;
  const stage =
    Number.isFinite(obj.stage) && (obj.stage as number) >= 1
      ? Math.min(LEVELS.length, Math.max(1, Math.floor(obj.stage as number)))
      : 1;
  return {
    id: typeof obj.id === 'string' && obj.id ? obj.id : `entry-${idx}-${Date.now()}`,
    initials: sanitizeInitials(obj.initials),
    score,
    timeSeconds,
    stage,
    clearedStage: obj.clearedStage ?? Boolean(obj.clearedAll || !obj.isPlayer),
    clearedAll: Boolean(obj.clearedAll),
    isPlayer: Boolean(obj.isPlayer),
    createdAt: Number.isFinite(obj.createdAt) ? (obj.createdAt as number) : Date.now(),
  };
}

export function sortLeaderboard(entries: LeaderboardEntry[], mode: 'score' | 'time' = 'score'): LeaderboardEntry[] {
  const copy = entries.map((e) => ({ ...e }));
  if (mode === 'time') {
    return copy.sort((a, b) => {
      if (a.clearedAll !== b.clearedAll) return a.clearedAll ? -1 : 1;
      const aCleared = Boolean(a.clearedStage ?? true);
      const bCleared = Boolean(b.clearedStage ?? true);
      if (aCleared !== bCleared) return aCleared ? -1 : 1;
      if (a.stage !== b.stage) return b.stage - a.stage;
      if (a.timeSeconds !== b.timeSeconds) return a.timeSeconds - b.timeSeconds;
      return b.score - a.score;
    });
  }
  return copy.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    return a.timeSeconds - b.timeSeconds;
  });
}

function sanitizeSave(raw: unknown): SaveData {
  if (!raw || typeof raw !== 'object') {
    return {
      ...DEFAULT_SAVE,
      leaderboard: DEFAULT_LEADERBOARD.map((e) => ({ ...e })),
    };
  }
  const obj = raw as Partial<SaveData>;

  let leaderboard: LeaderboardEntry[] = [];
  if (Array.isArray(obj.leaderboard) && obj.leaderboard.length > 0) {
    leaderboard = obj.leaderboard
      .map((item, idx) => sanitizeLeaderboardEntry(item, idx))
      .filter((item): item is LeaderboardEntry => item !== null);
  }
  if (leaderboard.length === 0) {
    leaderboard = DEFAULT_LEADERBOARD.map((e) => ({ ...e }));
  }

  return {
    schemaVersion: 2,
    highScore: Number.isFinite(obj.highScore) && (obj.highScore as number) >= 0 ? (obj.highScore as number) : 0,
    bestTimeSeconds:
      Number.isFinite(obj.bestTimeSeconds) && (obj.bestTimeSeconds as number) > 0
        ? Math.round((obj.bestTimeSeconds as number) * 10) / 10
        : null,
    unlockedLevel:
      Number.isFinite(obj.unlockedLevel) && (obj.unlockedLevel as number) >= 1
        ? Math.min(LEVELS.length, Math.max(1, Math.floor(obj.unlockedLevel as number)))
        : 1,
    muted: Boolean(obj.muted),
    lastInitials: sanitizeInitials(obj.lastInitials),
    leaderboard: sortLeaderboard(leaderboard, 'score').slice(0, 12),
  };
}

export function formatArcadeTime(seconds: number): string {
  const clamped = Math.max(0, seconds);
  const mins = Math.floor(clamped / 60);
  const secs = Math.floor(clamped % 60);
  const tenths = Math.floor((clamped * 10 + 0.0001) % 10);
  const mm = String(mins).padStart(2, '0');
  const ss = String(secs).padStart(2, '0');
  return `${mm}:${ss}.${tenths}`;
}

export async function loadSaveData(): Promise<SaveData> {
  const storage = window.pillowfort?.storage;
  let loadedRaw: unknown = null;

  if (storage) {
    try {
      const timeout = new Promise<null>((resolve) => setTimeout(() => resolve(null), 500));
      loadedRaw = await Promise.race([storage.get(STORAGE_KEY, null), timeout]);
    } catch {
      loadedRaw = null;
    }
  }

  if (!loadedRaw) {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) loadedRaw = JSON.parse(raw);
    } catch {
      // Sandboxed iframe fallback
    }
  }

  // Merge standalone leaderboard key from localStorage if present
  let saved = sanitizeSave(loadedRaw);
  try {
    const lbRaw = window.localStorage.getItem(LEADERBOARD_KEY);
    if (lbRaw) {
      const parsedLb = JSON.parse(lbRaw);
      if (Array.isArray(parsedLb) && parsedLb.length > 0 && !loadedRaw) {
        saved = sanitizeSave({ ...saved, leaderboard: parsedLb });
      }
    }
  } catch {
    // ignore SecurityError
  }

  if (!loadedRaw && memoryStore.has(STORAGE_KEY)) {
    return sanitizeSave(memoryStore.get(STORAGE_KEY));
  }
  return saved;
}

export async function persistSaveData(data: SaveData): Promise<void> {
  const clean = sanitizeSave(data);
  memoryStore.set(STORAGE_KEY, clean);

  // Also persist to localStorage when permitted (wrapped for sandboxed iframes)
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(clean));
    window.localStorage.setItem(LEADERBOARD_KEY, JSON.stringify(clean.leaderboard));
  } catch {
    // ignore SecurityError in iframe
  }

  const storage = window.pillowfort?.storage;
  if (storage) {
    try {
      await storage.set(STORAGE_KEY, clean);
    } catch {
      // ignore IPC errors
    }
  }
}

export function registerAutoSave(getter: () => SaveData): () => void {
  const storage = window.pillowfort?.storage;
  if (storage?.onAutoSave) {
    return storage.onAutoSave(
      () => ({
        [STORAGE_KEY]: sanitizeSave(getter()),
      }),
      { intervalMs: 10000 }
    );
  }
  return () => {};
}

// Hardware gamepad polling helper (edge-triggered)
let prevButtons: boolean[] = [];

export function pollGamepadAction(): { cardIndex?: number; forge?: boolean; confirm?: boolean; mute?: boolean } {
  const pads = navigator.getGamepads ? navigator.getGamepads() : null;
  if (!pads) return {};
  for (let i = 0; i < pads.length; i++) {
    const pad = pads[i];
    if (!pad || !pad.connected) continue;
    const pressed = pad.buttons.map((b) => b.pressed);
    const justPressed = (idx: number) => Boolean(pressed[idx] && !prevButtons[idx]);

    const action: { cardIndex?: number; forge?: boolean; confirm?: boolean; mute?: boolean } = {};
    if (justPressed(2)) action.cardIndex = 0; // X -> Card 1
    else if (justPressed(3)) action.cardIndex = 1; // Y -> Card 2
    else if (justPressed(1)) action.cardIndex = 2; // B -> Card 3
    else if (justPressed(14)) action.cardIndex = 0; // Dpad Left
    else if (justPressed(12)) action.cardIndex = 1; // Dpad Up
    else if (justPressed(15)) action.cardIndex = 2; // Dpad Right
    if (justPressed(0)) action.confirm = true; // A
    if (justPressed(5) || justPressed(4)) action.forge = true; // RB / LB
    if (justPressed(9)) action.mute = true; // Start

    prevButtons = pressed;
    return action;
  }
  return {};
}
