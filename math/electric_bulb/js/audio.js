/**
 * 纯前端 Web Audio API 轻量音效合成器（零外部音频依赖）
 * 提供拉线开关咔嗒声、重置声、配对高亮音、答对/答错反馈音。
 */
(function (root) {
  'use strict';

  class BulbAudio {
    constructor() {
      this.ctx = null;
      this.muted = false;
    }

    ensureContext() {
      if (this.muted) return null;
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) {
          this.ctx = new AudioCtx();
        }
      }
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    }

    setMuted(muted) {
      this.muted = Boolean(muted);
    }

    playTone(freq, duration, type = 'sine', gainVal = 0.08, delay = 0) {
      const ctx = this.ensureContext();
      if (!ctx) return;
      const now = ctx.currentTime + delay;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(gainVal, now + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + duration + 0.02);
    }

    /** 拉动电灯开关的清脆咔嗒音 */
    playPull(isActive) {
      if (isActive) {
        this.playTone(520, 0.07, 'triangle', 0.09, 0);
        this.playTone(760, 0.09, 'sine', 0.07, 0.045);
      } else {
        this.playTone(620, 0.06, 'triangle', 0.07, 0);
        this.playTone(410, 0.09, 'sine', 0.06, 0.045);
      }
    }

    /** 重置全亮柔和和弦 */
    playReset() {
      this.playTone(440, 0.12, 'sine', 0.06, 0);
      this.playTone(554.37, 0.12, 'sine', 0.06, 0.05);
      this.playTone(659.25, 0.16, 'triangle', 0.07, 0.1);
    }

    /** 互补配对提示音 */
    playPair() {
      this.playTone(660, 0.08, 'sine', 0.05, 0);
      this.playTone(880, 0.1, 'sine', 0.05, 0.05);
    }

    /** 答对庆祝和弦 */
    playCorrect() {
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((f, idx) => {
        this.playTone(f, 0.24, 'triangle', 0.085, idx * 0.075);
      });
    }

    /** 答错柔和提醒 */
    playWrong() {
      this.playTone(270, 0.14, 'sawtooth', 0.04, 0);
      this.playTone(220, 0.18, 'sawtooth', 0.04, 0.09);
    }
  }

  root.BulbAudio = BulbAudio;
})(typeof window !== 'undefined' ? window : globalThis);
