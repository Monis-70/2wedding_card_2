// The envelope: a gatefold in ivory champagne silk, generated for the real card size (px). Gold zardozi border with a
// row of tiny embroidered diamonds, gold zari buti with mauve hearts scattered over the silk, gold piping with seed
// pearls along the seam, and a mauve satin ribbon tied in a bow across both doors, the logo pinned on the knot like a
// brooch. Each door carries its own half of the ribbon and of the bow (a loop and a tail), so they can slip off both
// sides when the brooch lets go.
import { LOGO_BOX, logoSvg } from './logo.js';
import { esc } from './dom.js';

const f = (n) => Math.round(n * 10) / 10;

function rng(seed) {
  let s = seed >>> 0;
  return () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296;
}

export function envelopeLayout(W, H) {
  const cx = W / 2;
  const cy = H * 0.565;
  // the bow's unit (its loops span about 80 of them) and the brooch: the maroon monogram, 32 units wide, centred on
  // the knot
  const u = Math.min(W, H * 0.56) / 100;
  const cw = 32 * u;
  const ch = (cw * LOGO_BOX.h) / LOGO_BOX.w;
  return {
    W,
    H,
    cx,
    cy,
    u,
    Rs: 15 * u,
    clasp: { x: cx - cw / 2, y: cy - ch / 2, w: cw, h: ch },
    t: W * 0.085,
    nameY: Math.max(H * 0.215, W * 0.4),
    hintY: cy + 39 * u,
    m: W * 0.045,
    bw: W * 0.03,
  };
}

/* ---------- silk ---------- */

// tiny zari buti: a four-petal flower and a dot, in a half-drop repeat
function butiTile(s) {
  const flower = (x, y, r) =>
    [0, 90, 180, 270]
      .map((a) => `<ellipse cx="${f(x)}" cy="${f(y - r)}" rx="${f(r * 0.42)}" ry="${f(r * 0.8)}" transform="rotate(${a} ${f(x)} ${f(y)})"/>`)
      .join('') + `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r * 0.35)}" fill="#B98D97"/>`;
  return `${flower(s * 0.25, s * 0.25, s * 0.07)}${flower(s * 0.75, s * 0.75, s * 0.07)}
    <circle cx="${f(s * 0.75)}" cy="${f(s * 0.25)}" r="${f(s * 0.025)}"/><circle cx="${f(s * 0.25)}" cy="${f(s * 0.75)}" r="${f(s * 0.025)}"/>`;
}

// the zardozi border of the left door: two gold cords with a row of tiny diamonds between, round corners on the
// outer side, open at the seam (the right door draws the mirror image)
function border(L) {
  const { W, H, cx, m, bw } = L;
  const rc = W * 0.05;
  const run = (o) => {
    const x = m + o;
    const y0 = m + o;
    const y1 = H - m - o;
    const r = Math.max(2, rc - o);
    return `M${f(cx + 2)} ${f(y0)}H${f(x + r)}A${f(r)} ${f(r)} 0 0 0 ${f(x)} ${f(y0 + r)}V${f(y1 - r)}A${f(r)} ${f(r)} 0 0 0 ${f(x + r)} ${f(y1)}H${f(cx + 2)}`;
  };
  const dia = [];
  const step = bw * 1.05;
  const mid = bw / 2;
  const d = (x, y, s) => `<path d="M${f(x)} ${f(y - s)}L${f(x + s * 0.7)} ${f(y)}L${f(x)} ${f(y + s)}L${f(x - s * 0.7)} ${f(y)}Z"/>`;
  for (let x = m + rc + step; x < cx - step * 0.4; x += step) dia.push(d(x, m + mid, bw * 0.22), d(x, H - m - mid, bw * 0.22));
  for (let y = m + rc + step; y < H - m - rc - step * 0.4; y += step) dia.push(d(m + mid, y, bw * 0.22));
  // a little flower at each inner corner
  const corner = (x, y, sy) =>
    `<g transform="translate(${f(x)} ${f(y)}) scale(1 ${sy})">${[0, 72, 144, 216, 288]
      .map((a) => `<ellipse cx="0" cy="${f(-bw * 0.42)}" rx="${f(bw * 0.18)}" ry="${f(bw * 0.38)}" transform="rotate(${a})"/>`)
      .join('')}<circle r="${f(bw * 0.15)}" fill="#B98D97"/></g>`;
  return `<g fill="none" stroke="url(#g-foil)">
      <path d="${run(0)}" stroke-width="${f(Math.max(1.2, W * 0.004))}"/>
      <path d="${run(bw)}" stroke-width="${f(Math.max(1, W * 0.003))}"/>
      <path d="${run(bw + W * 0.018)}" stroke-width=".8" stroke-opacity=".65"/>
    </g>
    <g fill="url(#g-foil)">${dia.join('')}${corner(m + bw + W * 0.05, m + bw + W * 0.05, 1)}${corner(m + bw + W * 0.05, H - m - bw - W * 0.05, -1)}</g>`;
}

