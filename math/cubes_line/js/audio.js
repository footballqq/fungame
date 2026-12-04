/**
 * 纯前端 Web Audio API 合成音效模块（零外部音频依赖）
 */
class SoundEngine {
  constructor() {
    this.ctx = null;
    this.muted = false;
  }

  _ensureCtx() {
    if (this.muted) return null;
    if (!this.ctx && typeof window !== 'undefined') {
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

  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  }

  playTone(freq, duration = 0.08, type = 'sine', gainVal = 0.08) {
    const ctx = this._ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(gainVal, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration);
  }

  playClick() {
    this.playTone(520, 0.05, 'triangle', 0.05);
  }

  playSuccess() {
    this.playTone(523.25, 0.1, 'sine', 0.08);
    setTimeout(() => this.playTone(659.25, 0.12, 'sine', 0.08), 80);
    setTimeout(() => this.playTone(783.99, 0.18, 'sine', 0.09), 160);
  }

  playError() {
    this.playTone(220, 0.12, 'sawtooth', 0.05);
    setTimeout(() => this.playTone(185, 0.16, 'sawtooth', 0.05), 110);
  }

  playStep() {
    this.playTone(440, 0.04, 'sine', 0.04);
  }
}

export const soundEngine = new SoundEngine();
