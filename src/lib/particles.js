// One canvas for everything that floats: cream, blush and mauve petals, little cream blossoms like the ones in the
// photo and gold flakes drift down; glowing motes of warm gold light rise and twinkle. Petal bursts settle into the
// same drift; swirls send motes curling outwards. Sprites are pre-rendered once, so each frame is only drawImage calls.
import { rand } from './anim.js';

const PETAL_COLOURS = [
  { weight: 4, stops: ['#E2D2BB', '#F6EEE2', '#FFFFFF'] }, // cream
  { weight: 3, stops: ['#D29BA7', '#ECCDD4', '#FBEFF1'] }, // blush
  { weight: 2, stops: ['#8A5867', '#B78896', '#E2C5CC'] }, // mauve
  { weight: 2, stops: ['#C9A878', '#E9D6B2', '#FBF4E6'] }, // champagne
];

const canvasOf = (s) => {
  const c = document.createElement('canvas');
  c.width = c.height = s;
  return c;
};

function petalSprite(stops, slim) {
  const s = 96;
  const c = canvasOf(s);
  const g = c.getContext('2d');
  g.translate(s / 2, s / 2);
  g.scale(slim ? 0.78 : 0.94, 1);
  g.translate(-s / 2, -s / 2);
  const p = new Path2D();
  // rose petal: narrow base at the bottom, broad top with a soft notch
  p.moveTo(48, 92);
  p.bezierCurveTo(28, 84, 6, 60, 8, 36);
  p.bezierCurveTo(10, 12, 30, 2, 43, 8);
  p.quadraticCurveTo(48, 12, 53, 8);
  p.bezierCurveTo(66, 2, 86, 12, 88, 36);
  p.bezierCurveTo(90, 60, 68, 84, 48, 92);
  p.closePath();
  const grad = g.createRadialGradient(48, 86, 4, 48, 40, 60);
  grad.addColorStop(0, stops[0]);
  grad.addColorStop(0.45, stops[1]);
  grad.addColorStop(1, stops[2]);
  g.fillStyle = grad;
  g.fill(p);
  g.save();
  g.clip(p);
  const sheen = g.createLinearGradient(20, 10, 70, 80);
  sheen.addColorStop(0, 'rgba(255,255,255,0.45)');
  sheen.addColorStop(0.4, 'rgba(255,255,255,0)');
  sheen.addColorStop(1, 'rgba(120,50,70,0.12)');
  g.fillStyle = sheen;
  g.fillRect(0, 0, s, s);
  g.strokeStyle = 'rgba(150,70,90,0.12)';
  g.lineWidth = 1.2;
  g.beginPath();
  g.moveTo(48, 88);
  g.quadraticCurveTo(46, 50, 48, 18);
  g.stroke();
  g.restore();
  g.strokeStyle = 'rgba(140,70,85,0.16)';
  g.lineWidth = 1;
  g.stroke(p);
  return c;
}

// A blossom like those on the branches in the photo: five round cream petals (some blushed) around a mauve heart.
function blossomSprite(blush) {
  const s = 96;
  const c = canvasOf(s);
  const g = c.getContext('2d');
  g.translate(s / 2, s / 2);
  const petal = new Path2D();
  petal.moveTo(0, -4);
  petal.bezierCurveTo(-17, -12, -19, -36, -6, -42);
  petal.quadraticCurveTo(0, -38, 6, -42);
  petal.bezierCurveTo(19, -36, 17, -12, 0, -4);
  petal.closePath();
  for (let i = 0; i < 5; i++) {
    g.save();
    g.rotate((i / 5) * Math.PI * 2 + 0.25);
    const grad = g.createLinearGradient(0, -4, 0, -42);
    grad.addColorStop(0, blush ? '#E6B7C1' : '#EADCC6');
    grad.addColorStop(0.45, '#FCF7F0');
    grad.addColorStop(1, '#FFFFFF');
    g.fillStyle = grad;
    g.fill(petal);
    g.strokeStyle = 'rgba(140,105,95,0.25)';
    g.lineWidth = 1;
    g.stroke(petal);
    g.restore();
  }
  const heart = g.createRadialGradient(0, 0, 0, 0, 0, 10);
  heart.addColorStop(0, '#8A5867');
  heart.addColorStop(0.55, 'rgba(176,130,120,0.75)');
  heart.addColorStop(1, 'rgba(214,180,120,0)');
  g.fillStyle = heart;
  g.beginPath();
  g.arc(0, 0, 10, 0, Math.PI * 2);
  g.fill();
  return c;
}

