import { renderMentorSvg, renderTarotMotifSvg, renderTavernManagerSvg } from '../art/svgMotifs';
import { CARD_BY_ID, OPERATOR_SPELLS } from '../data/cards';
import { MENTOR_DEFS } from '../data/mentors';
import { FACTION_LABELS, KEYWORD_META, t } from '../data/i18n';
import { GameEngine, MAX_BOARD, MAX_HAND, BUY_COST } from '../engine/gameEngine';
import { saveSetting } from '../platform';
import type {
  CardDefinition,
  CombatLogEntry,
  HandItem,
  Keyword,
  Lang,
  MentorId,
  MinionInstance,
  MinionSnapshot,
  OperatorSpellId,
  RoundHistoryRecord,
  TableThemeId,
} from '../types';

type DragPayload =
  | { source: 'shop'; uid: string }
  | { source: 'hand-minion'; uid: string }
  | { source: 'hand-spell'; uid: string }
  | { source: 'board'; uid: string; index: number };

type GuideTab = 'basics' | 'strategy' | 'combos' | 'features' | 'keywords';
type HistoryTab = 'log' | 'opponent';

interface BoardPointerDrag {
  pointerId: number;
  uid: string;
  fromIndex: number;
  startX: number;
  startY: number;
  offsetX: number;
  offsetY: number;
  lastX: number;
  active: boolean;
  sourceWrapEl: HTMLElement;
  sourceCardEl: HTMLElement;
  ghostEl: HTMLElement | null;
  indicatorEl: HTMLElement | null;
  slotMetrics: Array<{
    wrapEl: HTMLElement;
    left: number;
    right: number;
    centerX: number;
  }>;
  targetIndex: number;
  overSellZone: boolean;
}

export class GameRenderer {
  private root: HTMLElement;
  private engine: GameEngine;
  private showGuide = false;
  private guideTab: GuideTab = 'basics';
  private showHistory = false;
  private historyTab: HistoryTab = 'log';
  private selectedHistoryRound: number | null = null;
  private showStats = false;
  private confirmResetStats = false;
  private hoveredCard: {
    cardId?: string;
    isGolden?: boolean;
    keywords?: Keyword[];
    spellId?: OperatorSpellId;
    mentorId?: MentorId;
  } | null = null;
  private hoveredAnchorRect: DOMRect | null = null;
  private dragPayload: DragPayload | null = null;
  private boardDrag: BoardPointerDrag | null = null;
  private suppressNextBoardClick = false;
  private mobileDrawerOpen = false;
  private lastAnimatedStrikeSeq = -1;

  private readonly boundPointerMove = (e: PointerEvent) => this.handleBoardPointerMove(e);
  private readonly boundPointerUp = (e: PointerEvent) => this.handleBoardPointerUp(e);

  constructor(root: HTMLElement, engine: GameEngine) {
    this.root = root;
    this.engine = engine;
    this.engine.subscribe(() => this.render());
    document.addEventListener('fullscreenchange', () => this.render());
    this.render();
  }

  render(): void {
    this.cleanupBoardDrag();
    const s = this.engine.state;
    const lang = s.lang;

    // Expose combat speed multiplier as CSS variable so all animations scale smoothly
    this.root.style.setProperty('--anim-speed', String(s.combatSpeed));
    document.body.classList.toggle('bg-beige', s.bgMode === 'beige');
    this.root.dataset.bgMode = s.bgMode;

    const selectedHandItem = s.selectedHandUid
      ? s.playerHand.find((h) => h.uid === s.selectedHandUid) ?? null
      : null;
    const isSpellSelected = selectedHandItem?.kind === 'spell';

    const crystalsHtml = Array.from({ length: s.maxCompute }, (_, i) => {
      const filled = i < s.compute ? 'filled' : '';
      return `<span class="crystal-dot ${filled}"></span>`;
    }).join('');

    if (!s.started) {
      this.root.innerHTML = `
        <main class="table-outer" style="padding:14px;">
          <div class="chalkboard-table theme-${s.tableTheme}">
            ${this.renderTableMotifs(s.tableTheme)}
          </div>
        </main>
        ${this.renderTitleOverlay()}
        ${this.showGuide ? this.renderGuideModal() : ''}
        ${this.showStats ? this.renderStatsModal() : ''}
      `;
      this.bindEvents();
      return;
    }

    const html = `
      <header class="top-hud">
        <div class="hud-group hud-primary-group">
          <span class="brand-pill">✦ ${t('titleMain', lang)}</span>
          <span class="stat-chip">${t('round', lang)} <span class="mono">${s.round}/${s.maxRounds}</span></span>
          <span class="stat-chip">${t('tier', lang)} <span class="mono">T${s.playerTier}</span></span>
          <span class="stat-chip">
            ${t('compute', lang)} <span class="mono">${s.compute}/${s.maxCompute}</span>
            <span class="compute-crystals">${crystalsHtml}</span>
          </span>
        </div>

        <div class="hp-vs-bar" aria-label="Academic Reputation">
          <div class="hp-side">
            <span>${t('you', lang)}</span>
            <span class="hp-heart player">${s.playerHp}</span>
          </div>
          <span class="vs-sep">VS</span>
          <div class="hp-side">
            <span class="hp-heart enemy">${s.aiHp}</span>
            <span>${t('rival', lang)} (T${s.aiTier})</span>
          </div>
        </div>

        <div class="hud-group hud-secondary-group">
          <button class="hud-btn stats-btn" data-action="open-stats">${t('statsBtn', lang)}</button>
          <button class="hud-btn history-btn" data-action="open-history">
            ${t('historyBtn', lang)}${s.roundHistory.length > 0 ? `<span class="history-count-badge">${s.roundHistory.length}</span>` : ''}
          </button>
          <button class="hud-btn guide-btn" data-action="open-guide">${t('guideBtn', lang)}</button>
          <button
            class="hud-btn bg-mode-btn ${s.bgMode === 'beige' ? 'is-beige' : 'is-dark'}"
            data-action="toggle-bg"
            aria-pressed="${s.bgMode === 'beige'}"
            title="${t('bgModeSwitchHint', lang)}"
          >${s.bgMode === 'beige' ? t('bgModeBeige', lang) : t('bgModeDark', lang)}</button>
          <button
            class="hud-btn theme-btn"
            data-action="cycle-theme"
            title="${t('themeSwitchHint', lang)}: ${t(`theme_${s.tableTheme}`, lang)}"
          >🎨</button>
          <button class="hud-btn speed-btn" data-action="toggle-speed">⚡ ${s.combatSpeed}x</button>
          <button
            class="hud-btn audio-toggle ${s.musicEnabled ? 'audio-on' : 'audio-off'}"
            data-action="toggle-music"
            aria-pressed="${s.musicEnabled}"
            title="${s.musicEnabled ? t('musicHintOn', lang) : t('musicHintOff', lang)}"
          >${s.musicEnabled ? t('musicOn', lang) : t('musicOff', lang)}</button>
          <button
            class="hud-btn audio-toggle ${s.voiceEnabled ? 'audio-on' : 'audio-off'}"
            data-action="toggle-voice"
            aria-pressed="${s.voiceEnabled}"
            title="${s.voiceEnabled ? t('voiceHintOn', lang) : t('voiceHintOff', lang)}"
          >${s.voiceEnabled ? t('voiceOn', lang) : t('voiceOff', lang)}</button>
          <button class="hud-btn lang-btn" data-action="toggle-lang">${lang === 'zh' ? '中/EN' : 'EN/中'}</button>
        </div>

        <button
          class="hud-btn mobile-drawer-toggle ${this.mobileDrawerOpen ? 'open' : ''}"
          data-action="toggle-mobile-drawer"
          aria-expanded="${this.mobileDrawerOpen}"
        >${this.mobileDrawerOpen ? t('mobileMenuClose', lang) : t('mobileMenuOpen', lang)}</button>
      </header>

      ${this.mobileDrawerOpen ? this.renderMobileDrawer() : ''}

      <main class="table-outer">
        <div class="chalkboard-table theme-${s.tableTheme}" data-stage="table" data-theme="${s.tableTheme}">
          ${this.renderTableMotifs(s.tableTheme)}
          <div class="combat-fx-layer" data-layer="combat-fx" aria-hidden="true"></div>

          <!-- Tavern Manager Banter Bar -->
          <div class="manager-bar">
            <button class="manager-avatar-btn" data-action="poke-manager" title="${t('managerName', lang)}">
              ${renderTavernManagerSvg(s.managerMood)}
            </button>
            <div class="speech-bubble">
              <span class="manager-tag">${t('managerName', lang)}:</span>
              <span class="manager-quote">${this.escapeHtml(s.banterText)}</span>
            </div>
          </div>

          <!-- Upper Arena Row: Shop (in SHOP_PHASE) OR Enemy Board (in COMBAT_PHASE) -->
          <section class="arena-row">
            <div class="zone-wrap">
              <div class="zone-header">
                <span>${s.phase === 'COMBAT_PHASE' ? t('enemyBoardLabel', lang) : t('shopLabel', lang)}</span>
                <span>
                  ${
                    s.phase === 'COMBAT_PHASE'
                      ? `<button class="inline-speed-pill" data-action="toggle-speed">⚡ ${t('speedLabel', lang)} ${s.combatSpeed}x</button> ${s.combatEnemyBoard.length}/${MAX_BOARD}`
                      : (s.shopFrozen ? '❄' : '')
                  }
                </span>
              </div>
              <div class="cards-row ${s.phase === 'COMBAT_PHASE' ? 'token-row' : ''} ${s.phase === 'SHOP_PHASE' && s.shopFrozen ? 'frozen-shop' : ''}" data-zone="upper">
                ${
                  s.phase === 'COMBAT_PHASE'
                    ? this.renderCombatRow(s.combatEnemyBoard, 'enemy')
                    : this.renderShopRow()
                }
              </div>
            </div>

            ${this.renderActionDock()}
          </section>

          <!-- Lower Arena Row: Player Board (Sleek Oval/Medallion Tokens) -->
          <section class="arena-row">
            <div class="zone-wrap">
              <div class="zone-header">
                <span>${
                  s.mentorTargeting
                    ? `<strong class="target-hint-highlight">${t('mentorTargetHint', lang)}</strong> <button class="mini-ctrl-btn" data-action="cancel-mentor-target">${t('cancelSelect', lang)}</button>`
                    : isSpellSelected
                      ? t('selectTargetHint', lang)
                      : t('playerBoardLabel', lang)
                }</span>
                <span>${(s.phase === 'COMBAT_PHASE' ? s.combatPlayerBoard : s.playerBoard).length}/${MAX_BOARD}</span>
              </div>
              <div class="cards-row token-row ${selectedHandItem?.kind === 'minion' ? 'drop-ready' : ''}" data-zone="player-board">
                ${
                  s.phase === 'COMBAT_PHASE'
                    ? this.renderCombatRow(s.combatPlayerBoard, 'player')
                    : this.renderPlayerBoardRow(isSpellSelected || s.mentorTargeting)
                }
              </div>
            </div>

            ${this.renderLowerSideDock()}
          </section>

          ${
            s.combatAnim.effectBanner
              ? `<div class="center-banner">${this.escapeHtml(s.combatAnim.effectBanner)}</div>`
              : ''
          }
        </div>
      </main>

      <!-- Bottom Hand Tray -->
      <footer class="hand-tray">
        <div class="hand-header">
          <span>${t('handLabel', lang)} (${s.playerHand.length}/${MAX_HAND})</span>
          <span>${selectedHandItem?.kind === 'minion' ? `<button class="mini-ctrl-btn" data-action="deploy-selected">${t('playSelected', lang)}</button> <button class="mini-ctrl-btn" data-action="cancel-select">${t('cancelSelect', lang)}</button>` : ''}</span>
        </div>
        <div class="hand-cards" data-zone="hand">
          ${this.renderHandCards()}
        </div>
      </footer>

      ${this.renderTooltip()}
      ${this.engine.toastMessage ? `<div class="toast-banner">${this.escapeHtml(this.engine.toastMessage.text)}</div>` : ''}
      ${s.phase === 'MENTOR_SELECT' ? this.renderMentorSelectModal() : ''}
      ${s.phase === 'DISCOVERY_MODAL' ? this.renderDiscoveryModal() : ''}
      ${s.phase === 'GAME_OVER' ? this.renderGameOverModal() : ''}
      ${this.showGuide ? this.renderGuideModal() : ''}
      ${this.showHistory ? this.renderHistoryModal() : ''}
      ${this.showStats ? this.renderStatsModal() : ''}
    `;

    this.root.innerHTML = html;
    this.bindEvents();

    if (s.phase === 'COMBAT_PHASE') {
      this.applyCombatMotionEffects();
    } else {
      this.lastAnimatedStrikeSeq = -1;
    }
  }

