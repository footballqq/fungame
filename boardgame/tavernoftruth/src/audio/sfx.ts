import type { Lang } from '../types';

/**
 * Web Audio API procedural SFX + warm procedural acoustic Tavern BGM loop
 * + Web Speech API Bartender Voice (with gentle chime fallback).
 */
class SoundManager {
  private ctx: AudioContext | null = null;
  private sfxEnabled = true;
  private musicEnabled = true;
  private voiceEnabled = true;
  private unlocked = false;

  // Procedural Tavern BGM scheduler
  private bgmTimer: number | null = null;
  private bgmStep = 0;
  private bgmMasterGain: GainNode | null = null;

  unlock(): void {
    if (typeof window === 'undefined') return;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    if (this.ctx && !this.bgmMasterGain) {
      this.bgmMasterGain = this.ctx.createGain();
      this.bgmMasterGain.gain.value = this.musicEnabled ? 0.14 : 0;
      this.bgmMasterGain.connect(this.ctx.destination);
    }
    this.unlocked = true;
    if (this.musicEnabled) {
      this.startProceduralBgm();
    }
  }

  setSfxEnabled(enabled: boolean): void {
    this.sfxEnabled = enabled;
  }

  isSfxEnabled(): boolean {
    return this.sfxEnabled;
  }

  setMusicEnabled(enabled: boolean): void {
    this.musicEnabled = enabled;
    this.syncBgmState();
  }

  isMusicEnabled(): boolean {
    return this.musicEnabled;
  }

  setVoiceEnabled(enabled: boolean): void {
    this.voiceEnabled = enabled;
    if (!enabled) {
      this.stopSpeech();
    }
  }

  isVoiceEnabled(): boolean {
    return this.voiceEnabled;
  }

  private syncBgmState(): void {
    if (this.bgmMasterGain && this.ctx) {
      const target = this.musicEnabled ? 0.14 : 0;
      this.bgmMasterGain.gain.setTargetAtTime(target, this.ctx.currentTime, 0.05);
    }
    if (this.unlocked && this.musicEnabled) {
      this.startProceduralBgm();
    } else if (!this.musicEnabled) {
      this.stopProceduralBgm();
    }
  }

  /**
   * Warm acoustic tavern waltz/folk loop in D Dorian (lute plucks + soft upright bass).
   */
  private startProceduralBgm(): void {
    if (this.bgmTimer !== null || !this.ctx || typeof window === 'undefined') return;
    // 16-bar cozy tavern progression: Dm - C - G - A7 (eighth-note steps at ~340ms)
    const chords: Array<{ bass: number; arp: number[] }> = [
      { bass: 146.83, arp: [293.66, 349.23, 440.0, 523.25, 440.0, 349.23] }, // Dm7
      { bass: 130.81, arp: [261.63, 329.63, 392.0, 523.25, 392.0, 329.63] }, // C
      { bass: 196.0, arp: [293.66, 392.0, 493.88, 587.33, 493.88, 392.0] }, // G
      { bass: 110.0, arp: [220.0, 277.18, 329.63, 440.0, 392.0, 329.63] }, // A7
      { bass: 146.83, arp: [293.66, 349.23, 440.0, 587.33, 523.25, 440.0] }, // Dm
      { bass: 174.61, arp: [261.63, 349.23, 440.0, 523.25, 440.0, 349.23] }, // F
      { bass: 130.81, arp: [261.63, 329.63, 392.0, 440.0, 392.0, 329.63] }, // C6
      { bass: 146.83, arp: [293.66, 349.23, 440.0, 349.23, 293.66, 220.0] }, // Dm cadence
    ];

    const stepMs = 340;
    const tickNote = () => {
      if (!this.ctx || !this.bgmMasterGain || !this.musicEnabled) return;
      if (this.ctx.state !== 'running') return;

      const barIdx = Math.floor(this.bgmStep / 6) % chords.length;
      const beatInBar = this.bgmStep % 6;
      const chord = chords[barIdx];
      const now = this.ctx.currentTime;

      // Soft warm upright bass on beat 0 and subtle fifth on beat 3
      if (beatInBar === 0 || beatInBar === 3) {
        const bassFreq = beatInBar === 0 ? chord.bass : chord.bass * 1.5;
        this.scheduleBgmVoice(bassFreq, now, 0.58, 'sine', beatInBar === 0 ? 0.34 : 0.16, 420);
      }

      // Warm plucked lute/harp arpeggio
      const noteFreq = chord.arp[beatInBar];
      if (noteFreq) {
        const accent = beatInBar === 0 ? 0.24 : beatInBar === 3 ? 0.2 : 0.15;
        this.scheduleBgmVoice(noteFreq, now, 0.42, 'triangle', accent, 1400);
      }

      this.bgmStep = (this.bgmStep + 1) % (chords.length * 6);
    };

    tickNote();
    this.bgmTimer = window.setInterval(tickNote, stepMs);
  }

  private stopProceduralBgm(): void {
    if (this.bgmTimer !== null && typeof window !== 'undefined') {
      window.clearInterval(this.bgmTimer);
      this.bgmTimer = null;
    }
  }

