import { BlockTemplate, CardOffer, CellCoord } from './types';

export function normalizeCells(cells: CellCoord[]): CellCoord[] {
  let minX = Infinity;
  let minY = Infinity;
  for (const c of cells) {
    if (c.x < minX) minX = c.x;
    if (c.y < minY) minY = c.y;
  }
  return cells
    .map((c) => ({ x: c.x - minX, y: c.y - minY }))
    .sort((a, b) => (a.y !== b.y ? a.y - b.y : a.x - b.x));
}

export function rotateCellsCW(cells: CellCoord[]): CellCoord[] {
  const rotated = cells.map((c) => ({ x: -c.y, y: c.x }));
  return normalizeCells(rotated);
}

function cellsKey(cells: CellCoord[]): string {
  return cells.map((c) => `${c.x},${c.y}`).join(';');
}

export function getUniqueRotations(cells: CellCoord[]): CellCoord[][] {
  const out: CellCoord[][] = [];
  const seen = new Set<string>();
  let cur = normalizeCells(cells);
  for (let i = 0; i < 4; i++) {
    const key = cellsKey(cur);
    if (!seen.has(key)) {
      seen.add(key);
      out.push(cur);
    }
    cur = rotateCellsCW(cur);
  }
  return out;
}

export function getShapeBounds(cells: CellCoord[]): { width: number; height: number } {
  let maxX = 0;
  let maxY = 0;
  for (const c of cells) {
    if (c.x > maxX) maxX = c.x;
    if (c.y > maxY) maxY = c.y;
  }
  return { width: maxX + 1, height: maxY + 1 };
}

export const STANDARD_BLOCKS: BlockTemplate[] = [
  {
    id: 'I4',
    name: 'I型激光条',
    subtitle: '常规 · 4格直条',
    tier: 'standard',
    color: '#00f0ff',
    glow: 'rgba(0, 240, 255, 0.7)',
    cells: [{ x: 0, y: 0 }, { x: 1, y: 0 }, { x: 2, y: 0 }, { x: 3, y: 0 }],
    trait: 'none',
    difficultyStars: 1,
  },
  {
    id: 'O4',
    name: 'O型能量块',
    subtitle: '常规 · 2×2方块',
    tier: 'standard',
    color: '#fbbf24',
    glow: 'rgba(251, 191, 36, 0.7)',
    cells: [{ x: 0, y: 0 }, { x: 1, y: 0 }, { x: 0, y: 1 }, { x: 1, y: 1 }],
    trait: 'none',
    difficultyStars: 1,
  },
  {
    id: 'T4',
    name: 'T型脉冲叉',
    subtitle: '常规 · 4格T型',
    tier: 'standard',
    color: '#d946ef',
    glow: 'rgba(217, 70, 239, 0.7)',
    cells: [{ x: 0, y: 0 }, { x: 1, y: 0 }, { x: 2, y: 0 }, { x: 1, y: 1 }],
    trait: 'none',
    difficultyStars: 1,
  },
  {
    id: 'L4',
    name: 'L型折角',
    subtitle: '常规 · 4格拐角',
    tier: 'standard',
    color: '#fb923c',
    glow: 'rgba(251, 146, 60, 0.7)',
    cells: [{ x: 0, y: 0 }, { x: 0, y: 1 }, { x: 0, y: 2 }, { x: 1, y: 2 }],
    trait: 'none',
    difficultyStars: 1,
  },
  {
    id: 'J4',
    name: 'J型反拐',
    subtitle: '常规 · 4格反角',
    tier: 'standard',
    color: '#3b82f6',
    glow: 'rgba(59, 130, 246, 0.7)',
    cells: [{ x: 1, y: 0 }, { x: 1, y: 1 }, { x: 1, y: 2 }, { x: 0, y: 2 }],
    trait: 'none',
    difficultyStars: 1,
  },
  {
    id: 'S4',
    name: 'S型毒蛇',
    subtitle: '常规 · 易卡阶梯',
    tier: 'standard',
    color: '#4ade80',
    glow: 'rgba(74, 222, 128, 0.7)',
    cells: [{ x: 1, y: 0 }, { x: 2, y: 0 }, { x: 0, y: 1 }, { x: 1, y: 1 }],
    trait: 'none',
    difficultyStars: 1,
  },
  {
    id: 'Z4',
    name: 'Z型闪电',
    subtitle: '常规 · 反阶梯',
    tier: 'standard',
    color: '#ff2a6d',
    glow: 'rgba(255, 42, 109, 0.7)',
    cells: [{ x: 0, y: 0 }, { x: 1, y: 0 }, { x: 1, y: 1 }, { x: 2, y: 1 }],
    trait: 'none',
    difficultyStars: 1,
  },
];