  /**
   * Computes exact vector lunge between attacker and target tokens and draws
   * collision shockwaves, attack beam, cleave arc, shield shatter, and reborn rings.
   */
  private applyCombatMotionEffects(): void {
    const anim = this.engine.state.combatAnim;
    const stage = this.root.querySelector<HTMLElement>('[data-stage="table"]');
    const fxLayer = this.root.querySelector<HTMLElement>('[data-layer="combat-fx"]');
    if (!stage || !fxLayer) return;

    if (!anim.attackerUid || !anim.primaryDefenderUid) return;

    const stageRect = stage.getBoundingClientRect();
    const attackerEl = stage.querySelector<HTMLElement>(`[data-combat-uid="${anim.attackerUid}"]`);
    const primaryDefEl = stage.querySelector<HTMLElement>(`[data-combat-uid="${anim.primaryDefenderUid}"]`);

    const centerOf = (el: HTMLElement) => {
      const r = el.getBoundingClientRect();
      return {
        x: r.left - stageRect.left + r.width / 2,
        y: r.top - stageRect.top + r.height / 2,
        w: r.width,
        h: r.height,
      };
    };

    const isFreshStrike = anim.strikeSeq !== this.lastAnimatedStrikeSeq;
    this.lastAnimatedStrikeSeq = anim.strikeSeq;

    if (attackerEl && primaryDefEl) {
      const a = centerOf(attackerEl);
      const d = centerOf(primaryDefEl);
      // Lunge ~72% of the vector so tokens visibly collide edge-to-edge
      const dx = (d.x - a.x) * 0.72;
      const dy = (d.y - a.y) * 0.72;
      attackerEl.style.setProperty('--lunge-x', `${dx.toFixed(1)}px`);
      attackerEl.style.setProperty('--lunge-y', `${dy.toFixed(1)}px`);
      attackerEl.classList.add('lunge-strike');

      const beamColor =
        anim.attackType === 'cleave'
          ? '#c084fc'
          : anim.attackType === 'radiation'
            ? '#34d399'
            : anim.attackType === 'buff'
              ? '#38bdf8'
              : anim.attackerSide === 'player'
                ? '#fbbf24'
                : '#f87171';

      // Build SVG attack trail + glowing attacker ring + target reticle + impact slash + sparks
      const sparks: string[] = [];
      for (let i = 0; i < 10; i++) {
        const angle = (Math.PI * 2 * i) / 10 + 0.2;
        const r1 = 12;
        const r2 = i % 2 === 0 ? 44 : 32;
        sparks.push(
          `<line x1="${(d.x + Math.cos(angle) * r1).toFixed(1)}" y1="${(d.y + Math.sin(angle) * r1).toFixed(1)}" x2="${(d.x + Math.cos(angle) * r2).toFixed(1)}" y2="${(d.y + Math.sin(angle) * r2).toFixed(1)}" stroke="${beamColor}" stroke-width="${i % 2 === 0 ? '3' : '2'}" stroke-linecap="round" class="fx-spark"/>`
        );
      }

      // Glowing attacker origin ring so it's unmistakable who initiated the attack
      const attackerRingSvg = `
        <circle cx="${a.x.toFixed(1)}" cy="${a.y.toFixed(1)}" r="42" fill="none" stroke="${beamColor}" stroke-width="3.5" class="fx-attacker-ring"/>
      `;

      // Target reticle & impact slash cross on primary defender
      const targetReticleSvg = `
        <circle cx="${d.x.toFixed(1)}" cy="${d.y.toFixed(1)}" r="44" fill="none" stroke="${beamColor}" stroke-width="2.6" stroke-dasharray="9 6" class="fx-target-reticle"/>
        <line x1="${(d.x - 24).toFixed(1)}" y1="${(d.y - 24).toFixed(1)}" x2="${(d.x + 24).toFixed(1)}" y2="${(d.y + 24).toFixed(1)}" stroke="#fff" stroke-width="3.6" stroke-linecap="round" class="fx-slash-line"/>
        <line x1="${(d.x + 24).toFixed(1)}" y1="${(d.y - 24).toFixed(1)}" x2="${(d.x - 24).toFixed(1)}" y2="${(d.y + 24).toFixed(1)}" stroke="${beamColor}" stroke-width="3.2" stroke-linecap="round" class="fx-slash-line"/>
      `;

      // Cleave crescent sweep across target & neighbors
      let cleaveSvg = '';
      if (anim.attackType === 'cleave') {
        cleaveSvg = `
          <path d="M ${(d.x - 115).toFixed(1)} ${(d.y + 18).toFixed(1)} Q ${d.x.toFixed(1)} ${(d.y - 38).toFixed(1)} ${(d.x + 115).toFixed(1)} ${(d.y + 18).toFixed(1)}"
            fill="none" stroke="#c084fc" stroke-width="7" stroke-linecap="round" class="fx-cleave-arc"/>
          <path d="M ${(d.x - 105).toFixed(1)} ${(d.y + 14).toFixed(1)} Q ${d.x.toFixed(1)} ${(d.y - 28).toFixed(1)} ${(d.x + 105).toFixed(1)} ${(d.y + 14).toFixed(1)}"
            fill="none" stroke="#f5d0fe" stroke-width="2.5" stroke-linecap="round" class="fx-cleave-arc"/>
        `;
      }

      // Shield shatter bursts
      let shieldSvg = '';
      for (const uid of anim.shieldBrokenUids) {
        const el = stage.querySelector<HTMLElement>(`[data-combat-uid="${uid}"]`);
        if (el) {
          const c = centerOf(el);
          shieldSvg += `
            <circle cx="${c.x.toFixed(1)}" cy="${c.y.toFixed(1)}" r="40" fill="none" stroke="#38bdf8" stroke-width="4.5" stroke-dasharray="10 6" class="fx-shield-shatter"/>
          `;
        }
      }

      // Reborn rings
      let rebornSvg = '';
      for (const uid of anim.rebornUids) {
        const el = stage.querySelector<HTMLElement>(`[data-combat-uid="${uid}"]`);
        if (el) {
          const c = centerOf(el);
          rebornSvg += `
            <circle cx="${c.x.toFixed(1)}" cy="${c.y.toFixed(1)}" r="36" fill="none" stroke="#fde047" stroke-width="3.8" class="fx-reborn-ring"/>
          `;
        }
      }

      if (isFreshStrike || fxLayer.innerHTML === '') {
        fxLayer.innerHTML = `
          <svg class="combat-fx-svg" viewBox="0 0 ${Math.max(1, stageRect.width)} ${Math.max(1, stageRect.height)}">
            ${attackerRingSvg}
            <line x1="${a.x.toFixed(1)}" y1="${a.y.toFixed(1)}" x2="${d.x.toFixed(1)}" y2="${d.y.toFixed(1)}"
              stroke="${beamColor}" stroke-width="5.5" stroke-linecap="round" stroke-dasharray="12 8" class="fx-beam"/>
            <circle cx="${d.x.toFixed(1)}" cy="${d.y.toFixed(1)}" r="30" fill="${beamColor}" fill-opacity="0.32" stroke="${beamColor}" stroke-width="3.2" class="fx-shockwave"/>
            ${targetReticleSvg}
            ${sparks.join('')}
            ${cleaveSvg}
            ${shieldSvg}
            ${rebornSvg}
          </svg>
        `;
      }
    }
  }

  private renderTableMotifs(theme: TableThemeId): string {
    switch (theme) {
      case 'observatory':
        return `
          <svg class="chalk-doodles" viewBox="0 0 1000 500" preserveAspectRatio="none" aria-hidden="true">
            <circle cx="500" cy="250" r="190" fill="none" stroke="#fde047" stroke-width="1" stroke-dasharray="5 7"/>
            <circle cx="500" cy="250" r="120" fill="none" stroke="#93c5fd" stroke-width="0.9" stroke-dasharray="3 6"/>
            <ellipse cx="500" cy="250" rx="330" ry="110" transform="rotate(-12 500 250)" fill="none" stroke="#fde68a" stroke-width="0.9" stroke-dasharray="4 8"/>
            <polyline points="85,115 155,80 225,130 280,90" fill="none" stroke="#bae6fd" stroke-width="1.2"/>
            <polyline points="740,95 815,140 885,95 935,155" fill="none" stroke="#fde68a" stroke-width="1.2"/>
            <polyline points="90,390 165,425 240,380 300,420" fill="none" stroke="#fde68a" stroke-width="1.1"/>
            <polyline points="730,415 805,375 875,425 940,385" fill="none" stroke="#bae6fd" stroke-width="1.1"/>
            <circle cx="85" cy="115" r="3" fill="#fef08a"/><circle cx="155" cy="80" r="3.8" fill="#fff"/>
            <circle cx="225" cy="130" r="2.8" fill="#bae6fd"/><circle cx="280" cy="90" r="3.2" fill="#fef08a"/>
            <circle cx="740" cy="95" r="3.5" fill="#fef08a"/><circle cx="815" cy="140" r="2.8" fill="#fff"/>
            <circle cx="885" cy="95" r="3.6" fill="#bae6fd"/><circle cx="935" cy="155" r="2.6" fill="#fef08a"/>
            <circle cx="165" cy="425" r="3.2" fill="#fef08a"/><circle cx="805" cy="375" r="3.5" fill="#fff"/>
          </svg>
        `;
      case 'alchemist_oak':
        return `
          <svg class="chalk-doodles" viewBox="0 0 1000 500" preserveAspectRatio="none" aria-hidden="true">
            <circle cx="500" cy="250" r="165" fill="none" stroke="#fbbf24" stroke-width="1.3"/>
            <circle cx="500" cy="250" r="150" fill="none" stroke="#34d399" stroke-width="0.9" stroke-dasharray="6 5"/>
            <polygon points="500,90 638,330 362,330" fill="none" stroke="#fbbf24" stroke-width="1"/>
            <polygon points="500,410 638,170 362,170" fill="none" stroke="#34d399" stroke-width="0.9"/>
            <circle cx="115" cy="115" r="44" fill="none" stroke="#f59e0b" stroke-width="1" stroke-dasharray="4 5"/>
            <circle cx="885" cy="115" r="44" fill="none" stroke="#34d399" stroke-width="1" stroke-dasharray="4 5"/>
            <circle cx="115" cy="390" r="44" fill="none" stroke="#34d399" stroke-width="1" stroke-dasharray="4 5"/>
            <circle cx="885" cy="390" r="44" fill="none" stroke="#f59e0b" stroke-width="1" stroke-dasharray="4 5"/>
            <text x="95" y="122" fill="#fde68a" font-size="18" font-family="serif">⚗ Au</text>
            <text x="862" y="122" fill="#6ee7b7" font-size="18" font-family="serif">Hg ☿</text>
          </svg>
        `;
      case 'botanical':
        return `
          <svg class="chalk-doodles" viewBox="0 0 1000 500" preserveAspectRatio="none" aria-hidden="true">
            <path d="M 40,470 Q 110,360 220,340 Q 140,420 40,470 Z" fill="#86efac" fill-opacity="0.35" stroke="#fde68a" stroke-width="1"/>
            <path d="M 960,470 Q 890,360 780,340 Q 860,420 960,470 Z" fill="#86efac" fill-opacity="0.35" stroke="#fde68a" stroke-width="1"/>
            <path d="M 40,40 Q 130,115 215,120 Q 120,165 40,40 Z" fill="#4ade80" fill-opacity="0.28" stroke="#fde68a" stroke-width="1"/>
            <path d="M 960,40 Q 870,115 785,120 Q 880,165 960,40 Z" fill="#4ade80" fill-opacity="0.28" stroke="#fde68a" stroke-width="1"/>
            <circle cx="500" cy="250" r="155" fill="none" stroke="#fde68a" stroke-width="1" stroke-dasharray="5 6"/>
            <path d="M 500,250 A 25,25 0 0,1 525,275 A 45,45 0 0,1 480,320 A 75,75 0 0,1 405,245 A 120,120 0 0,1 525,125" fill="none" stroke="#bbf7d0" stroke-width="1.2" stroke-dasharray="4 5"/>
            <text x="68" y="255" fill="#fde68a" font-size="18" font-family="serif">φ = 1.618</text>
            <text x="850" y="255" fill="#bbf7d0" font-size="18" font-family="serif">🌿 Flora</text>
          </svg>
        `;
      case 'chalkboard':
      default:
        return `
          <svg class="chalk-doodles" viewBox="0 0 1000 500" preserveAspectRatio="none" aria-hidden="true">
            <text x="45" y="120" fill="#e2f1e8" font-size="22" font-family="serif">e^{iπ} + 1 = 0</text>
            <text x="820" y="105" fill="#e2f1e8" font-size="20" font-family="serif">E = mc²</text>
            <text x="80" y="420" fill="#e2f1e8" font-size="18" font-family="serif">F = G·m₁m₂/r²</text>
            <text x="790" y="425" fill="#e2f1e8" font-size="19" font-family="serif">∫ f''(x) dx</text>
            <circle cx="500" cy="250" r="145" fill="none" stroke="#e2f1e8" stroke-width="1" stroke-dasharray="6 8"/>
            <ellipse cx="500" cy="250" rx="260" ry="92" fill="none" stroke="#e2f1e8" stroke-width="0.9" stroke-dasharray="4 7"/>
          </svg>
        `;
    }
  }

  private renderShopRow(): string {
    const s = this.engine.state;
    const lang = s.lang;
    if (s.shop.length === 0) {
      return `<div class="empty-slot-hint">${t('reroll', lang)}</div>`;
    }
    return s.shop
      .map((slot) => {
        const def = CARD_BY_ID[slot.cardId];
        return this.renderCardHtml({
          def,
          atk: def.atk,
          hp: def.hp,
          isGolden: false,
          keywords: def.keywords,
          uid: slot.uid,
          context: 'shop',
          costBadge: BUY_COST,
        });
      })
      .join('');
  }

  private renderPlayerBoardRow(isSpellSelected: boolean): string {
    const s = this.engine.state;
    const lang = s.lang;
    if (s.playerBoard.length === 0) {
      return `<div class="empty-slot-hint" data-action="deploy-board-empty">${t('emptySlot', lang)}</div>`;
    }
    return s.playerBoard
      .map((m, index) => {
        const def = CARD_BY_ID[m.cardId];
        const selected = s.selectedBoardUid === m.uid;
        const displayKeywords: Keyword[] =
          m.tempAbsolute && !m.keywords.includes('absolute')
            ? [...m.keywords, 'absolute']
            : m.keywords;
        return `
          <div class="board-slot-wrap" data-board-index="${index}">
            ${this.renderCardHtml({
              def,
              atk: m.atk,
              hp: m.hp,
              isGolden: m.isGolden,
              keywords: displayKeywords,
              uid: m.uid,
              context: 'board',
              boardIndex: index,
              selected,
              spellTargetable: isSpellSelected,
              buffedAtk: m.atkBuff > 0,
              buffedHp: m.hpBuff > 0,
            })}
            ${
              selected
                ? `<div class="inline-board-controls">
                    <button class="mini-ctrl-btn danger" data-action="sell-minion" data-uid="${m.uid}">⚖ ${t('sellQuickBtn', lang)}</button>
                  </div>`
                : ''
            }
          </div>
        `;
      })
      .join('');
  }

  private renderCombatRow(board: MinionInstance[], side: 'player' | 'enemy'): string {
    if (board.length === 0) {
      return `<div class="empty-slot-hint">—</div>`;
    }
    const anim = this.engine.state.combatAnim;
    return board
      .map((m) => {
        const def = CARD_BY_ID[m.cardId];
        const extraClasses: string[] = [];
        if (anim.attackerUid === m.uid) {
          extraClasses.push(side === 'player' ? 'attacking-up' : 'attacking-down');
        }
        if (anim.defenderUids.includes(m.uid)) {
          extraClasses.push('defending-hit');
        }
        if (anim.shieldBrokenUids.includes(m.uid)) {
          extraClasses.push('shield-broken-flash');
        }
        if (anim.rebornUids.includes(m.uid)) {
          extraClasses.push('reborn-pop');
        }
        return this.renderCardHtml({
          def,
          atk: m.atk,
          hp: Math.max(0, m.hp),
          isGolden: m.isGolden,
          keywords: m.keywords,
          uid: m.uid,
          context: 'combat',
          extraClass: extraClasses.join(' '),
          buffedAtk: m.atk > m.baseAtk * (m.isGolden ? 2 : 1),
          buffedHp: m.hp > m.baseHp * (m.isGolden ? 2 : 1),
        });
      })
      .join('');
  }

  private renderHandCards(): string {
    const s = this.engine.state;
    const lang = s.lang;
    if (s.playerHand.length === 0) {
      return `<div class="empty-slot-hint">${t('buyHint', lang)}</div>`;
    }
    return s.playerHand.map((item) => this.renderHandItem(item)).join('');
  }

