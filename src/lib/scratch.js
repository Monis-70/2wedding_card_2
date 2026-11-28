// Scratch-to-reveal: a sheet of gold foil over the date. A finger (or mouse) scratches it away with a sprinkle of gold
// dust; once about half is clear the rest falls away by itself. A simple tap scratches it open on its own, so nobody
// is ever stuck. The card carries data-noswipe, so scratching never turns the page.
import { rand } from './anim.js';
import { sparkBurst } from './fx.js';

// the foil's fine grain: one small tile of specks, drawn once and repeated
let grainTile;
function grain() {
  if (grainTile) return grainTile;
  grainTile = document.createElement('canvas');
  grainTile.width = grainTile.height = 96;
  const t = grainTile.getContext('2d');
  for (let i = 0; i < 1024; i++) {
    t.fillStyle = Math.random() < 0.5 ? 'rgba(90,60,10,.08)' : 'rgba(255,250,230,.12)';
    t.fillRect(Math.random() * 96, Math.random() * 96, 1.4, 1.4);
  }
  return grainTile;
}

export function createScratch(card, { reduced, label, onStart, onReveal }) {
  const cv = document.createElement('canvas');
  cv.className = 'scratch-foil';
  cv.setAttribute('aria-hidden', 'true');
  card.appendChild(cv);
  const g = cv.getContext('2d', { willReadFrequently: true });
  let size = '';
  let dpr = 1;
  let started = false;
  let done = false;
  let last = null;
  let down = null;
  let lastDust = 0;
  let checkTimer = 0;

  function paint() {
    const w = card.clientWidth;
    const h = card.clientHeight;
    if (!w || !h || done) return;
    if (`${w}x${h}` === size) return;
    size = `${w}x${h}`;
    dpr = Math.min(2, window.devicePixelRatio || 1);
    cv.width = Math.round(w * dpr);
    cv.height = Math.round(h * dpr);
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.globalCompositeOperation = 'source-over';
    // brushed gold foil
    let gr = g.createLinearGradient(0, 0, w, h);
    [['#9C7328', 0], ['#E9CB7A', 0.18], ['#FFF4D2', 0.32], ['#D4AF61', 0.5], ['#A77A2C', 0.68], ['#F2D88E', 0.84], ['#B8892F', 1]].forEach(([c, o]) =>
      gr.addColorStop(o, c),
    );
    g.fillStyle = gr;
    g.fillRect(0, 0, w, h);
    g.fillStyle = g.createPattern(grain(), 'repeat');
    g.fillRect(0, 0, w, h);
    g.save();
    g.globalAlpha = 0.12;
    g.strokeStyle = '#fff';
    g.lineWidth = 1;
    for (let x = -h; x < w; x += 7) {
      g.beginPath();
      g.moveTo(x, h);
      g.lineTo(x + h, 0);
      g.stroke();
    }
    g.restore();
    // a fine double frame and the prompt
    g.strokeStyle = 'rgba(94,67,19,.55)';
    g.lineWidth = 1;
    g.strokeRect(6.5, 6.5, w - 13, h - 13);
    g.strokeStyle = 'rgba(255,248,224,.7)';
    g.strokeRect(9.5, 9.5, w - 19, h - 19);
    const fs = Math.max(12, w * 0.062);
    g.font = `400 ${fs}px Marcellus, Georgia, serif`;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    const text = label.toUpperCase().split('').join(String.fromCharCode(8202));
    g.fillStyle = 'rgba(255,250,232,.85)';
    g.fillText(text, w / 2 + 0.8, h / 2 - fs * 0.15 + 1);
    g.fillStyle = 'rgba(94,62,14,.92)';
    g.fillText(text, w / 2, h / 2 - fs * 0.15);
    // little glints scattered on the foil
    for (let i = 0; i < 7; i++) {
      const x = w * (0.08 + Math.random() * 0.84);
      const y = h * (0.15 + Math.random() * 0.7);
      if (Math.abs(y - h / 2) < fs * 0.8) continue;
      const s = 3 + Math.random() * 4;
      g.fillStyle = 'rgba(255,255,245,.9)';
      g.beginPath();
      g.moveTo(x, y - s);
      g.quadraticCurveTo(x, y, x + s, y);
      g.quadraticCurveTo(x, y, x, y + s);
      g.quadraticCurveTo(x, y, x - s, y);
      g.quadraticCurveTo(x, y, x, y - s);
      g.fill();
    }
  }

  const point = (e) => {
    const r = cv.getBoundingClientRect();
    return [(e.clientX - r.left) * (cv.clientWidth / r.width), (e.clientY - r.top) * (cv.clientHeight / r.height)];
  };

  function scratchTo([x, y]) {
    const w = cv.clientWidth;
    g.globalCompositeOperation = 'destination-out';
    g.lineCap = 'round';
    g.lineJoin = 'round';
    g.lineWidth = Math.max(26, w * 0.13);
    g.beginPath();
    g.moveTo(...(last || [x, y]));
    g.lineTo(x, y);
    g.stroke();
    last = [x, y];
    const now = performance.now();
    if (!reduced && now - lastDust > 70) {
      lastDust = now;
      sparkBurst(card, (x / w) * 100, (y / cv.clientHeight) * 100, { count: 3, reach: [0.04, 0.12], size: [5, 9], pearl: 0.25 });
    }
  }

  function cleared() {
    const { width: w, height: h } = cv;
    const data = g.getImageData(0, 0, w, h).data;
    let clear = 0;
    let n = 0;
    const step = Math.max(4, Math.round(w / 60));
    for (let y = step / 2; y < h; y += step) {
      for (let x = step / 2; x < w; x += step) {
        n++;
        if (data[(Math.floor(y) * w + Math.floor(x)) * 4 + 3] < 60) clear++;
      }
    }
    return clear / n;
  }

  function begin() {
    if (started) return;
    started = true;
    card.classList.add('is-scratching');
    onStart?.();
  }

  function finish() {
    if (done) return;
    done = true;
    clearTimeout(checkTimer);
    card.classList.add('is-open');
    const anim = cv.animate(
      reduced ? [{ opacity: 1 }, { opacity: 0 }] : [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'scale(1.05)', filter: 'brightness(1.5)' }],
      { duration: reduced ? 400 : 650, easing: 'ease-out', fill: 'forwards' },
    );
    anim.finished.then(() => cv.remove(), () => cv.remove());
    onReveal?.();
  }

  const check = () => {
    clearTimeout(checkTimer);
    checkTimer = setTimeout(() => !done && cleared() > 0.46 && finish(), 120);
  };

  // a tap: the foil scratches itself away in three quick strokes
  async function autoScratch() {
    begin();
    if (reduced) return finish();
    const w = cv.clientWidth;
    const h = cv.clientHeight;
    const path = [
      [0.12, 0.3], [0.88, 0.22], [0.1, 0.55], [0.9, 0.5], [0.14, 0.82], [0.86, 0.78],
    ].map(([x, y]) => [x * w + rand(-6, 6), y * h + rand(-4, 4)]);
    last = path[0];
    for (let i = 1; i < path.length && !done; i++) {
      const [x0, y0] = path[i - 1];
      const [x1, y1] = path[i];
      const steps = 9;
      for (let s = 1; s <= steps && !done; s++) {
        scratchTo([x0 + ((x1 - x0) * s) / steps, y0 + ((y1 - y0) * s) / steps]);
        await new Promise(requestAnimationFrame);
      }
    }
    finish();
  }

  cv.addEventListener('pointerdown', (e) => {
    if (done) return;
    e.preventDefault();
    cv.setPointerCapture?.(e.pointerId);
    down = { x: e.clientX, y: e.clientY, t: e.timeStamp, moved: false };
    last = point(e);
  });
  cv.addEventListener('pointermove', (e) => {
    if (!down || done) return;
    if (!down.moved && Math.hypot(e.clientX - down.x, e.clientY - down.y) < 6) return;
    if (!down.moved) begin();
    down.moved = true;
    scratchTo(point(e));
    check();
  });
  const up = (e) => {
    if (!down || done) return;
    const d = down;
    down = null;
    last = null;
    if (!d.moved && e.type === 'pointerup' && e.timeStamp - d.t < 700) autoScratch();
    else check();
  };
  cv.addEventListener('pointerup', up);
  cv.addEventListener('pointercancel', up);
  // keyboard: Enter or Space on the card reveals it
  card.addEventListener('keydown', (e) => {
    if (!done && (e.key === 'Enter' || e.key === ' ')) {
      e.preventDefault();
      autoScratch();
    }
  });

  new ResizeObserver(() => !started && paint()).observe(card);
  return { paint, reveal: autoScratch, get done() {
    return done;
  } };
}
