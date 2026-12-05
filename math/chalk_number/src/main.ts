import { audio } from './audio';
import { ChalkCanvas } from './chalkCanvas';
import { computeAttackBreakdown, getOverclockBonus } from './combat';
import {
  createEnemyForRound,
  createOperatorCard,
  createRandomNumberCard,
  drawRandomHand,
  getNextRotatingDefense,
  MODULES_CATALOG,
  rotateEnemyDefense,
  shuffleArray,
} from './data';
import { evaluateSelection, PROPERTIES } from './numberTheory';
import {
  clearRunProgress,
  LifetimeRecords,
  loadRecords,
  loadRunProgress,
  SavedRunProgress,
  saveRecords,
  saveRunProgress,
} from './platform';
import {
  AttackBreakdown,
  Card,
  EnemyDef,
  GamePhase,
  GameStateSnapshot,
  ModuleDef,
  OperatorType,
  PropertyCategory,
} from './types';

const HAND_SIZE = 5;
const MAX_SELECT = 5;
const MAX_MODULES = 5;
const BASE_PLAYS = 4;
const BASE_DISCARDS = 3;

const RARITY_COLOR: Record<string, string> = {
  普通: '#b3c0b8',
  进阶: '#67e8f9',
  稀有: '#a78bfa',
  传说: '#fde068',
};

class ChalkboardCipherGame {
  private fx: ChalkCanvas;
  private phase: GamePhase = 'title';
  private paused = false;

  private round = 1;
  private score = 0;
  private coins = 3;
  private combo = 0;
  private overclockLevel = 0;
  private bestSingleHit = 0;

  private enemy: EnemyDef = createEnemyForRound(1);
  private enemyHp = this.enemy.maxHp;

  private deck: Card[] = [];
  private discardPile: Card[] = [];
  private hand: Card[] = [];
  private formulaCards: Card[] = [];

  private playsLeft = BASE_PLAYS;
  private discardsLeft = BASE_DISCARDS;

  private modules: ModuleDef[] = [];
  private shopOffers: (ModuleDef & { sold?: boolean })[] = [];
  private activeGuideCat: 'all' | PropertyCategory = 'all';

  private records: LifetimeRecords = {
    highScore: 0,
    bestRound: 1,
    discoveredProps: [],
  };
  private runDiscoveredProps = new Set<string>();
  private savedProgress: SavedRunProgress | null = null;

  // Resolving cascade state (driven by game time for deterministic sim())
  private resolveTimer = 0;
  private resolveIndex = 0;
  private attackApplied = false;
  private activeBreakdown: AttackBreakdown | null = null;
  private pendingRoundClear = false;
  private pendingDefeat = false;

  // DOM references
  private el = {
    roundPill: document.getElementById('round-pill')!,
    coinPill: document.getElementById('coin-pill')!,
    scorePill: document.getElementById('score-pill')!,
    comboPill: document.getElementById('combo-pill')!,
    modulesStrip: document.getElementById('modules-strip')!,
    enemyTag: document.getElementById('enemy-tag')!,
    enemyHpText: document.getElementById('enemy-hp-text')!,
    enemyName: document.getElementById('enemy-name')!,
    enemyHpBar: document.getElementById('enemy-hp-bar')!,
    enemySigilWrap: document.getElementById('enemy-sigil-wrap')!,
    enemySigil: document.getElementById('enemy-sigil')!,
    shieldBox: document.getElementById('shield-box')!,
    shieldTitle: document.getElementById('shield-title')!,
    shieldCond: document.getElementById('shield-cond')!,
    shieldSecond: document.getElementById('shield-second')!,
    shieldHint: document.getElementById('shield-hint')!,
    defenseStates: document.getElementById('defense-states')!,
    selectionCount: document.getElementById('selection-count')!,
    formulaSlots: document.getElementById('formula-slots')!,
    formulaEquals: document.getElementById('formula-equals')!,
    previewMod: document.getElementById('preview-mod')!,
    previewTraits: document.getElementById('preview-traits')!,
    previewDefense: document.getElementById('preview-defense')!,
    previewCalc: document.getElementById('preview-calc')!,
    scannerIdle: document.getElementById('scanner-idle')!,
    scannerPills: document.getElementById('scanner-pills')!,
    scannerTotal: document.getElementById('scanner-total')!,
    playsChip: document.getElementById('plays-chip')!,
    discardsChip: document.getElementById('discards-chip')!,
    deckChip: document.getElementById('deck-chip')!,
    operatorBar: document.getElementById('operator-bar')!,
    handCards: document.getElementById('hand-cards')!,
    btnClear: document.getElementById('btn-clear') as HTMLButtonElement,
    btnDiscard: document.getElementById('btn-discard') as HTMLButtonElement,
    btnPlay: document.getElementById('btn-play') as HTMLButtonElement,
    btnRules: document.getElementById('btn-rules') as HTMLButtonElement,
    btnGuide: document.getElementById('btn-guide') as HTMLButtonElement,
    btnMute: document.getElementById('btn-mute') as HTMLButtonElement,
    btnRestart: document.getElementById('btn-restart') as HTMLButtonElement,
    overlayTitle: document.getElementById('overlay-title')!,
    btnContinue: document.getElementById('btn-continue') as HTMLButtonElement,
    btnStart: document.getElementById('btn-start') as HTMLButtonElement,
    btnTitleRules: document.getElementById('btn-title-rules') as HTMLButtonElement,
    btnTitleGuide: document.getElementById('btn-title-guide') as HTMLButtonElement,
    titleBest: document.getElementById('title-best')!,
    overlayShop: document.getElementById('overlay-shop')!,
    shopSubtitle: document.getElementById('shop-subtitle')!,
    shopWallet: document.getElementById('shop-wallet')!,
    shopOwnedList: document.getElementById('shop-owned-list')!,
    shopOffers: document.getElementById('shop-offers')!,
    shopOverclockTitle: document.getElementById('shop-overclock-title')!,
    btnShopOverclock: document.getElementById('btn-shop-overclock') as HTMLButtonElement,
    btnShopReroll: document.getElementById('btn-shop-reroll') as HTMLButtonElement,
    btnShopNext: document.getElementById('btn-shop-next') as HTMLButtonElement,
    overlayRules: document.getElementById('overlay-rules')!,
    btnCloseRules: document.getElementById('btn-close-rules') as HTMLButtonElement,
    overlayGuide: document.getElementById('overlay-guide')!,
    btnCloseGuide: document.getElementById('btn-close-guide') as HTMLButtonElement,
    guideProgress: document.getElementById('guide-progress')!,
    guideTabs: document.getElementById('guide-tabs')!,
    guideGrid: document.getElementById('guide-grid')!,
    overlayEnd: document.getElementById('overlay-end')!,
    endBadge: document.getElementById('end-badge')!,
    endTitle: document.getElementById('end-title')!,
    endSubtitle: document.getElementById('end-subtitle')!,
    endStats: document.getElementById('end-stats')!,
    btnPlayAgain: document.getElementById('btn-play-again') as HTMLButtonElement,
    tooltip: document.getElementById('tooltip')!,
  };

  constructor() {
    const bgCanvas = document.getElementById('fx-canvas') as HTMLCanvasElement;
    const fxCanvas = document.getElementById('particles-canvas') as HTMLCanvasElement;
    this.fx = new ChalkCanvas(bgCanvas, fxCanvas);
    this.bindEvents();
    this.setupInitialPreviewBoard();
    this.registerGlobalHandle();
    void this.initAsync();
  }