function doorSVG(L, side) {
  const { W, H, cx } = L;
  const left = side === 'l';
  const vb = left ? `0 0 ${f(cx + 1)} ${f(H)}` : `${f(cx - 1)} 0 ${f(W - cx + 1)} ${f(H)}`;
  const mirror = left ? '' : `transform="translate(${f(W)} 0) scale(-1 1)"`;
  const id = side;
  const bs = W * 0.16;
  const pearls = [];
  for (let y = W * 0.04; y < H - W * 0.03; y += W * 0.034) pearls.push(`<circle cx="${f(cx - W * 0.012)}" cy="${f(y)}" r="${f(W * 0.0062)}"/>`);
  return `<svg class="door-svg" viewBox="${vb}" preserveAspectRatio="none" aria-hidden="true" focusable="false">
    <defs>
      <linearGradient id="silk-${id}" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="${f(cx)}" y2="0">
        <stop offset="0" stop-color="#E2D1B9"/><stop offset=".3" stop-color="#EEE3D1"/><stop offset=".7" stop-color="#F7F0E4"/><stop offset="1" stop-color="#F1E7D7"/>
      </linearGradient>
      <linearGradient id="sheen-${id}" gradientUnits="userSpaceOnUse" x1="0" y1="${f(H * 0.1)}" x2="${f(cx)}" y2="${f(H * 0.55)}">
        <stop offset="0" stop-color="#FFFFFF" stop-opacity="0"/><stop offset=".45" stop-color="#FFFFFF" stop-opacity=".55"/>
        <stop offset=".55" stop-color="#FFFFFF" stop-opacity=".1"/><stop offset=".7" stop-color="#FFFFFF" stop-opacity=".4"/><stop offset="1" stop-color="#FFFFFF" stop-opacity="0"/>
      </linearGradient>
      <radialGradient id="glow-${id}" gradientUnits="userSpaceOnUse" cx="${f(cx)}" cy="${f(L.cy)}" r="${f(H * 0.55)}">
        <stop offset="0" stop-color="#FFFFFF" stop-opacity=".45"/><stop offset="1" stop-color="#8A6E52" stop-opacity=".24"/>
      </radialGradient>
      <pattern id="weave-${id}" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(35)">
        <path d="M0 0V6" stroke="#A88B68" stroke-opacity=".08" stroke-width="1.4"/>
      </pattern>
      <pattern id="buti-${id}" width="${f(bs)}" height="${f(bs)}" patternUnits="userSpaceOnUse" patternTransform="translate(${f(cx)} ${f(H * 0.03)})">
        <g fill="url(#g-foil)" opacity=".7">${butiTile(bs)}</g>
      </pattern>
      <clipPath id="half-${id}"><rect x="0" y="0" width="${f(cx)}" height="${f(H)}"/></clipPath>
    </defs>
    <g ${mirror}>
      <rect width="${f(cx + 1)}" height="${f(H)}" fill="url(#silk-${id})"/>
      <rect width="${f(cx + 1)}" height="${f(H)}" fill="url(#weave-${id})"/>
      <rect width="${f(cx + 1)}" height="${f(H)}" fill="url(#glow-${id})"/>
      <rect width="${f(cx + 1)}" height="${f(H)}" fill="url(#buti-${id})"/>
      <rect width="${f(cx + 1)}" height="${f(H)}" fill="url(#sheen-${id})"/>
      <g clip-path="url(#half-${id})">${border(L)}</g>
      <rect x="${f(cx - W * 0.024)}" width="${f(W * 0.024 + 1)}" height="${f(H)}" fill="#6B5440" fill-opacity=".16"/>
      <path d="M${f(cx - 0.6)} 0V${f(H)}" stroke="url(#g-foil)" stroke-width="${f(Math.max(1.2, W * 0.004))}"/>
      <g fill="#FFFDF8" stroke="#B08640" stroke-width=".4">${pearls.join('')}</g>
      <g class="door-rule">
        <path d="M${f(cx - W * 0.3)} ${f(L.nameY + W * 0.1)}H${f(cx - W * 0.04)}" stroke="url(#g-foil)" stroke-width="${f(Math.max(0.9, W * 0.0024))}"/>
        <path d="M${f(cx - W * 0.31)} ${f(L.nameY + W * 0.1)}l${f(W * 0.008)} -${f(W * 0.011)} ${f(W * 0.008)} ${f(W * 0.011)} -${f(W * 0.008)} ${f(W * 0.011)}z" fill="url(#g-foil)"/>
      </g>
    </g>
  </svg>`;
}

