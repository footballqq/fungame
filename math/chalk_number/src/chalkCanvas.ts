interface DustParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  life: number;
  maxLife: number;
  color: string;
}

interface ShockRing {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  alpha: number;
  color: string;
}

interface FloatingCallout {
  x: number;
  y: number;
  vy: number;
  text: string;
  color: string;
  life: number;
  maxLife: number;
  size: number;
}

interface AmbientMote {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  alpha: number;
}

interface BgFormula {
  text: string;
  rx: number;
  ry: number;
  rot: number;
  alpha: number;
}

const BG_FORMULAS: BgFormula[] = [
  { text: '1³ + 5³ + 3³ = 153', rx: 0.09, ry: 0.22, rot: -0.06, alpha: 0.055 },
  { text: 'a ≡ b (mod m)', rx: 0.84, ry: 0.19, rot: 0.05, alpha: 0.055 },
  { text: 'Fₙ = Fₙ₋₁ + Fₙ₋₂', rx: 0.12, ry: 0.72, rot: 0.04, alpha: 0.045 },
  { text: 'Tₙ = n(n+1)/2', rx: 0.86, ry: 0.68, rot: -0.05, alpha: 0.045 },
  { text: 'p ∈ ℙ : p > 1', rx: 0.5, ry: 0.14, rot: 0.02, alpha: 0.04 },
];

export class ChalkCanvas {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private fxCanvas: HTMLCanvasElement;
  private fxCtx: CanvasRenderingContext2D;
  private bgImg: HTMLImageElement;
  private bgReady = false;
  private width = 1280;
  private height = 720;
  private dpr = 1;

  private particles: DustParticle[] = [];
  private rings: ShockRing[] = [];
  private callouts: FloatingCallout[] = [];
  private motes: AmbientMote[] = [];
  private shakeTime = 0;
  private shakeIntensity = 0;

  constructor(bgCanvas: HTMLCanvasElement, fxCanvas: HTMLCanvasElement) {
    this.canvas = bgCanvas;
    this.fxCanvas = fxCanvas;
    const ctx = bgCanvas.getContext('2d');
    const fxCtx = fxCanvas.getContext('2d');
    if (!ctx || !fxCtx) throw new Error('2D context unavailable');
    this.ctx = ctx;
    this.fxCtx = fxCtx;

    this.bgImg = new Image();
    this.bgImg.onload = () => {
      this.bgReady = true;
    };
    this.bgImg.src = 'assets/textures/chalkboard_bg.png';

    for (let i = 0; i < 28; i++) {
      this.motes.push({
        x: Math.random(),
        y: Math.random(),
        vx: (Math.random() - 0.5) * 0.012,
        vy: -0.004 - Math.random() * 0.01,
        r: 0.8 + Math.random() * 1.8,
        alpha: 0.08 + Math.random() * 0.16,
      });
    }

    this.resize();
  }

  resize(): void {
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.width = window.innerWidth;
    this.height = window.innerHeight;
    for (const c of [this.canvas, this.fxCanvas]) {
      c.width = Math.max(1, Math.floor(this.width * this.dpr));
      c.height = Math.max(1, Math.floor(this.height * this.dpr));
      c.style.width = `${this.width}px`;
      c.style.height = `${this.height}px`;
    }
  }