export const TRICKY_BLOCKS: BlockTemplate[] = [
  {
    id: 'U5',
    name: 'U型凹槽',
    subtitle: '棘手 · 5格制造深坑',
    tier: 'tricky',
    color: '#a855f7',
    glow: 'rgba(168, 85, 247, 0.75)',
    cells: [{ x: 0, y: 0 }, { x: 2, y: 0 }, { x: 0, y: 1 }, { x: 1, y: 1 }, { x: 2, y: 1 }],
    trait: 'none',
    difficultyStars: 2,
  },
  {
    id: 'W5',
    name: 'W型锯齿',
    subtitle: '棘手 · 5格双阶梯',
    tier: 'tricky',
    color: '#c084fc',
    glow: 'rgba(192, 132, 252, 0.75)',
    cells: [{ x: 0, y: 0 }, { x: 0, y: 1 }, { x: 1, y: 1 }, { x: 1, y: 2 }, { x: 2, y: 2 }],
    trait: 'none',
    difficultyStars: 2,
  },
  {
    id: 'X5',
    name: 'X型十字星',
    subtitle: '棘手 · 5格必留空洞',
    tier: 'tricky',
    color: '#e879f9',
    glow: 'rgba(232, 121, 249, 0.8)',
    cells: [{ x: 1, y: 0 }, { x: 0, y: 1 }, { x: 1, y: 1 }, { x: 2, y: 1 }, { x: 1, y: 2 }],
    trait: 'none',
    difficultyStars: 2,
  },
  {
    id: 'F5',
    name: 'F型异爪',
    subtitle: '棘手 · 不对称5格',
    tier: 'tricky',
    color: '#38bdf8',
    glow: 'rgba(56, 189, 248, 0.75)',
    cells: [{ x: 1, y: 0 }, { x: 2, y: 0 }, { x: 0, y: 1 }, { x: 1, y: 1 }, { x: 1, y: 2 }],
    trait: 'none',
    difficultyStars: 2,
  },
  {
    id: 'N5',
    name: 'N型长蛇',
    subtitle: '棘手 · 5格扭曲链',
    tier: 'tricky',
    color: '#34d399',
    glow: 'rgba(52, 211, 153, 0.75)',
    cells: [{ x: 0, y: 0 }, { x: 0, y: 1 }, { x: 1, y: 1 }, { x: 1, y: 2 }, { x: 1, y: 3 }],
    trait: 'none',
    difficultyStars: 2,
  },
  {
    id: 'P5',
    name: 'P型重锤',
    subtitle: '棘手 · 5格厚实堆',
    tier: 'tricky',
    color: '#f472b6',
    glow: 'rgba(244, 114, 182, 0.75)',
    cells: [{ x: 0, y: 0 }, { x: 1, y: 0 }, { x: 0, y: 1 }, { x: 1, y: 1 }, { x: 0, y: 2 }],
    trait: 'none',
    difficultyStars: 2,
  },
];

export const CURSED_BLOCKS: BlockTemplate[] = [
  {
    id: 'DIAG4',
    name: '斜角碎裂块',
    subtitle: '极难 · 对角断裂必留洞',
    tier: 'cursed',
    color: '#ff2a6d',
    glow: 'rgba(255, 42, 109, 0.9)',
    cells: [{ x: 0, y: 0 }, { x: 1, y: 1 }, { x: 2, y: 0 }, { x: 1, y: 2 }],
    trait: 'split',
    cooldownTurns: 2,
    difficultyStars: 3,
  },
  {
    id: 'HBEAM6',
    name: '巨型工字梁',
    subtitle: '极难 · 7格巨型H梁',
    tier: 'cursed',
    color: '#f59e0b',
    glow: 'rgba(245, 158, 11, 0.85)',
    cells: [
      { x: 0, y: 0 }, { x: 2, y: 0 },
      { x: 0, y: 1 }, { x: 1, y: 1 }, { x: 2, y: 1 },
      { x: 0, y: 2 }, { x: 2, y: 2 },
    ],
    trait: 'wide',
    cooldownTurns: 3,
    difficultyStars: 3,
  },
  {
    id: 'STONE_Z',
    name: '石化重块',
    subtitle: '诅咒 · 需消2次才碎',
    tier: 'cursed',
    color: '#94a3b8',
    glow: 'rgba(226, 232, 240, 0.75)',
    cells: [{ x: 0, y: 0 }, { x: 1, y: 0 }, { x: 1, y: 1 }, { x: 2, y: 1 }, { x: 2, y: 2 }],
    trait: 'armored',
    cooldownTurns: 2,
    difficultyStars: 3,
  },
  {
    id: 'FROST_T',
    name: '冰霜锁链块',
    subtitle: '诅咒 · 冻结该行3回合',
    tier: 'cursed',
    color: '#7dd3fc',
    glow: 'rgba(125, 211, 252, 0.9)',
    cells: [{ x: 0, y: 0 }, { x: 1, y: 0 }, { x: 2, y: 0 }, { x: 1, y: 1 }, { x: 1, y: 2 }],
    trait: 'frost',
    cooldownTurns: 2,
    difficultyStars: 3,
  },
  {
    id: 'SPLIT_TWIN',
    name: '裂隙双子',
    subtitle: '极难 · 隔空双体',
    tier: 'cursed',
    color: '#fb7185',
    glow: 'rgba(251, 113, 133, 0.85)',
    cells: [{ x: 0, y: 0 }, { x: 0, y: 1 }, { x: 2, y: 0 }, { x: 2, y: 1 }],
    trait: 'split',
    cooldownTurns: 2,
    difficultyStars: 3,
  },
];

