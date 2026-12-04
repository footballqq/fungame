import { BoardCell, COLS, CellCoord, LevelConfig, ROWS } from './types';
import { getShapeBounds } from './blocks';

export interface AIPlacement {
  rotIndex: number;
  x: number;
  landingY: number;
  score: number;
  causesTopOut: boolean;
}

export interface BoardStats {
  aggregateHeight: number;
  maxHeight: number;
  holes: number;
  bumpiness: number;
  rowTransitions: number;
  colTransitions: number;
  wells: number;
}

export function createEmptyBoard(): BoardCell[][] {
  const board: BoardCell[][] = [];
  for (let r = 0; r < ROWS; r++) {
    const row: BoardCell[] = [];
    for (let c = 0; c < COLS; c++) {
      row.push({ filled: false, color: '', glow: '', hp: 0, frozenTurns: 0 });
    }
    board.push(row);
  }
  return board;
}

export function cloneBoard(board: BoardCell[][]): BoardCell[][] {
  return board.map((row) => row.map((cell) => ({ ...cell })));
}

export function canPlace(board: BoardCell[][], cells: CellCoord[], x: number, y: number): boolean {
  for (const c of cells) {
    const gx = x + c.x;
    const gy = y + c.y;
    if (gx < 0 || gx >= COLS || gy >= ROWS) return false;
    if (gy >= 0 && board[gy][gx].filled) return false;
  }
  return true;
}

export function findLandingY(board: BoardCell[][], cells: CellCoord[], x: number, startY = -4): number | null {
  if (!canPlace(board, cells, x, startY)) return null;
  let y = startY;
  while (canPlace(board, cells, x, y + 1)) {
    y++;
  }
  return y;
}

export function getBoardStats(board: BoardCell[][]): BoardStats {
  const colHeights = new Array<number>(COLS).fill(0);
  let holes = 0;
  let colTransitions = 0;
  let rowTransitions = 0;

  for (let c = 0; c < COLS; c++) {
    let foundTop = false;
    let prevFilled = true; // top ceiling or bottom floor check below
    prevFilled = false;
    for (let r = 0; r < ROWS; r++) {
      const filled = board[r][c].filled;
      if (filled && !foundTop) {
        foundTop = true;
        colHeights[c] = ROWS - r;
      } else if (!filled && foundTop) {
        holes++;
      }
      if (r > 0 && filled !== prevFilled) {
        colTransitions++;
      }
      prevFilled = filled;
    }
    if (!prevFilled) colTransitions++;
  }

  for (let r = 0; r < ROWS; r++) {
    let prev = true; // left wall is solid
    for (let c = 0; c < COLS; c++) {
      const cur = board[r][c].filled;
      if (cur !== prev) rowTransitions++;
      prev = cur;
    }
    if (!prev) rowTransitions++; // right wall is solid
  }

  let aggregateHeight = 0;
  let maxHeight = 0;
  let bumpiness = 0;
  let wells = 0;

  for (let c = 0; c < COLS; c++) {
    const h = colHeights[c];
    aggregateHeight += h;
    if (h > maxHeight) maxHeight = h;
    if (c > 0) bumpiness += Math.abs(h - colHeights[c - 1]);

    const leftH = c === 0 ? ROWS : colHeights[c - 1];
    const rightH = c === COLS - 1 ? ROWS : colHeights[c + 1];
    const minSide = Math.min(leftH, rightH);
    if (minSide > h) {
      const depth = minSide - h;
      wells += (depth * (depth + 1)) / 2;
    }
  }

  return {
    aggregateHeight,
    maxHeight,
    holes,
    bumpiness,
    rowTransitions,
    colTransitions,
    wells,
  };
}

function simulateLockAndClear(
  board: BoardCell[][],
  cells: CellCoord[],
  x: number,
  landingY: number
): { nextBoard: BoardCell[][]; linesCleared: number; topOut: boolean } {
  const sim = cloneBoard(board);
  let topOut = false;

  for (const c of cells) {
    const gx = x + c.x;
    const gy = landingY + c.y;
    if (gy < 0) {
      topOut = true;
    } else if (gy < ROWS && gx >= 0 && gx < COLS) {
      sim[gy][gx] = { filled: true, color: '#fff', glow: '', hp: 1, frozenTurns: 0 };
    }
  }

  let linesCleared = 0;
  for (let r = ROWS - 1; r >= 0; r--) {
    const row = sim[r];
    const isFull = row.every((cell) => cell.filled);
    const hasFrozen = row.some((cell) => cell.frozenTurns > 0);
    if (isFull && !hasFrozen) {
      // Check armored cells
      const hasArmored = row.some((cell) => cell.hp > 1);
      if (hasArmored) {
        for (const cell of row) {
          if (cell.hp > 1) cell.hp = 1;
        }
      } else {
        sim.splice(r, 1);
        sim.unshift(
          Array.from({ length: COLS }, () => ({
            filled: false,
            color: '',
            glow: '',
            hp: 0,
            frozenTurns: 0,
          }))
        );
        linesCleared++;
        r++;
      }
    }
  }

  // Any block remaining at or above row 0 (across the red danger line) counts as top-out
  if (!topOut && sim[0].some((cell) => cell.filled)) {
    topOut = true;
  }

  return { nextBoard: sim, linesCleared, topOut };
}

