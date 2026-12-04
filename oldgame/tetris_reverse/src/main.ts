import {
  ActiveEvent,
  ActivePiece,
  BlockTemplate,
  BoardCell,
  COLS,
  CardOffer,
  CellCoord,
  EventType,
  FloatingPopup,
  LeaderboardEntry,
  LevelConfig,
  Particle,
  ROWS,
  SaveData,
  ScreenState,
  Shockwave,
} from './types';
import {
  STANDARD_BLOCKS,
  TRICKY_BLOCKS,
  dealHand,
  dealReplacementCard,
  getShapeBounds,
  getUniqueRotations,
  isShapeConnected,
  normalizeCells,
} from './blocks';
import { LEVELS } from './levels';
import {
  canPlace,
  createEmptyBoard,
  evaluateBestPlacement,
  findLandingY,
  getBoardStats,
} from './ai';
import { SoundEngine } from './audio';
import {
  DEFAULT_LEADERBOARD,
  formatArcadeTime,
  loadSaveData,
  persistSaveData,
  pollGamepadAction,
  registerAutoSave,
  sanitizeInitials,
  sortLeaderboard,
} from './platform';
import { renderBoard, renderCardPreview } from './renderer';

const EVENTS_CATALOG: { type: EventType; name: string; description: string; turns: number }[] = [
  { type: 'gravity_surge', name: '重力加速', description: '下落速度翻倍，AI极易撞柱失误！', turns: 3 },
  { type: 'rising_garbage', name: '底部垃圾行', description: '底部强行顶起一层残破废料！', turns: 1 },
  { type: 'frost_lock', name: '冰封格子', description: '随机冻结AI格子3回合，阻止消行！', turns: 3 },
  { type: 'mutation_round', name: '奇形怪状', description: '下两回合必定涌现5格与诅咒异形！', turns: 2 },
  { type: 'fog_glitch', name: '迷雾干扰', description: '霓虹乱码遮蔽中区，AI判断产生偏差！', turns: 2 },
  { type: 'magnetic_drift', name: '磁力偏移', description: '方块半空受磁力牵引偏移1格！', turns: 2 },
];

const ARCADE_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
const HOARD_HOTKEYS = ['Q', 'W', 'E'];

class ReverseBlockGame {
  private canvas = document.getElementById('game-canvas') as HTMLCanvasElement;
  private boardFrame = document.getElementById('board-frame') as HTMLElement;
  private aiThoughtPill = document.getElementById('ai-thought-pill') as HTMLElement;
  private eventBanner = document.getElementById('event-banner') as HTMLElement;
  private eventBannerText = document.getElementById('event-banner-text') as HTMLElement;

  // HUD elements
  private hudLevel = document.getElementById('hud-level') as HTMLElement;
  private hudLevelName = document.getElementById('hud-level-name') as HTMLElement;
  private hudAiTier = document.getElementById('hud-ai-tier') as HTMLElement;
  private hudTurns = document.getElementById('hud-turns') as HTMLElement;
  private hudHeightBar = document.getElementById('hud-height-bar') as HTMLElement;
  private hudHeightPct = document.getElementById('hud-height-pct') as HTMLElement;
  private hudHoles = document.getElementById('hud-holes') as HTMLElement;
  private hudScore = document.getElementById('hud-score') as HTMLElement;
  private hudTimer = document.getElementById('hud-timer') as HTMLElement;
  private hudHighScore = document.getElementById('hud-highscore') as HTMLElement;
  private hudLinesCleared = document.getElementById('hud-lines-cleared') as HTMLElement;
  private activeEventPill = document.getElementById('active-event-pill') as HTMLElement;
  private activeEventLabel = document.getElementById('active-event-label') as HTMLElement;
  private cardHandEl = document.getElementById('card-hand') as HTMLElement;
  private hoardCountEl = document.getElementById('hoard-count') as HTMLElement;
  private hoardSlotsEl = document.getElementById('hoard-slots') as HTMLElement;
  private turnHintEl = document.getElementById('turn-hint') as HTMLElement;
  private energyPctEl = document.getElementById('energy-pct') as HTMLElement;
  private energyFillEl = document.getElementById('energy-fill') as HTMLElement;
  private btnForge = document.getElementById('btn-forge') as HTMLButtonElement;
  private btnFullscreen = document.getElementById('btn-fullscreen') as HTMLButtonElement;
  private btnMute = document.getElementById('btn-mute') as HTMLButtonElement;
  private btnPause = document.getElementById('btn-pause') as HTMLButtonElement;

  // Title & Info Overlays
  private overlayTitle = document.getElementById('overlay-title') as HTMLElement;
  private titleLevelList = document.getElementById('title-level-list') as HTMLElement;
  private btnStart = document.getElementById('btn-start') as HTMLButtonElement;
  private btnOpenRules = document.getElementById('btn-open-rules') as HTMLButtonElement;
  private btnOpenLeaderboard = document.getElementById('btn-open-leaderboard') as HTMLButtonElement;

  private overlayRules = document.getElementById('overlay-rules') as HTMLElement;
  private btnRulesClose = document.getElementById('btn-rules-close') as HTMLButtonElement;

  private overlayLeaderboard = document.getElementById('overlay-leaderboard') as HTMLElement;
  private lbPersonalScore = document.getElementById('lb-personal-score') as HTMLElement;
  private lbPersonalTime = document.getElementById('lb-personal-time') as HTMLElement;
  private tabLbScore = document.getElementById('tab-lb-score') as HTMLButtonElement;
  private tabLbTime = document.getElementById('tab-lb-time') as HTMLButtonElement;
  private leaderboardList = document.getElementById('leaderboard-list') as HTMLElement;
  private btnLbClose = document.getElementById('btn-lb-close') as HTMLButtonElement;

  private overlayForge = document.getElementById('overlay-forge') as HTMLElement;
  private forgeGridEl = document.getElementById('forge-grid') as HTMLElement;
  private forgeCountEl = document.getElementById('forge-count') as HTMLElement;
  private forgeValidMsgEl = document.getElementById('forge-valid-msg') as HTMLElement;
  private btnForgeClear = document.getElementById('btn-forge-clear') as HTMLButtonElement;
  private btnForgeCancel = document.getElementById('btn-forge-cancel') as HTMLButtonElement;
  private btnForgeHoard = document.getElementById('btn-forge-hoard') as HTMLButtonElement;
  private btnForgeSend = document.getElementById('btn-forge-send') as HTMLButtonElement;

  private overlayPause = document.getElementById('overlay-pause') as HTMLElement;
  private pauseStageDesc = document.getElementById('pause-stage-desc') as HTMLElement;
  private btnResume = document.getElementById('btn-resume') as HTMLButtonElement;
  private btnPauseRules = document.getElementById('btn-pause-rules') as HTMLButtonElement;
  private btnRestartStage = document.getElementById('btn-restart-stage') as HTMLButtonElement;
  private btnBackTitle = document.getElementById('btn-back-title') as HTMLButtonElement;

  private overlayResult = document.getElementById('overlay-result') as HTMLElement;
  private resultPanel = document.getElementById('result-panel') as HTMLElement;
  private resultBadge = document.getElementById('result-badge') as HTMLElement;
  private resultTitle = document.getElementById('result-title') as HTMLElement;
  private resultSubtitle = document.getElementById('result-subtitle') as HTMLElement;
  private resultStats = document.getElementById('result-stats') as HTMLElement;
  private resultRecordBox = document.getElementById('result-record-box') as HTMLElement;
  private recordEntryBadge = document.getElementById('record-entry-badge') as HTMLElement;
  private initialInputs = [
    document.getElementById('initial-input-0') as HTMLInputElement,
    document.getElementById('initial-input-1') as HTMLInputElement,
    document.getElementById('initial-input-2') as HTMLInputElement,
  ];
  private btnSubmitRecord = document.getElementById('btn-submit-record') as HTMLButtonElement;
  private resultRecordStatus = document.getElementById('result-record-status') as HTMLElement;
  private btnResultNext = document.getElementById('btn-result-next') as HTMLButtonElement;
  private btnResultRetry = document.getElementById('btn-result-retry') as HTMLButtonElement;
  private btnResultLb = document.getElementById('btn-result-lb') as HTMLButtonElement;
  private btnResultMenu = document.getElementById('btn-result-menu') as HTMLButtonElement;