  private renderHandItem(item: HandItem): string {
    const s = this.engine.state;
    const lang = s.lang;
    const selected = s.selectedHandUid === item.uid;
    if (item.kind === 'minion') {
      const m = item.minion;
      const def = CARD_BY_ID[m.cardId];
      return this.renderCardHtml({
        def,
        atk: m.atk,
        hp: m.hp,
        isGolden: m.isGolden,
        keywords: m.keywords,
        uid: item.uid,
        context: 'hand-minion',
        selected,
        buffedAtk: m.atkBuff > 0,
        buffedHp: m.hpBuff > 0,
      });
    } else {
      const sp = OPERATOR_SPELLS[item.spellId];
      return `
        <div
          class="card spell-card ${selected ? 'selected' : ''}"
          style="--spell-color: ${sp.color}"
          draggable="true"
          data-hand-spell="${item.uid}"
          data-spell-id="${item.spellId}"
        >
          <div class="card-top-meta">
            <span style="color:${sp.color}">${t('spellTag', lang)}</span>
          </div>
          <div class="spell-symbol-box">${sp.symbol}</div>
          <div class="card-name">${this.escapeHtml(lang === 'zh' ? sp.nameZh : sp.name)}</div>
        </div>
      `;
    }
  }

  private renderCardHtml(opts: {
    def: CardDefinition;
    atk: number;
    hp: number;
    isGolden: boolean;
    keywords: Keyword[];
    uid: string;
    context: 'shop' | 'board' | 'hand-minion' | 'combat';
    boardIndex?: number;
    costBadge?: number;
    selected?: boolean;
    spellTargetable?: boolean;
    extraClass?: string;
    buffedAtk?: boolean;
    buffedHp?: boolean;
  }): string {
    const lang = this.engine.state.lang;
    const name = lang === 'zh' ? opts.def.nameZh : opts.def.name;
    const stars = '★'.repeat(opts.def.tier);
    const hasAbsolute = opts.keywords.includes('absolute');
    const hasAttractor = opts.keywords.includes('attractor');
    const isBoardToken = opts.context === 'board' || opts.context === 'combat';

    const classes = [
      'card',
      isBoardToken ? 'board-token' : '',
      opts.isGolden ? 'golden' : '',
      hasAbsolute ? 'has-absolute' : '',
      hasAttractor ? 'has-attractor' : '',
      opts.selected ? 'selected' : '',
      opts.spellTargetable ? 'spell-targetable' : '',
      opts.extraClass ?? '',
    ]
      .filter(Boolean)
      .join(' ');

    const kwHtml = opts.keywords
      .map((kw) => {
        const meta = KEYWORD_META[kw];
        return `<span class="kw-badge" style="--kw-color:${meta.color}">${meta.symbol}</span>`;
      })
      .join('');

    const floats = this.engine.floatingTexts
      .filter((f) => f.targetUid === opts.uid)
      .map(
        (f) =>
          `<div class="float-pop" style="color:${f.color}">${this.escapeHtml(f.text)}</div>`
      )
      .join('');

    const draggable =
      opts.context === 'shop' || opts.context === 'hand-minion' ? 'draggable="true"' : '';
    const dataAttrs =
      opts.context === 'shop'
        ? `data-shop-uid="${opts.uid}"`
        : opts.context === 'board'
          ? `data-board-uid="${opts.uid}" data-board-index="${opts.boardIndex ?? 0}"`
          : opts.context === 'hand-minion'
            ? `data-hand-minion="${opts.uid}"`
            : `data-combat-uid="${opts.uid}"`;

    if (isBoardToken) {
      // Sleek Oval/Medallion Board Token
      return `
        <div
          class="${classes}"
          style="--faction-color:${opts.def.color}"
          ${draggable}
          ${dataAttrs}
          data-card-id="${opts.def.id}"
          data-is-golden="${opts.isGolden ? '1' : '0'}"
          data-kws="${opts.keywords.join(',')}"
        >
          <div class="token-rim">
            <div class="token-portrait">
              ${renderTarotMotifSvg(opts.def.svgMotif, opts.def.color, opts.isGolden)}
            </div>
            <div class="token-tier-pill">${opts.isGolden ? '✦ ' : ''}${stars}</div>
            <div class="token-name-plate">${this.escapeHtml(name)}</div>
          </div>
          ${kwHtml ? `<div class="token-kw-strip">${kwHtml}</div>` : ''}
          <span class="stat-orb atk token-stat-atk ${opts.buffedAtk ? 'buffed' : ''}">${opts.atk}</span>
          <span class="stat-orb hp token-stat-hp ${opts.buffedHp ? 'buffed' : ''}">${opts.hp}</span>
          ${floats}
        </div>
      `;
    }

    return `
      <div
        class="${classes}"
        style="--faction-color:${opts.def.color}"
        ${draggable}
        ${dataAttrs}
        data-card-id="${opts.def.id}"
        data-is-golden="${opts.isGolden ? '1' : '0'}"
        data-kws="${opts.keywords.join(',')}"
      >
        <div class="card-top-meta">
          <span class="tier-stars">${stars}</span>
          ${
            opts.costBadge !== undefined
              ? `<span class="cost-badge">${opts.costBadge}</span>`
              : opts.isGolden
                ? `<span class="golden-crown">✦ ${t('goldenTag', lang)}</span>`
                : ''
          }
        </div>
        <div class="card-art">
          ${renderTarotMotifSvg(opts.def.svgMotif, opts.def.color, opts.isGolden)}
        </div>
        <div class="card-name">${this.escapeHtml(name)}</div>
        <div class="card-keywords">${kwHtml}</div>
        <div class="card-stats">
          <span class="stat-orb atk ${opts.buffedAtk ? 'buffed' : ''}">${opts.atk}</span>
          <span class="stat-orb hp ${opts.buffedHp ? 'buffed' : ''}">${opts.hp}</span>
        </div>
        ${floats}
      </div>
    `;
  }

  private renderActionDock(): string {
    const s = this.engine.state;
    const lang = s.lang;
    const inShop = s.phase === 'SHOP_PHASE';
    const canUpgrade = inShop && s.playerTier < 4 && s.compute >= s.upgradeCost;

    return `
      <aside class="action-dock">
        <button class="dock-btn" data-action="reroll" ${!inShop || s.compute < 1 ? 'disabled' : ''}>
          <span>↻ ${t('reroll', lang)}</span>
        </button>
        <button class="dock-btn ${s.shopFrozen ? 'freeze-active' : ''}" data-action="freeze" ${!inShop ? 'disabled' : ''}>
          <span>❄ ${s.shopFrozen ? t('unfreeze', lang) : t('freeze', lang)}</span>
        </button>
        <button class="dock-btn" data-action="upgrade" ${!canUpgrade ? 'disabled' : ''}>
          <span>▲ ${s.playerTier >= 4 ? t('maxTier', lang) : `${t('upgrade', lang)} (${s.upgradeCost})`}</span>
        </button>
        <button class="dock-btn primary-fight" data-action="start-combat" ${!inShop ? 'disabled' : ''}>
          <span>⚔ ${inShop ? t('fight', lang) : t('inCombat', lang)}</span>
        </button>
      </aside>
    `;
  }

  private renderLowerSideDock(): string {
    return `
      <aside class="lower-side-dock">
        ${this.renderMentorHudWidget()}
        ${this.renderSellZone()}
      </aside>
    `;
  }

  private renderMentorHudWidget(): string {
    const s = this.engine.state;
    const lang = s.lang;
    if (!s.selectedMentor) return '';
    const m = MENTOR_DEFS[s.selectedMentor];
    const inShop = s.phase === 'SHOP_PHASE';
    const name = lang === 'zh' ? m.nameZh : m.name;
    const skillName = lang === 'zh' ? m.skillNameZh : m.skillName;
    const skillDesc = lang === 'zh' ? m.skillDescZh : m.skillDesc;

    if (m.kind === 'passive') {
      return `
        <div
          class="mentor-hud-widget passive"
          style="--mentor-color:${m.color}"
          data-mentor-id="${m.id}"
          title="${this.escapeHtml(skillDesc)}"
        >
          <div class="mentor-hud-avatar">${renderMentorSvg(m.id)}</div>
          <div class="mentor-hud-info">
            <div class="mentor-hud-name">${this.escapeHtml(name)}</div>
            <div class="mentor-hud-skill">${this.escapeHtml(skillName)}</div>
            <span class="mentor-status-pill passive-pill">${t('mentorPassiveTag', lang)}</span>
          </div>
        </div>
      `;
    }

    const canUse =
      inShop &&
      !s.mentorSkillUsed &&
      s.compute >= m.cost &&
      (!m.needsTarget || s.playerBoard.length > 0);
    const costLabel = m.cost === 0 ? t('mentorFree', lang) : `⚡${m.cost}`;
    const btnClasses = [
      'mentor-hud-widget',
      'active-skill',
      s.mentorTargeting ? 'targeting' : '',
      s.mentorSkillUsed ? 'used' : '',
      canUse ? 'ready' : '',
    ]
      .filter(Boolean)
      .join(' ');

    return `
      <button
        class="${btnClasses}"
        style="--mentor-color:${m.color}"
        data-action="activate-mentor-skill"
        data-mentor-id="${m.id}"
        title="${this.escapeHtml(skillDesc)}"
        ${!inShop || s.mentorSkillUsed ? 'disabled' : ''}
      >
        <div class="mentor-hud-avatar">${renderMentorSvg(m.id)}</div>
        <div class="mentor-hud-info">
          <div class="mentor-hud-name">${this.escapeHtml(name)}</div>
          <div class="mentor-hud-skill">${this.escapeHtml(skillName)}</div>
          <span class="mentor-status-pill ${s.mentorSkillUsed ? 'used-pill' : s.mentorTargeting ? 'target-pill' : 'cost-pill'}">
            ${s.mentorSkillUsed ? t('mentorUsed', lang) : s.mentorTargeting ? t('cancelSelect', lang) : costLabel}
          </span>
        </div>
      </button>
    `;
  }

  private renderSellZone(): string {
    const s = this.engine.state;
    const lang = s.lang;
    const active = Boolean(s.selectedBoardUid) && s.phase === 'SHOP_PHASE';
    return `
      <div class="sell-dropzone ${active ? 'active' : ''}" data-zone="sell-zone">
        <span class="sell-icon">⚖</span>
        <span>${t('sellZone', lang)}</span>
        ${
          active
            ? `<button class="mini-ctrl-btn danger" data-action="sell-selected">${t('sellSelected', lang)}</button>`
            : ''
        }
      </div>
    `;
  }

  private renderMobileDrawer(): string {
    const s = this.engine.state;
    const lang = s.lang;
    const isFullscreen = Boolean(document.fullscreenElement);

    return `
      <div class="mobile-drawer-backdrop" data-action="close-mobile-drawer"></div>
      <aside class="mobile-drawer" role="dialog" aria-label="${t('mobileDrawerTitle', lang)}">
        <div class="mobile-drawer-header">
          <span class="mobile-drawer-title">${t('mobileDrawerTitle', lang)}</span>
          <button class="hud-btn mobile-drawer-close" data-action="close-mobile-drawer">✕</button>
        </div>

        <div class="mobile-drawer-banter">
          <button class="manager-avatar-btn" data-action="poke-manager" title="${t('managerName', lang)}">
            ${renderTavernManagerSvg(s.managerMood)}
          </button>
          <div class="mobile-drawer-quote">
            <span class="manager-tag">${t('managerName', lang)}</span>
            <div>${this.escapeHtml(s.banterText)}</div>
          </div>
        </div>

        <div class="mobile-drawer-grid">
          <button class="hud-btn stats-btn" data-action="open-stats">${t('statsBtn', lang)}</button>
          <button class="hud-btn history-btn" data-action="open-history">
            ${t('historyBtn', lang)}${s.roundHistory.length > 0 ? ` (${s.roundHistory.length})` : ''}
          </button>
          <button class="hud-btn guide-btn" data-action="open-guide">${t('guideBtn', lang)}</button>
          <button class="hud-btn landscape-btn ${isFullscreen ? 'active' : ''}" data-action="toggle-landscape" title="${t('landscapeHint', lang)}">
            ${isFullscreen ? t('landscapeExitBtn', lang) : t('landscapeBtn', lang)}
          </button>
          <button
            class="hud-btn bg-mode-btn ${s.bgMode === 'beige' ? 'is-beige' : 'is-dark'}"
            data-action="toggle-bg"
            aria-pressed="${s.bgMode === 'beige'}"
          >${s.bgMode === 'beige' ? t('bgModeBeige', lang) : t('bgModeDark', lang)}</button>
          <button class="hud-btn theme-btn" data-action="cycle-theme">
            🎨 ${t(`theme_${s.tableTheme}`, lang)}
          </button>
          <button class="hud-btn speed-btn" data-action="toggle-speed">⚡ ${t('speedLabel', lang)} ${s.combatSpeed}x</button>
          <button class="hud-btn lang-btn" data-action="toggle-lang">${lang === 'zh' ? '🌐 中 / EN' : '🌐 EN / 中'}</button>
          <button
            class="hud-btn audio-toggle ${s.musicEnabled ? 'audio-on' : 'audio-off'}"
            data-action="toggle-music"
            aria-pressed="${s.musicEnabled}"
          >${s.musicEnabled ? t('musicOn', lang) : t('musicOff', lang)}</button>
          <button
            class="hud-btn audio-toggle ${s.voiceEnabled ? 'audio-on' : 'audio-off'}"
            data-action="toggle-voice"
            aria-pressed="${s.voiceEnabled}"
          >${s.voiceEnabled ? t('voiceOn', lang) : t('voiceOff', lang)}</button>
        </div>
      </aside>
    `;
  }

  private renderMentorSelectModal(): string {
    const s = this.engine.state;
    const lang = s.lang;
    return `
      <div class="modal-backdrop" data-overlay="mentor-select">
        <div class="modal-panel discovery-panel mentor-select-panel">
          <h2 class="title-emblem" style="font-size:24px">${t('mentorSelectTitle', lang)}</h2>
          <p class="title-sub" style="margin-bottom:10px">${t('mentorSelectSub', lang)}</p>
          <div class="discovery-grid mentor-grid">
            ${s.mentorChoices
              .map((mentorId) => {
                const m = MENTOR_DEFS[mentorId];
                const badgeText =
                  m.kind === 'passive'
                    ? t('mentorPassiveTag', lang)
                    : `${t('mentorActiveTag', lang)} · ${m.cost === 0 ? t('mentorFree', lang) : `⚡${m.cost}`}`;
                return `
                  <button class="discovery-card mentor-choice" style="--spell-color:${m.color}" data-pick-mentor="${m.id}">
                    <div class="mentor-choice-badge ${m.kind}">${badgeText}</div>
                    <div class="mentor-choice-portrait">
                      ${renderMentorSvg(m.id)}
                    </div>
                    <div class="discovery-name">${this.escapeHtml(lang === 'zh' ? m.nameZh : m.name)}</div>
                    <div class="mentor-choice-title">${this.escapeHtml(lang === 'zh' ? m.titleZh : m.title)}</div>
                    <div class="mentor-choice-skill" style="color:${m.color}">${this.escapeHtml(lang === 'zh' ? m.skillNameZh : m.skillName)}</div>
                    <div class="discovery-desc">${this.escapeHtml(lang === 'zh' ? m.skillDescZh : m.skillDesc)}</div>
                  </button>
                `;
              })
              .join('')}
          </div>
        </div>
      </div>
    `;
  }

