import { Howl, Howler } from 'howler';

type SfxKey =
  | 'tap'
  | 'erase'
  | 'chime'
  | 'shieldBreak'
  | 'hit'
  | 'coin'
  | 'victory'
  | 'error';

class SoundManager {
  private bgm: Howl | null = null;
  private sfx: Partial<Record<SfxKey, Howl>> = {};
  private muted = false;
  private unlocked = false;

  unlock(): void {
    if (this.unlocked) return;
    this.unlocked = true;

    this.sfx.tap = new Howl({ src: ['assets/audio/chalk_tap.wav'], volume: 0.45 });
    this.sfx.erase = new Howl({ src: ['assets/audio/chalk_erase.wav'], volume: 0.4 });
    this.sfx.chime = new Howl({ src: ['assets/audio/chime_prop.wav'], volume: 0.45 });
    this.sfx.shieldBreak = new Howl({ src: ['assets/audio/shield_break.wav'], volume: 0.55 });
    this.sfx.hit = new Howl({ src: ['assets/audio/hit_normal.wav'], volume: 0.5 });
    this.sfx.coin = new Howl({ src: ['assets/audio/coin.wav'], volume: 0.45 });
    this.sfx.victory = new Howl({ src: ['assets/audio/victory.wav'], volume: 0.5 });
    this.sfx.error = new Howl({ src: ['assets/audio/error.wav'], volume: 0.35 });

    this.bgm = new Howl({
      src: ['assets/audio/bgm.mp3'],
      loop: true,
      volume: 0.22,
    });
    if (!this.muted) {
      this.bgm.play();
    }
  }

  play(key: SfxKey, rate = 1.0): void {
    if (this.muted || !this.unlocked) return;
    const h = this.sfx[key];
    if (!h) return;
    const id = h.play();
    if (rate !== 1.0) {
      h.rate(rate, id);
    }
  }

  toggleMute(): boolean {
    this.muted = !this.muted;
    Howler.mute(this.muted);
    if (!this.muted && this.bgm && !this.bgm.playing()) {
      this.bgm.play();
    }
    return this.muted;
  }

  isMuted(): boolean {
    return this.muted;
  }
}

export const audio = new SoundManager();