  private audio = new SoundEngine();
  private save: SaveData = {
    schemaVersion: 2,
    highScore: 0,
    bestTimeSeconds: null,
    unlockedLevel: 1,
    muted: false,
    lastInitials: 'ACE',
    leaderboard: DEFAULT_LEADERBOARD.map((e) => ({ ...e })),
  };

  // Core game state
  private screen: ScreenState = 'title';
  private outcome: 'none' | 'victory' | 'defeat' = 'none';
  private paused = false;
  private forgeOpen = false;
  private rulesOpen = false;
  private leaderboardOpen = false;
  private lbMode: 'score' | 'time' = 'score';
  private lastSubmittedId: string | null = null;
  private recordSubmittedThisScreen = false;
  private selectedLevelIndex = 0;

  private board: BoardCell[][] = createEmptyBoard();
  private activePiece: ActivePiece | null = null;
  private cards: CardOffer[] = [];
  private readonly maxHoardSlots = 3;
  private hoardSlots: (CardOffer | null)[] = [null, null, null];
  private launchedFromHoard = false;
  private cooldowns = new Map<string, number>();

  private score = 0;
  private stageElapsedSeconds = 0;
  private runElapsedSeconds = 0;
  private turnsUsed = 0;
  private turnsLeft = 20;
  private linesCleared = 0;
  private energy = 0; // 0..100
  private nextEventIn = 4;
  private activeEvent: ActiveEvent | null = null;
  private eventBannerTimer = 0;

  // VFX
  private particles: Particle[] = [];
  private shockwaves: Shockwave[] = [];
  private popups: FloatingPopup[] = [];
  private shakeMag = 0;
  private time = 0;
  private demoBlocks: { x: number; y: number; color: string; cells: CellCoord[]; speed: number }[] = [];

  // Forge grid state
  private forgeCells = new Set<string>();
  private forgeDragging = false;
  private forgePaintMode = true;

  private lastTimestamp = 0;
  private rafId = 0;

  constructor() {
    this.initDemoBlocks();
    this.initForgeGrid();
    this.bindEvents();
    this.registerWindowHandle();
    this.hydrateSave();
    this.renderTitleLevels();
    this.syncHUD();
    this.startLoop();
  }

  private get currentLevel(): LevelConfig {
    return LEVELS[this.selectedLevelIndex] || LEVELS[0];
  }

  private async hydrateSave(): Promise<void> {
    this.save = await loadSaveData();
    this.audio.setMuted(this.save.muted);
    this.btnMute.textContent = this.save.muted ? '🔇' : '🔊';
    this.applyInitialsToInputs(this.save.lastInitials);
    this.renderTitleLevels();
    this.syncHUD();
    registerAutoSave(() => this.save);
  }

  private saveNow(): void {
    persistSaveData(this.save);
  }

  private initDemoBlocks(): void {
    const pool = [...STANDARD_BLOCKS, ...TRICKY_BLOCKS];
    this.demoBlocks = Array.from({ length: 5 }, (_, i) => {
      const tpl = pool[(i * 3) % pool.length];
      return {
        x: (i * 2 + 1) % 7,
        y: -i * 4 - 2,
        color: tpl.color,
        cells: tpl.cells,
        speed: 1.8 + (i % 3) * 0.6,
      };
    });
  }