// One door's half of the mauve satin ribbon (with gold edges), inside the door, so it slides in with it.
function ribbonSVG(L, side) {
  const { W, cx, cy, t } = L;
  const left = side === 'l';
  const doorLeft = left ? 0 : cx - 1;
  const x0 = left ? 0 : cx - 1;
  const x1 = left ? cx + 1 : W;
  const y0 = cy - t;
  const h = t * 2;
  const rand = rng(left ? 3 : 5);
  const lambda = W * 0.62;
  const a = t * 0.05;
  const n = Math.max(2, Math.ceil((x1 - x0) / 3));
  const top = [];
  const bot = [];
  for (let i = 0; i <= n; i++) {
    const x = x0 + ((x1 - x0) * i) / n;
    top.push([x, cy - t / 2 + a * Math.sin((2 * Math.PI * x) / lambda) + (rand() - 0.5) * 0.3]);
    bot.push([x, cy + t / 2 + a * Math.sin((2 * Math.PI * x) / lambda + 0.8) + (rand() - 0.5) * 0.3]);
  }
  const P = ([x, y]) => `${f(x)} ${f(y)}`;
  const body = 'M' + [...top, ...bot.slice().reverse()].map(P).join('L') + 'Z';
  const edge = (pts, dy) => 'M' + pts.map(([x, y]) => `${f(x)} ${f(y + dy)}`).join('L');
  const glintW = W * 0.3;
  return `<svg class="door-ribbon" style="left:${f(x0 - doorLeft)}px;top:${f(y0)}px;width:${f(x1 - x0)}px;height:${f(h)}px" viewBox="${f(x0)} ${f(y0)} ${f(x1 - x0)} ${f(h)}" aria-hidden="true" focusable="false">
    <path d="${body}" fill="#3A2420" opacity=".3" transform="translate(0 ${f(t * 0.22)})" filter="url(#f-blur3)"/>
    <path d="${body}" fill="url(#g-satin)"/>
    <path d="${edge(top, t * 0.3)}" fill="none" stroke="#F3D9E0" stroke-opacity=".5" stroke-width="${f(t * 0.06)}"/>
    <path d="${edge(top, t * 0.1)}" fill="none" stroke="url(#g-foil)" stroke-width="${f(Math.max(1, t * 0.07))}"/>
    <path d="${edge(bot, -t * 0.1)}" fill="none" stroke="url(#g-foil)" stroke-width="${f(Math.max(1, t * 0.07))}"/>
    <path d="${edge(top, t * 0.5)}" fill="none" stroke="url(#g-foil)" stroke-opacity=".7" stroke-width=".8" stroke-dasharray="2.4 2"/>
    <clipPath id="rb-clip-${side}"><path d="${body}"/></clipPath>
    <g clip-path="url(#rb-clip-${side})"><rect class="rb-glint" x="${f(x0 - glintW)}" y="${f(cy - t)}" width="${f(glintW)}" height="${f(t * 2)}" fill="url(#g-glint)" style="--travel:${f(x1 - x0 + glintW)}px"/></g>
  </svg>`;
}

/* ---------- the bow ---------- */

// The bow's right half in bow units from the knot (y down); the left half is its mirror image. A broad loop rising out
// to the side (with the dark opening of the fold at its end) and a tail falling away with a swallow-tail cut.
const BOW = {
  loop: 'M3 -3C10 -11 22 -19.5 31.5 -17C37.5 -15.5 39 -8 35.5 -2.5C29 3.5 15 4.5 3 3Z',
  opening: 'M30 -13C33.8 -12 35 -7.2 32.6 -3.2C30.8 -6 29.6 -9.4 30 -13Z',
  creases: 'M5 -1.2C11.5 -5.5 19.5 -10.5 28 -12.2M5.4 1.6C12.5 2 21.5 1 30.5 -2.6',
  tail: 'M1.5 2L6.2 1.2C9 9 13 18 19 30L14.6 28L12.6 33.6C8.6 22.5 4.8 11.5 1.5 3.6Z',
};
const SATIN = (id, x2, y2) => `<linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}">
  <stop offset="0" stop-color="#5A3242"/><stop offset=".22" stop-color="#9C6E7D"/><stop offset=".36" stop-color="#D7B3BD"/>
  <stop offset=".52" stop-color="#9B6878"/><stop offset=".78" stop-color="#6E4152"/><stop offset="1" stop-color="#55303F"/>
</linearGradient>`;