  private renderTooltip(): string {
    if (!this.hoveredCard) return '';
    const lang = this.engine.state.lang;

    if (this.hoveredCard.mentorId) {
      const m = MENTOR_DEFS[this.hoveredCard.mentorId];
      return `
        <div class="card-tooltip">
          <div class="tt-title">
            <span>${this.escapeHtml(lang === 'zh' ? m.nameZh : m.name)}</span>
            <span style="color:${m.color}">${m.kind === 'passive' ? t('mentorPassiveTag', lang) : m.cost === 0 ? t('mentorFree', lang) : `⚡${m.cost}`}</span>
          </div>
          <div class="tt-faction">${this.escapeHtml(lang === 'zh' ? m.titleZh : m.title)} · ${this.escapeHtml(lang === 'zh' ? m.skillNameZh : m.skillName)}</div>
          <div class="tt-ability">${this.escapeHtml(lang === 'zh' ? m.skillDescZh : m.skillDesc)}</div>
        </div>
      `;
    }

    if (this.hoveredCard.spellId) {
      const sp = OPERATOR_SPELLS[this.hoveredCard.spellId];
      return `
        <div class="card-tooltip">
          <div class="tt-title">
            <span>${this.escapeHtml(lang === 'zh' ? sp.nameZh : sp.name)}</span>
            <span style="color:${sp.color}">${sp.symbol}</span>
          </div>
          <div class="tt-faction">${t('spellTag', lang)}</div>
          <div class="tt-ability">${this.escapeHtml(lang === 'zh' ? sp.descZh : sp.desc)}</div>
        </div>
      `;
    }

    if (!this.hoveredCard.cardId) return '';
    const def = CARD_BY_ID[this.hoveredCard.cardId];
    if (!def) return '';
    const isGolden = Boolean(this.hoveredCard.isGolden);
    const ability = isGolden
      ? lang === 'zh'
        ? def.goldenAbilityZh
        : def.goldenAbility
      : lang === 'zh'
        ? def.abilityZh
        : def.ability;
    const kws = this.hoveredCard.keywords ?? def.keywords;

    return `
      <div class="card-tooltip">
        <div class="tt-title">
          <span>${this.escapeHtml(lang === 'zh' ? def.nameZh : def.name)}</span>
          <span>${'★'.repeat(def.tier)}</span>
        </div>
        <div class="tt-faction">${FACTION_LABELS[def.faction][lang]}${isGolden ? ` · ${t('goldenTag', lang)}` : ''}</div>
        <div class="tt-ability">${this.escapeHtml(ability)}</div>
        ${
          kws.length > 0
            ? `<div class="tt-kw-list">
                ${kws
                  .map((k) => {
                    const meta = KEYWORD_META[k];
                    return `<div class="tt-kw-item"><strong style="color:${meta.color}">${meta.symbol} ${meta.name[lang]}:</strong> ${meta.desc[lang]}</div>`;
                  })
                  .join('')}
              </div>`
            : ''
        }
      </div>
    `;
  }

  private renderTitleOverlay(): string {
    const s = this.engine.state;
    const lang = s.lang;
    return `
      <div class="modal-backdrop" data-overlay="title">
        <div class="modal-panel">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:6px;flex-wrap:wrap;">
            <div style="display:flex;align-items:center;gap:6px;">
              <button class="hud-btn guide-btn" data-action="open-guide">${t('guideBtn', lang)}</button>
              <button class="hud-btn stats-btn" data-action="open-stats">${t('statsBtn', lang)}</button>
            </div>
            <div style="display:flex;align-items:center;gap:6px;">
              <button
                class="hud-btn bg-mode-btn ${s.bgMode === 'beige' ? 'is-beige' : 'is-dark'}"
                data-action="toggle-bg"
                aria-pressed="${s.bgMode === 'beige'}"
                title="${t('bgModeSwitchHint', lang)}"
              >${s.bgMode === 'beige' ? t('bgModeBeige', lang) : t('bgModeDark', lang)}</button>
              <button class="hud-btn lang-btn" data-action="toggle-lang">${lang === 'zh' ? '中文 / EN' : 'EN / 中文'}</button>
            </div>
          </div>
          <div style="width:74px;height:74px;margin:0 auto 10px;">
            ${renderTavernManagerSvg('smirk')}
          </div>
          <h1 class="title-emblem">${t('titleMain', lang)}</h1>
          <p class="title-sub">${t('titleSub', lang)}</p>
          <div class="title-rules-box">${t('rulesSummary', lang)}</div>
          <button id="start-btn" aria-label="Start Game" class="cta-primary" data-action="start-game">${t('startBtn', lang)}</button>
        </div>
      </div>
    `;
  }

  private renderDiscoveryModal(): string {
    const s = this.engine.state;
    const lang = s.lang;

    if (s.discoveryStep === 'minion') {
      return `
        <div class="modal-backdrop" data-overlay="discovery">
          <div class="modal-panel discovery-panel">
            <div class="discovery-step-badge">1 / 2</div>
            <h2 class="title-emblem" style="font-size:24px">${t('discoveryMinionTitle', lang)}</h2>
            <p class="title-sub" style="margin-bottom:8px">${t('discoveryMinionSub', lang)}</p>
            <div class="discovery-grid">
              ${s.discoveryMinionChoices
                .map((cardId) => {
                  const def = CARD_BY_ID[cardId];
                  const kwBadges = def.keywords
                    .map((kw) => {
                      const meta = KEYWORD_META[kw];
                      return `<span class="kw-badge" style="--kw-color:${meta.color}">${meta.symbol} ${meta.name[lang]}</span>`;
                    })
                    .join('');
                  return `
                    <button class="discovery-card scholar-choice" style="--spell-color:${def.color}" data-pick-minion="${cardId}">
                      <div class="discovery-tier-row">
                        <span class="tier-stars">${'★'.repeat(def.tier)}</span>
                        <span class="discovery-faction">${FACTION_LABELS[def.faction][lang]}</span>
                      </div>
                      <div class="discovery-portrait">
                        ${renderTarotMotifSvg(def.svgMotif, def.color, false)}
                      </div>
                      <div class="discovery-name">${this.escapeHtml(lang === 'zh' ? def.nameZh : def.name)}</div>
                      <div class="discovery-stats-row">
                        <span class="stat-orb atk">${def.atk}</span>
                        <span class="stat-orb hp">${def.hp}</span>
                      </div>
                      ${kwBadges ? `<div class="card-keywords">${kwBadges}</div>` : ''}
                      <div class="discovery-desc">${this.escapeHtml(lang === 'zh' ? def.abilityZh : def.ability)}</div>
                    </button>
                  `;
                })
                .join('')}
            </div>
          </div>
        </div>
      `;
    }

    return `
      <div class="modal-backdrop" data-overlay="discovery">
        <div class="modal-panel discovery-panel">
          <div class="discovery-step-badge">2 / 2</div>
          <h2 class="title-emblem" style="font-size:24px">${t('discoveryTitle', lang)}</h2>
          <p class="title-sub" style="margin-bottom:8px">${t('discoverySub', lang)}</p>
          <div class="discovery-grid">
            ${s.discoveryChoices
              .map((id) => {
                const sp = OPERATOR_SPELLS[id];
                return `
                  <button class="discovery-card" style="--spell-color:${sp.color}" data-pick-spell="${id}">
                    <div class="discovery-symbol">${sp.symbol}</div>
                    <div class="discovery-name">${this.escapeHtml(lang === 'zh' ? sp.nameZh : sp.name)}</div>
                    <div class="discovery-desc">${this.escapeHtml(lang === 'zh' ? sp.descZh : sp.desc)}</div>
                  </button>
                `;
              })
              .join('')}
          </div>
        </div>
      </div>
    `;
  }

  private renderGameOverModal(): string {
    const s = this.engine.state;
    const lang = s.lang;
    const won = s.winner === 'player';
    const titleColor =
      s.bgMode === 'beige'
        ? won
          ? '#9a5b08'
          : '#b91c1c'
        : won
          ? '#fde047'
          : '#f87171';
    return `
      <div class="modal-backdrop" data-overlay="gameover">
        <div class="modal-panel">
          <h2 class="title-emblem" style="color:${titleColor}">
            ${won ? t('victoryTitle', lang) : t('defeatTitle', lang)}
          </h2>
          <p class="title-sub">${t(s.gameOverReason || (won ? 'victoryByHp' : 'defeatByHp'), lang)}</p>
          <div class="stats-grid">
            <div class="stat-card">
              <div class="stat-card-label">${t('statRounds', lang)}</div>
              <div class="stat-card-val">${s.round}/${s.maxRounds}</div>
            </div>
            <div class="stat-card">
              <div class="stat-card-label">${t('statWins', lang)}</div>
              <div class="stat-card-val">${s.battlesWon}</div>
            </div>
            <div class="stat-card">
              <div class="stat-card-label">${t('statTriples', lang)}</div>
              <div class="stat-card-val">${s.triplesMerged}</div>
            </div>
            <div class="stat-card">
              <div class="stat-card-label">${t('statFinalHp', lang)}</div>
              <div class="stat-card-val">${s.playerHp}</div>
            </div>
          </div>
          <div class="gameover-actions-row">
            <button class="cta-primary" data-action="restart-game">${t('playAgainBtn', lang)}</button>
            <button class="hud-btn stats-btn" style="padding:10px 16px;font-size:14px;" data-action="open-stats">${t('statsBtn', lang)}</button>
            ${
              s.roundHistory.length > 0
                ? `<button class="hud-btn history-btn" style="padding:10px 16px;font-size:14px;" data-action="open-history">${t('historyViewBtn', lang)}</button>`
                : ''
            }
          </div>
        </div>
      </div>
    `;
  }