  private initForgeGrid(): void {
    this.forgeGridEl.innerHTML = '';
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 4; c++) {
        const cell = document.createElement('button');
        cell.type = 'button';
        cell.className = 'forge-cell';
        cell.dataset.coord = `${c},${r}`;
        cell.addEventListener('pointerdown', (e) => {
          e.preventDefault();
          this.audio.unlock();
          this.forgeDragging = true;
          const k = `${c},${r}`;
          this.forgePaintMode = !this.forgeCells.has(k);
          this.setForgeCell(c, r, this.forgePaintMode);
        });
        cell.addEventListener('pointerenter', () => {
          if (this.forgeDragging) {
            this.setForgeCell(c, r, this.forgePaintMode);
          }
        });
        this.forgeGridEl.appendChild(cell);
      }
    }
    window.addEventListener('pointerup', () => {
      this.forgeDragging = false;
    });
  }

  private setForgeCell(x: number, y: number, active: boolean): void {
    const k = `${x},${y}`;
    if (active) {
      if (this.forgeCells.size >= 6) return;
      this.forgeCells.add(k);
    } else {
      this.forgeCells.delete(k);
    }
    this.updateForgeUI();
  }

  private hasFreeHoardSlot(): boolean {
    return this.hoardSlots.some((slot) => slot === null);
  }

  private getHoardCount(): number {
    return this.hoardSlots.filter((slot) => slot !== null).length;
  }

  private updateForgeUI(): void {
    const buttons = this.forgeGridEl.querySelectorAll('.forge-cell');
    buttons.forEach((btn) => {
      const k = (btn as HTMLElement).dataset.coord || '';
      btn.classList.toggle('active', this.forgeCells.has(k));
    });

    const coords: CellCoord[] = Array.from(this.forgeCells).map((k) => {
      const [x, y] = k.split(',').map(Number);
      return { x, y };
    });

    this.forgeCountEl.textContent = String(coords.length);
    const connected = isShapeConnected(coords);
    const valid = coords.length >= 4 && coords.length <= 6 && connected;

    if (coords.length < 4) {
      this.forgeValidMsgEl.textContent = `还需 ${4 - coords.length} 格`;
      this.forgeValidMsgEl.className = 'forge-msg';
    } else if (!connected) {
      this.forgeValidMsgEl.textContent = '格子必须彼此相连！';
      this.forgeValidMsgEl.className = 'forge-msg';
    } else {
      this.forgeValidMsgEl.textContent = '异形结构已就绪！';
      this.forgeValidMsgEl.className = 'forge-msg ok';
    }
    this.btnForgeSend.disabled = !valid;
    const canHoard = valid && this.hasFreeHoardSlot();
    this.btnForgeHoard.disabled = !canHoard;
    this.btnForgeHoard.textContent = this.hasFreeHoardSlot() ? '存入囤积槽' : '囤积槽已满';
  }

  private applyInitialsToInputs(initials: string): void {
    const clean = sanitizeInitials(initials);
    for (let i = 0; i < 3; i++) {
      if (this.initialInputs[i]) {
        this.initialInputs[i].value = clean[i] || 'A';
      }
    }
  }

  private getInitialsFromInputs(): string {
    const raw = this.initialInputs.map((inp) => inp.value || 'A').join('');
    return sanitizeInitials(raw);
  }

  private cycleSlotChar(slotIndex: number, delta: number): void {
    const input = this.initialInputs[slotIndex];
    if (!input) return;
    const cur = (input.value || 'A').toUpperCase();
    const curIdx = ARCADE_CHARS.indexOf(cur);
    const baseIdx = curIdx >= 0 ? curIdx : 0;
    const nextIdx = (baseIdx + delta + ARCADE_CHARS.length) % ARCADE_CHARS.length;
    input.value = ARCADE_CHARS[nextIdx];
  }

  private bindEvents(): void {
    this.btnStart.addEventListener('click', () => {
      this.audio.unlock();
      this.startLevel(this.selectedLevelIndex, true);
    });

    this.btnOpenRules.addEventListener('click', () => {
      this.audio.unlock();
      this.openRulesModal();
    });
    this.btnPauseRules.addEventListener('click', () => {
      this.audio.unlock();
      this.openRulesModal();
    });
    this.btnRulesClose.addEventListener('click', () => {
      this.closeRulesModal();
    });

    this.btnOpenLeaderboard.addEventListener('click', () => {
      this.audio.unlock();
      this.openLeaderboardModal();
    });
    this.btnResultLb.addEventListener('click', () => {
      this.audio.unlock();
      this.openLeaderboardModal();
    });
    this.btnLbClose.addEventListener('click', () => {
      this.closeLeaderboardModal();
    });
    this.tabLbScore.addEventListener('click', () => {
      this.lbMode = 'score';
      this.renderLeaderboard();
    });
    this.tabLbTime.addEventListener('click', () => {
      this.lbMode = 'time';
      this.renderLeaderboard();
    });

    this.btnFullscreen.addEventListener('click', () => {
      this.audio.unlock();
      void this.toggleFullscreen();
    });

    this.btnMute.addEventListener('click', () => {
      this.audio.unlock();
      this.toggleMute();
    });

    this.btnPause.addEventListener('click', () => {
      this.audio.unlock();
      if (this.screen === 'playing') {
        if (this.paused) this.resume();
        else this.pause();
      }
    });

    this.btnResume.addEventListener('click', () => this.resume());
    this.btnRestartStage.addEventListener('click', () => {
      this.overlayPause.classList.add('hidden');
      this.startLevel(this.selectedLevelIndex, true);
    });
    this.btnBackTitle.addEventListener('click', () => this.returnToTitle());

    this.btnResultNext.addEventListener('click', () => {
      const nextIdx = Math.min(LEVELS.length - 1, this.selectedLevelIndex + 1);
      this.startLevel(nextIdx, false);
    });
    this.btnResultRetry.addEventListener('click', () => this.startLevel(this.selectedLevelIndex, true));
    this.btnResultMenu.addEventListener('click', () => this.returnToTitle());

    // Initials picker buttons & inputs
    document.querySelectorAll('.slot-up').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (this.recordSubmittedThisScreen) return;
        const slot = Number((btn as HTMLElement).dataset.slot || 0);
        this.cycleSlotChar(slot, 1);
      });
    });
    document.querySelectorAll('.slot-down').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (this.recordSubmittedThisScreen) return;
        const slot = Number((btn as HTMLElement).dataset.slot || 0);
        this.cycleSlotChar(slot, -1);
      });
    });
    this.initialInputs.forEach((input, idx) => {
      input.addEventListener('input', () => {
        const cleaned = input.value.toUpperCase().replace(/[^A-Z0-9]/g, '');
        input.value = cleaned.slice(-1);
        if (cleaned.length > 0 && idx < 2) {
          this.initialInputs[idx + 1].focus();
          this.initialInputs[idx + 1].select();
        }
      });
      input.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowUp') {
          e.preventDefault();
          this.cycleSlotChar(idx, 1);
        } else if (e.key === 'ArrowDown') {
          e.preventDefault();
          this.cycleSlotChar(idx, -1);
        } else if (e.key === 'Enter') {
          e.preventDefault();
          this.submitCurrentRecord();
        } else if (e.key === 'Backspace' && !input.value && idx > 0) {
          this.initialInputs[idx - 1].focus();
        }
      });
    });

    this.btnSubmitRecord.addEventListener('click', () => {
      this.audio.unlock();
      this.submitCurrentRecord();
    });

    this.btnForge.addEventListener('click', () => {
      this.audio.unlock();
      this.openForgeModal();
    });
    this.btnForgeClear.addEventListener('click', () => {
      this.forgeCells.clear();
      this.updateForgeUI();
    });
    this.btnForgeCancel.addEventListener('click', () => {
      this.closeForgeModal();
    });
    this.btnForgeHoard.addEventListener('click', () => {
      this.hoardCustomForgedBlock();
    });
    this.btnForgeSend.addEventListener('click', () => {
      this.sendCustomForgedBlock();
    });

    window.addEventListener('keydown', (e) => {
      this.audio.unlock();

      if (document.activeElement?.tagName === 'INPUT') {
        return;
      }

      if (e.key === 'Escape') {
        if (this.leaderboardOpen) {
          this.closeLeaderboardModal();
          return;
        }
        if (this.rulesOpen) {
          this.closeRulesModal();
          return;
        }
      }

      if (this.rulesOpen || this.leaderboardOpen) {
        return;
      }

      if (e.key === 'f' || e.key === 'F') {
        void this.toggleFullscreen();
        return;
      }
      if (e.key === 'm' || e.key === 'M') {
        this.toggleMute();
        return;
      }
      if (this.screen === 'title' && (e.key === 'Enter' || e.code === 'Space')) {
        e.preventDefault();
        this.startLevel(this.selectedLevelIndex, true);
        return;
      }
      if (e.key === 'Escape' || e.key === 'p' || e.key === 'P') {
        if (this.forgeOpen) {
          this.closeForgeModal();
        } else if (this.screen === 'playing') {
          if (this.paused) this.resume();
          else this.pause();
        }
        return;
      }
      if (this.screen !== 'playing' || this.paused || this.forgeOpen) return;

      if (e.key === '1') this.selectCard(0);
      else if (e.key === '2') this.selectCard(1);
      else if (e.key === '3') this.selectCard(2);
      else if (e.key === 'q' || e.key === 'Q') this.useHoard(0);
      else if (e.key === 'w' || e.key === 'W') this.useHoard(1);
      else if (e.key === 'e' || e.key === 'E') this.useHoard(2);
      else if (e.code === 'Space' && this.energy >= 100 && !this.activePiece) {
        e.preventDefault();
        this.openForgeModal();
      }
    });

    const handleViewportResize = () => {
      this.renderCardHand();
      this.renderHoardSlots();
    };
    window.addEventListener('resize', handleViewportResize);
    window.visualViewport?.addEventListener('resize', handleViewportResize);
    document.addEventListener('fullscreenchange', () => this.syncFullscreenBtn());
    document.addEventListener('webkitfullscreenchange', () => this.syncFullscreenBtn());
  }

  private isFullscreenActive(): boolean {
    const doc = document as Document & { webkitFullscreenElement?: Element | null };
    return Boolean(document.fullscreenElement || doc.webkitFullscreenElement || document.body.classList.contains('pseudo-fullscreen'));
  }

  private syncFullscreenBtn(): void {
    const active = this.isFullscreenActive();
    this.btnFullscreen.classList.toggle('active', active);
    this.btnFullscreen.textContent = active ? '✕' : '⛶';
    this.btnFullscreen.title = active ? '退出全屏 (F)' : '全屏切换 (F)';
  }

  private async toggleFullscreen(): Promise<void> {
    const doc = document as Document & {
      webkitFullscreenElement?: Element | null;
      webkitExitFullscreen?: () => Promise<void>;
    };
    const root = document.documentElement as HTMLElement & {
      webkitRequestFullscreen?: () => Promise<void>;
    };
    try {
      if (document.fullscreenElement || doc.webkitFullscreenElement) {
        if (document.exitFullscreen) await document.exitFullscreen();
        else if (doc.webkitExitFullscreen) await doc.webkitExitFullscreen();
        document.body.classList.remove('pseudo-fullscreen');
      } else if (root.requestFullscreen) {
        await root.requestFullscreen();
      } else if (root.webkitRequestFullscreen) {
        await root.webkitRequestFullscreen();
      } else {
        document.body.classList.toggle('pseudo-fullscreen');
      }
    } catch {
      document.body.classList.toggle('pseudo-fullscreen');
    }
    this.syncFullscreenBtn();
  }

  private toggleMute(): void {
    const next = !this.audio.isMuted();
    this.audio.setMuted(next);
    this.save.muted = next;
    this.btnMute.textContent = next ? '🔇' : '🔊';
    this.saveNow();
  }

  private openRulesModal(): void {
    this.rulesOpen = true;
    this.overlayRules.classList.remove('hidden');
  }

  private closeRulesModal(): void {
    this.rulesOpen = false;
    this.overlayRules.classList.add('hidden');
  }

  private openLeaderboardModal(): void {
    this.leaderboardOpen = true;
    this.renderLeaderboard();
    this.overlayLeaderboard.classList.remove('hidden');
  }

  private closeLeaderboardModal(): void {
    this.leaderboardOpen = false;
    this.overlayLeaderboard.classList.add('hidden');
  }

  private renderLeaderboard(): void {
    this.tabLbScore.classList.toggle('active', this.lbMode === 'score');
    this.tabLbTime.classList.toggle('active', this.lbMode === 'time');

    this.lbPersonalScore.textContent = String(this.save.highScore);
    this.lbPersonalTime.textContent =
      this.save.bestTimeSeconds !== null ? formatArcadeTime(this.save.bestTimeSeconds) : '--:--.-';

    const sorted = sortLeaderboard(this.save.leaderboard, this.lbMode);
    this.leaderboardList.innerHTML = '';

    sorted.slice(0, 10).forEach((entry, index) => {
      const rank = index + 1;
      const row = document.createElement('div');
      const topClass = rank <= 3 ? `top-${rank}` : '';
      const playerClass = entry.isPlayer ? 'player-row' : '';
      row.className = `lb-row ${topClass} ${playerClass}`.trim();

      const stageText = entry.clearedAll
        ? '全6关通关'
        : entry.clearedStage !== false
        ? `突破第 ${entry.stage} 关`
        : `第 ${entry.stage} 关战绩`;
      const isHighlightNew = entry.id === this.lastSubmittedId;

      row.innerHTML = `
        <span class="lb-rank">#${rank}</span>
        <span class="lb-initials">${entry.initials}${entry.isPlayer ? '<span class="you-tag">' + (isHighlightNew ? 'NEW' : 'YOU') + '</span>' : ''}</span>
        <span class="lb-stage ${entry.clearedAll ? 'cleared' : ''}">${stageText}</span>
        <span class="lb-score">${entry.score}</span>
        <span class="lb-time">${formatArcadeTime(entry.timeSeconds)}</span>
      `;
      this.leaderboardList.appendChild(row);
    });
  }

  private submitCurrentRecord(): void {
    if (this.recordSubmittedThisScreen || this.score <= 0) return;

    const initials = this.getInitialsFromInputs();
    this.save.lastInitials = initials;
    this.applyInitialsToInputs(initials);

    const clearedStage = this.outcome === 'victory';
    const clearedAll = clearedStage && this.selectedLevelIndex === LEVELS.length - 1;
    const stageReached = Math.max(1, this.currentLevel.id);
    const timeRounded = Math.max(0.1, Math.round(this.runElapsedSeconds * 10) / 10);

    const newEntry: LeaderboardEntry = {
      id: `ply-${Date.now()}`,
      initials,
      score: this.score,
      timeSeconds: timeRounded,
      stage: stageReached,
      clearedStage,
      clearedAll,
      isPlayer: true,
      createdAt: Date.now(),
    };

    this.lastSubmittedId = newEntry.id;
    this.save.leaderboard = sortLeaderboard([...this.save.leaderboard, newEntry], 'score').slice(0, 12);

    if (this.score > this.save.highScore) {
      this.save.highScore = this.score;
    }
    if (this.outcome === 'victory') {
      if (this.save.bestTimeSeconds === null || timeRounded < this.save.bestTimeSeconds) {
        this.save.bestTimeSeconds = timeRounded;
      }
    }

    this.recordSubmittedThisScreen = true;
    this.btnSubmitRecord.disabled = true;
    this.btnSubmitRecord.textContent = '已登记';
    this.resultRecordStatus.classList.remove('hidden');
    this.saveNow();
    this.syncHUD();
  }

  private renderTitleLevels(): void {
    this.titleLevelList.innerHTML = '';
    LEVELS.forEach((lvl, idx) => {
      const unlocked = lvl.id <= this.save.unlockedLevel;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `level-pill ${idx === this.selectedLevelIndex ? 'selected' : ''}`;
      btn.disabled = !unlocked;
      btn.innerHTML = `
        <div class="level-pill-top">
          <span>第 ${lvl.id} 关</span>
          <span>${unlocked ? `${lvl.turnLimit}块` : '🔒'}</span>
        </div>
        <div class="level-pill-name">${lvl.name}</div>
        <div class="level-pill-ai">${lvl.aiLabel}</div>
      `;
      btn.addEventListener('click', () => {
        this.audio.unlock();
        this.selectedLevelIndex = idx;
        this.renderTitleLevels();
      });
      this.titleLevelList.appendChild(btn);
    });
  }

  public startLevel(levelIdx: number, resetRun = false): void {
    this.selectedLevelIndex = Math.max(0, Math.min(LEVELS.length - 1, levelIdx));
    const lvl = this.currentLevel;

    this.screen = 'playing';
    this.outcome = 'none';
    this.paused = false;
    this.forgeOpen = false;
    this.rulesOpen = false;
    this.leaderboardOpen = false;
    this.recordSubmittedThisScreen = false;
    this.audio.setPaused(false);

    this.board = createEmptyBoard();
    if (lvl.presetGarbageRows > 0) {
      for (let g = 0; g < lvl.presetGarbageRows; g++) {
        this.pushGarbageRow(false);
      }
    }

    this.activePiece = null;
    this.hoardSlots = [null, null, null];
    this.launchedFromHoard = false;
    this.cooldowns.clear();
    this.turnsUsed = 0;
    this.turnsLeft = lvl.turnLimit;
    this.linesCleared = 0;
    this.stageElapsedSeconds = 0;
    this.energy = 25;
    this.nextEventIn = lvl.eventInterval;
    this.activeEvent = null;
    this.eventBannerTimer = 0;
    this.particles = [];
    this.shockwaves = [];
    this.popups = [];
    this.shakeMag = 0;

    if (resetRun || levelIdx === 0) {
      this.score = 0;
      this.runElapsedSeconds = 0;
    }

    this.dealNextHand();

    this.overlayTitle.classList.add('hidden');
    this.overlayPause.classList.add('hidden');
    this.overlayResult.classList.add('hidden');
    this.overlayForge.classList.add('hidden');
    this.overlayRules.classList.add('hidden');
    this.overlayLeaderboard.classList.add('hidden');
    this.eventBanner.classList.add('hidden');

    this.aiThoughtPill.textContent = `${lvl.aiName} 就绪 · 请出题`;
    this.syncHUD();
    this.renderCardHand();
    this.renderHoardSlots();
  }

  private returnToTitle(): void {
    this.screen = 'title';
    this.paused = false;
    this.forgeOpen = false;
    this.rulesOpen = false;
    this.leaderboardOpen = false;
    this.activePiece = null;
    this.overlayPause.classList.add('hidden');
    this.overlayResult.classList.add('hidden');
    this.overlayForge.classList.add('hidden');
    this.overlayRules.classList.add('hidden');
    this.overlayLeaderboard.classList.add('hidden');
    this.overlayTitle.classList.remove('hidden');
    this.renderTitleLevels();
    this.syncHUD();
  }

  public pause(): void {
    if (this.screen !== 'playing') return;
    this.paused = true;
    this.audio.setPaused(true);
    this.pauseStageDesc.textContent = `第 ${this.currentLevel.id} 关 · ${this.currentLevel.name}（${this.currentLevel.aiLabel}）`;
    this.overlayPause.classList.remove('hidden');
  }

  public resume(): void {
    this.paused = false;
    this.audio.setPaused(false);
    this.overlayPause.classList.add('hidden');
  }

  private openForgeModal(): void {
    if (this.screen !== 'playing' || this.energy < 100 || this.activePiece) return;
    this.forgeOpen = true;
    this.forgeCells.clear();
    this.updateForgeUI();
    this.overlayForge.classList.remove('hidden');
  }

  private closeForgeModal(): void {
    this.forgeOpen = false;
    this.overlayForge.classList.add('hidden');
  }

  private buildCustomForgedTemplate(coords: CellCoord[]): BlockTemplate {
    return {
      id: `CUSTOM_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
      name: '手绘5格诅咒',
      subtitle: '自制 · 附带石化',
      tier: 'custom',
      color: '#ff2a6d',
      glow: 'rgba(255, 42, 109, 0.95)',
      cells: coords,
      trait: 'armored',
      difficultyStars: 3,
    };
  }

  private sendCustomForgedBlock(): void {
    const coords = normalizeCells(
      Array.from(this.forgeCells).map((k) => {
        const [x, y] = k.split(',').map(Number);
        return { x, y };
      })
    );
    if (coords.length < 4 || coords.length > 6 || !isShapeConnected(coords)) return;

    this.energy = 0;
    this.closeForgeModal();
    this.launchedFromHoard = false;
    this.launchPiece(this.buildCustomForgedTemplate(coords), coords);
  }

  private hoardCustomForgedBlock(): void {
    const freeIdx = this.hoardSlots.findIndex((s) => s === null);
    if (freeIdx === -1) return;
    const coords = normalizeCells(
      Array.from(this.forgeCells).map((k) => {
        const [x, y] = k.split(',').map(Number);
        return { x, y };
      })
    );
    if (coords.length < 4 || coords.length > 6 || !isShapeConnected(coords)) return;

    const customTpl = this.buildCustomForgedTemplate(coords);
    this.hoardSlots[freeIdx] = {
      template: customTpl,
      rotatedCells: coords,
      cooldownLeft: 0,
    };
    this.energy = 0;
    this.closeForgeModal();
    this.audio.playHoardStore();
    this.aiThoughtPill.textContent = '手绘5格诅咒已存入囤积槽！';
    this.turnHintEl.textContent = '点暂存区可随时释放！';
    this.renderHoardSlots();
    this.renderCardHand();
    this.syncHUD();
  }

  private dealNextHand(): void {
    const mutation = this.activeEvent?.type === 'mutation_round';
    this.cards = dealHand(this.currentLevel.id, mutation, this.cooldowns);
    this.renderCardHand();
  }

  private renderCardHand(): void {
    this.cardHandEl.innerHTML = '';
    const locked = Boolean(this.activePiece) || this.screen !== 'playing';
    const hasFreeSlot = this.hasFreeHoardSlot();

    this.cards.forEach((offer, idx) => {
      const tpl = offer.template;
      const onCooldown = offer.cooldownLeft > 0;
      const card = document.createElement('div');
      card.className = `block-card tier-${tpl.tier} ${locked || onCooldown ? 'is-locked' : ''}`.trim();

      const badgeText =
        tpl.tier === 'cursed'
          ? `极难 ${'★'.repeat(tpl.difficultyStars)}`
          : tpl.tier === 'tricky'
          ? '棘手 5格'
          : '标准';

      const sendBtn = document.createElement('button');
      sendBtn.type = 'button';
      sendBtn.className = 'card-send-area';
      sendBtn.disabled = locked || onCooldown;
      sendBtn.innerHTML = `
        <span class="card-hotkey">${idx + 1}</span>
        <span class="card-rarity-tag">${onCooldown ? `冷却 ${offer.cooldownLeft}回合` : badgeText}</span>
        <canvas class="card-preview"></canvas>
        <div class="card-name">${tpl.name}</div>
        <div class="card-sub">${tpl.subtitle}</div>
      `;
      sendBtn.addEventListener('click', () => {
        this.audio.unlock();
        this.selectCard(idx);
      });

      const hoardBtn = document.createElement('button');
      hoardBtn.type = 'button';
      hoardBtn.className = 'card-hoard-btn';
      hoardBtn.disabled = locked || onCooldown || !hasFreeSlot;
      hoardBtn.textContent = onCooldown ? '冷却中' : hasFreeSlot ? '+ 囤积' : '暂存已满';
      hoardBtn.title = '免费存入下方囤积槽并补抽新牌，留待连发';
      hoardBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        this.audio.unlock();
        this.hoardCard(idx);
      });

      card.appendChild(sendBtn);
      card.appendChild(hoardBtn);
      this.cardHandEl.appendChild(card);

      const previewCanvas = sendBtn.querySelector('.card-preview') as HTMLCanvasElement;
      renderCardPreview(previewCanvas, offer.rotatedCells, tpl.color, tpl.trait);
    });
  }

  private renderHoardSlots(): void {
    const count = this.getHoardCount();
    this.hoardCountEl.textContent = `${count}/${this.maxHoardSlots}`;
    this.hoardSlotsEl.innerHTML = '';

    const locked = Boolean(this.activePiece) || this.screen !== 'playing';

    for (let i = 0; i < this.maxHoardSlots; i++) {
      const offer = this.hoardSlots[i];
      const hotkey = HOARD_HOTKEYS[i] || '';

      if (!offer) {
        const emptySlot = document.createElement('div');
        emptySlot.className = 'hoard-slot empty';
        emptySlot.innerHTML = `
          <span class="hoard-slot-key">[${hotkey}]</span>
          <span>空暂存位</span>
        `;
        this.hoardSlotsEl.appendChild(emptySlot);
        continue;
      }

      const tpl = offer.template;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `hoard-slot filled tier-${tpl.tier}`;
      btn.disabled = locked;
      btn.title = `${tpl.name} (${tpl.subtitle}) · 点击或按 ${hotkey} 立即投喂`;
      btn.innerHTML = `
        <canvas class="hoard-preview"></canvas>
        <div class="hoard-slot-info">
          <div class="hoard-slot-name">${tpl.name}</div>
          <div class="hoard-slot-meta">
            <span class="hoard-slot-key">[${hotkey}]</span>
            <span class="hoard-slot-action">点击释放</span>
          </div>
        </div>
      `;
      btn.addEventListener('click', () => {
        this.audio.unlock();
        this.useHoard(i);
      });

      this.hoardSlotsEl.appendChild(btn);
      const previewCanvas = btn.querySelector('.hoard-preview') as HTMLCanvasElement;
      renderCardPreview(previewCanvas, offer.rotatedCells, tpl.color, tpl.trait);
    }
  }

  public hoardCard(index: number): boolean {
    if (
      this.screen !== 'playing' ||
      this.paused ||
      this.forgeOpen ||
      this.rulesOpen ||
      this.leaderboardOpen ||
      this.activePiece
    ) {
      return false;
    }
    const offer = this.cards[index];
    if (!offer || offer.cooldownLeft > 0) return false;

    const freeIdx = this.hoardSlots.findIndex((s) => s === null);
    if (freeIdx === -1) return false;

    this.hoardSlots[freeIdx] = {
      template: offer.template,
      rotatedCells: offer.rotatedCells,
      cooldownLeft: 0,
    };

    const excludeIds = new Set<string>();
    this.cards.forEach((c) => excludeIds.add(c.template.id));
    this.hoardSlots.forEach((s) => {
      if (s) excludeIds.add(s.template.id);
    });

    const mutation = this.activeEvent?.type === 'mutation_round';
    this.cards[index] = dealReplacementCard(this.currentLevel.id, mutation, this.cooldowns, excludeIds);

    this.audio.playHoardStore();
    this.aiThoughtPill.textContent = `已囤积「${offer.template.name}」· 不耗回合`;
    this.turnHintEl.textContent = '继续选牌，或点囤积槽连发！';
    this.renderCardHand();
    this.renderHoardSlots();
    this.syncHUD();
    return true;
  }

  public useHoard(slotIndex: number): boolean {
    if (
      this.screen !== 'playing' ||
      this.paused ||
      this.forgeOpen ||
      this.rulesOpen ||
      this.leaderboardOpen ||
      this.activePiece
    ) {
      return false;
    }
    const offer = this.hoardSlots[slotIndex];
    if (!offer) return false;

    this.hoardSlots[slotIndex] = null;

    if (offer.template.cooldownTurns && offer.template.cooldownTurns > 0) {
      this.cooldowns.set(offer.template.id, offer.template.cooldownTurns + 1);
    }

    const energyGain =
      offer.template.tier === 'custom'
        ? 0
        : offer.template.tier === 'cursed'
        ? 18
        : offer.template.tier === 'tricky'
        ? 28
        : 22;
    this.energy = Math.min(100, this.energy + energyGain);
    this.score += 30;
    this.popups.push({
      x: 5,
      y: 3.5,
      text: '蓄势连发 +30!',
      color: '#00f0ff',
      life: 0.9,
      maxLife: 0.9,
    });

    this.launchedFromHoard = true;
    this.launchPiece(offer.template, offer.rotatedCells);
    return true;
  }

  public selectCard(index: number): boolean {
    if (this.screen !== 'playing' || this.paused || this.forgeOpen || this.rulesOpen || this.leaderboardOpen || this.activePiece) {
      return false;
    }
    const offer = this.cards[index];
    if (!offer || offer.cooldownLeft > 0) return false;

    if (offer.template.cooldownTurns && offer.template.cooldownTurns > 0) {
      this.cooldowns.set(offer.template.id, offer.template.cooldownTurns + 1);
    }

    const energyGain = offer.template.tier === 'cursed' ? 15 : offer.template.tier === 'tricky' ? 28 : 22;
    this.energy = Math.min(100, this.energy + energyGain);

    this.launchedFromHoard = false;
    this.launchPiece(offer.template, offer.rotatedCells);
    return true;
  }

  private launchPiece(template: BlockTemplate, initialCells: CellCoord[]): void {
    const rotations = getUniqueRotations(initialCells);
    const bounds = getShapeBounds(rotations[0]);
    const spawnX = Math.floor((COLS - bounds.width) / 2);
    const spawnY = -bounds.height;

    const fogActive = this.activeEvent?.type === 'fog_glitch';
    const placement = evaluateBestPlacement(this.board, rotations, this.currentLevel, fogActive);

    this.turnsUsed++;
    this.turnsLeft = Math.max(0, this.currentLevel.turnLimit - this.turnsUsed);

    this.activePiece = {
      template,
      rotIndex: 0,
      rotations,
      x: spawnX,
      y: spawnY,
      targetX: placement.x,
      targetRot: placement.rotIndex,
      targetY: placement.landingY,
      phase: 'thinking',
      thinkTimer: this.currentLevel.thinkSeconds,
      stepTimer: 0,
      driftApplied: false,
      trail: [],
    };

    this.audio.playCardSend(template.tier === 'cursed' || template.tier === 'custom');
    this.aiThoughtPill.textContent = `${this.currentLevel.aiName} 算力解析中...`;
    this.turnHintEl.textContent = 'AI 接管下落中...';
    this.renderCardHand();
    this.renderHoardSlots();
    this.syncHUD();
  }

  private stepActivePiece(dt: number): void {
    const p = this.activePiece;
    if (!p) return;

    const gravityMult = this.activeEvent?.type === 'gravity_surge' ? 2.4 : 1;

    if (p.phase === 'thinking') {
      p.thinkTimer -= dt;
      if (p.thinkTimer <= 0) {
        p.phase = 'aligning';
        this.aiThoughtPill.textContent = `${this.currentLevel.aiName} 调整落点`;
      }
      return;
    }

    if (p.phase === 'aligning') {
      const alignFallSpeed = 2.6 * gravityMult;
      const nextY = p.y + alignFallSpeed * dt;
      if (canPlace(this.board, p.rotations[p.rotIndex], p.x, Math.ceil(nextY))) {
        p.y = nextY;
      }

      p.stepTimer -= dt;
      if (p.stepTimer <= 0) {
        p.stepTimer = this.currentLevel.stepInterval / (gravityMult > 1 ? 1.25 : 1);
        let acted = false;

        if (p.rotIndex !== p.targetRot) {
          const nextRot = (p.rotIndex + 1) % p.rotations.length;
          const rotCells = p.rotations[nextRot];
          const bounds = getShapeBounds(rotCells);
          const clampedX = Math.min(p.x, COLS - bounds.width);
          if (canPlace(this.board, rotCells, clampedX, Math.floor(p.y))) {
            p.rotIndex = nextRot;
            p.x = clampedX;
            this.audio.playAiRotate();
          } else {
            p.targetRot = p.rotIndex;
          }
          acted = true;
        } else if (p.x !== p.targetX) {
          const dir = p.targetX > p.x ? 1 : -1;
          if (canPlace(this.board, p.rotations[p.rotIndex], p.x + dir, Math.floor(p.y))) {
            p.x += dir;
            this.audio.playAiStep();
            acted = true;
          } else {
            p.targetX = p.x;
          }
        }

        if (!acted || (p.rotIndex === p.targetRot && p.x === p.targetX)) {
          p.phase = 'dropping';
          p.targetY = findLandingY(this.board, p.rotations[p.rotIndex], p.x, Math.floor(p.y)) ?? Math.floor(p.y);
          this.aiThoughtPill.textContent = '加速锁定!';
        }
      }
      return;
    }

    if (p.phase === 'dropping') {
      if (this.activeEvent?.type === 'magnetic_drift' && !p.driftApplied && p.y >= 3) {
        p.driftApplied = true;
        const dir = p.x < COLS / 2 ? -1 : 1;
        if (canPlace(this.board, p.rotations[p.rotIndex], p.x + dir, Math.floor(p.y))) {
          p.x += dir;
          p.targetX = p.x;
          p.targetY = findLandingY(this.board, p.rotations[p.rotIndex], p.x, Math.floor(p.y)) ?? Math.floor(p.y);
          this.popups.push({
            x: p.x + 1,
            y: Math.max(2, p.y),
            text: '磁力偏移!',
            color: '#fbbf24',
            life: 0.9,
            maxLife: 0.9,
          });
        }
      }

      p.trail.push({ x: p.x, y: p.y, alpha: 1 });
      if (p.trail.length > 5) p.trail.shift();

      const speed = this.currentLevel.dropSpeed * gravityMult;
      const nextY = p.y + speed * dt;

      if (nextY >= p.targetY) {
        p.y = p.targetY;
        this.lockActivePiece();
      } else {
        p.y = nextY;
      }
    }
  }

  private lockActivePiece(): void {
    const p = this.activePiece;
    if (!p) return;

    const cells = p.rotations[p.rotIndex];
    let topOut = false;

    const beforeStats = getBoardStats(this.board);

    for (const c of cells) {
      const gx = p.x + c.x;
      const gy = Math.round(p.y) + c.y;
      if (gy < 0) {
        topOut = true;
      } else if (gy < ROWS && gx >= 0 && gx < COLS) {
        this.board[gy][gx] = {
          filled: true,
          color: p.template.color,
          glow: p.template.glow,
          hp: p.template.trait === 'armored' ? 2 : 1,
          frozenTurns: p.template.trait === 'frost' ? 3 : 0,
        };
        this.spawnBurst(gx + 0.5, gy + 0.5, p.template.color, 5);
      }
    }

    this.audio.playHardDrop();
    this.shakeMag = Math.max(this.shakeMag, p.template.tier === 'cursed' || p.template.tier === 'custom' ? 7 : 3.5);
    this.activePiece = null;

    // Priority 1a: Overflowed completely above the grid -> immediate Player Victory
    if (topOut) {
      this.triggerVictory('电脑方块完全溢出顶部！');
      return;
    }

    // Check line clears
    let clearedNow = 0;
    let crackedArmored = 0;
    for (let r = ROWS - 1; r >= 0; r--) {
      const row = this.board[r];
      const full = row.every((cell) => cell.filled);
      const frozen = row.some((cell) => cell.frozenTurns > 0);
      if (full && !frozen) {
        const armoredCells = row.filter((cell) => cell.hp > 1);
        if (armoredCells.length > 0) {
          armoredCells.forEach((cell) => (cell.hp = 1));
          crackedArmored += armoredCells.length;
          this.spawnBurst(5, r + 0.5, '#e2e8f0', 12);
        } else {
          for (let c = 0; c < COLS; c++) {
            this.spawnBurst(c + 0.5, r + 0.5, row[c].color || '#00f0ff', 6);
          }
          this.board.splice(r, 1);
          this.board.unshift(
            Array.from({ length: COLS }, () => ({ filled: false, color: '', glow: '', hp: 0, frozenTurns: 0 }))
          );
          clearedNow++;
          r++;
        }
      }
    }

    if (clearedNow > 0) {
      this.linesCleared += clearedNow;
      this.audio.playLineClear(clearedNow);
      this.shockwaves.push({
        x: 5,
        y: 12,
        radius: 0.5,
        maxRadius: 6,
        color: '#00f0ff',
        life: 0.4,
        maxLife: 0.4,
      });
      this.popups.push({
        x: 5,
        y: 10,
        text: `AI 消${clearedNow}行!`,
        color: '#38bdf8',
        life: 1.0,
        maxLife: 1.0,
      });
    } else if (crackedArmored > 0) {
      this.popups.push({
        x: 5,
        y: 11,
        text: '石化装甲挡住消行!',
        color: '#fbbf24',
        life: 1.1,
        maxLife: 1.1,
      });
      this.score += 120;
    }

    // Priority 1b: After line clears, any block remaining in row 0 (above the red danger line) -> Player Victory!
    if (this.board[0].some((cell) => cell.filled)) {
      this.triggerVictory('电脑方块顶出红色警戒线！');
      return;
    }

    const afterStats = getBoardStats(this.board);
    const holeDelta = Math.max(0, afterStats.holes - beforeStats.holes);
    if (holeDelta > 0) {
      this.score += holeDelta * 65;
      this.energy = Math.min(100, this.energy + holeDelta * 6);
      this.popups.push({
        x: Math.min(8, Math.max(2, p.x + 1)),
        y: Math.max(3, p.y),
        text: `制造空洞 +${holeDelta}!`,
        color: '#ec4899',
        life: 1.0,
        maxLife: 1.0,
      });
    }

    // Base turn points
    this.score += p.template.tier === 'cursed' || p.template.tier === 'custom' ? 90 : 45;
    if (this.score > this.save.highScore) {
      this.save.highScore = this.score;
    }

    // Advance turn timers (cooldowns, frost, events)
    this.advanceTurnEffects();

    // Priority 1c: If an event (e.g. rising_garbage) caused overflow/victory, do NOT let turn-limit check overwrite it!
    if (this.screen !== 'playing' || this.outcome !== 'none') {
      return;
    }
    if (this.board[0].some((cell) => cell.filled)) {
      this.triggerVictory('突发垃圾行将电脑顶出警戒线！');
      return;
    }

    // Priority 2: Only if AI survived without crossing red line AND turn quota exhausted -> AI wins (Defeat)
    if (this.turnsLeft <= 0) {
      this.triggerDefeat();
      return;
    }

    if (this.launchedFromHoard) {
      this.cards.forEach((offer) => {
        offer.cooldownLeft = this.cooldowns.get(offer.template.id) ?? 0;
      });
      this.renderCardHand();
    } else {
      this.dealNextHand();
    }
    this.launchedFromHoard = false;
    this.renderHoardSlots();
    this.aiThoughtPill.textContent = `${this.currentLevel.aiName} 等待下块`;
    this.turnHintEl.textContent = '点卡牌发送 · 点「囤积」暂存';
    this.syncHUD();
  }

  private advanceTurnEffects(): void {
    for (const [id, cd] of this.cooldowns.entries()) {
      if (cd <= 1) this.cooldowns.delete(id);
      else this.cooldowns.set(id, cd - 1);
    }

    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        if (this.board[r][c].frozenTurns > 0) {
          this.board[r][c].frozenTurns--;
        }
      }
    }

    if (this.activeEvent) {
      this.activeEvent.turnsLeft--;
      if (this.activeEvent.turnsLeft <= 0) {
        this.activeEvent = null;
      }
    }

    this.nextEventIn--;
    if (this.nextEventIn <= 0 && !this.activeEvent) {
      this.triggerRandomEvent();
      this.nextEventIn = this.currentLevel.eventInterval;
    }
  }

  private triggerRandomEvent(): void {
    const evt = EVENTS_CATALOG[Math.floor(Math.random() * EVENTS_CATALOG.length)];
    this.activeEvent = {
      type: evt.type,
      name: evt.name,
      description: evt.description,
      turnsLeft: evt.turns,
    };

    this.eventBannerText.textContent = `${evt.name} · ${evt.description}`;
    this.eventBanner.classList.remove('hidden');
    this.eventBannerTimer = 3.2;
    this.audio.playEventAlert();

    if (evt.type === 'rising_garbage') {
      const overflowed = this.pushGarbageRow(true);
      this.audio.playGarbageSlam();
      this.shakeMag = 9;
      this.activeEvent = null;
      if (overflowed) {
        this.triggerVictory('突发垃圾行将电脑顶出警戒线！');
      }
    } else if (evt.type === 'frost_lock') {
      const filledCoords: CellCoord[] = [];
      for (let r = 4; r < ROWS; r++) {
        for (let c = 0; c < COLS; c++) {
          if (this.board[r][c].filled && this.board[r][c].frozenTurns === 0) {
            filledCoords.push({ x: c, y: r });
          }
        }
      }
      for (let i = 0; i < 3 && filledCoords.length > 0; i++) {
        const pickIdx = Math.floor(Math.random() * filledCoords.length);
        const pt = filledCoords.splice(pickIdx, 1)[0];
        this.board[pt.y][pt.x].frozenTurns = 3;
        this.spawnBurst(pt.x + 0.5, pt.y + 0.5, '#7dd3fc', 10);
      }
      this.audio.playIceFreeze();
    }
  }

  private pushGarbageRow(withParticles: boolean): boolean {
    const topHasBlock = this.board[0].some((cell) => cell.filled);
    this.board.shift();
    const gap1 = Math.floor(Math.random() * COLS);
    const gap2 = Math.random() < 0.45 ? (gap1 + 3 + Math.floor(Math.random() * 4)) % COLS : -1;

    const newRow: BoardCell[] = [];
    for (let c = 0; c < COLS; c++) {
      if (c === gap1 || c === gap2) {
        newRow.push({ filled: false, color: '', glow: '', hp: 0, frozenTurns: 0 });
      } else {
        newRow.push({
          filled: true,
          color: '#64748b',
          glow: 'rgba(148, 163, 184, 0.5)',
          hp: 1,
          frozenTurns: 0,
          isGarbage: true,
        });
        if (withParticles) {
          this.spawnBurst(c + 0.5, ROWS - 0.5, '#94a3b8', 4);
        }
      }
    }
    this.board.push(newRow);
    const newTopHasBlock = this.board[0].some((cell) => cell.filled);
    return topHasBlock || newTopHasBlock;
  }

  private prepareResultRecordBox(isVictory: boolean, isNewHigh: boolean): void {
    this.recordSubmittedThisScreen = false;
    this.applyInitialsToInputs(this.save.lastInitials);
    this.btnSubmitRecord.disabled = false;
    this.btnSubmitRecord.textContent = '登记上榜';
    this.resultRecordStatus.classList.add('hidden');

    const lowestTopScore =
      this.save.leaderboard.length >= 10
        ? sortLeaderboard(this.save.leaderboard, 'score')[9].score
        : 0;
    const qualifies = this.score > 0 && (isVictory || isNewHigh || this.score >= lowestTopScore);

    if (qualifies) {
      this.recordEntryBadge.textContent = isNewHigh
        ? '★ NEW HIGH SCORE! · 输入3位街机代号上榜 ★'
        : 'ARCADE RECORD · 输入3位街机代号登记战绩';
      this.resultRecordBox.classList.remove('hidden');
    } else {
      this.resultRecordBox.classList.add('hidden');
    }
  }

  private triggerVictory(reason = '电脑方块顶出红色警戒线！'): void {
    if (this.screen === 'gameover') return;

    this.screen = 'gameover';
    this.outcome = 'victory';
    this.activePiece = null;
    this.audio.playVictory();
    this.shakeMag = 14;

    for (let i = 0; i < 6; i++) {
      this.spawnBurst(2 + Math.random() * 6, 2 + Math.random() * 8, ['#00f0ff', '#ec4899', '#fbbf24'][i % 3], 18);
    }
    this.shockwaves.push({
      x: 5,
      y: 3,
      radius: 0.4,
      maxRadius: 9,
      color: '#ff2a6d',
      life: 0.65,
      maxLife: 0.65,
    });

    const speedBonus = this.turnsLeft * 150;
    const stageBonus = this.currentLevel.id * 400;
    this.score += speedBonus + stageBonus;

    const prevHigh = this.save.highScore;
    const isNewHigh = this.score > prevHigh;
    if (isNewHigh) {
      this.save.highScore = this.score;
    }

    const runTimeRounded = Math.max(0.1, Math.round(this.runElapsedSeconds * 10) / 10);
    if (this.save.bestTimeSeconds === null || runTimeRounded < this.save.bestTimeSeconds) {
      this.save.bestTimeSeconds = runTimeRounded;
    }

    if (this.currentLevel.id >= this.save.unlockedLevel && this.currentLevel.id < LEVELS.length) {
      this.save.unlockedLevel = this.currentLevel.id + 1;
    }
    this.saveNow();

    const isFinalStage = this.selectedLevelIndex === LEVELS.length - 1;
    this.resultPanel.className = 'modal-panel result-panel';
    this.resultBadge.textContent = isFinalStage ? '全关制霸 · 玩家胜利' : '关卡突破 · 玩家胜利';
    this.resultTitle.textContent = '电脑爆仓！你赢了！';
    this.resultSubtitle.textContent = `${reason} 你仅用 ${this.turnsUsed} 个方块就彻底击溃了 ${this.currentLevel.aiName} 的防线！`;

    this.resultStats.innerHTML = `
      <div class="stat-card"><span>速胜奖励</span><b class="mono-num accent-cyan">+${speedBonus}</b></div>
      <div class="stat-card"><span>关卡赏金</span><b class="mono-num accent-amber">+${stageBonus}</b></div>
      <div class="stat-card"><span>累计用时</span><b class="mono-num accent-lime">${formatArcadeTime(this.runElapsedSeconds)}</b></div>
      <div class="stat-card"><span>当前总分</span><b class="mono-num accent-magenta">${this.score}</b></div>
    `;

    this.prepareResultRecordBox(true, isNewHigh);

    const hasNext = this.selectedLevelIndex < LEVELS.length - 1;
    this.btnResultNext.style.display = hasNext ? 'inline-block' : 'none';
    this.overlayResult.classList.remove('hidden');
    this.syncHUD();
  }

  private triggerDefeat(): void {
    if (this.screen === 'gameover') return;

    this.screen = 'gameover';
    this.outcome = 'defeat';
    this.activePiece = null;
    this.audio.playDefeat();

    const prevHigh = this.save.highScore;
    const isNewHigh = this.score > prevHigh;
    if (isNewHigh) {
      this.save.highScore = this.score;
    }
    this.saveNow();

    this.resultPanel.className = 'modal-panel result-panel defeat';
    this.resultBadge.textContent = '挑战失败 · 电脑守住';
    this.resultTitle.textContent = '电脑成功守住！';
    this.resultSubtitle.textContent = `挑战失败！${this.currentLevel.aiName} 未触发爆仓并撑过了全部 ${this.currentLevel.turnLimit} 个方块。试试把 5 格怪块存进下方「囤积槽」，配合突发事件或手绘5格诅咒连续连发！`;

    const stats = getBoardStats(this.board);
    this.resultStats.innerHTML = `
      <div class="stat-card"><span>最终栈高</span><b class="mono-num">${Math.round((stats.maxHeight / ROWS) * 100)}%</b></div>
      <div class="stat-card"><span>遗留空洞</span><b class="mono-num accent-magenta">${stats.holes}</b></div>
      <div class="stat-card"><span>本局用时</span><b class="mono-num">${formatArcadeTime(this.runElapsedSeconds)}</b></div>
      <div class="stat-card"><span>本局得分</span><b class="mono-num accent-cyan">${this.score}</b></div>
    `;

    this.prepareResultRecordBox(false, isNewHigh);

    this.btnResultNext.style.display = 'none';
    this.overlayResult.classList.remove('hidden');
    this.syncHUD();
  }

  private spawnBurst(x: number, y: number, color: string, count: number): void {
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 2 + Math.random() * 8;
      this.particles.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 1.5,
        size: 3 + Math.random() * 5,
        color,
        life: 0.4 + Math.random() * 0.4,
        maxLife: 0.8,
      });
    }
  }

  private syncHUD(): void {
    const lvl = this.currentLevel;
    const stats = getBoardStats(this.board);
    const heightPct = Math.round((stats.maxHeight / ROWS) * 100);

    this.hudLevel.textContent = `第 ${lvl.id} 关`;
    this.hudLevelName.textContent = lvl.name;
    this.hudAiTier.textContent = lvl.aiLabel;
    this.hudTurns.textContent = String(this.turnsLeft);
    this.hudHeightBar.style.width = `${heightPct}%`;
    this.hudHeightPct.textContent = `${heightPct}%`;
    this.hudHoles.textContent = String(stats.holes);
    this.hudScore.textContent = String(this.score);
    this.hudTimer.textContent = formatArcadeTime(this.runElapsedSeconds);
    this.hudHighScore.textContent = String(this.save.highScore);
    this.hudLinesCleared.textContent = String(this.linesCleared);

    this.boardFrame.classList.toggle('danger-pulse', heightPct >= 70);
    this.audio.setDangerLevel(heightPct / 100);

    if (this.activeEvent) {
      this.activeEventPill.classList.add('event-active');
      this.activeEventLabel.innerHTML = `进行中: <b>${this.activeEvent.name}</b> (剩 ${this.activeEvent.turnsLeft} 回合)`;
    } else {
      this.activeEventPill.classList.remove('event-active');
      this.activeEventLabel.innerHTML = `战场稳定 · 下个事件 <b class="mono-num">${this.nextEventIn}</b> 回合`;
    }

    this.energyPctEl.textContent = `${this.energy}%`;
    this.energyFillEl.style.width = `${this.energy}%`;
    const forgeReady = this.energy >= 100 && !this.activePiece && this.screen === 'playing';
    this.btnForge.disabled = !forgeReady;
    this.btnForge.classList.toggle('ready', forgeReady);
  }

  public step(dt: number): void {
    this.time += dt;

    if (this.screen === 'title') {
      for (const db of this.demoBlocks) {
        db.y += db.speed * dt;
        if (db.y > ROWS + 2) {
          db.y = -5;
          db.x = Math.floor(Math.random() * 7);
        }
      }
    }

    if (this.screen === 'playing' && !this.paused && !this.forgeOpen && !this.rulesOpen && !this.leaderboardOpen) {
      this.stageElapsedSeconds += dt;
      this.runElapsedSeconds += dt;
      this.hudTimer.textContent = formatArcadeTime(this.runElapsedSeconds);
      this.stepActivePiece(dt);
    }

    if (this.eventBannerTimer > 0) {
      this.eventBannerTimer -= dt;
      if (this.eventBannerTimer <= 0) {
        this.eventBanner.classList.add('hidden');
      }
    }

    for (let i = this.particles.length - 1; i >= 0; i--) {
      const pt = this.particles[i];
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.vy += 12 * dt;
      pt.life -= dt;
      if (pt.life <= 0) this.particles.splice(i, 1);
    }

    for (let i = this.shockwaves.length - 1; i >= 0; i--) {
      const sw = this.shockwaves[i];
      sw.life -= dt;
      const t = 1 - sw.life / sw.maxLife;
      sw.radius = sw.maxRadius * t;
      if (sw.life <= 0) this.shockwaves.splice(i, 1);
    }

    for (let i = this.popups.length - 1; i >= 0; i--) {
      const pop = this.popups[i];
      pop.y -= 1.6 * dt;
      pop.life -= dt;
      if (pop.life <= 0) this.popups.splice(i, 1);
    }

    if (this.activePiece) {
      for (const t of this.activePiece.trail) {
        t.alpha = Math.max(0, t.alpha - dt * 5);
      }
    }

    if (this.shakeMag > 0) {
      this.shakeMag = Math.max(0, this.shakeMag - dt * 28);
    }
  }

  private startLoop(): void {
    const loop = (ts: number) => {
      if (this.lastTimestamp === 0) this.lastTimestamp = ts;
      const dt = Math.min(0.05, Math.max(0, (ts - this.lastTimestamp) / 1000));
      this.lastTimestamp = ts;

      const gp = pollGamepadAction();
      if (gp.mute) this.toggleMute();
      if (this.screen === 'title' && !this.rulesOpen && !this.leaderboardOpen && gp.confirm) {
        this.startLevel(this.selectedLevelIndex, true);
      } else if (this.screen === 'playing' && !this.paused && !this.forgeOpen && !this.rulesOpen && !this.leaderboardOpen) {
        if (gp.cardIndex !== undefined) this.selectCard(gp.cardIndex);
        if (gp.forge && this.energy >= 100) this.openForgeModal();
      }

      this.step(dt);
      renderBoard(this.canvas, {
        board: this.board,
        activePiece: this.activePiece,
        particles: this.particles,
        shockwaves: this.shockwaves,
        popups: this.popups,
        shakeMag: this.shakeMag,
        activeEvent: this.activeEvent,
        time: this.time,
        isTitleDemo: this.screen === 'title',
        demoBlocks: this.demoBlocks,
      });

      this.rafId = requestAnimationFrame(loop);
    };
    this.rafId = requestAnimationFrame(loop);
  }

  private registerWindowHandle(): void {
    const self = this;
    window.game = {
      get state() {
        const stats = getBoardStats(self.board);
        return {
          screen: self.screen,
          outcome: self.outcome,
          score: self.score,
          highScore: self.save.highScore,
          bestTimeSeconds: self.save.bestTimeSeconds,
          runTimeSeconds: Math.round(self.runElapsedSeconds * 10) / 10,
          stageTimeSeconds: Math.round(self.stageElapsedSeconds * 10) / 10,
          level: self.currentLevel.id,
          lives: self.turnsLeft,
          turnsUsed: self.turnsUsed,
          turnLimit: self.currentLevel.turnLimit,
          linesCleared: self.linesCleared,
          stackHeightPct: Math.round((stats.maxHeight / ROWS) * 100),
          holes: stats.holes,
          paused: self.paused,
          activeEvent: self.activeEvent?.name ?? null,
          player: {
            energy: self.energy,
            cardsCount: self.cards.length,
            hoardCount: self.getHoardCount(),
          },
        };
      },
      sim(seconds: number) {
        const fixedDt = 1 / 60;
        const steps = Math.max(1, Math.round(seconds / fixedDt));
        for (let i = 0; i < steps; i++) {
          self.step(fixedDt);
        }
        renderBoard(self.canvas, {
          board: self.board,
          activePiece: self.activePiece,
          particles: self.particles,
          shockwaves: self.shockwaves,
          popups: self.popups,
          shakeMag: self.shakeMag,
          activeEvent: self.activeEvent,
          time: self.time,
          isTitleDemo: self.screen === 'title',
          demoBlocks: self.demoBlocks,
        });
      },
      pause() {
        self.pause();
      },
      resume() {
        self.resume();
      },
      selectCard(index: number) {
        return self.selectCard(index);
      },
      hoardCard(index: number) {
        return self.hoardCard(index);
      },
      useHoard(slotIndex: number) {
        return self.useHoard(slotIndex);
      },
    };
  }
}

new ReverseBlockGame();
document.fonts?.ready?.then(() => {
  window.game?.sim(0);
});