  private async initAsync(): Promise<void> {
    try {
      await document.fonts.ready;
    } catch {
      // fallback
    }
    this.records = await loadRecords();
    for (const p of this.records.discoveredProps) {
      this.runDiscoveredProps.add(p);
    }
    this.el.titleBest.textContent = `历史最高分: ${this.records.highScore} · 最高关卡: 第 ${this.records.bestRound} 关`;
    this.savedProgress = await loadRunProgress();
    if (this.savedProgress) {
      this.el.btnContinue.hidden = false;
      this.el.btnContinue.textContent = `继续第 ${this.savedProgress.round} 关 (${this.savedProgress.score}分)`;
      this.el.btnStart.textContent = '重新开始';
      this.el.btnStart.classList.remove('btn-primary');
      this.el.btnStart.classList.add('btn-secondary');
    }
    this.renderGuide();
  }

  private setupInitialPreviewBoard(): void {
    this.round = 1;
    this.enemy = createEnemyForRound(1);
    this.enemyHp = this.enemy.maxHp;
    this.deck = [];
    this.hand = drawRandomHand(HAND_SIZE);
    this.renderAll();
  }

  private bindEvents(): void {
    window.addEventListener('resize', () => this.fx.resize());

    const unlockAudio = () => audio.unlock();
    window.addEventListener('pointerdown', unlockAudio, { once: true });
    window.addEventListener('keydown', unlockAudio, { once: true });

    this.el.btnContinue.addEventListener('click', () => {
      audio.unlock();
      audio.play('tap');
      this.resumeSavedRun();
    });

    this.el.btnStart.addEventListener('click', () => {
      audio.unlock();
      audio.play('tap');
      this.startNewRun();
    });

    window.addEventListener('pagehide', () => this.persistProgress());
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'hidden') {
        this.persistProgress();
      }
    });

    this.el.btnTitleRules.addEventListener('click', () => {
      audio.unlock();
      audio.play('tap');
      this.openRules();
    });

    this.el.btnRules.addEventListener('click', () => {
      audio.play('tap');
      this.openRules();
    });

    this.el.btnCloseRules.addEventListener('click', () => {
      audio.play('tap');
      this.el.overlayRules.classList.remove('active');
    });

    this.el.btnTitleGuide.addEventListener('click', () => {
      audio.unlock();
      audio.play('tap');
      this.openGuide();
    });

    this.el.btnGuide.addEventListener('click', () => {
      audio.play('tap');
      this.openGuide();
    });

    this.el.btnCloseGuide.addEventListener('click', () => {
      audio.play('tap');
      this.el.overlayGuide.classList.remove('active');
    });

    this.el.guideTabs.addEventListener('click', (e) => {
      const btn = (e.target as HTMLElement).closest('.guide-tab') as HTMLElement | null;
      if (!btn) return;
      const cat = (btn.dataset.cat ?? 'all') as 'all' | PropertyCategory;
      this.activeGuideCat = cat;
      this.el.guideTabs.querySelectorAll('.guide-tab').forEach((t) => {
        t.classList.toggle('active', t === btn);
      });
      audio.play('tap');
      this.renderGuide();
    });

    this.el.btnMute.addEventListener('click', () => {
      audio.unlock();
      const muted = audio.toggleMute();
      this.el.btnMute.textContent = muted ? '音效: 关' : '音效: 开';
    });

    this.el.btnRestart.addEventListener('click', () => {
      audio.play('erase');
      this.startNewRun();
    });

    this.el.btnClear.addEventListener('click', () => this.clearSelection());
    this.el.btnDiscard.addEventListener('click', () => this.discardSelected());
    this.el.btnPlay.addEventListener('click', () => this.playSelected());

    this.el.operatorBar.addEventListener('click', (e) => {
      const btn = (e.target as HTMLElement).closest('.op-btn') as HTMLElement | null;
      if (!btn) return;
      const op = btn.dataset.op as OperatorType | undefined;
      if (op) this.addOperator(op);
    });

    this.el.btnShopOverclock.addEventListener('click', () => this.buyOverclock());
    this.el.btnShopReroll.addEventListener('click', () => this.rerollShop());
    this.el.btnShopNext.addEventListener('click', () => this.advanceToNextRound());

    this.el.btnPlayAgain.addEventListener('click', () => {
      audio.play('tap');
      this.el.overlayEnd.classList.remove('active');
      this.startNewRun();
    });

    // Click backdrop of guide / rules modals to close
    this.el.overlayGuide.addEventListener('click', (e) => {
      if (e.target === this.el.overlayGuide) {
        this.el.overlayGuide.classList.remove('active');
      }
    });
    this.el.overlayRules.addEventListener('click', (e) => {
      if (e.target === this.el.overlayRules) {
        this.el.overlayRules.classList.remove('active');
      }
    });

    // Keyboard shortcuts
    window.addEventListener('keydown', (e) => {
      if (this.el.overlayRules.classList.contains('active')) {
        if (e.key === 'Escape' || e.key.toLowerCase() === 'r') {
          this.el.overlayRules.classList.remove('active');
        }
        return;
      }
      if (this.el.overlayGuide.classList.contains('active')) {
        if (e.key === 'Escape' || e.key.toLowerCase() === 'g') {
          this.el.overlayGuide.classList.remove('active');
        }
        return;
      }
      if (this.phase === 'title') {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          audio.unlock();
          this.startNewRun();
        }
        return;
      }
      if (this.phase !== 'playing') return;

      if (e.key >= '1' && e.key <= '5') {
        const idx = Number(e.key) - 1;
        this.selectCardIndex(idx);
      } else if (e.key === '+') {
        e.preventDefault();
        this.addOperator('+');
      } else if (e.key === '-') {
        e.preventDefault();
        this.addOperator('-');
      } else if (e.key === '*') {
        e.preventDefault();
        this.addOperator('×');
      } else if (e.key === '/') {
        e.preventDefault();
        this.addOperator('÷');
      } else if (e.key === '|') {
        e.preventDefault();
        this.addOperator('concat');
      } else if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        this.playSelected();
      } else if (e.key === 'Backspace') {
        e.preventDefault();
        if (this.formulaCards.length > 0) {
          this.removeFormulaItem(this.formulaCards.length - 1);
        }
      } else if (e.key.toLowerCase() === 'd') {
        e.preventDefault();
        this.discardSelected();
      } else if (e.key === 'Escape' || e.key.toLowerCase() === 'c') {
        this.clearSelection();
      } else if (e.key.toLowerCase() === 'g') {
        this.openGuide();
      } else if (e.key.toLowerCase() === 'r') {
        this.openRules();
      }
    });
  }

  public startNewRun(): void {
    this.el.overlayTitle.classList.remove('active');
    this.el.overlayShop.classList.remove('active');
    this.el.overlayEnd.classList.remove('active');
    this.el.overlayGuide.classList.remove('active');
    this.el.overlayRules.classList.remove('active');

    this.phase = 'playing';
    this.round = 1;
    this.score = 0;
    this.coins = 3;
    this.combo = 0;
    this.overclockLevel = 0;
    this.bestSingleHit = 0;
    this.modules = [];
    this.formulaCards = [];
    this.activeBreakdown = null;
    this.pendingRoundClear = false;
    this.pendingDefeat = false;

    this.startRound(1);
    const rect = this.el.enemySigilWrap.getBoundingClientRect();
    this.fx.spawnChalkBurst(rect.left + rect.width / 2, rect.top + rect.height / 2, '#fde068', 24, 150);
  }

  private startRound(roundNum: number): void {
    this.round = roundNum;
    const baseEnemy = createEnemyForRound(roundNum);
    this.enemy = baseEnemy;
    this.enemyHp = baseEnemy.maxHp;

    const extraBuffer = this.modules.filter((m) => m.id === 'buffer_register').length;
    this.playsLeft = BASE_PLAYS + extraBuffer;
    this.discardsLeft = BASE_DISCARDS + extraBuffer;

    this.deck = [];
    this.discardPile = [];
    this.hand = [];
    this.formulaCards = [];
    this.activeBreakdown = null;
    this.phase = 'playing';

    this.drawUpToHandSize();
    this.resetScannerIdle();
    this.renderAll();
    this.persistProgress();
  }

  private persistProgress(): void {
    if (this.phase !== 'playing' && this.phase !== 'shop') return;
    const progress: SavedRunProgress = {
      version: 2,
      savedAt: Date.now(),
      phase: this.phase,
      round: this.round,
      score: this.score,
      coins: this.coins,
      combo: this.combo,
      overclockLevel: this.overclockLevel,
      bestSingleHit: this.bestSingleHit,
      enemy: this.enemy,
      enemyHp: this.enemyHp,
      deck: this.deck,
      discardPile: this.discardPile,
      hand: this.hand,
      playsLeft: this.playsLeft,
      discardsLeft: this.discardsLeft,
      modules: this.modules,
      shopOffers: this.shopOffers,
    };
    this.savedProgress = progress;
    void saveRunProgress(progress);
  }

  public resumeSavedRun(): void {
    const saved = this.savedProgress;
    if (!saved) {
      this.startNewRun();
      return;
    }
    this.el.overlayTitle.classList.remove('active');
    this.el.overlayEnd.classList.remove('active');
    this.el.overlayGuide.classList.remove('active');
    this.el.overlayRules.classList.remove('active');

    this.round = saved.round;
    this.score = saved.score;
    this.coins = saved.coins;
    this.combo = saved.combo;
    this.overclockLevel = saved.overclockLevel;
    this.bestSingleHit = saved.bestSingleHit;
    this.enemy = saved.enemy;
    this.enemyHp = saved.enemyHp;
    this.deck = saved.deck;
    this.discardPile = saved.discardPile;
    this.hand = saved.hand;
    this.playsLeft = saved.playsLeft;
    this.discardsLeft = saved.discardsLeft;
    this.modules = saved.modules;
    this.shopOffers = Array.isArray(saved.shopOffers) ? saved.shopOffers : [];
    this.formulaCards = [];
    this.activeBreakdown = null;
    this.pendingRoundClear = false;
    this.pendingDefeat = false;

    this.resetScannerIdle();
    if (saved.phase === 'shop') {
      this.phase = 'shop';
      this.renderAll();
      this.el.shopSubtitle.textContent = `已恢复第 ${this.round} 关后商店进度`;
      this.renderShop();
      this.el.overlayShop.classList.add('active');
    } else {
      this.phase = 'playing';
      this.el.overlayShop.classList.remove('active');
      this.renderAll();
    }
  }

  private drawUpToHandSize(): void {
    while (this.hand.length < HAND_SIZE) {
      this.hand.push(createRandomNumberCard());
    }
  }

  public selectCardIndex(idx: number): void {
    if (this.phase !== 'playing') return;
    if (idx < 0 || idx >= this.hand.length) return;
    const card = this.hand[idx];
    this.toggleCard(card.id);
  }

  private getSelectedNumberIds(): string[] {
    return this.formulaCards.filter((c) => c.kind === 'number').map((c) => c.id);
  }

  private toggleCard(cardId: string): void {
    if (this.phase !== 'playing') return;
    const existingIdx = this.formulaCards.findIndex((c) => c.kind === 'number' && c.id === cardId);
    if (existingIdx >= 0) {
      this.formulaCards.splice(existingIdx, 1);
      audio.play('tap', 0.9);
      this.renderSelectionAndHand();
      return;
    }

    const card = this.hand.find((c) => c.id === cardId);
    if (!card) return;
    const last = this.formulaCards[this.formulaCards.length - 1];
    if (last && last.kind === 'number') {
      audio.play('error');
      this.el.previewMod.textContent = '请先点击上方运算符 (+ − × ÷ ‖)，再选择下一个数字';
      return;
    }
    if (this.getSelectedNumberIds().length >= MAX_SELECT) {
      audio.play('error');
      return;
    }
    this.formulaCards.push(card);
    audio.play('tap', 1.05 + this.formulaCards.length * 0.04);
    this.renderSelectionAndHand();
  }

  public addOperator(op: OperatorType): void {
    if (this.phase !== 'playing') return;
    if (this.formulaCards.length === 0) {
      audio.play('error');
      this.el.previewMod.textContent = '请先点选一个数字，再加入运算符';
      return;
    }
    const last = this.formulaCards[this.formulaCards.length - 1];
    const opCard = createOperatorCard(op);
    if (last.kind === 'operator') {
      this.formulaCards[this.formulaCards.length - 1] = opCard;
      audio.play('tap', 1.0);
    } else {
      this.formulaCards.push(opCard);
      audio.play('tap', 1.1);
    }
    this.renderSelectionAndHand();
  }

  private removeFormulaItem(index: number): void {
    if (this.phase !== 'playing') return;
    if (index < 0 || index >= this.formulaCards.length) return;
    this.formulaCards.splice(index, 1);
    audio.play('tap', 0.9);
    this.renderSelectionAndHand();
  }

  private clearSelection(): void {
    if (this.phase !== 'playing' || this.formulaCards.length === 0) return;
    this.formulaCards = [];
    audio.play('erase');
    this.renderSelectionAndHand();
  }

  public discardSelected(): void {
    if (this.phase !== 'playing') return;
    const selectedIds = this.getSelectedNumberIds();
    if (this.discardsLeft <= 0 || selectedIds.length === 0) {
      audio.play('error');
      return;
    }
    this.discardsLeft--;
    const selectedSet = new Set(selectedIds);
    this.hand = this.hand.map((c) => (selectedSet.has(c.id) ? createRandomNumberCard() : c));
    this.formulaCards = [];
    audio.play('erase');

    const rect = this.el.handCards.getBoundingClientRect();
    this.fx.spawnChalkBurst(rect.left + rect.width / 2, rect.top + 30, '#fb7185', 16, 130);
    this.renderAll();
    this.persistProgress();
  }

  public playSelected(): void {
    if (this.phase !== 'playing') return;
    if (this.playsLeft <= 0) {
      audio.play('error');
      return;
    }

    const selectedCards = this.getSelectedCards();
    const breakdown = computeAttackBreakdown(
      selectedCards,
      this.enemy,
      this.modules,
      this.combo,
      this.overclockLevel
    );
    if (!breakdown) {
      audio.play('error');
      return;
    }

    this.playsLeft--;
    this.activeBreakdown = breakdown;
    this.phase = 'resolving';
    this.resolveTimer = 0;
    this.resolveIndex = 0;
    this.attackApplied = false;

    // Track discovered properties
    for (const p of breakdown.properties) {
      this.runDiscoveredProps.add(p.id);
    }
    if (breakdown.properties.length > 0 || breakdown.congruenceExact) {
      this.combo++;
    } else {
      this.combo = 0;
    }

    // Consume used number cards and refill with new 1~99 random numbers after resolving
    const usedIds = new Set(this.getSelectedNumberIds());
    this.hand = this.hand.filter((c) => !usedIds.has(c.id));
    this.formulaCards = [];

    // Clear scanner UI to prepare sequential popups
    this.el.scannerIdle.style.display = 'none';
    this.el.scannerPills.innerHTML = '';
    this.el.scannerTotal.textContent = '';

    // Disable action buttons while resolving
    this.renderButtons();
    this.renderCounters();
    this.renderHand();
  }

  private stepResolving(dt: number): void {
    if (this.phase !== 'resolving' || !this.activeBreakdown) return;

    this.resolveTimer += dt;
    const stepInterval = 0.14;

    while (
      this.resolveIndex < this.activeBreakdown.steps.length &&
      this.resolveTimer >= this.resolveIndex * stepInterval
    ) {
      const step = this.activeBreakdown.steps[this.resolveIndex];
      this.showScannerStep(step, this.resolveIndex);
      this.resolveIndex++;
    }

    const impactTime = this.activeBreakdown.steps.length * stepInterval + 0.14;
    if (!this.attackApplied && this.resolveTimer >= impactTime) {
      this.attackApplied = true;
      this.applyAttackImpact();
    }

    const endWait = this.pendingRoundClear || this.pendingDefeat ? 0.6 : 0.14;
    if (this.attackApplied && this.resolveTimer >= impactTime + endWait) {
      this.completeAttackTransition();
    }
  }

  private showScannerStep(step: AttackBreakdown['steps'][number], idx: number): void {
    const pill = document.createElement('div');
    pill.className = 'scan-pill';
    if (step.isDefenseBreak) pill.classList.add('defense-break');
    if (step.isDefenseBlock) pill.classList.add('defense-block');
    pill.style.color = step.color;
    pill.textContent = `${step.label} (${step.detail})`;
    this.el.scannerPills.appendChild(pill);

    const rect = this.el.scannerPills.getBoundingClientRect();
    const px = rect.left + Math.min(rect.width - 40, 60 + idx * 65);
    const py = rect.top + 20;
    this.fx.spawnChalkBurst(px, py, step.color, step.isShieldBreak ? 28 : 11, 140);

    if (step.isShieldBreak) {
      audio.play('shieldBreak');
    } else if (step.isDefenseBlock) {
      audio.play('error', 0.85);
    } else if (step.isDefenseBreak) {
      audio.play('chime', 1.35);
    } else {
      audio.play('chime', 0.92 + Math.min(0.65, idx * 0.07));
    }
  }

  private applyAttackImpact(): void {
    if (!this.activeBreakdown) return;
    const bd = this.activeBreakdown;

    const shieldPart = bd.shieldFactor > 1 ? ` × 破盾 ${bd.shieldFactor}×` : '';
    const defensePart = bd.defenseFactor < 1 ? ` × 防御减伤 ${bd.defenseFactor}×` : '';
    this.el.scannerTotal.textContent = `计算式: 基础 ${bd.finalBase} × 特征倍率 ${bd.preShieldMult}×${shieldPart}${defensePart} = ${bd.totalDamage} 伤害!`;

    this.enemyHp = Math.max(0, this.enemyHp - bd.totalDamage);
    this.score += bd.totalDamage;
    this.coins += bd.bonusCoins;
    this.bestSingleHit = Math.max(this.bestSingleHit, bd.totalDamage);

    // Enemy hit visual & FX
    const sigilRect = this.el.enemySigilWrap.getBoundingClientRect();
    const ex = sigilRect.left + sigilRect.width / 2;
    const ey = sigilRect.top + sigilRect.height / 2;
    const calloutX = Math.max(88, ex);
    let calloutY = ey + 10;

    this.el.enemySigilWrap.classList.remove('hit', 'shield-broken');
    void this.el.enemySigilWrap.offsetWidth;
    this.el.enemySigilWrap.classList.add('hit');
    if (bd.congruenceExact || bd.congruenceNear) {
      this.el.enemySigilWrap.classList.add('shield-broken');
      this.fx.spawnShockRing(ex, ey, '#fde068', 150);
      this.fx.spawnChalkBurst(ex, ey, '#fde068', 34, 240);
      this.fx.triggerShake(10, 0.28);
      const label = bd.dualShieldBroken ? `双盾全破 -${bd.totalDamage}!` : `破盾 -${bd.totalDamage}!`;
      this.fx.spawnCallout(calloutX, ey - 22, label, '#fde068', 30);
    } else {
      audio.play('hit');
      this.fx.spawnChalkBurst(ex, ey, '#fb7185', 22, 175);
      this.fx.triggerShake(5, 0.16);
      this.fx.spawnCallout(calloutX, ey - 18, `-${bd.totalDamage}`, '#fb7185', 26);
    }

    if (bd.defenseBlockedCount > 0) {
      const pct = Math.round((1 - bd.defenseFactor) * 100);
      const firstBlocked = bd.defenseResults.find((r) => !r.countered && !r.triggersRegen);
      let blockLabel = `防御减伤 -${pct}%`;
      if (bd.defenseBlockedCount === 1 && firstBlocked) {
        if (firstBlocked.state.type === 'parity_odd' || firstBlocked.state.type === 'parity_even') {
          blockLabel = `结界减伤 -${pct}%`;
        } else if (firstBlocked.state.type === 'trait_trial') {
          blockLabel = `试炼减伤 -${pct}%`;
        } else if (firstBlocked.state.type === 'value_barrier') {
          blockLabel = `低数壁垒 -${pct}%`;
        } else {
          blockLabel = `壁垒减伤 -${pct}%`;
        }
      }
      this.fx.spawnCallout(calloutX, calloutY, blockLabel, '#fb7185', 16);
      calloutY += 26;
    } else if (bd.defenseBrokenCount > 0) {
      this.fx.spawnCallout(calloutX, calloutY, '破除防御姿态!', '#6ee7b7', 16);
      this.fx.spawnChalkBurst(ex, ey, '#6ee7b7', 14, 150);
      calloutY += 26;
    }

    if (bd.bonusCoins > 0) {
      audio.play('coin');
    }

    this.syncRecords();
    this.renderTopHud();
    this.renderEnemy();

    if (this.enemyHp <= 0) {
      this.pendingRoundClear = true;
    } else {
      let enemyChanged = false;
      if (bd.congruenceExact) {
        const shift = Math.max(1, Math.floor(this.enemy.modBase / 2));
        this.enemy.modTarget = (this.enemy.modTarget + shift) % this.enemy.modBase;
        this.fx.spawnCallout(calloutX, calloutY, '护盾余数已重铸!', '#67e8f9', 15);
        calloutY += 24;
        enemyChanged = true;
      }

      if (bd.regenTriggered && bd.regenAmount > 0) {
        this.enemyHp = Math.min(this.enemy.maxHp, this.enemyHp + bd.regenAmount);
        this.fx.spawnCallout(calloutX, calloutY, `同余再生 +${bd.regenAmount}`, '#fb923c', 16);
        this.fx.spawnChalkBurst(ex, ey, '#fb923c', 14, 130);
        calloutY += 24;
        enemyChanged = true;
      }

      const rotated = rotateEnemyDefense(this.enemy);
      if (rotated) {
        this.fx.spawnCallout(calloutX, calloutY, `姿态轮换 → ${rotated.name}`, '#67e8f9', 15);
        enemyChanged = true;
      }

      if (enemyChanged) {
        this.renderEnemy();
      }

      if (this.playsLeft <= 0) {
        this.pendingDefeat = true;
      }
    }
  }

  private completeAttackTransition(): void {
    this.activeBreakdown = null;
    if (this.pendingRoundClear) {
      this.onEnemyDefeated();
      return;
    }
    if (this.pendingDefeat) {
      this.onDefeat();
      return;
    }
    this.drawUpToHandSize();
    this.phase = 'playing';
    this.renderAll();
    this.persistProgress();
  }

  private onEnemyDefeated(): void {
    this.pendingRoundClear = false;
    audio.play('victory');
    const unusedPlayBonus = this.playsLeft * 1;
    const totalCoinsEarned = this.enemy.rewardCoins + unusedPlayBonus;
    this.coins += totalCoinsEarned;
    this.score += unusedPlayBonus * 25;
    this.syncRecords();

    this.renderAll();
    // Infinite progression: every cleared round opens the module shop before advancing to round + 1
    this.openShop(totalCoinsEarned);
  }

  private onDefeat(): void {
    this.pendingDefeat = false;
    this.phase = 'gameover';
    this.savedProgress = null;
    void clearRunProgress();
    this.syncRecords();
    this.renderAll();
    this.showEndModal();
  }

  private syncRecords(): void {
    const mergedProps = Array.from(new Set([...this.records.discoveredProps, ...this.runDiscoveredProps]));
    this.records = {
      highScore: Math.max(this.records.highScore, this.score),
      bestRound: Math.max(this.records.bestRound, this.round),
      discoveredProps: mergedProps,
    };
    void saveRecords(this.records);
    this.el.titleBest.textContent = `历史最高分: ${this.records.highScore} · 最高关卡: 第 ${this.records.bestRound} 关`;
  }

  private getOverclockCost(): number {
    return 5 + this.overclockLevel * 4 + Math.floor(Math.max(0, this.overclockLevel - 3) * 2);
  }

  private openShop(earnedCoins = 0): void {
    this.phase = 'shop';
    this.rollShopOffers();
    this.el.shopSubtitle.textContent =
      earnedCoins > 0
        ? `第 ${this.round} 关突破！获得 ${earnedCoins} 粉笔币（含剩余出牌奖励）`
        : '挑选运算模块强化你的数论终端';
    this.renderShop();
    this.el.overlayShop.classList.add('active');
    this.persistProgress();
  }

  private rollShopOffers(): void {
    const ownedIds = new Set(this.modules.map((m) => m.id));
    const pool = MODULES_CATALOG.filter((m) => !ownedIds.has(m.id));
    const picked = shuffleArray(pool.length >= 3 ? pool : MODULES_CATALOG).slice(0, 3);
    this.shopOffers = picked.map((m) => ({ ...m, sold: false }));
  }

  private rerollShop(): void {
    if (this.coins < 2) {
      audio.play('error');
      return;
    }
    this.coins -= 2;
    audio.play('erase');
    this.rollShopOffers();
    this.renderShop();
    this.renderTopHud();
    this.persistProgress();
  }

  private buyOverclock(): void {
    const cost = this.getOverclockCost();
    if (this.coins < cost) {
      audio.play('error');
      return;
    }
    this.coins -= cost;
    this.overclockLevel++;
    audio.play('coin');
    this.renderShop();
    this.renderTopHud();
    this.persistProgress();
  }

  private buyModule(idx: number): void {
    const offer = this.shopOffers[idx];
    if (!offer || offer.sold) return;
    if (this.coins < offer.cost) {
      audio.play('error');
      return;
    }
    if (this.modules.length >= MAX_MODULES) {
      audio.play('error');
      this.el.shopSubtitle.textContent = '模块槽位已满（请先点击下方已装配模块卸下后再购买）';
      return;
    }
    this.coins -= offer.cost;
    this.modules.push({ ...offer });
    offer.sold = true;
    audio.play('coin');
    this.renderShop();
    this.renderTopHud();
    this.persistProgress();
  }

  private sellModule(idx: number): void {
    const mod = this.modules[idx];
    if (!mod) return;
    const refund = Math.max(1, Math.floor(mod.cost / 2));
    this.modules.splice(idx, 1);
    this.coins += refund;
    audio.play('coin');
    this.renderShop();
    this.renderTopHud();
    this.persistProgress();
  }

  private advanceToNextRound(): void {
    audio.play('tap');
    this.el.overlayShop.classList.remove('active');
    this.startRound(this.round + 1);
  }

  private openRules(): void {
    this.el.overlayRules.classList.add('active');
  }

  private openGuide(): void {
    this.renderGuide();
    this.el.overlayGuide.classList.add('active');
  }

  private showEndModal(): void {
    this.el.overlayEnd.classList.add('active');
    this.el.endBadge.textContent = '无限演算终止';
    this.el.endTitle.textContent = `止步于第 ${this.round} 关`;
    this.el.endSubtitle.textContent = `${this.enemy.name} 的同余护盾仍未完全击碎，总结公式再来挑战极限！`;

    this.el.endStats.innerHTML = `
      <div class="end-stat-box">
        <div class="end-stat-label">本局总分</div>
        <div class="end-stat-val">${this.score}</div>
      </div>
      <div class="end-stat-box">
        <div class="end-stat-label">最高单次伤害</div>
        <div class="end-stat-val">${this.bestSingleHit}</div>
      </div>
      <div class="end-stat-box">
        <div class="end-stat-label">突破关卡</div>
        <div class="end-stat-val">第 ${this.round} 关</div>
      </div>
      <div class="end-stat-box">
        <div class="end-stat-label">本局触发特征</div>
        <div class="end-stat-val">${this.runDiscoveredProps.size} / ${PROPERTIES.length}</div>
      </div>
    `;
  }

  private getSelectedCards(): Card[] {
    return this.formulaCards;
  }

  private resetScannerIdle(): void {
    this.el.scannerIdle.style.display = 'block';
    this.el.scannerPills.innerHTML = '';
    this.el.scannerTotal.textContent = '';
  }

  private renderAll(): void {
    this.renderTopHud();
    this.renderEnemy();
    this.renderCounters();
    this.renderSelectionAndHand();
  }

  private renderTopHud(): void {
    this.el.roundPill.textContent = `第 ${this.round} / ∞ 关`;
    this.el.coinPill.textContent = `粉笔币: ${this.coins}`;
    this.el.scorePill.textContent = `总分: ${this.score}`;
    this.el.comboPill.textContent = `连击: ${this.combo}`;
    this.el.comboPill.classList.toggle('hot', this.combo > 0);

    this.el.modulesStrip.innerHTML = '';
    for (let i = 0; i < MAX_MODULES; i++) {
      const mod = this.modules[i];
      const slot = document.createElement('div');
      slot.className = mod ? 'module-slot filled' : 'module-slot';
      if (mod) {
        slot.style.borderColor = mod.accent;
        slot.style.color = mod.accent;
        slot.textContent = mod.shortTag;
        slot.addEventListener('mouseenter', (e) => this.showTooltip(e, `${mod.name}：${mod.description}`));
        slot.addEventListener('mouseleave', () => this.hideTooltip());
        slot.addEventListener('click', (e) => {
          this.showTooltip(e, `${mod.name}：${mod.description}`);
        });
      } else {
        slot.textContent = '空槽位';
      }
      this.el.modulesStrip.appendChild(slot);
    }
  }

  private renderEnemy(previewBreakdown?: AttackBreakdown | null): void {
    this.el.enemyTag.textContent = this.enemy.tag;
    this.el.enemyName.textContent = this.enemy.name;
    this.el.enemyHpText.textContent = `${this.enemyHp} / ${this.enemy.maxHp}`;
    const pct = Math.max(0, Math.min(100, (this.enemyHp / this.enemy.maxHp) * 100));
    this.el.enemyHpBar.style.width = `${pct}%`;

    const modExtra =
      this.enemy.modBase === 2 && this.enemy.modTarget === 0
        ? ' (偶数)'
        : this.enemy.modBase === 2 && this.enemy.modTarget === 1
          ? ' (奇数)'
          : '';
    this.el.shieldCond.textContent = `≡ ${this.enemy.modTarget} (mod ${this.enemy.modBase})${modExtra}`;

    const hasRes = this.modules.some((m) => m.id === 'mod_resonance');
    if (this.enemy.secondCond) {
      this.el.shieldTitle.textContent = '双重同余护盾';
      this.el.shieldSecond.hidden = false;
      this.el.shieldSecond.textContent = `附加条件: ${this.enemy.secondCond.label}`;
      this.el.shieldHint.textContent = hasRes
        ? '共振仪：单中主盾 2× · 双条件全破 4× (+2 币)'
        : '单中主盾 1.5× · 双条件全破 2.8× (+2 币)';
    } else {
      this.el.shieldTitle.textContent = '同余护盾';
      this.el.shieldSecond.hidden = true;
      this.el.shieldHint.textContent = hasRes
        ? '共振仪激活：命中破盾 3× 伤害 + 1 粉笔币'
        : '命中余数破盾 2× 伤害 + 1 粉笔币';
    }

    this.renderEnemyDefenses(previewBreakdown);
    this.renderEnemySigilSvg();
  }

  private renderEnemyDefenses(previewBreakdown?: AttackBreakdown | null): void {
    const defenses = this.enemy.defenses ?? [];
    const nextRotate = getNextRotatingDefense(this.enemy);

    if (defenses.length === 0 && !nextRotate) {
      this.el.defenseStates.hidden = true;
      this.el.defenseStates.innerHTML = '';
      return;
    }

    this.el.defenseStates.hidden = false;
    this.el.defenseStates.innerHTML = '';

    const header = document.createElement('div');
    header.className = 'defense-states-header';

    const title = document.createElement('span');
    title.className = 'defense-states-title';
    title.textContent = defenses.length > 1 ? `敌方防御姿态 (${defenses.length})` : '敌方防御姿态';
    header.appendChild(title);

    if (nextRotate) {
      const rot = document.createElement('span');
      rot.className = 'defense-rotate-hint';
      rot.textContent = `↻ 受击后切换 → ${nextRotate.name}`;
      header.appendChild(rot);
    }

    this.el.defenseStates.appendChild(header);

    const list = document.createElement('div');
    list.className = 'defense-badges';

    defenses.forEach((def, idx) => {
      const evalRes = previewBreakdown?.defenseResults?.[idx];
      const badge = document.createElement('div');
      badge.className = 'defense-badge';
      badge.style.borderColor = def.accent;

      if (evalRes) {
        badge.classList.add(evalRes.countered ? 'countered' : 'blocked');
      }

      const top = document.createElement('div');
      top.className = 'defense-badge-top';

      const nameEl = document.createElement('span');
      nameEl.className = 'defense-badge-name';
      nameEl.style.color = def.accent;
      nameEl.textContent = `◆ ${def.name}`;
      top.appendChild(nameEl);

      if (evalRes) {
        const statusEl = document.createElement('span');
        statusEl.className = `defense-badge-status ${
          evalRes.countered ? 'ok' : evalRes.triggersRegen ? 'regen' : 'warn'
        }`;
        statusEl.textContent = evalRes.countered
          ? `✓ ${evalRes.statusText}`
          : evalRes.triggersRegen
            ? `⚠ ${evalRes.statusText}`
            : `✕ ${evalRes.statusText}`;
        top.appendChild(statusEl);
      }

      const descEl = document.createElement('div');
      descEl.className = 'defense-badge-desc';
      descEl.textContent = def.shortDesc;

      badge.append(top, descEl);
      list.appendChild(badge);
    });

    this.el.defenseStates.appendChild(list);
  }

  private renderEnemySigilSvg(): void {
    const color = this.enemy.isBoss ? '#fde068' : '#67e8f9';
    const type = this.enemy.sigilType;
    let inner = '';
    if (type === 'triangle') {
      inner = `
        <polygon points="60,16 102,92 18,92" fill="none" stroke="${color}" stroke-width="3" stroke-dasharray="6 3"/>
        <circle cx="60" cy="66" r="14" fill="none" stroke="#f3f1e6" stroke-width="2.5"/>
      `;
    } else if (type === 'pentagon') {
      inner = `
        <polygon points="60,14 104,46 87,98 33,98 16,46" fill="none" stroke="${color}" stroke-width="3"/>
        <polygon points="60,30 86,84 34,84" fill="none" stroke="#fde068" stroke-width="2" stroke-dasharray="4 3"/>
      `;
    } else if (type === 'square') {
      inner = `
        <rect x="24" y="24" width="72" height="72" fill="none" stroke="${color}" stroke-width="3"/>
        <rect x="38" y="38" width="44" height="44" transform="rotate(45 60 60)" fill="none" stroke="#6ee7b7" stroke-width="2.5"/>
      `;
    } else if (type === 'spiral') {
      inner = `
        <circle cx="60" cy="60" r="42" fill="none" stroke="${color}" stroke-width="2.5" stroke-dasharray="8 4"/>
        <path d="M60,60 m0,-4 a4,4 0 1,1 -4,4 a10,10 0 1,1 10,10 a18,18 0 1,1 -18,-18 a26,26 0 1,1 26,26" fill="none" stroke="#fde068" stroke-width="2.8"/>
      `;
    } else if (type === 'nonagon') {
      inner = `
        <circle cx="60" cy="60" r="42" fill="none" stroke="${color}" stroke-width="2.5"/>
        <polygon points="60,18 96,42 96,78 60,102 24,78 24,42" fill="none" stroke="#f472b6" stroke-width="2.5"/>
        <circle cx="60" cy="60" r="12" fill="none" stroke="#f3f1e6" stroke-width="2"/>
      `;
    } else {
      inner = `
        <circle cx="60" cy="60" r="45" fill="none" stroke="#fde068" stroke-width="3" stroke-dasharray="7 4"/>
        <polygon points="60,14 100,84 20,84" fill="none" stroke="#67e8f9" stroke-width="2.5"/>
        <polygon points="60,106 20,36 100,36" fill="none" stroke="#fb7185" stroke-width="2.5"/>
        <circle cx="60" cy="60" r="10" fill="#fde068" opacity="0.8"/>
      `;
    }
    this.el.enemySigil.innerHTML = inner;
  }

  private renderCounters(): void {
    this.el.playsChip.textContent = `出牌: ${this.playsLeft}`;
    this.el.discardsChip.textContent = `重随: ${this.discardsLeft}`;
    this.el.deckChip.textContent = `随机池: 1~99`;
  }

  private renderSelectionAndHand(): void {
    const selected = this.getSelectedCards();
    const evalRes = evaluateSelection(selected);
    const usedNumCount = this.getSelectedNumberIds().length;

    this.el.selectionCount.textContent = `已用 ${usedNumCount}/${MAX_SELECT} 数字`;
    this.el.selectionCount.classList.toggle('full', usedNumCount >= MAX_SELECT);

    // Formula slots
    this.el.formulaSlots.innerHTML = '';
    if (selected.length === 0) {
      const ph = document.createElement('div');
      ph.className = 'formula-placeholder';
      ph.textContent = '点选下方数字与运算符组成算式…';
      this.el.formulaSlots.appendChild(ph);
    } else {
      selected.forEach((card, idx) => {
        const chip = document.createElement('button');
        chip.type = 'button';
        chip.className = card.kind === 'operator' ? 'formula-chip op' : 'formula-chip';
        chip.textContent = card.label;
        chip.title = '点击移出算式';
        chip.addEventListener('click', () => this.removeFormulaItem(idx));
        this.el.formulaSlots.appendChild(chip);
      });
    }

    this.el.formulaEquals.textContent =
      evalRes.valid && evalRes.value !== null ? `= ${evalRes.value}` : '= ?';

    // Live congruence & formula breakdown preview (final total damage hidden until played)
    this.el.previewTraits.innerHTML = '';
    this.el.previewDefense.hidden = true;
    this.el.previewDefense.innerHTML = '';
    this.el.previewMod.className = 'preview-mod mono';
    this.el.shieldBox.classList.remove('matched');
    this.el.shieldSecond.classList.remove('met');
    this.el.previewCalc.className = 'preview-calc mono';

    let previewBd: AttackBreakdown | null = null;

    if (evalRes.valid && evalRes.value !== null) {
      const bd = computeAttackBreakdown(
        selected,
        this.enemy,
        this.modules,
        this.combo,
        this.overclockLevel
      );
      previewBd = bd;
      const n = evalRes.value;
      const rem = n % this.enemy.modBase;

      if (bd) {
        if (this.enemy.secondCond && bd.secondCondMet) {
          this.el.shieldSecond.classList.add('met');
        }

        if (bd.dualShieldBroken) {
          this.el.previewMod.classList.add('hit');
          this.el.previewMod.textContent = `${n} ≡ ${rem} (mod ${this.enemy.modBase}) · 双重条件全破!`;
          this.el.shieldBox.classList.add('matched');
        } else if (bd.congruenceExact) {
          this.el.previewMod.classList.add('hit');
          this.el.previewMod.textContent = this.enemy.secondCond
            ? `${n} ≡ ${rem} (mod ${this.enemy.modBase}) · 命中主护盾 (半破)`
            : `${n} ≡ ${rem} (mod ${this.enemy.modBase}) · 同余命中破盾!`;
          this.el.shieldBox.classList.add('matched');
        } else if (bd.congruenceNear) {
          this.el.previewMod.classList.add('near');
          this.el.previewMod.textContent = `${n} ≡ ${rem} (mod ${this.enemy.modBase}) · 校准器擦边破盾!`;
          this.el.shieldBox.classList.add('matched');
        } else {
          this.el.previewMod.textContent = `${n} mod ${this.enemy.modBase} = ${rem} (需 ${this.enemy.modTarget}，未破盾仍可造成普通伤害)`;
        }

        if (bd.properties.length === 0) {
          const tag = document.createElement('span');
          tag.className = 'trait-preview-tag';
          tag.style.color = '#b3c0b8';
          tag.textContent = '普通整数';
          this.el.previewTraits.appendChild(tag);
        } else {
          for (const p of bd.properties) {
            const tag = document.createElement('span');
            tag.className = 'trait-preview-tag';
            tag.style.color = p.color;
            tag.textContent = `${p.name} +${p.multBonus}×`;
            this.el.previewTraits.appendChild(tag);
          }
          if (bd.resonateLimited) {
            const lim = document.createElement('span');
            lim.className = 'trait-preview-tag';
            lim.style.color = '#fde068';
            lim.textContent = `个位数限前2项 (+${bd.droppedProperties.length}未激活)`;
            this.el.previewTraits.appendChild(lim);
          }
        }

        if (bd.defenseResults.length > 0) {
          this.el.previewDefense.hidden = false;
          for (const dr of bd.defenseResults) {
            const dTag = document.createElement('span');
            dTag.className = `defense-preview-tag ${
              dr.countered ? 'ok' : dr.triggersRegen ? 'regen' : 'warn'
            }`;
            dTag.textContent = `${dr.state.name}：${dr.countered ? '✓ ' : dr.triggersRegen ? '⚠ ' : '✕ '}${dr.statusText}`;
            this.el.previewDefense.appendChild(dTag);
          }
        }

        const shieldText = bd.shieldFactor > 1 ? ` × 破盾 ${bd.shieldFactor}×` : '';
        const defenseText = bd.defenseFactor < 1 ? ` × 防御减伤 ${bd.defenseFactor}×` : '';
        this.el.previewCalc.classList.add('ready');
        if (bd.defenseFactor < 1) {
          this.el.previewCalc.classList.add('reduced');
        }
        this.el.previewCalc.textContent = `公式组成: 基础 ${bd.finalBase} × 特征倍率 ${bd.preShieldMult}×${shieldText}${defenseText} = ? 伤害`;
      }
    } else {
      this.el.previewMod.textContent = evalRes.errorHint;
      this.el.previewCalc.textContent =
        selected.length === 0
          ? '点选下方 1~99 数字与常驻运算符（+ − × ÷ ‖）组成算式'
          : '完成有效算式后，此处将展开基础分与倍率公式（总伤害出牌后结算）';
    }

    this.renderEnemyDefenses(previewBd);
    this.renderButtons(evalRes.valid);
    this.renderHand();
  }

  private renderButtons(isEvalValid?: boolean): void {
    const valid =
      isEvalValid !== undefined ? isEvalValid : evaluateSelection(this.getSelectedCards()).valid;
    const isPlaying = this.phase === 'playing';
    const selectedNumCount = this.getSelectedNumberIds().length;
    this.el.btnClear.disabled = !isPlaying || this.formulaCards.length === 0;
    this.el.btnDiscard.disabled =
      !isPlaying || selectedNumCount === 0 || this.discardsLeft <= 0;
    this.el.btnPlay.disabled = !isPlaying || !valid || this.playsLeft <= 0;

    const opButtons = this.el.operatorBar.querySelectorAll('.op-btn');
    opButtons.forEach((btn) => {
      (btn as HTMLButtonElement).disabled = !isPlaying;
    });
  }

  private renderHand(): void {
    this.el.handCards.innerHTML = '';
    const selectedNumIds = this.getSelectedNumberIds();
    this.hand.forEach((card, index) => {
      const selOrder = selectedNumIds.indexOf(card.id);
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'play-card';
      if (card.kind === 'operator') btn.classList.add('operator-card');
      if (selOrder >= 0) btn.classList.add('selected');

      const keyHint = document.createElement('span');
      keyHint.className = 'card-key-hint';
      keyHint.textContent = String(index + 1);
      btn.appendChild(keyHint);

      if (selOrder >= 0) {
        const badge = document.createElement('span');
        badge.className = 'card-order-badge';
        badge.textContent = String(selOrder + 1);
        btn.appendChild(badge);
      }

      const main = document.createElement('span');
      main.className = 'card-main';
      main.textContent = card.label;
      btn.appendChild(main);

      const sub = document.createElement('span');
      sub.className = 'card-sub';
      sub.textContent = card.subLabel;
      btn.appendChild(sub);

      btn.addEventListener('click', () => this.toggleCard(card.id));
      this.el.handCards.appendChild(btn);
    });
  }

  private renderShop(): void {
    this.el.shopWallet.textContent = `粉笔币: ${this.coins}`;
    this.el.btnShopReroll.disabled = this.coins < 2;
    this.el.btnShopNext.textContent = `进入第 ${this.round + 1} 关`;

    const ocCost = this.getOverclockCost();
    const curOc = getOverclockBonus(this.overclockLevel);
    const nextOc = getOverclockBonus(this.overclockLevel + 1);
    const dBase = nextOc.base - curOc.base;
    const dMult = Math.round((nextOc.mult - curOc.mult) * 100) / 100;
    this.el.shopOverclockTitle.textContent = `终端算力超频 Lv.${this.overclockLevel}（+${curOc.base} 基础 / +${curOc.mult.toFixed(2)}× · 下级 +${dBase} / +${dMult.toFixed(2)}×）`;
    this.el.btnShopOverclock.textContent = `超频强化 (${ocCost}币)`;
    this.el.btnShopOverclock.disabled = this.coins < ocCost;

    this.el.shopOwnedList.innerHTML = '';
    if (this.modules.length === 0) {
      const empty = document.createElement('span');
      empty.className = 'shop-section-label';
      empty.textContent = '暂无已装配模块';
      this.el.shopOwnedList.appendChild(empty);
    } else {
      this.modules.forEach((mod, idx) => {
        const chip = document.createElement('button');
        chip.type = 'button';
        chip.className = 'module-slot filled';
        chip.style.borderColor = mod.accent;
        chip.style.color = mod.accent;
        const refund = Math.max(1, Math.floor(mod.cost / 2));
        chip.textContent = `${mod.name} (卸下+${refund}币)`;
        chip.addEventListener('click', () => this.sellModule(idx));
        this.el.shopOwnedList.appendChild(chip);
      });
    }

    this.el.shopOffers.innerHTML = '';
    this.shopOffers.forEach((offer, idx) => {
      const card = document.createElement('div');
      card.className = 'offer-card';
      card.style.borderColor = offer.sold ? 'rgba(243,241,230,0.15)' : offer.accent;

      const top = document.createElement('div');
      top.className = 'offer-top';
      const name = document.createElement('span');
      name.className = 'offer-name';
      name.style.color = offer.accent;
      name.textContent = offer.name;
      const rarity = document.createElement('span');
      rarity.className = 'offer-rarity';
      rarity.style.color = offer.rarity === '稀有' ? '#fde068' : '#b3c0b8';
      rarity.textContent = offer.rarity;
      top.append(name, rarity);

      const desc = document.createElement('p');
      desc.className = 'offer-desc';
      desc.textContent = offer.description;

      const buyBtn = document.createElement('button');
      buyBtn.type = 'button';
      buyBtn.className = 'chalk-btn btn-primary';
      if (offer.sold) {
        buyBtn.textContent = '已装配';
        buyBtn.disabled = true;
      } else {
        buyBtn.textContent = `购买 (${offer.cost} 币)`;
        buyBtn.disabled = this.coins < offer.cost || this.modules.length >= MAX_MODULES;
        buyBtn.addEventListener('click', () => this.buyModule(idx));
      }

      card.append(top, desc, buyBtn);
      this.el.shopOffers.appendChild(card);
    });
  }

  private renderGuide(): void {
    this.el.guideProgress.textContent = `${this.runDiscoveredProps.size} / ${PROPERTIES.length}`;
    this.el.guideGrid.innerHTML = '';

    const list =
      this.activeGuideCat === 'all'
        ? PROPERTIES
        : PROPERTIES.filter((p) => p.category === this.activeGuideCat);

    for (const p of list) {
      const discovered = this.runDiscoveredProps.has(p.id);
      const item = document.createElement('div');
      item.className = 'guide-item';
      item.style.borderColor = discovered ? p.color : 'rgba(243, 241, 230, 0.2)';
      const rarityColor = RARITY_COLOR[p.rarity] ?? '#b3c0b8';

      item.innerHTML = `
        <div class="guide-item-head">
          <div class="guide-item-title-wrap">
            <span class="guide-item-name" style="color:${p.color}">${p.name} ${discovered ? '✓' : ''}</span>
            <span class="guide-rarity-badge" style="color:${rarityColor}">${p.rarity}</span>
          </div>
          <span class="guide-item-bonus">+${p.baseBonus} / +${p.multBonus}×</span>
        </div>
        <div class="guide-item-rule">${p.rule}</div>
        <div class="guide-item-ex">示例: ${p.examples}</div>
      `;
      this.el.guideGrid.appendChild(item);
    }
  }

  private showTooltip(e: MouseEvent, text: string): void {
    this.el.tooltip.textContent = text;
    this.el.tooltip.hidden = false;
    const x = Math.min(window.innerWidth - 260, Math.max(12, e.clientX - 80));
    const y = Math.min(window.innerHeight - 90, e.clientY + 18);
    this.el.tooltip.style.left = `${x}px`;
    this.el.tooltip.style.top = `${y}px`;
  }

  private hideTooltip(): void {
    this.el.tooltip.hidden = true;
  }

  public step(dt: number): void {
    if (this.paused) return;
    this.fx.step(dt);
    this.stepResolving(dt);
    this.fx.render();
  }

  private registerGlobalHandle(): void {
    const self = this;
    window.game = {
      get state(): GameStateSnapshot {
        const evalRes = evaluateSelection(self.getSelectedCards());
        const mappedScreen: GameStateSnapshot['screen'] =
          self.phase === 'title'
            ? 'title'
            : self.phase === 'victory' || self.phase === 'gameover'
              ? 'gameover'
              : 'playing';
        return {
          screen: mappedScreen,
          phase: self.phase,
          score: self.score,
          lives: self.playsLeft,
          round: self.round,
          totalRounds: 0, // 0 indicates infinite progression
          hp: self.enemyHp,
          maxHp: self.enemy.maxHp,
          coins: self.coins,
          combo: self.combo,
          enemyDefenses: (self.enemy.defenses ?? []).map((d) => d.type),
          player: {
            handCount: self.hand.length,
            selectedCount: self.getSelectedNumberIds().length,
            craftedValue: evalRes.valid ? evalRes.value : null,
            moduleCount: self.modules.length,
            discardsLeft: self.discardsLeft,
            deckCount: 99,
          },
        };
      },
      sim(seconds: number) {
        const steps = Math.max(1, Math.round(seconds * 60));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          self.step(dt);
        }
      },
      pause() {
        self.paused = true;
      },
      resume() {
        self.paused = false;
      },
      selectCardIndex(index: number) {
        self.selectCardIndex(index);
      },
      playSelected() {
        self.playSelected();
      },
      discardSelected() {
        self.discardSelected();
      },
    };
  }
}

const game = new ChalkboardCipherGame();
let lastTime = performance.now();
function loop(now: number): void {
  const dt = Math.min(0.1, Math.max(0, (now - lastTime) / 1000));
  lastTime = now;
  game.step(dt);
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