function pickRandom<T>(arr: T[], excludeIds: Set<string>): T {
  const candidates = arr.filter((item: any) => !excludeIds.has(item.id));
  const pool = candidates.length > 0 ? candidates : arr;
  return pool[Math.floor(Math.random() * pool.length)];
}

export function dealHand(
  levelId: number,
  mutationActive: boolean,
  cooldowns: Map<string, number>
): CardOffer[] {
  const usedIds = new Set<string>();
  const offers: CardOffer[] = [];

  // Slot 1: Standard (or Tricky if mutationActive)
  const slot1Pool = mutationActive ? TRICKY_BLOCKS : STANDARD_BLOCKS;
  const t1 = pickRandom(slot1Pool, usedIds);
  usedIds.add(t1.id);

  // Slot 2: Tricky (small chance of Standard on Level 1 when not mutated)
  const slot2Pool =
    !mutationActive && levelId === 1 && Math.random() < 0.25 ? STANDARD_BLOCKS : TRICKY_BLOCKS;
  const t2 = pickRandom(slot2Pool, usedIds);
  usedIds.add(t2.id);

  // Slot 3: Cursed or Tricky (higher cursed odds on mutation round or higher levels)
  const cursedChance = mutationActive ? 0.85 : Math.min(0.7, 0.35 + levelId * 0.05);
  const availableCursed = CURSED_BLOCKS.filter((b) => (cooldowns.get(b.id) ?? 0) === 0);
  const slot3Pool =
    Math.random() < cursedChance && availableCursed.length > 0 ? availableCursed : TRICKY_BLOCKS;
  const t3 = pickRandom(slot3Pool, usedIds);
  usedIds.add(t3.id);

  const chosen = [t1, t2, t3];
  // Shuffle order so cards feel varied
  for (let i = chosen.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [chosen[i], chosen[j]] = [chosen[j], chosen[i]];
  }

  for (const tpl of chosen) {
    const rots = getUniqueRotations(tpl.cells);
    const rotatedCells = rots[Math.floor(Math.random() * rots.length)];
    offers.push({
      template: tpl,
      rotatedCells,
      cooldownLeft: cooldowns.get(tpl.id) ?? 0,
    });
  }

  return offers;
}

export function dealReplacementCard(
  levelId: number,
  mutationActive: boolean,
  cooldowns: Map<string, number>,
  excludeIds: Set<string>
): CardOffer {
  const availableCursed = CURSED_BLOCKS.filter((b) => (cooldowns.get(b.id) ?? 0) === 0);
  const roll = Math.random();
  let pool: BlockTemplate[];
  if (mutationActive) {
    pool = roll < 0.45 && availableCursed.length > 0 ? availableCursed : TRICKY_BLOCKS;
  } else {
    const cursedProb = Math.min(0.32, 0.14 + levelId * 0.03);
    if (roll < cursedProb && availableCursed.length > 0) {
      pool = availableCursed;
    } else if (roll < 0.72) {
      pool = TRICKY_BLOCKS;
    } else {
      pool = STANDARD_BLOCKS;
    }
  }
  const tpl = pickRandom(pool, excludeIds);
  const rots = getUniqueRotations(tpl.cells);
  const rotatedCells = rots[Math.floor(Math.random() * rots.length)];
  return {
    template: tpl,
    rotatedCells,
    cooldownLeft: cooldowns.get(tpl.id) ?? 0,
  };
}

export function isShapeConnected(cells: CellCoord[]): boolean {
  if (cells.length === 0) return false;
  const key = (c: CellCoord) => `${c.x},${c.y}`;
  const set = new Set(cells.map(key));
  const visited = new Set<string>();
  const queue: CellCoord[] = [cells[0]];
  visited.add(key(cells[0]));

  while (queue.length > 0) {
    const cur = queue.shift()!;
    const neighbors = [
      { x: cur.x + 1, y: cur.y },
      { x: cur.x - 1, y: cur.y },
      { x: cur.x, y: cur.y + 1 },
      { x: cur.x, y: cur.y - 1 },
    ];
    for (const n of neighbors) {
      const k = key(n);
      if (set.has(k) && !visited.has(k)) {
        visited.add(k);
        queue.push(n);
      }
    }
  }
  return visited.size === cells.length;
}
