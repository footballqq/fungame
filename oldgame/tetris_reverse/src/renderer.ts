import {
  ActiveEvent,
  ActivePiece,
  BoardCell,
  COLS,
  CellCoord,
  FloatingPopup,
  Particle,
  ROWS,
  Shockwave,
} from './types';
import { getShapeBounds } from './blocks';

export interface RenderState {
  board: BoardCell[][];
  activePiece: ActivePiece | null;
  particles: Particle[];
  shockwaves: Shockwave[];
  popups: FloatingPopup[];
  shakeMag: number;
  activeEvent: ActiveEvent | null;
  time: number;
  isTitleDemo: boolean;
  demoBlocks: { x: number; y: number; color: string; cells: CellCoord[]; speed: number }[];
}

export function resizeBoardCanvas(canvas: HTMLCanvasElement): { width: number; height: number; cellSize: number } {
  const rect = canvas.getBoundingClientRect();
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const w = Math.max(160, Math.round(rect.width * dpr));
  const h = Math.max(320, Math.round(rect.height * dpr));
  if (canvas.width !== w || canvas.height !== h) {
    canvas.width = w;
    canvas.height = h;
  }
  return { width: w, height: h, cellSize: w / COLS };
}

function drawNeonBlock(
  ctx: CanvasRenderingContext2D,
  px: number,
  py: number,
  size: number,
  color: string,
  hp = 1,
  frozenTurns = 0,
  alpha = 1
): void {
  const pad = Math.max(1.5, size * 0.065);
  const x = px + pad;
  const y = py + pad;
  const s = size - pad * 2;
  const r = Math.max(3, s * 0.16);

  ctx.save();
  ctx.globalAlpha = alpha;

  // Glow
  ctx.shadowColor = color;
  ctx.shadowBlur = size * 0.35;

  // Base fill
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.roundRect(x, y, s, s, r);
  ctx.fill();

  ctx.shadowBlur = 0;

  // Inner dark depth bevel
  ctx.fillStyle = 'rgba(7, 10, 22, 0.34)';
  ctx.beginPath();
  ctx.roundRect(x + s * 0.14, y + s * 0.14, s * 0.72, s * 0.72, Math.max(2, r * 0.6));
  ctx.fill();

  // Top-left specular highlight
  ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
  ctx.beginPath();
  ctx.roundRect(x + s * 0.1, y + s * 0.08, s * 0.55, s * 0.16, 2);
  ctx.fill();

  // Crisp outer rim
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.6)';
  ctx.lineWidth = Math.max(1, size * 0.045);
  ctx.beginPath();
  ctx.roundRect(x, y, s, s, r);
  ctx.stroke();

  // Armored / Stone indicator
  if (hp > 1) {
    ctx.strokeStyle = '#f8fafc';
    ctx.lineWidth = Math.max(1.5, size * 0.07);
    ctx.beginPath();
    ctx.moveTo(x + s * 0.2, y + s * 0.2);
    ctx.lineTo(x + s * 0.8, y + s * 0.8);
    ctx.moveTo(x + s * 0.8, y + s * 0.2);
    ctx.lineTo(x + s * 0.2, y + s * 0.8);
    ctx.stroke();
  }

  // Frozen crystal overlay
  if (frozenTurns > 0) {
    ctx.fillStyle = 'rgba(186, 230, 253, 0.42)';
    ctx.beginPath();
    ctx.roundRect(x, y, s, s, r);
    ctx.fill();
    ctx.strokeStyle = '#e0f2fe';
    ctx.lineWidth = Math.max(1.5, size * 0.07);
    ctx.stroke();

    ctx.fillStyle = '#082f49';
    ctx.font = `700 ${Math.max(10, Math.round(size * 0.42))}px "SpaceMono", monospace`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(String(frozenTurns), x + s / 2, y + s / 2 + 1);
  }

  ctx.restore();
}

