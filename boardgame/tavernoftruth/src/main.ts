import { GameEngine } from './engine/gameEngine';
import {
  loadCareerStatsAsync,
  loadSetting,
  registerCareerStatsAutoSave,
} from './platform';
import { GameRenderer } from './ui/renderer';
import type { GameHandle, Lang } from './types';

function bootstrap(): void {
  const root = document.getElementById('app');
  if (!root) return;

  const engine = new GameEngine('zh');
  new GameRenderer(root, engine);

  // Hydrate saved settings & career stats asynchronously without blocking initial boot
  loadSetting('tot_lang').then((saved) => {
    if (saved === 'en' || saved === 'zh') {
      engine.setLanguage(saved as Lang);
    }
  });
  loadSetting('tot_music').then((saved) => {
    if (saved === '0') engine.setMusicEnabled(false);
    else if (saved === '1') engine.setMusicEnabled(true);
  });
  loadSetting('tot_voice').then((saved) => {
    if (saved === '0') engine.setVoiceEnabled(false);
    else if (saved === '1') engine.setVoiceEnabled(true);
  });
  loadSetting('tot_bg_mode').then((saved) => {
    if (saved === 'beige' || saved === 'dark') {
      engine.setBgMode(saved);
    }
  });
  loadCareerStatsAsync().then((loaded) => {
    if (loaded) {
      engine.hydrateCareerStats(loaded);
    }
  });
  registerCareerStatsAutoSave(() => engine.careerStats);

  // Main animation loop for deterministic combat stepping & idle banter
  let lastTime = performance.now();
  const loop = (now: number) => {
    const dt = Math.min(0.1, Math.max(0, (now - lastTime) / 1000));
    lastTime = now;
    engine.tick(dt);
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);

  // Keyboard shortcuts for snappy desktop play
  window.addEventListener('keydown', (e) => {
    if (!engine.state.started || engine.state.phase !== 'SHOP_PHASE') return;
    if (e.key === 'r' || e.key === 'R') {
      engine.rerollShop();
    } else if (e.key === 'f' || e.key === 'F') {
      engine.toggleFreezeShop();
    } else if (e.key === 'u' || e.key === 'U') {
      engine.upgradeTier();
    } else if (e.key === ' ' || e.key === 'Enter') {
      e.preventDefault();
      engine.startCombat();
    }
  });

  // Expose typed window.game handle for deterministic testing & inspection
  const handle: GameHandle = {
    get state() {
      const s = engine.state;
      const screen: 'title' | 'playing' | 'gameover' = !s.started
        ? 'title'
        : s.phase === 'GAME_OVER'
          ? 'gameover'
          : 'playing';
      return {
        screen,
        score: s.battlesWon * 100 + s.triplesMerged * 150 + s.round * 25,
        lives: s.playerHp,
        phase: s.phase,
        round: s.round,
        playerHp: s.playerHp,
        aiHp: s.aiHp,
        compute: s.compute,
        playerTier: s.playerTier,
        boardCount: s.playerBoard.length,
        handCount: s.playerHand.length,
        lang: s.lang,
        tableTheme: s.tableTheme,
        bgMode: s.bgMode,
        combatSpeed: s.combatSpeed,
        musicEnabled: s.musicEnabled,
        voiceEnabled: s.voiceEnabled,
        mentor: s.selectedMentor,
        mentorSkillUsed: s.mentorSkillUsed,
        historyRounds: s.roundHistory.length,
        careerStats: engine.careerStats,
        player: {
          hp: s.playerHp,
          tier: s.playerTier,
          compute: s.compute,
          board: s.playerBoard.length,
          hand: s.playerHand.length,
        },
      };
    },
    sim(seconds: number) {
      const step = 1 / 60;
      const steps = Math.max(1, Math.round(seconds / step));
      for (let i = 0; i < steps; i++) {
        engine.tick(step);
      }
    },
    pause() {
      engine.setPaused(true);
    },
    resume() {
      engine.setPaused(false);
    },
    getFullState() {
      return engine.state;
    },
    getCareerStats() {
      return engine.careerStats;
    },
  };

  window.game = handle;
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', bootstrap);
} else {
  bootstrap();
}
