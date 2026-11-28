// The room every page is set in: a photo of a champagne wall with a gold multifoil arch, cream blossoms in the lower
// corners, warm light strips between the panels and a crystal chandelier. The photo is centred on the card and drawn
// to cover it; on screens about as wide as the photo (9:16) it is zoomed in a little further, so the arch fills the
// card while its whole frame stays in view. A box of exactly the photo's drawn size holds the light that plays over
// it: pulses running up the light strips, the chandelier's glow and crystals, jewel glints on the gold frame and a
// sheen that runs along the arch. All coordinates here are in the photo's own pixels (768 x 1365).
import photoUrl from '../assets/arch.webp';
import { rand } from './anim.js';

export const IMG = { w: 768, h: 1365 };
// the arch with a little wall around it (finial to bottom rail), centred on the photo like the arch itself
const ARCH_VIEW = { w: 628, h: 1245 };
// the arch is symmetric about this column
const CX = 385;
const mirror = ([x, y]) => [2 * CX - x, y];
const f = (n) => Math.round(n * 10) / 10;
const pct = (v, of) => `${((v / of) * 100).toFixed(3)}%`;

// Where the photo is drawn on a W x H card: card = photo * s + (ox, oy). Keep in step with .room-box in pages.css.
export function frameOf(W, H) {
  const s = Math.max(W / IMG.w, H / IMG.h, Math.min(W / ARCH_VIEW.w, H / ARCH_VIEW.h));
  return { s, ox: (W - IMG.w * s) / 2, oy: (H - IMG.h * s) / 2 };
}

/* ---------- where text may go ---------- */

// Inside edge of the gold frame, right half: the crown under the finial, the shoulder, the side lobe, a small step,
// then straight down (x = SIDE) to the bottom rail.
const INNER = [[409, 135], [457, 143], [495, 166], [518, 195], [532, 222], [536, 242], [553, 243], [580, 249], [601, 264], [615, 287], [619, 314], [645, 314], [657, 322], [661, 334]];
const SIDE = 661;
const RAIL = 1276;
const FINIAL_BOTTOM = 174;
// How far the blossoms reach into the arch, per band of rows: [top, bottom, x] (left: their right-most x, right: their
// left-most x). Lines may pass over the last fine tips of the sprigs, never over the dense clusters in the corners.
const BLOSSOM_L = [[350, 445, 140], [575, 665, 165], [775, 855, 165], [855, 985, 155], [1075, 1115, 165], [1115, 1365, 240]];
const BLOSSOM_R = [[775, 815, 640], [815, 860, 615], [860, 905, 625], [935, 1020, 625], [1095, 1175, 630], [1175, 1365, 568]];
const BLOSSOM_AIR = 6;

// half-width of the arch's inside at photo row y (-1 above the crown or below the rail)
function archHalf(y) {
  if (y < INNER[0][1] || y > RAIL) return -1;
  for (let i = 1; i < INNER.length; i++) {
    const [x0, y0] = INNER[i - 1];
    const [x1, y1] = INNER[i];
    if (y <= y1) return (y1 === y0 ? x1 : x0 + ((x1 - x0) * (y - y0)) / (y1 - y0)) - CX;
  }
  return SIDE - CX;
}

const bandAt = (list, y, none) => list.find(([a, b]) => y >= a && y <= b)?.[2] ?? none;

// Free [l, r] (card px) of every card row: inside the frame and below the finial, clear of the blossoms, always `air`
// photo px away from the gold of the frame. l = r where no line fits.
export function sceneRows(W, H, air = 16) {
  const { s, ox, oy } = frameOf(W, H);
  const n = Math.ceil(H);
  const l = new Float32Array(n);
  const r = new Float32Array(n);
  for (let yc = 0; yc < n; yc++) {
    const y = (yc + 0.5 - oy) / s;
    // the frame as it runs `air` px higher up: keeps lines that much below the crown and the lobes too
    const half = y < FINIAL_BOTTOM + air || y > RAIL - air ? -1 : archHalf(y - air);
    const left = Math.max(CX - half + air, bandAt(BLOSSOM_L, y, 0) + BLOSSOM_AIR);
    const right = Math.min(CX + half - air, bandAt(BLOSSOM_R, y, IMG.w) - BLOSSOM_AIR);
    if (half < 0 || right - left < 40) {
      l[yc] = r[yc] = W / 2;
      continue;
    }
    l[yc] = left * s + ox;
    r[yc] = right * s + ox;
  }
  return { l, r };
}