  spawnChalkBurst(x: number, y: number, color = '#f3f1e6', count = 20, speed = 170): void {
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = (0.25 + Math.random() * 0.95) * speed;
      const maxLife = 0.42 + Math.random() * 0.48;
      this.particles.push({
        x: x + (Math.random() - 0.5) * 14,
        y: y + (Math.random() - 0.5) * 14,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 35,
        size: 1.8 + Math.random() * 3.8,
        alpha: 0.8 + Math.random() * 0.2,
        life: maxLife,
        maxLife,
        color,
      });
    }
  }

  spawnShockRing(x: number, y: number, color = '#fde068', maxRadius = 150): void {
    this.rings.push({
      x,
      y,
      radius: 12,
      maxRadius,
      alpha: 0.95,
      color,
    });
  }

  spawnCallout(x: number, y: number, text: string, color = '#fde068', size = 28): void {
    this.callouts.push({
      x,
      y,
      vy: -58,
      text,
      color,
      life: 1.05,
      maxLife: 1.05,
      size,
    });
  }

  triggerShake(intensity = 8, duration = 0.28): void {
    this.shakeIntensity = Math.max(this.shakeIntensity, intensity);
    this.shakeTime = Math.max(this.shakeTime, duration);
  }

  step(dt: number): void {
    const clamped = Math.min(0.1, Math.max(0, dt));

    for (const m of this.motes) {
      m.x = (m.x + m.vx * clamped + 1) % 1;
      m.y = (m.y + m.vy * clamped + 1) % 1;
    }

    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life -= clamped;
      if (p.life <= 0) {
        this.particles.splice(i, 1);
        continue;
      }
      p.vx *= Math.pow(0.18, clamped);
      p.vy = p.vy * Math.pow(0.25, clamped) + 60 * clamped;
      p.x += p.vx * clamped;
      p.y += p.vy * clamped;
    }

    for (let i = this.rings.length - 1; i >= 0; i--) {
      const r = this.rings[i];
      r.radius += (r.maxRadius - r.radius) * Math.min(1, clamped * 8.5) + 40 * clamped;
      r.alpha -= clamped * 1.9;
      if (r.alpha <= 0) this.rings.splice(i, 1);
    }

    for (let i = this.callouts.length - 1; i >= 0; i--) {
      const c = this.callouts[i];
      c.life -= clamped;
      if (c.life <= 0) {
        this.callouts.splice(i, 1);
        continue;
      }
      c.y += c.vy * clamped;
      c.vy *= Math.pow(0.45, clamped);
    }

    if (this.shakeTime > 0) {
      this.shakeTime = Math.max(0, this.shakeTime - clamped);
      if (this.shakeTime === 0) this.shakeIntensity = 0;
    }
  }

  render(): void {
    const ctx = this.ctx;
    const fx = this.fxCtx;
    const w = this.width;
    const h = this.height;

    ctx.save();
    ctx.scale(this.dpr, this.dpr);

    // Background slate
    ctx.fillStyle = '#16201c';
    ctx.fillRect(0, 0, w, h);

    if (this.bgReady) {
      const imgRatio = this.bgImg.width / this.bgImg.height;
      const viewRatio = w / h;
      let dw = w;
      let dh = h;
      let dx = 0;
      let dy = 0;
      if (viewRatio > imgRatio) {
        dw = w;
        dh = w / imgRatio;
        dy = (h - dh) / 2;
      } else {
        dh = h;
        dw = h * imgRatio;
        dx = (w - dw) / 2;
      }
      ctx.globalAlpha = 0.92;
      ctx.drawImage(this.bgImg, dx, dy, dw, dh);
      ctx.globalAlpha = 1;
    }

    // Subtle chalk decorative formulas
    ctx.save();
    ctx.font = '600 16px "SpaceMono", monospace';
    ctx.textAlign = 'center';
    for (const f of BG_FORMULAS) {
      ctx.save();
      ctx.translate(f.rx * w, f.ry * h);
      ctx.rotate(f.rot);
      ctx.fillStyle = `rgba(243, 241, 230, ${f.alpha})`;
      ctx.fillText(f.text, 0, 0);
      ctx.restore();
    }
    ctx.restore();

    // Floating chalk motes
    for (const m of this.motes) {
      ctx.fillStyle = `rgba(243, 241, 230, ${m.alpha})`;
      ctx.beginPath();
      ctx.arc(m.x * w, m.y * h, m.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // Foreground FX overlay
    fx.save();
    fx.setTransform(1, 0, 0, 1, 0, 0);
    fx.clearRect(0, 0, this.fxCanvas.width, this.fxCanvas.height);
    fx.scale(this.dpr, this.dpr);

    if (this.shakeTime > 0) {
      const ox = (Math.random() - 0.5) * 2 * this.shakeIntensity;
      const oy = (Math.random() - 0.5) * 2 * this.shakeIntensity;
      fx.translate(ox, oy);
    }

    // Shockwave rings
    for (const r of this.rings) {
      fx.save();
      fx.globalAlpha = Math.max(0, r.alpha);
      fx.strokeStyle = r.color;
      fx.lineWidth = 3;
      fx.setLineDash([10, 6]);
      fx.beginPath();
      fx.arc(r.x, r.y, r.radius, 0, Math.PI * 2);
      fx.stroke();
      fx.restore();
    }

    // Chalk dust particles
    for (const p of this.particles) {
      const t = Math.max(0, p.life / p.maxLife);
      fx.save();
      fx.globalAlpha = p.alpha * t;
      fx.fillStyle = p.color;
      fx.beginPath();
      fx.arc(p.x, p.y, p.size * (0.4 + 0.6 * t), 0, Math.PI * 2);
      fx.fill();
      fx.restore();
    }

    // Floating chalk callouts
    for (const c of this.callouts) {
      const t = Math.max(0, c.life / c.maxLife);
      fx.save();
      fx.globalAlpha = Math.min(1, t * 1.4);
      fx.font = `700 ${c.size}px "SpaceMono", "PingFang SC", "Microsoft YaHei", sans-serif`;
      fx.textAlign = 'center';
      fx.lineWidth = 4;
      fx.strokeStyle = 'rgba(12, 20, 17, 0.92)';
      fx.strokeText(c.text, c.x, c.y);
      fx.fillStyle = c.color;
      fx.fillText(c.text, c.x, c.y);
      fx.restore();
    }

    fx.restore();
  }
}