function isHorizontallyReachable(
  board: BoardCell[][],
  cells: CellCoord[],
  spawnX: number,
  targetX: number
): boolean {
  const step = targetX >= spawnX ? 1 : -1;
  // Check sliding around row -1 / 0 (above/at top edge)
  for (let x = spawnX; x !== targetX + step; x += step) {
    if (!canPlace(board, cells, x, 0) && !canPlace(board, cells, x, -1)) {
      return false;
    }
  }
  return true;
}

export function evaluateBestPlacement(
  board: BoardCell[][],
  rotations: CellCoord[][],
  level: LevelConfig,
  fogActive: boolean
): AIPlacement {
  const candidates: AIPlacement[] = [];
  const currentStats = getBoardStats(board);
  const emergencyMode =
    (level.aiTier === 'master' || level.aiTier === 'singularity') && currentStats.maxHeight >= 16;
  const panicMode =
    (level.aiTier === 'rookie' || level.aiTier === 'tactical' || level.aiTier === 'tactical_plus') &&
    currentStats.maxHeight >= 13;

  const totalNoise = level.evalNoise + (fogActive ? 6.5 : 0) + (panicMode ? 0.9 : 0);
  const effectiveMistakeChance = Math.min(0.75, level.mistakeChance + (panicMode ? 0.14 : 0));

  for (let rotIndex = 0; rotIndex < rotations.length; rotIndex++) {
    const cells = rotations[rotIndex];
    const bounds = getShapeBounds(cells);
    const spawnX = Math.floor((COLS - bounds.width) / 2);

    for (let x = 0; x <= COLS - bounds.width; x++) {
      // Check if piece can enter or slide near top
      const reachable = isHorizontallyReachable(board, cells, spawnX, x);
      const landingY = findLandingY(board, cells, x, -4);
      if (landingY === null) continue;

      const { nextBoard, linesCleared, topOut } = simulateLockAndClear(board, cells, x, landingY);
      const stats = getBoardStats(nextBoard);
      const w = level.weights;

      let score =
        w.height * stats.aggregateHeight +
        w.maxHeight * (emergencyMode ? stats.maxHeight * 1.35 : stats.maxHeight) +
        w.holes * stats.holes +
        w.bumpiness * stats.bumpiness +
        w.lines * (linesCleared * linesCleared * 0.55 + linesCleared * (emergencyMode ? 1.4 : 1.0)) +
        w.rowTrans * stats.rowTransitions +
        w.colTrans * stats.colTransitions +
        w.wells * stats.wells;

      if (topOut) score -= 10000;
      if (!reachable) score -= 500;
      if (totalNoise > 0) {
        score += (Math.random() - 0.5) * 2 * totalNoise;
      }

      candidates.push({
        rotIndex,
        x,
        landingY,
        score,
        causesTopOut: topOut,
      });
    }
  }

  if (candidates.length === 0) {
    return {
      rotIndex: 0,
      x: 3,
      landingY: -1,
      score: -99999,
      causesTopOut: true,
    };
  }

  candidates.sort((a, b) => b.score - a.score);

  // Mistake roll: pick a genuinely suboptimal placement from top spread
  const nonTopOut = candidates.filter((c) => !c.causesTopOut);
  if (nonTopOut.length > 1 && Math.random() < effectiveMistakeChance) {
    const maxPick = Math.min(nonTopOut.length - 1, Math.max(2, level.mistakeSpread));
    const minPick = maxPick >= 5 ? 2 : 1;
    const pickIdx = minPick + Math.floor(Math.random() * (maxPick - minPick + 1));
    return nonTopOut[Math.min(pickIdx, nonTopOut.length - 1)];
  }

  return candidates[0];
}