function flakeSprite() {
  const s = 48;
  const c = canvasOf(s);
  const g = c.getContext('2d');
  const grad = g.createLinearGradient(8, 8, 40, 40);
  grad.addColorStop(0, '#9A7533');
  grad.addColorStop(0.45, '#F6E6B4');
  grad.addColorStop(0.7, '#C99F52');
  grad.addColorStop(1, '#8C6A2F');
  g.fillStyle = grad;
  g.beginPath();
  g.moveTo(24, 6);
  g.lineTo(40, 20);
  g.lineTo(30, 42);
  g.lineTo(10, 30);
  g.closePath();
  g.fill();
  return c;
}

// A glowing mote: soft coloured halo, bright heart and a faint four-point flare.
function moteSprite(halo) {
  const s = 64;
  const c = canvasOf(s);
  const g = c.getContext('2d');
  const r = s / 2;
  const grad = g.createRadialGradient(r, r, 0, r, r, r);
  grad.addColorStop(0, 'rgba(255,255,255,1)');
  grad.addColorStop(0.12, 'rgba(255,255,250,0.95)');
  grad.addColorStop(0.3, `rgba(${halo},0.75)`);
  grad.addColorStop(0.62, `rgba(${halo},0.2)`);
  grad.addColorStop(1, `rgba(${halo},0)`);
  g.fillStyle = grad;
  g.fillRect(0, 0, s, s);
  g.fillStyle = 'rgba(255,255,255,0.75)';
  g.beginPath();
  g.moveTo(r, r - 22);
  g.quadraticCurveTo(r + 2, r - 2, r + 22, r);
  g.quadraticCurveTo(r + 2, r + 2, r, r + 22);
  g.quadraticCurveTo(r - 2, r + 2, r - 22, r);
  g.quadraticCurveTo(r - 2, r - 2, r, r - 22);
  g.fill();
  return c;
}