  private renderGuideModal(): string {
    const lang = this.engine.state.lang;
    const tab = this.guideTab;
    const allKeys = Object.keys(KEYWORD_META) as Keyword[];

    let bodyHtml = '';
    if (tab === 'basics') {
      bodyHtml =
        lang === 'zh'
          ? `
            <div class="guide-section">
              <h3>🎯 游戏目标与沙盘论战</h3>
              <p>你将在 <strong>10 个回合</strong>内组建科学哲学家战队，与审稿人 AI 自动论战。将对手学术声望降至 0，或坚持撑过 10 回合即可获胜！战斗阶段采用<strong>深拷贝沙盘隔离</strong>，战后你的阵容会完好无损地返回招募阶段。</p>
            </div>
            <div class="guide-section">
              <h3>⚡ 算力与酒馆经济（重要！）</h3>
              <p><strong>算力每回合自动重置，不会结转！</strong>第 1 回合基础 3 点算力，此后每回合上限 +1（基础最高 10 点；若选择导师<strong>埃达·洛夫莱斯</strong>则每回合额外 +1 算力）。请尽量在点击「开始论战」前花光算力！</p>
              <ul class="guide-list">
                <li><strong>招募学者：3 算力</strong> — 点击或拖拽酒馆货架卡牌即可购入手牌（手牌上限 8 张）。</li>
                <li><strong>刷新酒馆：1 算力</strong>（快捷键 <code>R</code>）— 更换一批新学者。</li>
                <li><strong>冻结酒馆：0 算力</strong>（快捷键 <code>F</code>）— 锁定当前货架留到下回合。</li>
                <li><strong>升级酒馆</strong>（快捷键 <code>U</code>）— 提升学术等级（T1~T4），解锁更高阶学者与更多货架格位。</li>
              </ul>
            </div>
            <div class="guide-section">
              <h3>✋ 拖拽换位与出售</h3>
              <ul class="guide-list">
                <li><strong>自由拖拽换位：</strong>按住并左右拖动战场上的圆形学者徽章即可实时调整站位（支持鼠标与触屏）。<strong>论战按从左到右顺序依次出手！</strong></li>
                <li><strong>出售学者（+1 算力）：</strong>直接把战场上的学者拖到右侧<strong>「出售区」</strong>松手，或点击选中后点 <code>出售 +1</code> 按钮即可回收 1 点算力。</li>
              </ul>
            </div>
          `
          : `
            <div class="guide-section">
              <h3>🎯 Objective &amp; Sandboxed Combat</h3>
              <p>Build a roster of legendary scholars over <strong>10 Rounds</strong> of automated debates against the Peer Reviewer AI. Drop the rival's Reputation to 0 or survive all 10 Rounds to win! Combat runs on a <strong>deep-cloned sandbox</strong>—your shop board always returns intact afterward.</p>
            </div>
            <div class="guide-section">
              <h3>⚡ Compute Economy (Important!)</h3>
              <p><strong>Unused Compute resets every round and does NOT carry over!</strong> Round 1 starts with 3 Compute and increases by +1 per round (up to 10 base; <strong>Ada Lovelace</strong> grants +1 extra every round). Spend wisely before clicking Debate!</p>
              <ul class="guide-list">
                <li><strong>Buy Scholar (3 Compute):</strong> Click or drag a Tavern Draft card into your hand (max 8 cards).</li>
                <li><strong>Reroll (1 Compute, key <code>R</code>):</strong> Refresh the shop with a new batch of scholars.</li>
                <li><strong>Freeze (0 Compute, key <code>F</code>):</strong> Lock the current shop slots for next round.</li>
                <li><strong>Upgrade Tier (key <code>U</code>):</strong> Advance Academic Tiers (T1–T4) for stronger scholars and more shop slots.</li>
              </ul>
            </div>
            <div class="guide-section">
              <h3>✋ Drag-and-Drop Positioning &amp; Selling</h3>
              <ul class="guide-list">
                <li><strong>Reorder Attack Sequence:</strong> Press and drag any board medallion left or right to reorder (mouse &amp; touch supported). <strong>Units attack from Left to Right!</strong></li>
                <li><strong>Sell Scholar (+1 Compute):</strong> Drag a friendly board unit directly onto the right-side <strong>Sell Zone</strong>, or tap to select and click <code>Sell +1</code>.</li>
              </ul>
            </div>
          `;
    } else if (tab === 'strategy') {
      bodyHtml =
        lang === 'zh'
          ? `
            <div class="guide-section">
              <h3>🧙 开局导师三选一</h3>
              <p>每局开局会随机展示 <strong>3 位学术导师</strong>供你任选 1 位，带来专属<strong>主动技能</strong>（招募阶段每回合限用 1 次，位于战场右侧）或<strong>被动光环</strong>：</p>
              <ul class="guide-list">
                <li><strong>阿基米德（主动 · 1 算力）：</strong>使一位友方学者永久获得 +1/+1。</li>
                <li><strong>希帕蒂亚（主动 · 0 算力）：</strong>每回合免费刷新一次酒馆货架（可触发凯恩斯成长）。</li>
                <li><strong>海什木（主动 · 2 算力）：</strong>使一位友方学者在下场论战中获得<strong>绝对值护盾 |x|</strong>。</li>
                <li><strong>埃达·洛夫莱斯（被动）：</strong>每回合开始时额外获得 +1 算力。</li>
                <li><strong>祖冲之（被动）：</strong>升级酒馆学术等级所需算力减少 1 点。</li>
              </ul>
            </div>
            <div class="guide-section">
              <h3>📈 酒馆等级（T1~T4）与升级节奏</h3>
              <p>升级基础费用：<strong>2 级 = 4 算力、3 级 = 6 算力、4 级 = 8 算力</strong>，且<strong>每回合自动减少 1 点</strong>（最低降为 0）：</p>
              <ul class="guide-list">
                <li><strong>第 1 回合（3 算力）：</strong>买 1 位 1 星学者上场（欧几里得、孟德尔、亚当·斯密均为优质开局）。</li>
                <li><strong>第 2 回合（4 算力，升 2 级降为 3 费）：</strong>经典<strong>速升 2 本</strong>时机，下回合解锁牛顿、居里夫人、凯恩斯与苏格拉底。</li>
                <li><strong>第 3~7 回合：</strong>先填满 4~6 个站位稳住战力，待升级费用降至 <strong>2~4 算力</strong>时果断升级，抢先拿到 T3/T4 核心大咖。</li>
              </ul>
            </div>
          `
          : `
            <div class="guide-section">
              <h3>🧙 Starting Mentor Selection (Pick 1 of 3)</h3>
              <p>At the start of every run, pick <strong>1 of 3 random Mentors</strong> to grant a unique <strong>Active Skill</strong> (usable once per round in the Shop Phase via the right dock) or <strong>Passive Aura</strong>:</p>
              <ul class="guide-list">
                <li><strong>Archimedes (Active · 1 Compute):</strong> Give a friendly scholar +1/+1 permanently.</li>
                <li><strong>Hypatia (Active · 0 Compute):</strong> Refresh the Tavern Shop for free (also triggers Keynes!).</li>
                <li><strong>Ibn al-Haytham (Active · 2 Compute):</strong> Grant a friendly scholar <strong>Absolute (|x|)</strong> for the next combat.</li>
                <li><strong>Ada Lovelace (Passive):</strong> Start every round with +1 extra Compute.</li>
                <li><strong>Zhu Chongzhi (Passive):</strong> Upgrading the Tavern Tier costs 1 less Compute.</li>
              </ul>
            </div>
            <div class="guide-section">
              <h3>📈 Academic Tiers (T1–T4) &amp; Upgrade Tempo</h3>
              <p>Base upgrade costs are <strong>Tier 2 = 4, Tier 3 = 6, Tier 4 = 8</strong>, decreasing by <strong>1 each round</strong> (min 0):</p>
              <ul class="guide-list">
                <li><strong>Round 1 (3 Compute):</strong> Buy and deploy 1 scholar (Euclid, Mendel, or Adam Smith are strong openers).</li>
                <li><strong>Round 2 (4 Compute, Tier 2 costs 3):</strong> Classic <strong>Level on 2</strong> to unlock Newton, Marie Curie, Keynes, and Socrates early.</li>
                <li><strong>Rounds 3–7:</strong> Fill 4–6 board slots for tempo, then upgrade whenever the cost drops to <strong>2–4 Compute</strong> to reach T3/T4 powerhouses.</li>
              </ul>
            </div>
          `;
    } else if (tab === 'combos') {
      bodyHtml =
        lang === 'zh'
          ? `
            <div class="guide-section">
              <h3>✨ 三连金色定理 &amp; 双重算子发现</h3>
              <p>凑齐 <strong>3 张相同非金色学者</strong>（战场 + 手牌合计）会自动合成为 1 张<strong>金色定理</strong>（基础属性翻倍 + 完整保留所有永久增益与算符），并放入手牌。</p>
              <p>将金色定理置入战场时，会连续触发<strong>两步发现奖励</strong>：</p>
              <ul class="guide-list">
                <li><strong>步骤 1（高阶学者发现）：</strong>免费从 3 位<strong>更高一阶（T+1，最高 4 阶）</strong>的学者中任选 1 位加入手牌！</li>
                <li><strong>步骤 2（算子法术发现）：</strong>免费从 3 张 <strong>0 费算符法术</strong>中任选 1 张加入手牌，拖放或点击施加到友方学者永久生效（如护盾 <code>|x|</code>、风怒 <code>f''</code>、湮灭 <code>×0</code>、拉普拉斯变换等）。</li>
              </ul>
            </div>
            <div class="guide-section">
              <h3>🔥 推荐强力流派与站位</h3>
              <ul class="guide-list">
                <li><strong>战吼核爆流（亚里士多德 + 高斯 / 孟德尔）：</strong>亚里士多德令战吼触发 2~3 次，高斯瞬间刷出全场巨额增益！</li>
                <li><strong>宏观经济流（凯恩斯 + 亚当·斯密 / 希帕蒂亚）：</strong>额外算力与免费刷新驱动凯恩斯每刷一次永久 +1/+1（金色 +2/+2）。</li>
                <li><strong>进化亡语流（达尔文 + 孟德尔 / 拉瓦锡）：</strong>友方单位阵亡为全队叠加 +2/+2，同时拉瓦锡传递攻击力。</li>
                <li><strong>站位法则：</strong>将高攻或<strong>卷积顺劈（爱因斯坦）</strong>放最左侧抢先手；把<strong>吸引子（欧几里得、苏格拉底）</strong>放右侧保护后排核心。</li>
              </ul>
            </div>
          `
          : `
            <div class="guide-section">
              <h3>✨ Triple Merge &amp; 2-Step Discovery</h3>
              <p>Collecting <strong>3 identical non-golden scholars</strong> (board + hand) automatically fuses them into 1 <strong>Golden Scholar</strong> in your hand (2× base stats + all permanent buffs &amp; Operators preserved).</p>
              <p>Deploying a Golden Scholar triggers a <strong>2-Step Discovery</strong>:</p>
              <ul class="guide-list">
                <li><strong>Step 1 (Higher-Tier Scholar):</strong> Discover 1 of 3 <strong>Higher-Tier Scholars (Tier + 1, max 4)</strong> straight into your hand!</li>
                <li><strong>Step 2 (Operator Spell):</strong> Discover 1 of 3 <strong>0-Cost Operator Spells</strong> to permanently grant Absolute <code>|x|</code>, 2nd Derivative <code>f''</code>, Annihilator <code>×0</code>, Laplace Transform, or +3/+3!</li>
              </ul>
            </div>
            <div class="guide-section">
              <h3>🔥 Signature Combos &amp; Positioning</h3>
              <ul class="guide-list">
                <li><strong>Battlecry Engine (Aristotle + Gauss / Mendel):</strong> Aristotle triggers Battlecries 2×–3× for massive board scaling.</li>
                <li><strong>Stimulus Reroll (Keynes + Adam Smith / Hypatia):</strong> Extra Compute &amp; free refreshes pump Keynes (+1/+1 or +2/+2 Golden) every roll.</li>
                <li><strong>Evolution Swarm (Darwin + Mendel / Lavoisier):</strong> Dying units buff your whole team +2/+2 while Lavoisier transfers ATK.</li>
                <li><strong>Positioning:</strong> Put high-ATK or <strong>Convolution (Einstein)</strong> on the far left to strike first; use <strong>Attractors (Euclid, Socrates)</strong> to shield engines.</li>
              </ul>
            </div>
          `;
    } else if (tab === 'features') {
      bodyHtml =
        lang === 'zh'
          ? `
            <div class="guide-section">
              <h3>⚡ 战斗动画与倍速控制</h3>
              <p>点击顶部或战场中的 <strong>⚡ 0.5x / 1x / 2x / 4x</strong> 按钮，可随时切换<strong>0.5x 慢动作细节回放</strong>、标准 1x、2x 或 4x 极速论战，流畅观察每一次护盾破碎、卷积顺劈与复生。</p>
            </div>
            <div class="guide-section">
              <h3>📜 战报历史与对手阵容记忆</h3>
              <p>点击顶部 <strong>📜 战报</strong> 可随时复盘任意回合：</p>
              <ul class="guide-list">
                <li><strong>⚔ 谁打了谁（战报日志）：</strong>按出手顺序完整记录开战技、攻击、反击、顺劈、护盾破碎、湮灭与亡语。</li>
                <li><strong>👁 对手阵容记忆：</strong>完整保存每一回合审稿人 AI 的出战学者、星级、攻血属性与关键词，便于复盘强度变化。</li>
              </ul>
            </div>
            <div class="guide-section">
              <h3>📊 生涯战绩（本地存储）</h3>
              <p>点击顶部或菜单中的 <strong>📊 战绩</strong> 查看自动保存至浏览器本地存储（Local Storage）的生涯数据：总局数、胜率、累计造成伤害、单回合最高伤害、三连金色次数、最高抵达回合，以及<strong>最常用导师</strong>与<strong>最常用学者</strong>排行榜，并支持一键重置。</p>
            </div>
            <div class="guide-section">
              <h3>🎨 音效、主题与移动端适配</h3>
              <ul class="guide-list">
                <li><strong>独立音效开关：</strong>顶部提供独立的 <strong>🎵 背景音乐</strong> 与 <strong>🗣 酒保语音</strong> 静音按钮，互不干扰。</li>
                <li><strong>4 款桌布 + 双背景模式：</strong>点击 <strong>🎨</strong> 切换复古黑板、星象观星台、炼金橡木桌、植物温室桌；点击 <strong>☀ 米色 / 🌙 深色</strong> 切换护眼暖米色与深色酒馆氛围。</li>
                <li><strong>移动端优化：</strong>手机端点击右上角 <strong>⚙ 更多</strong> 展开工具抽屉，内含全部设置、酒保播报与 <strong>📱 横屏游玩</strong> 全屏切换按钮。</li>
              </ul>
            </div>
          `
          : `
            <div class="guide-section">
              <h3>⚡ Combat Speed Controls</h3>
              <p>Tap <strong>⚡ 0.5x / 1x / 2x / 4x</strong> in the top bar or combat header anytime to switch between <strong>0.5x slow-motion</strong>, 1x normal, 2x brisk, and 4x turbo debates.</p>
            </div>
            <div class="guide-section">
              <h3>📜 Battle History &amp; Opponent Memory</h3>
              <p>Open <strong>📜 History</strong> anytime to inspect any previous or active round:</p>
              <ul class="guide-list">
                <li><strong>⚔ Battle Log:</strong> Step-by-step feed of start-of-combat abilities, strikes, counters, cleaves, shield breaks, lethals, and deathrattles.</li>
                <li><strong>👁 Opponent Memory:</strong> Saved snapshots of every past AI lineup (scholars, golden status, stats, and keywords) so you can track rival scaling.</li>
              </ul>
            </div>
            <div class="guide-section">
              <h3>📊 Career Stats (Local Storage)</h3>
              <p>Open <strong>📊 Stats</strong> to view persistent lifetime analytics automatically saved across sessions: games played, win rate, total &amp; best single-round damage dealt, golden merges, highest round reached, plus your <strong>Favorite Mentors</strong> and <strong>Favorite Scholars</strong> rankings (with a Reset option).</p>
            </div>
            <div class="guide-section">
              <h3>🎨 Audio, Themes &amp; Mobile Controls</h3>
              <ul class="guide-list">
                <li><strong>Separate Audio Toggles:</strong> Independently mute or unmute <strong>🎵 Music</strong> and <strong>🗣 Voice</strong> (bartender banter).</li>
                <li><strong>4 Table Themes + Background Mode:</strong> Click <strong>🎨</strong> to cycle Chalkboard, Starlight Observatory, Alchemist's Oak, and Botanical Conservatory; toggle <strong>☀ Beige / 🌙 Dark</strong> for warm parchment or dark tavern ambiance.</li>
                <li><strong>Mobile Layout:</strong> On phones, tap <strong>⚙ More</strong> to open the collapsible drawer with all controls, Stats, History, Guide, and <strong>📱 Landscape</strong> fullscreen mode.</li>
              </ul>
            </div>
          `;
    } else {
      bodyHtml = `
        <div class="codex-grid">
          ${allKeys
            .map((k) => {
              const m = KEYWORD_META[k];
              return `
                <div class="codex-item">
                  <strong style="color:${m.color}">${m.symbol} ${m.name[lang]}</strong><br/>
                  <span>${m.desc[lang]}</span>
                </div>
              `;
            })
            .join('')}
        </div>
      `;
    }

    return `
      <div class="modal-backdrop" data-overlay="guide">
        <div class="modal-panel guide-panel">
          <div class="guide-header-row">
            <h2 class="title-emblem" style="font-size:22px;margin:0">${t('guideTitle', lang)}</h2>
            <button class="hud-btn" data-action="close-guide">✕</button>
          </div>
          <div class="guide-tabs">
            <button class="guide-tab-btn ${tab === 'basics' ? 'active' : ''}" data-guide-tab="basics">${t('guideTabBasics', lang)}</button>
            <button class="guide-tab-btn ${tab === 'strategy' ? 'active' : ''}" data-guide-tab="strategy">${t('guideTabStrategy', lang)}</button>
            <button class="guide-tab-btn ${tab === 'combos' ? 'active' : ''}" data-guide-tab="combos">${t('guideTabCombos', lang)}</button>
            <button class="guide-tab-btn ${tab === 'features' ? 'active' : ''}" data-guide-tab="features">${t('guideTabFeatures', lang)}</button>
            <button class="guide-tab-btn ${tab === 'keywords' ? 'active' : ''}" data-guide-tab="keywords">${t('guideTabKeywords', lang)}</button>
          </div>
          <div class="guide-body">
            ${bodyHtml}
          </div>
          <button class="cta-primary" style="padding:8px 24px;font-size:15px;margin-top:12px" data-action="close-guide">${t('closeBtn', lang)}</button>
        </div>
      </div>
    `;
  }