/* ---------- the light on the photo ---------- */

// the light strips between the panels: centre x, width, top and bottom of the lit part
const STRIPS = [
  { x: 108.5, w: 13, y0: 0, y1: 311 },
  { x: 290, w: 12, y0: 0, y1: 146 },
  { x: 539, w: 9, y0: 0, y1: 202 },
  { x: 716, w: 12, y0: 99, y1: 694 },
];
const CHANDELIER = { x: 702, y: 56, r: 132 };
const CRYSTALS = [[616, 14], [655, 16], [685, 32], [689, 51], [711, 53], [731, 29], [743, 51], [726, 78], [712, 101], [763, 38]];
// the finial's tips, the shoulders and the steps of the frame
const JEWELS = [[385, 84], [545, 228], mirror([545, 228]), [628, 302], mirror([628, 302]), [385, 1252]];

// outside edge of the gold frame, right half, from the finial down to where the blossoms begin
const OUTER = [
  [[419, 124], [438, 128], [476, 141], [507, 162], [526, 184], [540, 210], [545, 228]],
  [[545, 228], [565, 233], [588, 239], [607, 253], [620, 272], [628, 299]],
  [[628, 300], [649, 303], [665, 314], [669, 330]],
  [[669, 330], [669, 440], [669, 540]],
];

// Catmull-Rom through the points, as cubic Beziers (continuing the current path)
function spline(pts) {
  let d = '';
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] || pts[i];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[i + 2] || p2;
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += `C${f(c1[0])} ${f(c1[1])} ${f(c2[0])} ${f(c2[1])} ${f(p2[0])} ${f(p2[1])}`;
  }
  return d;
}

function framePath(flip) {
  const segs = flip ? OUTER.map((seg) => seg.map(mirror)) : OUTER;
  return `M${f(segs[0][0][0])} ${f(segs[0][0][1])}${segs.map(spline).join('')}`;
}

const at = ([x, y]) => `left:${pct(x, IMG.w)};top:${pct(y, IMG.h)}`;

// The scene of one page. The photo box is exactly where the photo is drawn, so everything in it lines up with the
// photo on every screen.
export function sceneMarkup() {
  const beams = STRIPS.map(({ x, w, y0, y1 }, i) => {
    const bw = w * 6;
    return `<i class="beam" style="left:${pct(x - bw / 2, IMG.w)};top:${pct(y0, IMG.h)};width:${pct(bw, IMG.w)};height:${pct(y1 - y0, IMG.h)};--d:${(5.6 + i * 0.9).toFixed(1)}s;--delay:${(-i * 2.3).toFixed(1)}s"><b></b></i>`;
  }).join('');
  const { x, y, r } = CHANDELIER;
  const sparks = [
    ...CRYSTALS.map((p, i) => ({ p, size: 2.4 + (i % 3) * 0.7, dur: rand(2.6, 4.2), delay: rand(0, 4) })),
    ...JEWELS.map((p) => ({ p, size: 3.4, dur: rand(5, 7.5), delay: rand(0, 6), jewel: true })),
  ]
    .map(
      ({ p, size, dur, delay, jewel }) =>
        `<i class="spark twinkle${jewel ? ' jewel' : ''}" style="${at(p)};--sz:${size.toFixed(1)}cqw;animation-duration:${dur.toFixed(2)}s;animation-delay:${(-delay).toFixed(2)}s"></i>`,
    )
    .join('');
  const sheen = [false, true].map((flip) => `<path d="${framePath(flip)}" pathLength="1"/>`).join('');
  return `<div class="room" aria-hidden="true">
    <div class="room-box">
      <div class="room-photo"></div>
      <i class="chandelier-glow" style="left:${pct(x - r, IMG.w)};top:${pct(y - r, IMG.h)};width:${pct(2 * r, IMG.w)};height:${pct(2 * r, IMG.h)}"></i>
      ${beams}
      <svg class="arch-sheen" viewBox="0 0 ${IMG.w} ${IMG.h}" preserveAspectRatio="none">
        <g class="sheen-glow">${sheen}</g><g class="sheen-core">${sheen}</g>
      </svg>
      ${sparks}
    </div>
  </div>`;
}

let ready;
// Resolves once the photo is downloaded and decoded (it starts downloading on the first call).
export function sceneReady() {
  if (!ready) {
    const img = new Image();
    img.src = photoUrl;
    ready = img.decode().catch(() => {});
  }
  return ready;
}