export function renderBoard(canvas: HTMLCanvasElement, state: RenderState): void {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const { width, height, cellSize } = resizeBoardCanvas(canvas);
  ctx.clearRect(0, 0, width, height);

  ctx.save();
  if (state.shakeMag > 0.2) {
    const dx = (Math.random() - 0.5) * state.shakeMag;
    const dy = (Math.random() - 0.5) * state.shakeMag;
    ctx.translate(dx, dy);
  }

  // Deep background gradient
  const bg = ctx.createLinearGradient(0, 0, 0, height);
  bg.addColorStop(0, '#0a0e1d');
  bg.addColorStop(1, '#050710');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, height);

  // Danger zone tint (top 4 rows, with row 0 highlighted as overflow breach zone)
  const dangerPulse = 0.06 + Math.sin(state.time * 4.5) * 0.03;
  ctx.fillStyle = `rgba(255, 42, 109, ${dangerPulse})`;
  ctx.fillRect(0, 0, width, cellSize * 4);
  ctx.fillStyle = `rgba(255, 42, 109, ${0.14 + Math.sin(state.time * 6) * 0.05})`;
  ctx.fillRect(0, 0, width, cellSize);

  // Subtle glowing grid lines
  ctx.strokeStyle = 'rgba(0, 240, 255, 0.085)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let c = 1; c < COLS; c++) {
    const x = Math.round(c * cellSize) + 0.5;
    ctx.moveTo(x, 0);
    ctx.lineTo(x, height);
  }
  for (let r = 1; r < ROWS; r++) {
    const y = Math.round(r * cellSize) + 0.5;
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
  }
  ctx.stroke();

  // Top overflow warning laser line at row 1 boundary (crossing into row 0 = overflow!)
  const dangerLineY = Math.round(cellSize) + 0.5;
  ctx.save();
  ctx.strokeStyle = 'rgba(255, 42, 109, 0.9)';
  ctx.shadowColor = '#ff2a6d';
  ctx.shadowBlur = 8;
  ctx.lineWidth = Math.max(2, cellSize * 0.08);
  ctx.setLineDash([cellSize * 0.38, cellSize * 0.22]);
  ctx.beginPath();
  ctx.moveTo(0, dangerLineY);
  ctx.lineTo(width, dangerLineY);
  ctx.stroke();

  ctx.shadowBlur = 0;
  ctx.fillStyle = 'rgba(255, 168, 195, 0.9)';
  ctx.font = `700 ${Math.max(9, Math.round(cellSize * 0.36))}px "ChakraPetch", "PingFang SC", sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('▲ 爆仓警戒线 · 顶出即赢 ▲', width * 0.5, cellSize * 0.5);
  ctx.restore();

  // Title background demo falling blocks
  if (state.isTitleDemo) {
    for (const db of state.demoBlocks) {
      for (const c of db.cells) {
        drawNeonBlock(
          ctx,
          (db.x + c.x) * cellSize,
          (db.y + c.y) * cellSize,
          cellSize,
          db.color,
          1,
          0,
          0.35
        );
      }
    }
  }

  // Locked board cells
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      const cell = state.board[r][c];
      if (cell.filled) {
        drawNeonBlock(
          ctx,
          c * cellSize,
          r * cellSize,
          cellSize,
          cell.color,
          cell.hp,
          cell.frozenTurns,
          1
        );
      }
    }
  }

  // Active AI piece + ghost target reticle + trail
  if (state.activePiece) {
    const p = state.activePiece;
    const targetCells = p.rotations[p.targetRot];

    // Target ghost wireframe
    if (p.targetY >= -3) {
      ctx.save();
      ctx.strokeStyle = p.template.color;
      ctx.globalAlpha = 0.38;
      ctx.lineWidth = Math.max(1.5, cellSize * 0.06);
      ctx.setLineDash([4, 3]);
      for (const c of targetCells) {
        const gx = (p.targetX + c.x) * cellSize + 3;
        const gy = (p.targetY + c.y) * cellSize + 3;
        if (p.targetY + c.y >= 0) {
          ctx.strokeRect(gx, gy, cellSize - 6, cellSize - 6);
        }
      }
      ctx.restore();
    }

    // Motion trail
    const curCells = p.rotations[p.rotIndex];
    for (const t of p.trail) {
      for (const c of curCells) {
        drawNeonBlock(
          ctx,
          (t.x + c.x) * cellSize,
          (t.y + c.y) * cellSize,
          cellSize,
          p.template.color,
          1,
          0,
          t.alpha * 0.25
        );
      }
    }

    // Active block
    for (const c of curCells) {
      drawNeonBlock(
        ctx,
        (p.x + c.x) * cellSize,
        (p.y + c.y) * cellSize,
        cellSize,
        p.template.color,
        p.template.trait === 'armored' ? 2 : 1,
        0,
        1
      );
    }
  }

  // Fog Glitch event overlay (shrouds middle rows 7..13)
  if (state.activeEvent?.type === 'fog_glitch') {
    const fogTop = 7 * cellSize;
    const fogH = 7 * cellSize;
    const grad = ctx.createLinearGradient(0, fogTop, 0, fogTop + fogH);
    grad.addColorStop(0, 'rgba(15, 23, 42, 0)');
    grad.addColorStop(0.25, 'rgba(139, 92, 246, 0.72)');
    grad.addColorStop(0.5, 'rgba(15, 23, 42, 0.92)');
    grad.addColorStop(0.75, 'rgba(236, 72, 153, 0.7)');
    grad.addColorStop(1, 'rgba(15, 23, 42, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, fogTop, width, fogH);

    // Glitch scan bars
    ctx.fillStyle = 'rgba(0, 240, 255, 0.16)';
    for (let i = 0; i < 4; i++) {
      const sy = fogTop + ((state.time * 90 + i * 55) % fogH);
      ctx.fillRect(0, sy, width, 3);
    }
  }

  // Shockwaves
  for (const sw of state.shockwaves) {
    const alpha = Math.max(0, sw.life / sw.maxLife);
    ctx.save();
    ctx.strokeStyle = sw.color;
    ctx.globalAlpha = alpha * 0.75;
    ctx.lineWidth = Math.max(2, cellSize * 0.1);
    ctx.beginPath();
    ctx.arc(sw.x * cellSize, sw.y * cellSize, sw.radius * cellSize, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  // Particles
  for (const pt of state.particles) {
    const alpha = Math.max(0, pt.life / pt.maxLife);
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = pt.color;
    ctx.shadowColor = pt.color;
    ctx.shadowBlur = 8;
    ctx.fillRect(
      pt.x * cellSize - pt.size * 0.5,
      pt.y * cellSize - pt.size * 0.5,
      pt.size,
      pt.size
    );
    ctx.restore();
  }

  // Floating Popups
  for (const pop of state.popups) {
    const alpha = Math.max(0, Math.min(1, (pop.life / pop.maxLife) * 1.4));
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.font = `700 ${Math.max(14, Math.round(cellSize * 0.62))}px "ChakraPetch", "PingFang SC", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineWidth = 4;
    ctx.strokeStyle = 'rgba(5, 7, 15, 0.9)';
    ctx.strokeText(pop.text, pop.x * cellSize, pop.y * cellSize);
    ctx.fillStyle = pop.color;
    ctx.fillText(pop.text, pop.x * cellSize, pop.y * cellSize);
    ctx.restore();
  }

  ctx.restore();
}

export function renderCardPreview(canvas: HTMLCanvasElement, cells: CellCoord[], color: string, trait: string): void {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const cssSize = canvas.clientWidth || 72;
  const pxSize = Math.round(cssSize * dpr);
  if (canvas.width !== pxSize || canvas.height !== pxSize) {
    canvas.width = pxSize;
    canvas.height = pxSize;
  }

  ctx.clearRect(0, 0, pxSize, pxSize);
  const bounds = getShapeBounds(cells);
  const gridDim = Math.max(4, bounds.width, bounds.height);
  const cell = (pxSize * 0.84) / gridDim;
  const ox = (pxSize - bounds.width * cell) * 0.5;
  const oy = (pxSize - bounds.height * cell) * 0.5;

  for (const c of cells) {
    drawNeonBlock(
      ctx,
      ox + c.x * cell,
      oy + c.y * cell,
      cell,
      color,
      trait === 'armored' ? 2 : 1,
      trait === 'frost' ? 3 : 0,
      1
    );
  }
}