  private renderHistoryModal(): string {
    const s = this.engine.state;
    const lang = s.lang;
    const history = s.roundHistory;
    const tab = this.historyTab;

    // Resolve active round record (default to latest round)
    let activeRec: RoundHistoryRecord | null = null;
    if (history.length > 0) {
      if (this.selectedHistoryRound !== null) {
        activeRec = history.find((r) => r.round === this.selectedHistoryRound) ?? null;
      }
      if (!activeRec) {
        activeRec = history[history.length - 1];
      }
    }

    const roundPillsHtml =
      history.length > 0
        ? `<div class="history-round-bar">
            ${history
              .map((rec) => {
                const isActive = activeRec?.round === rec.round;
                const dotClass =
                  rec.outcome === 'player'
                    ? 'win'
                    : rec.outcome === 'enemy'
                      ? 'loss'
                      : rec.outcome === 'tie'
                        ? 'tie'
                        : 'live';
                const label = lang === 'zh' ? `第${rec.round}轮` : `R${rec.round}`;
                return `
                  <button
                    class="history-round-pill ${isActive ? 'active' : ''}"
                    data-history-round="${rec.round}"
                  >
                    <span class="round-dot ${dotClass}"></span>
                    <span>${label}</span>
                  </button>
                `;
              })
              .join('')}
          </div>`
        : '';

    let bodyHtml = '';
    if (!activeRec) {
      bodyHtml = `<div class="history-empty-state">${t('historyEmpty', lang)}</div>`;
    } else {
      const outcomeClass =
        activeRec.outcome === 'player'
          ? 'win'
          : activeRec.outcome === 'enemy'
            ? 'loss'
            : activeRec.outcome === 'tie'
              ? 'tie'
              : 'live';
      const outcomeLabel =
        activeRec.outcome === 'player'
          ? `${t('historyWin', lang)} (-${activeRec.damage})`
          : activeRec.outcome === 'enemy'
            ? `${t('historyLoss', lang)} (-${activeRec.damage})`
            : activeRec.outcome === 'tie'
              ? `${t('historyTie', lang)} (0)`
              : t('historyInProgress', lang);

      const summaryHtml = `
        <div class="history-summary-card">
          <span class="history-outcome-pill ${outcomeClass}">${outcomeLabel}</span>
          <div class="history-summary-meta">
            <span>${t('round', lang)} ${activeRec.round}</span>
            <span>T${activeRec.playerTier} vs T${activeRec.aiTier}</span>
            <span>♥ ${activeRec.playerHpAfter} : ${activeRec.aiHpAfter}</span>
          </div>
        </div>
      `;

      if (tab === 'log') {
        const oppMiniChips =
          activeRec.enemyLineup.length > 0
            ? activeRec.enemyLineup
                .map((m) => {
                  const def = CARD_BY_ID[m.cardId];
                  const name = def ? (lang === 'zh' ? def.nameZh : def.name) : m.cardId;
                  const kwSymbols = m.keywords.map((k) => KEYWORD_META[k].symbol).join(' ');
                  return `
                    <span class="memory-mini-chip ${m.isGolden ? 'golden' : ''}" style="--faction-color:${def?.color ?? '#c89b3c'}">
                      ${m.isGolden ? '✦ ' : ''}${this.escapeHtml(name)}
                      <span class="memory-mini-stats">${m.atk}/${m.hp}${kwSymbols ? ` ${kwSymbols}` : ''}</span>
                    </span>
                  `;
                })
                .join('')
            : `<span class="memory-note">${t('historyEmptyLineup', lang)}</span>`;

        const logRowsHtml =
          activeRec.logs.length > 0
            ? `<div class="history-log-list">
                ${activeRec.logs.map((entry, idx) => this.renderHistoryLogEntry(entry, idx + 1, lang)).join('')}
              </div>`
            : `<div class="history-empty-state">${t('historyNoEventsYet', lang)}</div>`;

        bodyHtml = `
          ${summaryHtml}
          <div class="history-peek-box">
            <div class="history-peek-header">
              <span>👁 ${t('historyLastOpponent', lang)} (T${activeRec.aiTier})</span>
              <button class="mini-ctrl-btn" data-history-tab="opponent">${t('historyTabOpponent', lang)} →</button>
            </div>
            <div class="history-peek-chips">${oppMiniChips}</div>
          </div>
          ${logRowsHtml}
        `;
      } else {
        bodyHtml = `
          ${summaryHtml}
          <p class="memory-note">${t('historyOpponentNote', lang)}</p>
          <div class="history-peek-box">
            <div class="history-peek-header">
              <span>👁 ${t('historyLastOpponent', lang)} (T${activeRec.aiTier} · ${activeRec.enemyLineup.length}/${MAX_BOARD})</span>
            </div>
            ${this.renderMemoryLineupCards(activeRec.enemyLineup, lang)}
          </div>
          <div class="history-peek-box">
            <div class="history-peek-header">
              <span>🛡 ${t('historyYourLineup', lang)} (T${activeRec.playerTier} · ${activeRec.playerLineup.length}/${MAX_BOARD})</span>
            </div>
            ${this.renderMemoryLineupCards(activeRec.playerLineup, lang)}
          </div>
        `;
      }
    }

    return `
      <div class="modal-backdrop" data-overlay="history">
        <div class="modal-panel guide-panel history-panel">
          <div class="guide-header-row">
            <h2 class="title-emblem" style="font-size:21px;margin:0">📜 ${t('historyTitle', lang)}</h2>
            <button class="hud-btn" data-action="close-history">✕</button>
          </div>
          <div class="guide-tabs">
            <button class="guide-tab-btn ${tab === 'log' ? 'active' : ''}" data-history-tab="log">${t('historyTabLog', lang)}</button>
            <button class="guide-tab-btn ${tab === 'opponent' ? 'active' : ''}" data-history-tab="opponent">${t('historyTabOpponent', lang)}</button>
          </div>
          ${roundPillsHtml}
          <div class="guide-body">
            ${bodyHtml}
          </div>
          <div class="history-modal-footer">
            <button class="cta-primary" style="padding:8px 24px;font-size:15px;" data-action="close-history">${t('closeBtn', lang)}</button>
          </div>
        </div>
      </div>
    `;
  }

  private renderMemoryLineupCards(lineup: MinionSnapshot[], lang: Lang): string {
    if (lineup.length === 0) {
      return `<div class="memory-note">${t('historyEmptyLineup', lang)}</div>`;
    }
    return `
      <div class="memory-lineup-grid">
        ${lineup
          .map((m) => {
            const def = CARD_BY_ID[m.cardId];
            if (!def) return '';
            const name = lang === 'zh' ? def.nameZh : def.name;
            const stars = '★'.repeat(m.tier);
            const kwHtml = m.keywords
              .map((kw) => {
                const meta = KEYWORD_META[kw];
                return `<span class="kw-badge" style="--kw-color:${meta.color}">${meta.symbol}</span>`;
              })
              .join('');
            return `
              <div
                class="memory-card ${m.isGolden ? 'golden' : ''}"
                style="--faction-color:${def.color}"
                data-card-id="${def.id}"
                data-is-golden="${m.isGolden ? '1' : '0'}"
                data-kws="${m.keywords.join(',')}"
              >
                <div class="memory-card-top">
                  <span class="tier-stars">${stars}</span>
                  ${m.isGolden ? `<span class="golden-crown">✦</span>` : ''}
                </div>
                <div class="memory-card-art">
                  ${renderTarotMotifSvg(def.svgMotif, def.color, m.isGolden)}
                </div>
                <div class="memory-card-name">${this.escapeHtml(name)}</div>
                <div class="memory-card-kws">${kwHtml}</div>
                <div class="memory-card-stats">
                  <span class="stat-orb atk">${m.atk}</span>
                  <span class="stat-orb hp">${m.hp}</span>
                </div>
              </div>
            `;
          })
          .join('')}
      </div>
    `;
  }

  private renderHistoryLogEntry(entry: CombatLogEntry, step: number, lang: Lang): string {
    const sideTag = (side?: 'player' | 'enemy') => {
      if (!side) return '';
      const txt = side === 'player' ? t('historyPlayerSide', lang) : t('historyEnemySide', lang);
      return `<span class="log-side-tag ${side}">${txt}</span>`;
    };
    const unitLabel = (cardId?: string, isGolden?: boolean) => {
      if (!cardId) return '';
      const def = CARD_BY_ID[cardId];
      const name = def ? (lang === 'zh' ? def.nameZh : def.name) : cardId;
      return `<span class="log-unit-name ${isGolden ? 'golden' : ''}">${isGolden ? '✦' : ''}${this.escapeHtml(name)}</span>`;
    };
    const resultBadges = () => {
      const parts: string[] = [];
      if (entry.shieldBroken) {
        parts.push(`<span class="log-badge shield">|x| ${t('blockedText', lang)}</span>`);
      } else if (entry.damage !== undefined && entry.damage > 0) {
        parts.push(`<span class="log-badge dmg">-${entry.damage}</span>`);
      }
      if (entry.lethal) {
        parts.push(`<span class="log-badge lethal">×0 ${t('lethalText', lang)}</span>`);
      }
      return parts.join('');
    };

    const actor = `${sideTag(entry.actorSide === 'system' ? undefined : entry.actorSide)}${unitLabel(entry.actorCardId, entry.actorGolden)}`;
    const target = `${sideTag(entry.targetSide)}${unitLabel(entry.targetCardId, entry.targetGolden)}`;

    let icon = '⚔';
    let text = '';

    switch (entry.kind) {
      case 'start_buff':
        icon = '✨';
        text =
          lang === 'zh'
            ? `${actor} 开战赋予 ${target} <span class="log-badge shield">+|x| 护盾</span>`
            : `${actor} granted ${target} <span class="log-badge shield">+|x| Shield</span>`;
        break;
      case 'start_radiation':
        icon = '☢';
        text =
          lang === 'zh'
            ? `${actor} 开战辐射命中 ${target} ${resultBadges()}`
            : `${actor} radiated ${target} ${resultBadges()}`;
        break;
      case 'socrates':
        icon = '💬';
        text =
          lang === 'zh'
            ? `${actor} 反诘削弱 ${target} <span class="log-badge dmg">-${entry.value ?? 2} ATK</span>`
            : `${actor} questioned ${target} <span class="log-badge dmg">-${entry.value ?? 2} ATK</span>`;
        break;
      case 'cleave':
        icon = '∗';
        text =
          lang === 'zh'
            ? `${actor} <span class="log-badge cleave">顺劈</span> ${target} ${resultBadges()}`
            : `${actor} <span class="log-badge cleave">cleaved</span> ${target} ${resultBadges()}`;
        break;
      case 'attack':
        icon = '⚔';
        text =
          lang === 'zh'
            ? `${actor} 攻击 ${target} ${resultBadges()}`
            : `${actor} struck ${target} ${resultBadges()}`;
        break;
      case 'counter':
        icon = '↩';
        text =
          lang === 'zh'
            ? `${actor} 反击 ${target} ${resultBadges()}`
            : `${actor} countered ${target} ${resultBadges()}`;
        break;
      case 'thorns':
        icon = '⚡';
        text =
          lang === 'zh'
            ? `${actor} 作用力反伤 ${target} ${resultBadges()}`
            : `${actor} thorns hit ${target} ${resultBadges()}`;
        break;
      case 'reborn':
        icon = '↻';
        text =
          lang === 'zh'
            ? `${actor} 触发 <span class="log-badge reborn">↻ 递归复生 (1 HP)</span>`
            : `${actor} triggered <span class="log-badge reborn">↻ Recursion (1 HP)</span>`;
        break;
      case 'deathrattle':
        icon = '💀';
        if (entry.actorCardId === 'lavoisier') {
          text =
            lang === 'zh'
              ? `${actor} 亡语传递 <span class="log-badge lethal">+${entry.value ?? 0} ATK</span> 给 ${target}`
              : `${actor} transferred <span class="log-badge lethal">+${entry.value ?? 0} ATK</span> to ${target}`;
        } else {
          text =
            lang === 'zh'
              ? `${actor} 进化激励全队 <span class="log-badge reborn">+${entry.value ?? 2}/+${entry.value ?? 2}</span>`
              : `${actor} evolved all allies <span class="log-badge reborn">+${entry.value ?? 2}/+${entry.value ?? 2}</span>`;
        }
        break;
      case 'outcome':
        icon = entry.outcome === 'player' ? '🏆' : entry.outcome === 'enemy' ? '💔' : '⚖';
        if (entry.outcome === 'player') {
          text = `${t('roundWinBanner', lang)} -${entry.damage ?? 0}`;
        } else if (entry.outcome === 'enemy') {
          text = `${t('roundLossBanner', lang)} -${entry.damage ?? 0}`;
        } else {
          text = t('roundTieBanner', lang);
        }
        break;
    }

    return `
      <div class="history-log-row side-${entry.actorSide}">
        <span class="history-step-num">#${step}</span>
        <span class="history-log-icon">${icon}</span>
        <div class="history-log-text">${text}</div>
      </div>
    `;
  }

  private renderStatsModal(): string {
    const lang = this.engine.state.lang;
    const stats = this.engine.careerStats;
    const winRate =
      stats.gamesPlayed > 0 ? Math.round((stats.wins / stats.gamesPlayed) * 100) : 0;

    // Top 3 Mentors by pick count
    const topMentors = Object.entries(stats.mentorPicks)
      .filter(([id, count]) => count > 0 && Boolean(MENTOR_DEFS[id as MentorId]))
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3);
    const maxMentorCount = topMentors.length > 0 ? topMentors[0][1] : 1;

    const mentorListHtml =
      topMentors.length > 0
        ? `<div class="career-rank-list">
            ${topMentors
              .map(([id, count]) => {
                const m = MENTOR_DEFS[id as MentorId];
                const name = lang === 'zh' ? m.nameZh : m.name;
                const pct = Math.max(12, Math.round((count / maxMentorCount) * 100));
                return `
                  <div class="career-rank-item" style="--rank-color:${m.color}">
                    <div class="career-rank-avatar">${renderMentorSvg(m.id)}</div>
                    <div class="career-rank-meta">
                      <div class="career-rank-top">
                        <span class="career-rank-name">${this.escapeHtml(name)}</span>
                        <span class="career-rank-count">${count} ${t('statsTimesUnit', lang)}</span>
                      </div>
                      <div class="career-rank-bar-track">
                        <div class="career-rank-bar-fill" style="width:${pct}%"></div>
                      </div>
                    </div>
                  </div>
                `;
              })
              .join('')}
          </div>`
        : `<div class="career-rank-empty">${t('statsNoMentorsYet', lang)}</div>`;