export class Particles {
  constructor(canvas, { reduced = false } = {}) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.reduced = reduced;
    this.items = [];
    this.motes = [];
    this.target = 0;
    this.moteTarget = 0;
    this.running = false;
    this.time = 0;
    this.sprites = [];
    for (const col of PETAL_COLOURS) {
      for (let i = 0; i < col.weight; i++) this.sprites.push(petalSprite(col.stops, i % 2 === 1));
    }
    this.blossoms = [blossomSprite(false), blossomSprite(false), blossomSprite(true)];
    this.flake = flakeSprite();
    // mostly warm gold light, some pale champagne and a little blush
    this.glows = [moteSprite('226,184,100'), moteSprite('226,184,100'), moteSprite('246,222,170'), moteSprite('232,176,188')];
    this.resize = this.resize.bind(this);
    this.frame = this.frame.bind(this);
    window.addEventListener('resize', this.resize);
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden && this.running) {
        this.last = performance.now();
        requestAnimationFrame(this.frame);
      }
    });
    this.resize();
  }

  resize() {
    // soft sprites need no more than 1.5x: a full-screen canvas redrawn every frame costs a lot more at 2-3x
    this.dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    this.w = window.innerWidth;
    this.h = window.innerHeight;
    this.canvas.width = Math.round(this.w * this.dpr);
    this.canvas.height = Math.round(this.h * this.dpr);
    this.base = Math.max(18, Math.min(34, Math.min(this.w, this.h) * 0.06));
  }

  spawn(initial) {
    const z = rand(0.35, 1);
    const roll = Math.random();
    const kind = roll < 0.1 ? 'flake' : roll < 0.32 ? 'blossom' : 'petal';
    const pick = (list) => list[(Math.random() * list.length) | 0];
    const sprite = kind === 'flake' ? this.flake : kind === 'blossom' ? pick(this.blossoms) : pick(this.sprites);
    return {
      mode: 'fall',
      z,
      sprite,
      size: this.base * (kind === 'flake' ? 0.32 : kind === 'blossom' ? 0.5 + 0.36 * z : 0.55 + 0.6 * z),
      x: rand(-0.05, 1.05) * this.w,
      y: initial ? rand(-this.h * 0.9, -20) : rand(-80, -24),
      fall: (this.reduced ? 10 : 16) + 22 * z,
      swayAmp: 14 + 30 * z,
      swayFreq: rand(0.1, 0.24),
      phase: rand(0, Math.PI * 2),
      rot: rand(0, Math.PI * 2),
      vr: rand(-0.45, 0.45),
      flipFreq: rand(0.18, 0.5),
      flipPhase: rand(0, Math.PI * 2),
      alpha: 0.55 + 0.4 * z,
    };
  }

  spawnMote(initial) {
    const z = rand(0.3, 1);
    return {
      mode: 'rise',
      z,
      sprite: this.glows[(Math.random() * this.glows.length) | 0],
      size: this.base * (0.35 + 0.5 * z),
      x: rand(0.02, 0.98) * this.w,
      y: initial ? rand(0.1, 1.05) * this.h : this.h + rand(10, 60),
      rise: 9 + 16 * z,
      swayAmp: 8 + 18 * z,
      swayFreq: rand(0.08, 0.2),
      phase: rand(0, Math.PI * 2),
      twinkle: rand(0.5, 1.3),
      alpha: 0.5 + 0.45 * z,
    };
  }

  setCount(n) {
    this.target = this.reduced ? Math.min(n, 4) : n;
    let live = this.items.filter((p) => p.mode === 'fall').length;
    while (live < this.target) {
      this.items.push(this.spawn(true));
      live++;
    }
  }

  setMotes(n) {
    this.moteTarget = this.reduced ? Math.min(n, 3) : n;
    let live = this.motes.filter((m) => m.mode === 'rise').length;
    while (live < this.moteTarget) {
      this.motes.push(this.spawnMote(true));
      live++;
    }
  }

  // Petals thrown from (x, y) in viewport px; angle in degrees (0 = right, -90 = up).
  burst({ x, y, angle = -60, spread = 50, count = 40, speed = [520, 900] }) {
    if (this.reduced) count = Math.round(count / 4);
    for (let i = 0; i < count; i++) {
      const p = this.spawn(false);
      const a = ((angle + rand(-spread / 2, spread / 2)) * Math.PI) / 180;
      const v = rand(speed[0], speed[1]) * (this.h / 800);
      Object.assign(p, {
        mode: 'burst',
        x,
        y,
        vx: Math.cos(a) * v,
        vy: Math.sin(a) * v,
        age: 0,
        ttl: rand(5, 8),
        swayAmp: 0,
        vr: rand(-4, 4),
        flipFreq: rand(0.8, 1.6),
        alpha: 0.95,
      });
      this.items.push(p);
    }
  }

  // Magic: motes curl outwards from (x, y) in a widening spiral, drifting up as they fade.
  swirl({ x, y, count = 36, radius = 160, turns = 1.1, duration = [1.4, 2.4] }) {
    if (this.reduced) count = Math.round(count / 4);
    for (let i = 0; i < count; i++) {
      const m = this.spawnMote(false);
      Object.assign(m, {
        mode: 'swirl',
        cx: x,
        cy: y,
        a0: (i / count) * Math.PI * 2 + rand(-0.2, 0.2),
        reach: radius * rand(0.55, 1.15) * (this.h / 800),
        turn: turns * Math.PI * 2 * (Math.random() < 0.5 ? 1 : -1) * rand(0.7, 1.1),
        age: 0,
        ttl: rand(duration[0], duration[1]),
        lift: rand(30, 110),
        alpha: 1,
        size: m.size * rand(0.9, 1.4),
      });
      this.motes.push(m);
    }
  }

  start() {
    if (this.running) return;
    this.running = true;
    this.last = performance.now();
    requestAnimationFrame(this.frame);
  }

  stop() {
    this.running = false;
  }

  frame(now) {
    if (!this.running || document.hidden) return;
    const dt = Math.min(0.05, (now - this.last) / 1000);
    this.last = now;
    this.time += dt;
    const t = this.time;
    const g = this.ctx;
    const r = this.dpr;
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.clearRect(0, 0, this.canvas.width, this.canvas.height);
    const wind = Math.sin(t * 0.13) * 10 + Math.sin(t * 0.051 + 1.3) * 7;
    let falling = 0;

    for (let i = this.items.length - 1; i >= 0; i--) {
      const p = this.items[i];
      let fade = 1;
      if (p.mode === 'burst') {
        p.age += dt;
        const drag = Math.exp(-2.1 * dt);
        p.vx *= drag;
        p.vy = p.vy * drag + 620 * dt * (this.h / 800);
        p.vy = Math.min(p.vy, 70 + 40 * p.z);
        p.x += (p.vx + wind * p.z) * dt;
        p.y += p.vy * dt;
        p.vr *= Math.exp(-0.6 * dt);
        fade = Math.min(1, (p.ttl - p.age) / 1.2);
        if (fade <= 0 || p.y > this.h + p.size) {
          this.items.splice(i, 1);
          continue;
        }
      } else {
        falling++;
        p.y += p.fall * dt;
        p.x += wind * p.z * dt;
        if (p.y > this.h + p.size * 2) {
          if (falling > this.target) {
            this.items.splice(i, 1);
            falling--;
            continue;
          }
          Object.assign(p, this.spawn(false));
        }
      }
      p.rot += p.vr * dt;
      const sway = p.swayAmp * Math.sin(t * p.swayFreq * Math.PI * 2 + p.phase);
      const flip = this.reduced ? 1 : Math.cos(t * p.flipFreq * Math.PI * 2 + p.flipPhase);
      const sx = 0.28 + 0.72 * Math.abs(flip);
      const scale = p.size / p.sprite.width;
      const c = Math.cos(p.rot);
      const s = Math.sin(p.rot);
      g.globalAlpha = p.alpha * fade * (0.75 + 0.25 * Math.abs(flip));
      g.setTransform(c * sx * scale * r, s * sx * scale * r, -s * scale * r, c * scale * r, (p.x + sway) * r, p.y * r);
      g.drawImage(p.sprite, -p.sprite.width / 2, -p.sprite.height / 2);
    }

    let rising = 0;
    for (let i = this.motes.length - 1; i >= 0; i--) {
      const m = this.motes[i];
      let x;
      let y;
      let a = m.alpha;
      if (m.mode === 'swirl') {
        m.age += dt;
        const k = m.age / m.ttl;
        if (k >= 1) {
          this.motes.splice(i, 1);
          continue;
        }
        const e = 1 - (1 - k) ** 3;
        const ang = m.a0 + m.turn * e;
        x = m.cx + Math.cos(ang) * m.reach * e;
        y = m.cy + Math.sin(ang) * m.reach * e * 0.8 - m.lift * k;
        a *= Math.min(1, k * 8) * (1 - k * k);
      } else {
        rising++;
        m.y -= m.rise * dt;
        if (m.y < -m.size * 2) {
          if (rising > this.moteTarget) {
            this.motes.splice(i, 1);
            rising--;
            continue;
          }
          Object.assign(m, this.spawnMote(false));
        }
        x = m.x + m.swayAmp * Math.sin(t * m.swayFreq * Math.PI * 2 + m.phase);
        y = m.y;
        a *= 0.45 + 0.55 * Math.abs(Math.sin(t * m.twinkle * Math.PI + m.phase));
      }
      const scale = (m.size / m.sprite.width) * r;
      g.globalAlpha = a;
      g.setTransform(scale, 0, 0, scale, x * r, y * r);
      g.drawImage(m.sprite, -m.sprite.width / 2, -m.sprite.height / 2);
    }
    g.globalAlpha = 1;
    requestAnimationFrame(this.frame);
  }
}