  private scheduleBgmVoice(
    freq: number,
    startTime: number,
    duration: number,
    type: OscillatorType,
    peak: number,
    filterCutoff: number
  ): void {
    if (!this.ctx || !this.bgmMasterGain) return;
    const osc = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, startTime);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(filterCutoff, startTime);

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(peak, startTime + 0.018);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.bgmMasterGain);

    osc.start(startTime);
    osc.stop(startTime + duration + 0.03);
  }

  /**
   * Bartender Voice using Web Speech API (zh-CN / en-US), with gentle chime fallback.
   */
  speak(text: string, lang: Lang): void {
    if (!this.voiceEnabled || !this.unlocked || !text) return;
    if (typeof window === 'undefined') return;

    const synth = window.speechSynthesis;
    if (synth && typeof SpeechSynthesisUtterance !== 'undefined') {
      try {
        synth.cancel();
        const utter = new SpeechSynthesisUtterance(text);
        const targetLang = lang === 'zh' ? 'zh-CN' : 'en-US';
        utter.lang = targetLang;
        utter.rate = lang === 'zh' ? 1.08 : 1.04;
        utter.pitch = 0.96;
        utter.volume = 0.82;

        const voices = synth.getVoices?.() ?? [];
        const prefix = lang === 'zh' ? 'zh' : 'en';
        const match =
          voices.find((v) => v.lang.toLowerCase() === targetLang.toLowerCase()) ||
          voices.find((v) => v.lang.toLowerCase().startsWith(prefix));
        if (match) {
          utter.voice = match;
        }
        synth.speak(utter);
        return;
      } catch {
        // Fall through to gentle bartender chime
      }
    }

    // Gentle bartender chime fallback
    this.playTone(587.33, 0.09, 'sine', 0.07);
    this.playTone(739.99, 0.12, 'sine', 0.06, undefined, 0.06);
  }

  stopSpeech(): void {
    if (typeof window !== 'undefined' && window.speechSynthesis) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // ignore
      }
    }
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType = 'triangle',
    gainPeak = 0.14,
    slideTo?: number,
    delay = 0
  ): void {
    if (!this.sfxEnabled || !this.ctx) return;
    const now = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, slideTo), now + duration);
    }
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(gainPeak, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  buy(): void {
    this.playTone(523.25, 0.09, 'triangle', 0.14);
    this.playTone(659.25, 0.14, 'triangle', 0.15, undefined, 0.07);
  }

  sell(): void {
    this.playTone(784, 0.08, 'sine', 0.13);
    this.playTone(1046.5, 0.14, 'sine', 0.14, undefined, 0.06);
  }

  reroll(): void {
    this.playTone(280, 0.07, 'triangle', 0.1, 420);
    this.playTone(360, 0.09, 'triangle', 0.1, 540, 0.06);
  }

  freeze(): void {
    this.playTone(980, 0.16, 'sine', 0.1, 1320);
  }

  deploy(): void {
    this.playTone(180, 0.11, 'triangle', 0.18, 95);
    this.playTone(440, 0.08, 'sine', 0.09, undefined, 0.03);
  }

  upgrade(): void {
    [392, 493.88, 587.33, 783.99].forEach((f, i) => {
      this.playTone(f, 0.18, 'triangle', 0.14, undefined, i * 0.07);
    });
  }

  triple(): void {
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
      this.playTone(f, 0.28, 'sine', 0.16, undefined, i * 0.08);
      this.playTone(f * 1.5, 0.22, 'triangle', 0.07, undefined, i * 0.08 + 0.03);
    });
  }

  spell(): void {
    this.playTone(440, 0.16, 'sine', 0.13, 880);
    this.playTone(660, 0.2, 'triangle', 0.12, 1180, 0.08);
  }

  attack(): void {
    this.playTone(170, 0.12, 'sawtooth', 0.14, 58);
    this.playTone(110, 0.1, 'triangle', 0.15, 50, 0.02);
  }

  cleave(): void {
    this.playTone(260, 0.18, 'sawtooth', 0.14, 90);
    this.playTone(520, 0.14, 'triangle', 0.12, 180, 0.03);
  }

  shieldBreak(): void {
    this.playTone(1240, 0.14, 'sine', 0.14, 620);
    this.playTone(1680, 0.1, 'triangle', 0.1, 900, 0.03);
  }

  poison(): void {
    this.playTone(310, 0.18, 'sawtooth', 0.09, 140);
  }

  buff(): void {
    this.playTone(480, 0.1, 'sine', 0.1, 720);
  }

  reborn(): void {
    this.playTone(392, 0.14, 'sine', 0.12, 659.25);
    this.playTone(587.33, 0.18, 'triangle', 0.11, 880, 0.07);
  }

  victory(): void {
    [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => {
      this.playTone(f, 0.28, 'triangle', 0.15, undefined, i * 0.09);
    });
  }

  defeat(): void {
    [392, 349.23, 311.13, 261.63].forEach((f, i) => {
      this.playTone(f, 0.28, 'sawtooth', 0.1, undefined, i * 0.12);
    });
  }

  error(): void {
    this.playTone(180, 0.12, 'sawtooth', 0.08, 130);
  }
}

export const sfx = new SoundManager();