    // Top 5 Scholars by pick/buy count
    const topCards = Object.entries(stats.cardPicks)
      .filter(([id, count]) => count > 0 && Boolean(CARD_BY_ID[id]))
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5);
    const maxCardCount = topCards.length > 0 ? topCards[0][1] : 1;

    const cardListHtml =
      topCards.length > 0
        ? `<div class="career-rank-list">
            ${topCards
              .map(([id, count]) => {
                const def = CARD_BY_ID[id];
                const name = lang === 'zh' ? def.nameZh : def.name;
                const pct = Math.max(12, Math.round((count / maxCardCount) * 100));
                return `
                  <div class="career-rank-item" style="--rank-color:${def.color}">
                    <div class="career-rank-avatar">${renderTarotMotifSvg(def.svgMotif, def.color, false)}</div>
                    <div class="career-rank-meta">
                      <div class="career-rank-top">
                        <span class="career-rank-name">${'★'.repeat(def.tier)} ${this.escapeHtml(name)}</span>
                        <span class="career-rank-count">${count} ${t('statsTimesUnit', lang)}</span>
                      </div>
                      <div class="career-rank-bar-track">
                        <div class="career-rank-bar-fill" style="width:${pct}%"></div>
                      </div>
                    </div>
                  </div>
                `;
              })
              .join('')}
          </div>`
        : `<div class="career-rank-empty">${t('statsNoCardsYet', lang)}</div>`;

    const resetHtml = this.confirmResetStats
      ? `
        <div class="stats-reset-group">
          <span class="stats-reset-warn">${t('statsResetConfirm', lang)}</span>
          <button class="hud-btn danger-btn" data-action="confirm-reset-stats">${t('statsResetYes', lang)}</button>
          <button class="hud-btn" data-action="cancel-reset-stats">${t('cancelSelect', lang)}</button>
        </div>
      `
      : `<button class="hud-btn danger-btn" data-action="request-reset-stats">${t('statsResetBtn', lang)}</button>`;

    return `
      <div class="modal-backdrop" data-overlay="stats">
        <div class="modal-panel guide-panel stats-modal-panel">
          <div class="guide-header-row">
            <h2 class="title-emblem" style="font-size:21px;margin:0">📊 ${t('statsTitle', lang)}</h2>
            <button class="hud-btn" data-action="close-stats">✕</button>
          </div>
          <div class="guide-body">
            <div class="career-kpi-grid">
              <div class="career-kpi-card">
                <div class="career-kpi-label">${t('statsGamesPlayed', lang)}</div>
                <div class="career-kpi-val">${stats.gamesPlayed}</div>
              </div>
              <div class="career-kpi-card">
                <div class="career-kpi-label">${t('statsWinRate', lang)}</div>
                <div class="career-kpi-val">${winRate}%</div>
                <div class="career-kpi-sub">${stats.wins} / ${stats.gamesPlayed}</div>
              </div>
              <div class="career-kpi-card">
                <div class="career-kpi-label">${t('statsTotalDamage', lang)}</div>
                <div class="career-kpi-val">${stats.totalDamageDealt}</div>
              </div>
              <div class="career-kpi-card">
                <div class="career-kpi-label">${t('statsMaxRoundDamage', lang)}</div>
                <div class="career-kpi-val">${stats.maxRoundDamage}</div>
              </div>
              <div class="career-kpi-card">
                <div class="career-kpi-label">${t('statsTriples', lang)}</div>
                <div class="career-kpi-val">${stats.triplesMerged}</div>
              </div>
              <div class="career-kpi-card">
                <div class="career-kpi-label">${t('statsHighestRound', lang)}</div>
                <div class="career-kpi-val">${stats.highestRound > 0 ? `R${stats.highestRound}` : '—'}</div>
              </div>
            </div>

            <div class="career-ranks-grid">
              <div class="career-rank-box">
                <h3 class="career-rank-title">🧙 ${t('statsFavMentors', lang)}</h3>
                ${mentorListHtml}
              </div>
              <div class="career-rank-box">
                <h3 class="career-rank-title">🃏 ${t('statsFavCards', lang)}</h3>
                ${cardListHtml}
              </div>
            </div>

            <div class="career-storage-note">${t('statsStorageNote', lang)}</div>
          </div>
          <div class="stats-modal-footer">
            ${resetHtml}
            <button class="cta-primary" style="padding:8px 24px;font-size:15px;" data-action="close-stats">${t('closeBtn', lang)}</button>
          </div>
        </div>
      </div>
    `;
  }

  private bindEvents(): void {
    // Action buttons
    this.root.querySelectorAll<HTMLElement>('[data-action]').forEach((el) => {
      el.addEventListener('click', (e) => {
        e.stopPropagation();
        const act = el.dataset.action;
        switch (act) {
          case 'start-game':
            this.engine.startGame();
            break;
          case 'restart-game':
            this.showHistory = false;
            this.showStats = false;
            this.confirmResetStats = false;
            this.selectedHistoryRound = null;
            this.engine.restartGame();
            break;
          case 'toggle-lang': {
            const next: Lang = this.engine.state.lang === 'zh' ? 'en' : 'zh';
            saveSetting('tot_lang', next);
            this.engine.setLanguage(next);
            break;
          }
          case 'toggle-bg': {
            const next = this.engine.toggleBgMode();
            saveSetting('tot_bg_mode', next);
            break;
          }
          case 'cycle-theme':
            this.engine.cycleTableTheme();
            break;
          case 'toggle-speed':
            this.engine.toggleCombatSpeed();
            break;
          case 'toggle-music': {
            const next = this.engine.toggleMusic();
            saveSetting('tot_music', next ? '1' : '0');
            break;
          }
          case 'toggle-voice': {
            const next = this.engine.toggleVoice();
            saveSetting('tot_voice', next ? '1' : '0');
            break;
          }
          case 'activate-mentor-skill':
            this.engine.activateMentorSkill();
            break;
          case 'cancel-mentor-target':
            this.engine.cancelMentorTargeting();
            break;
          case 'open-guide':
            this.mobileDrawerOpen = false;
            this.showHistory = false;
            this.showStats = false;
            this.confirmResetStats = false;
            this.showGuide = true;
            this.render();
            break;
          case 'close-guide':
            this.showGuide = false;
            this.render();
            break;
          case 'open-history': {
            this.mobileDrawerOpen = false;
            this.showGuide = false;
            this.showStats = false;
            this.confirmResetStats = false;
            this.showHistory = true;
            const hist = this.engine.state.roundHistory;
            if (hist.length > 0) {
              this.selectedHistoryRound = hist[hist.length - 1].round;
            }
            this.render();
            break;
          }
          case 'close-history':
            this.showHistory = false;
            this.render();
            break;
          case 'open-stats':
            this.mobileDrawerOpen = false;
            this.showGuide = false;
            this.showHistory = false;
            this.confirmResetStats = false;
            this.showStats = true;
            this.render();
            break;
          case 'close-stats':
            this.showStats = false;
            this.confirmResetStats = false;
            this.render();
            break;
          case 'request-reset-stats':
            this.confirmResetStats = true;
            this.render();
            break;
          case 'cancel-reset-stats':
            this.confirmResetStats = false;
            this.render();
            break;
          case 'confirm-reset-stats':
            this.confirmResetStats = false;
            this.engine.resetCareerStats();
            break;
          case 'toggle-mobile-drawer':
            this.mobileDrawerOpen = !this.mobileDrawerOpen;
            this.render();
            break;
          case 'close-mobile-drawer':
            if (this.mobileDrawerOpen) {
              this.mobileDrawerOpen = false;
              this.render();
            }
            break;
          case 'toggle-landscape':
            this.toggleLandscapeMode();
            break;
          case 'poke-manager':
            this.engine.pokeManager();
            break;
          case 'reroll':
            this.engine.rerollShop();
            break;
          case 'freeze':
            this.engine.toggleFreezeShop();
            break;
          case 'upgrade':
            this.engine.upgradeTier();
            break;
          case 'start-combat':
            this.mobileDrawerOpen = false;
            this.showHistory = false;
            this.showStats = false;
            this.confirmResetStats = false;
            this.engine.startCombat();
            break;
          case 'sell-selected':
            if (this.engine.state.selectedBoardUid) {
              this.engine.sellBoardMinion(this.engine.state.selectedBoardUid);
            }
            break;
          case 'sell-minion':
            if (el.dataset.uid) {
              this.engine.sellBoardMinion(el.dataset.uid);
            }
            break;
          case 'deploy-selected':
            if (this.engine.state.selectedHandUid) {
              this.engine.playHandMinion(this.engine.state.selectedHandUid);
            }
            break;
          case 'deploy-board-empty':
            if (this.engine.state.selectedHandUid) {
              this.engine.playHandMinion(this.engine.state.selectedHandUid);
            }
            break;
          case 'cancel-select':
            this.engine.selectHandItem(null);
            break;
        }
      });
    });

    // Starting Mentor selection choices
    this.root.querySelectorAll<HTMLElement>('[data-pick-mentor]').forEach((el) => {
      el.addEventListener('click', () => {
        const mentorId = el.dataset.pickMentor as MentorId;
        this.engine.selectMentor(mentorId);
      });
    });

    // Guide tab switcher
    this.root.querySelectorAll<HTMLElement>('[data-guide-tab]').forEach((el) => {
      el.addEventListener('click', (e) => {
        e.stopPropagation();
        this.guideTab = el.dataset.guideTab as GuideTab;
        this.render();
      });
    });

    // History tab switcher
    this.root.querySelectorAll<HTMLElement>('[data-history-tab]').forEach((el) => {
      el.addEventListener('click', (e) => {
        e.stopPropagation();
        this.historyTab = el.dataset.historyTab as HistoryTab;
        this.render();
      });
    });

    // History round switcher
    this.root.querySelectorAll<HTMLElement>('[data-history-round]').forEach((el) => {
      el.addEventListener('click', (e) => {
        e.stopPropagation();
        const r = Number(el.dataset.historyRound);
        if (!Number.isNaN(r)) {
          this.selectedHistoryRound = r;
          this.render();
        }
      });
    });

    // Close history modal when clicking backdrop
    const historyOverlay = this.root.querySelector<HTMLElement>('[data-overlay="history"]');
    if (historyOverlay) {
      historyOverlay.addEventListener('click', (e) => {
        if (e.target === historyOverlay) {
          this.showHistory = false;
          this.render();
        }
      });
    }

    // Close guide modal when clicking backdrop
    const guideOverlay = this.root.querySelector<HTMLElement>('[data-overlay="guide"]');
    if (guideOverlay) {
      guideOverlay.addEventListener('click', (e) => {
        if (e.target === guideOverlay) {
          this.showGuide = false;
          this.render();
        }
      });
    }

    // Close stats modal when clicking backdrop
    const statsOverlay = this.root.querySelector<HTMLElement>('[data-overlay="stats"]');
    if (statsOverlay) {
      statsOverlay.addEventListener('click', (e) => {
        if (e.target === statsOverlay) {
          this.showStats = false;
          this.confirmResetStats = false;
          this.render();
        }
      });
    }

    // Discovery Step 1: Scholar choices
    this.root.querySelectorAll<HTMLElement>('[data-pick-minion]').forEach((el) => {
      el.addEventListener('click', () => {
        const cardId = el.dataset.pickMinion!;
        this.engine.pickDiscoveryMinion(cardId);
      });
    });

    // Discovery Step 2: Operator Spell choices
    this.root.querySelectorAll<HTMLElement>('[data-pick-spell]').forEach((el) => {
      el.addEventListener('click', () => {
        const id = el.dataset.pickSpell as OperatorSpellId;
        this.engine.pickDiscoverySpell(id);
      });
    });

    // Shop cards (click to buy OR drag)
    this.root.querySelectorAll<HTMLElement>('[data-shop-uid]').forEach((el) => {
      const uid = el.dataset.shopUid!;
      el.addEventListener('click', () => {
        this.engine.buyFromShop(uid);
      });
      el.addEventListener('dragstart', () => {
        this.dragPayload = { source: 'shop', uid };
      });
    });

    // Hand minions (click to select / dblclick to play / drag)
    this.root.querySelectorAll<HTMLElement>('[data-hand-minion]').forEach((el) => {
      const uid = el.dataset.handMinion!;
      el.addEventListener('click', () => {
        if (this.engine.state.selectedHandUid === uid) {
          this.engine.playHandMinion(uid);
        } else {
          this.engine.selectHandItem(uid);
        }
      });
      el.addEventListener('dragstart', () => {
        this.dragPayload = { source: 'hand-minion', uid };
      });
    });

    // Hand spells (click to select / drag onto board minion)
    this.root.querySelectorAll<HTMLElement>('[data-hand-spell]').forEach((el) => {
      const uid = el.dataset.handSpell!;
      el.addEventListener('click', () => {
        this.engine.selectHandItem(uid);
      });
      el.addEventListener('dragstart', () => {
        this.dragPayload = { source: 'hand-spell', uid };
      });
    });

    // Player board minions (click, smooth pointer drag-reorder & drag-to-sell, drop spell/minion)
    this.root.querySelectorAll<HTMLElement>('[data-board-uid]').forEach((el) => {
      const uid = el.dataset.boardUid!;
      const idx = Number(el.dataset.boardIndex ?? 0);

      el.addEventListener('pointerdown', (e) => {
        this.startBoardPointerDrag(e, el, uid, idx);
      });

      el.addEventListener('click', (e) => {
        e.stopPropagation();
        if (this.suppressNextBoardClick) {
          this.suppressNextBoardClick = false;
          return;
        }
        if (this.engine.state.selectedHandUid) {
          const item = this.engine.state.playerHand.find(
            (h) => h.uid === this.engine.state.selectedHandUid
          );
          if (item?.kind === 'minion') {
            this.engine.playHandMinion(item.uid, idx);
            return;
          }
        }
        this.engine.selectBoardMinion(uid);
      });

      el.addEventListener('dragover', (e) => e.preventDefault());
      el.addEventListener('drop', (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (!this.dragPayload) return;
        const payload = this.dragPayload;
        this.dragPayload = null;
        if (payload.source === 'hand-minion') {
          this.engine.playHandMinion(payload.uid, idx);
        } else if (payload.source === 'hand-spell') {
          this.engine.applyOperatorSpell(payload.uid, uid);
        }
      });
    });

    // Board row dropzone
    const boardZone = this.root.querySelector<HTMLElement>('[data-zone="player-board"]');
    if (boardZone) {
      boardZone.addEventListener('dragover', (e) => e.preventDefault());
      boardZone.addEventListener('drop', (e) => {
        e.preventDefault();
        if (!this.dragPayload) return;
        const payload = this.dragPayload;
        this.dragPayload = null;
        if (payload.source === 'hand-minion') {
          this.engine.playHandMinion(payload.uid);
        } else if (payload.source === 'shop') {
          this.engine.buyFromShop(payload.uid);
        }
      });
      boardZone.addEventListener('click', (e) => {
        if (e.target === boardZone && this.engine.state.selectedHandUid) {
          const item = this.engine.state.playerHand.find(
            (h) => h.uid === this.engine.state.selectedHandUid
          );
          if (item?.kind === 'minion') {
            this.engine.playHandMinion(item.uid);
          }
        }
      });
    }

    // Hand dropzone (for dragging shop cards to buy)
    const handZone = this.root.querySelector<HTMLElement>('[data-zone="hand"]');
    if (handZone) {
      handZone.addEventListener('dragover', (e) => e.preventDefault());
      handZone.addEventListener('drop', (e) => {
        e.preventDefault();
        if (this.dragPayload?.source === 'shop') {
          const uid = this.dragPayload.uid;
          this.dragPayload = null;
          this.engine.buyFromShop(uid);
        }
      });
    }

    // Sell dropzone (fallback for HTML5 drag)
    const sellZone = this.root.querySelector<HTMLElement>('[data-zone="sell-zone"]');
    if (sellZone) {
      sellZone.addEventListener('dragover', (e) => e.preventDefault());
      sellZone.addEventListener('drop', (e) => {
        e.preventDefault();
        if (this.dragPayload?.source === 'board') {
          const uid = this.dragPayload.uid;
          this.dragPayload = null;
          this.engine.sellBoardMinion(uid);
        }
      });
    }

    // Hover inspector tooltip (Shop, Hand, Board Tokens, and Mentor HUD)
    this.root.querySelectorAll<HTMLElement>('[data-card-id], [data-spell-id], [data-mentor-id]').forEach((el) => {
      el.addEventListener('mouseenter', () => {
        if (this.boardDrag?.active) return;
        if (el.dataset.mentorId) {
          this.hoveredCard = { mentorId: el.dataset.mentorId as MentorId };
        } else if (el.dataset.spellId) {
          this.hoveredCard = { spellId: el.dataset.spellId as OperatorSpellId };
        } else if (el.dataset.cardId) {
          const kws = (el.dataset.kws || '')
            .split(',')
            .filter(Boolean) as Keyword[];
          this.hoveredCard = {
            cardId: el.dataset.cardId,
            isGolden: el.dataset.isGolden === '1',
            keywords: kws,
          };
        }
        this.hoveredAnchorRect = el.getBoundingClientRect();
        this.updateTooltipDom();
      });
      el.addEventListener('mouseleave', () => {
        this.hoveredCard = null;
        this.hoveredAnchorRect = null;
        this.updateTooltipDom();
      });
    });

    if (this.hoveredCard && this.hoveredAnchorRect) {
      this.positionTooltip();
    }
  }

  // ===================== SMOOTH POINTER DRAG-AND-DROP FOR BOARD =====================

  private startBoardPointerDrag(
    e: PointerEvent,
    cardEl: HTMLElement,
    uid: string,
    fromIndex: number
  ): void {
    const s = this.engine.state;
    if (s.phase !== 'SHOP_PHASE') return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;

    // Do not start drag when targeting a Mentor Skill or Operator Spell
    if (s.mentorTargeting) return;
    if (s.selectedHandUid) {
      const selectedItem = s.playerHand.find((h) => h.uid === s.selectedHandUid);
      if (selectedItem?.kind === 'spell') return;
    }

    const wrapEl = cardEl.closest<HTMLElement>('.board-slot-wrap');
    if (!wrapEl) return;

    const rect = cardEl.getBoundingClientRect();
    this.cleanupBoardDrag();

    this.boardDrag = {
      pointerId: e.pointerId,
      uid,
      fromIndex,
      startX: e.clientX,
      startY: e.clientY,
      offsetX: e.clientX - rect.left,
      offsetY: e.clientY - rect.top,
      lastX: e.clientX,
      active: false,
      sourceWrapEl: wrapEl,
      sourceCardEl: cardEl,
      ghostEl: null,
      indicatorEl: null,
      slotMetrics: [],
      targetIndex: fromIndex,
      overSellZone: false,
    };

    window.addEventListener('pointermove', this.boundPointerMove, { passive: false });
    window.addEventListener('pointerup', this.boundPointerUp);
    window.addEventListener('pointercancel', this.boundPointerUp);
  }

  private handleBoardPointerMove(e: PointerEvent): void {
    const drag = this.boardDrag;
    if (!drag || e.pointerId !== drag.pointerId) return;

    const dist = Math.hypot(e.clientX - drag.startX, e.clientY - drag.startY);
    if (!drag.active) {
      if (dist < 7) return;

      // Promote to active drag
      drag.active = true;
      this.suppressNextBoardClick = true;
      this.hoveredCard = null;
      this.hoveredAnchorRect = null;
      this.updateTooltipDom();

      const cardRect = drag.sourceCardEl.getBoundingClientRect();
      const ghost = drag.sourceCardEl.cloneNode(true) as HTMLElement;
      ghost.classList.remove('selected');
      ghost.classList.add('board-drag-ghost');
      ghost.style.width = `${cardRect.width}px`;
      ghost.style.height = `${cardRect.height}px`;
      document.body.appendChild(ghost);
      drag.ghostEl = ghost;

      drag.sourceWrapEl.classList.add('is-drag-source');

      const boardZone = this.root.querySelector<HTMLElement>('[data-zone="player-board"]');
      if (boardZone) {
        boardZone.classList.add('is-reordering');

        // Cache unshifted slot bounds for jitter-free insertion hit-testing
        const wraps = Array.from(boardZone.querySelectorAll<HTMLElement>('.board-slot-wrap'));
        drag.slotMetrics = wraps
          .filter((w) => Number(w.dataset.boardIndex ?? -1) !== drag.fromIndex)
          .map((w) => {
            const r = w.getBoundingClientRect();
            return {
              wrapEl: w,
              left: r.left,
              right: r.right,
              centerX: r.left + r.width / 2,
            };
          });

        const indicator = document.createElement('div');
        indicator.className = 'board-drop-indicator';
        indicator.style.display = 'none';
        boardZone.appendChild(indicator);
        drag.indicatorEl = indicator;
      }

      const sellZone = this.root.querySelector<HTMLElement>('[data-zone="sell-zone"]');
      sellZone?.classList.add('drag-sell-ready');
    }

    if (e.cancelable) e.preventDefault();

    // Move lifted ghost with subtle velocity tilt
    if (drag.ghostEl) {
      const vx = Math.max(-12, Math.min(12, (e.clientX - drag.lastX) * 0.7));
      drag.lastX = e.clientX;
      const gx = e.clientX - drag.offsetX;
      const gy = e.clientY - drag.offsetY;
      drag.ghostEl.style.transform = `translate3d(${gx.toFixed(1)}px, ${gy.toFixed(1)}px, 0) scale(1.08) rotate(${vx.toFixed(1)}deg)`;
    }

    // Check Sell Zone hit
    const sellZone = this.root.querySelector<HTMLElement>('[data-zone="sell-zone"]');
    let isOverSell = false;
    if (sellZone) {
      const sr = sellZone.getBoundingClientRect();
      const pad = 8;
      isOverSell =
        e.clientX >= sr.left - pad &&
        e.clientX <= sr.right + pad &&
        e.clientY >= sr.top - pad &&
        e.clientY <= sr.bottom + pad;
      sellZone.classList.toggle('drag-hover', isOverSell);
    }

    drag.overSellZone = isOverSell;
    drag.ghostEl?.classList.toggle('over-sell', isOverSell);

    if (isOverSell) {
      if (drag.indicatorEl) drag.indicatorEl.style.display = 'none';
      for (const m of drag.slotMetrics) {
        m.wrapEl.classList.remove('shift-left', 'shift-right');
      }
      return;
    }

    // Compute target insertion index among remaining board slots
    const boardZone = this.root.querySelector<HTMLElement>('[data-zone="player-board"]');
    if (!boardZone || drag.slotMetrics.length === 0) {
      drag.targetIndex = 0;
      if (drag.indicatorEl) drag.indicatorEl.style.display = 'none';
      return;
    }

    let insertPos = drag.slotMetrics.length;
    for (let i = 0; i < drag.slotMetrics.length; i++) {
      if (e.clientX < drag.slotMetrics[i].centerX) {
        insertPos = i;
        break;
      }
    }
    drag.targetIndex = insertPos;

    // Position the golden insertion indicator bar
    if (drag.indicatorEl) {
      const boardRect = boardZone.getBoundingClientRect();
      let indicatorX = 0;
      if (insertPos === 0) {
        indicatorX = drag.slotMetrics[0].left - boardRect.left - 8;
      } else if (insertPos === drag.slotMetrics.length) {
        indicatorX = drag.slotMetrics[drag.slotMetrics.length - 1].right - boardRect.left + 8;
      } else {
        indicatorX =
          (drag.slotMetrics[insertPos - 1].right + drag.slotMetrics[insertPos].left) / 2 -
          boardRect.left;
      }
      const clampedX = Math.max(6, Math.min(boardRect.width - 6, indicatorX));
      drag.indicatorEl.style.left = `${clampedX.toFixed(1)}px`;
      drag.indicatorEl.style.display = 'block';
    }

    // Part immediate neighbors to visually welcome the dropped card
    for (let k = 0; k < drag.slotMetrics.length; k++) {
      const wrap = drag.slotMetrics[k].wrapEl;
      if (insertPos !== drag.fromIndex) {
        wrap.classList.toggle('shift-left', k === insertPos - 1);
        wrap.classList.toggle('shift-right', k === insertPos);
      } else {
        wrap.classList.remove('shift-left', 'shift-right');
      }
    }
  }

  private handleBoardPointerUp(e: PointerEvent): void {
    const drag = this.boardDrag;
    if (!drag || e.pointerId !== drag.pointerId) return;

    const { active, uid, fromIndex, targetIndex, overSellZone } = drag;
    this.cleanupBoardDrag();

    if (active) {
      window.setTimeout(() => {
        this.suppressNextBoardClick = false;
      }, 0);
      if (overSellZone) {
        this.engine.sellBoardMinion(uid);
      } else if (targetIndex !== fromIndex) {
        this.engine.reorderBoard(fromIndex, targetIndex);
      }
    }
  }

  private cleanupBoardDrag(): void {
    const drag = this.boardDrag;
    if (!drag) return;
    this.boardDrag = null;

    window.removeEventListener('pointermove', this.boundPointerMove);
    window.removeEventListener('pointerup', this.boundPointerUp);
    window.removeEventListener('pointercancel', this.boundPointerUp);

    drag.ghostEl?.remove();
    drag.indicatorEl?.remove();
    drag.sourceWrapEl.classList.remove('is-drag-source');
    for (const m of drag.slotMetrics) {
      m.wrapEl.classList.remove('shift-left', 'shift-right');
    }

    const boardZone = this.root.querySelector<HTMLElement>('[data-zone="player-board"]');
    boardZone?.classList.remove('is-reordering');

    const sellZone = this.root.querySelector<HTMLElement>('[data-zone="sell-zone"]');
    sellZone?.classList.remove('drag-sell-ready', 'drag-hover');
  }

  // ===================== MOBILE LANDSCAPE / FULLSCREEN TOGGLE =====================

  private async toggleLandscapeMode(): Promise<void> {
    try {
      if (document.fullscreenElement) {
        try {
          (screen.orientation as { unlock?: () => void })?.unlock?.();
        } catch {
          // Ignore unlock errors on unsupported browsers
        }
        await document.exitFullscreen();
        this.mobileDrawerOpen = false;
        this.render();
        return;
      }

      const rootEl = document.documentElement;
      if (typeof rootEl.requestFullscreen === 'function') {
        await rootEl.requestFullscreen();
      }
      const orientation = screen.orientation as { lock?: (mode: string) => Promise<void> } | undefined;
      if (orientation && typeof orientation.lock === 'function') {
        await orientation.lock('landscape');
        this.mobileDrawerOpen = false;
        this.engine.notifyToast('landscapeLocked');
        return;
      }
      // Fullscreen succeeded without orientation lock API
      this.mobileDrawerOpen = false;
      this.engine.notifyToast('landscapeFallback');
    } catch {
      // Graceful fallback on iOS Safari / embedded iframes / desktop
      this.mobileDrawerOpen = false;
      this.engine.notifyToast('landscapeFallback');
    }
  }

  // ===================== SMART NON-BLOCKING TOOLTIP =====================

  private updateTooltipDom(): void {
    const existing = this.root.querySelector('.card-tooltip');
    if (existing) existing.remove();
    const html = this.renderTooltip();
    if (html) {
      this.root.insertAdjacentHTML('beforeend', html);
      this.positionTooltip();
    }
  }

  private positionTooltip(): void {
    const tip = this.root.querySelector<HTMLElement>('.card-tooltip');
    if (!tip) return;

    const margin = 10;
    const gap = 10;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const tipW = tip.offsetWidth || 264;
    const tipH = tip.offsetHeight || 160;
    const anchor = this.hoveredAnchorRect;

    if (!anchor) {
      tip.style.left = `${margin}px`;
      tip.style.top = `${Math.max(margin, 58)}px`;
      return;
    }

    // For right-side dock elements (e.g., Mentor HUD), place tooltip to the left so it never covers Sell Zone
    let left: number;
    let top: number;
    if (this.hoveredCard?.mentorId) {
      left = anchor.left - tipW - gap;
      top = anchor.top + anchor.height / 2 - tipH / 2;
      if (left < margin) {
        left = vw - tipW - margin;
        top = anchor.top - tipH - gap;
      }
    } else {
      // Center horizontally over the hovered card, prefer ABOVE the card
      left = anchor.left + anchor.width / 2 - tipW / 2;
      top = anchor.top - tipH - gap;
      // If not enough space above (e.g. top shop row), place cleanly below the card
      if (top < margin + 44) {
        top = anchor.bottom + gap;
      }
    }

    // Clamp cleanly within viewport bounds
    left = Math.max(margin, Math.min(vw - tipW - margin, left));
    top = Math.max(margin, Math.min(vh - tipH - margin, top));

    // Guard against overlapping the Sell Zone at bottom-right
    const sellZone = this.root.querySelector<HTMLElement>('[data-zone="sell-zone"]');
    if (sellZone) {
      const sr = sellZone.getBoundingClientRect();
      const overlapsSell =
        left < sr.right + 4 &&
        left + tipW > sr.left - 4 &&
        top < sr.bottom + 4 &&
        top + tipH > sr.top - 4;
      if (overlapsSell) {
        // Shift left of the sell zone if possible, otherwise above it
        if (sr.left - tipW - gap >= margin) {
          left = sr.left - tipW - gap;
        } else {
          top = Math.max(margin, sr.top - tipH - gap);
        }
      }
    }

    tip.style.left = `${Math.round(left)}px`;
    tip.style.top = `${Math.round(top)}px`;
  }

  private escapeHtml(str: string): string {
    return str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }
}