// One door's half of the bow, inside the door, so it slides in with it and can slip off with the ribbon.
function bowSVG(L, side) {
  const { cx, cy, u } = L;
  const left = side === 'l';
  const doorLeft = left ? 0 : cx - 1;
  const x0 = left ? cx - 42 * u : cx;
  const y0 = cy - 21 * u;
  const w = 42 * u;
  const h = 57 * u;
  const id = `bow-${side}`;
  return `<svg class="door-bow door-bow--${side}" style="left:${f(x0 - doorLeft)}px;top:${f(y0)}px;width:${f(w)}px;height:${f(h)}px;transform-origin:${left ? '100%' : '0'} ${f(cy - y0)}px" viewBox="${f(x0)} ${f(y0)} ${f(w)} ${f(h)}" aria-hidden="true" focusable="false">
    <defs>
      ${SATIN(`${id}-loop`, 0.25, 1)}${SATIN(`${id}-tail`, 1, 0.2)}
      <linearGradient id="${id}-shade" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stop-color="#2C1219" stop-opacity=".55"/><stop offset=".45" stop-color="#2C1219" stop-opacity="0"/>
      </linearGradient>
      <filter id="${id}-blur" x="-15%" y="-15%" width="130%" height="130%"><feGaussianBlur stdDeviation=".7"/></filter>
    </defs>
    <g transform="translate(${f(cx)} ${f(cy)}) scale(${f(left ? -u : u)} ${f(u)})">
      <g fill="#3A2420" opacity=".3" transform="translate(.5 1.5)" filter="url(#${id}-blur)"><path d="${BOW.tail}"/><path d="${BOW.loop}"/></g>
      <path d="${BOW.tail}" fill="url(#${id}-tail)" stroke="url(#g-foil)" stroke-width=".24" stroke-linejoin="round"/>
      <path d="${BOW.loop}" fill="url(#${id}-loop)"/>
      <path d="${BOW.loop}" fill="url(#${id}-shade)"/>
      <path d="${BOW.opening}" fill="#43202D" opacity=".8"/>
      <path d="${BOW.creases}" fill="none" stroke="#F6E2E7" stroke-opacity=".4" stroke-width=".26" stroke-linecap="round"/>
      <path d="${BOW.loop}" fill="none" stroke="url(#g-foil)" stroke-width=".26" stroke-linejoin="round"/>
    </g>
  </svg>`;
}

// the knot in the middle, above both doors (the brooch is pinned on it)
function knotSVG(L) {
  const { cx, cy, u } = L;
  return `<svg class="env-knot" style="left:${f(cx - 5 * u)}px;top:${f(cy - 6.5 * u)}px;width:${f(10 * u)}px;height:${f(13 * u)}px" viewBox="-5 -6.5 10 13" aria-hidden="true" focusable="false">
    <defs>${SATIN('knot-satin', 1, 0)}</defs>
    <path d="M-3.6 -5.2C-1.5 -5.9 1.5 -5.9 3.6 -5.2C4.6 -2 4.6 2 3.6 5.2C1.5 5.9 -1.5 5.9 -3.6 5.2C-4.6 2 -4.6 -2 -3.6 -5.2Z" fill="url(#knot-satin)" stroke="url(#g-foil)" stroke-width=".26"/>
    <path d="M-1.5 -4.6C-.9 -1.5 -.9 1.5 -1.5 4.6M1.4 -4.6C2 -1.5 2 1.5 1.4 4.6" fill="none" stroke="#F6E2E7" stroke-opacity=".35" stroke-width=".22"/>
  </svg>`;
}

export function envelopeMarkup(W, H, words) {
  const L = envelopeLayout(W, H);
  const fs = W * 0.135;
  const word = (text, s) =>
    `<p class="door-word door-word--${s}" style="top:${f(L.nameY - fs * 0.8)}px;height:${f(fs * 1.6)}px;font-size:${f(fs)}px;${
      s === 'l' ? `left:${f(W * 0.075)}px;right:${f(W * 0.035)}px` : `left:${f(W * 0.035)}px;right:${f(W * 0.075)}px`
    }"><span>${esc(text)}</span></p>`;
  const c = L.clasp;
  return {
    layout: L,
    doors: `<div class="door door--l" style="left:0;width:${f(L.cx + 1)}px">${doorSVG(L, 'l')}${ribbonSVG(L, 'l')}${bowSVG(L, 'l')}${word(words[0], 'l')}<div class="door-shade"></div></div>
      <div class="door door--r" style="left:${f(L.cx - 1)}px;width:${f(W - L.cx + 1)}px">${doorSVG(L, 'r')}${ribbonSVG(L, 'r')}${bowSVG(L, 'r')}${word(words[1], 'r')}<div class="door-shade"></div></div>`,
    clasp: `${knotSVG(L)}<div class="env-clasp" style="left:${f(c.x)}px;top:${f(c.y)}px;width:${f(c.w)}px;height:${f(c.h)}px">${logoSvg({ id: 'clasp', cls: 'clasp-logo', tone: 'maroon', halo: true })}</div>`,
  };
}
