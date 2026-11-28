// The logo: the couple's initials M & F in gold script on an ivory plaque framed like the arch in the room's photo -
// a double gold moulding with a multifoil crown, a fleur-de-lis finial on top, a pearl drop below and a gold
// flourish with a mauve gem under the letters. Pure markup (no DOM access), so vite.config.js can inline the animated
// version into index.html (it draws itself before any JavaScript runs), the envelope wears the still one as the
// brooch on its bow and the last page draws it again. Each copy carries its own gradients (ids prefixed with `id`).
import { LOGO_LETTERS as LL } from './logo-data.js';

// logo units: the plaque's crown is at y = 0, its bottom edge at y = 200, its sides at x = +-80
export const LOGO_VIEWBOX = '-100 -56 200 292';
const FAVICON_VIEWBOX = '-84 -6 168 216';
// where the middle of the plaque sits in the logo's box (fractions of its width and height)
export const LOGO_ANCHOR = { x: 0.5, y: (100 + 56) / 292 };

const HW = 80;
const BOT = 200;
const INSET = 7;
const FLOURISH_Y = 168;

// Seconds from the start of the drawing; [start, duration] where it matters.
export const LOGO_TIMING = {
  outer: [0.15, 1.5],
  inner: [0.55, 1.3],
  plaque: 1.15,
  finial: 1.5,
  letters: [1.75, 0.95, 0.26],
  ink: [2.45, 1.15],
  star: 3.15,
  flourish: 3.35,
  gem: 3.8,
  pendant: 3.65,
  glint: 4.15,
  sparks: [3.95, 4.1, 4.25, 4.35, 4.5, 4.62],
  done: 5.0,
};

const r2 = (v) => Math.round(v * 100) / 100;
const P = (x, y) => `${r2(x)} ${r2(y)}`;

// The crown of the photo's arch (outer moulding, right half), as fractions of the half-width, from the middle out:
// the dome, the shoulder lobe, the step down to the straight side.
const CROWN = [
  [[0, 0], [0.12, 0.004], [0.187, 0.016], [0.32, 0.06], [0.43, 0.134], [0.4965, 0.211], [0.546, 0.303], [0.563, 0.366]],
  [[0.563, 0.366], [0.634, 0.384], [0.715, 0.405], [0.782, 0.454], [0.827, 0.521], [0.856, 0.616]],
  [[0.856, 0.616], [0.93, 0.63], [0.986, 0.669], [1, 0.725]],
];

// Catmull-Rom through points as cubic Beziers (continuing the current path)
function spline(pts) {
  let d = '';
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] || pts[i];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[i + 2] || p2;
    d += `C${P(p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6)} ${P(p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6)} ${P(p2[0], p2[1])}`;
  }
  return d;
}

// Right half of an arch outline, from the notch at the bottom middle up the side and over the crown to the top
// middle; `flip` draws the left half (both halves start at the bottom, so the moulding grows upwards).
function halfArch(hw, top, bottom, notch, flip = false) {
  const s = flip ? -1 : 1;
  const rc = hw * 0.12;
  const crown = CROWN.map((seg) => seg.map(([x, y]) => [s * x * hw, top + y * hw]).reverse()).reverse();
  const sideTop = crown[0][0];
  return (
    `M${P(0, bottom + notch)}L${P(s * notch * 1.3, bottom)}L${P(s * (hw - rc), bottom)}Q${P(s * hw, bottom)} ${P(s * hw, bottom - rc)}` +
    `L${P(sideTop[0], sideTop[1])}${crown.map(spline).join('')}`
  );
}

// the whole outline, closed (for fills and the glint's clip)
function fullArch(hw, top, bottom, notch) {
  const rc = hw * 0.12;
  const right = CROWN.map((seg) => seg.map(([x, y]) => [x * hw, top + y * hw]));
  const left = CROWN.map((seg) => seg.map(([x, y]) => [-x * hw, top + y * hw]).reverse()).reverse();
  return (
    `M${P(0, top)}${right.map(spline).join('')}L${P(hw, bottom - rc)}Q${P(hw, bottom)} ${P(hw - rc, bottom)}L${P(notch * 1.3, bottom)}` +
    `L${P(0, bottom + notch)}L${P(-notch * 1.3, bottom)}L${P(-hw + rc, bottom)}Q${P(-hw, bottom)} ${P(-hw, bottom - rc)}L${P(left[0][0][0], left[0][0][1])}${left.map(spline).join('')}Z`
  );
}

const OUTER = { hw: HW, top: 0, bottom: BOT, notch: 7 };
const INNER = { hw: HW - INSET, top: INSET * 1.1, bottom: BOT - INSET, notch: 4 };
const outerD = fullArch(OUTER.hw, OUTER.top, OUTER.bottom, OUTER.notch);
const innerD = fullArch(INNER.hw, INNER.top, INNER.bottom, INNER.notch);

const STAR4 = 'M0-10C1.2-2.4 2.4-1.2 10 0C2.4 1.2 1.2 2.4 0 10C-1.2 2.4-2.4 1.2-10 0C-2.4-1.2-1.2-2.4 0-10Z';
const SPARKS = [[-62, 18], [64, 26], [-95, 118], [95, 104], [-54, 214], [56, 206]];

// the fleur-de-lis on the crown: a tall middle petal with a mauve inlay, two curling side petals, a band and a
// small drop hanging into the dome
function finial(id, style) {
  const side = (s) =>
    `<path d="M${P(3 * s, -9)}C${P(9 * s, -11)} ${P(15.5 * s, -17)} ${P(19.5 * s, -25.5)}C${P(22 * s, -31)} ${P(28.5 * s, -32.5)} ${P(31 * s, -27.5)}` +
    `C${P(33 * s, -23)} ${P(29 * s, -18.5)} ${P(25 * s, -21)}C${P(23 * s, -22.5)} ${P(24 * s, -25.5)} ${P(26.4 * s, -25.6)}` +
    `C${P(23 * s, -19)} ${P(15 * s, -11.5)} ${P(5.5 * s, -5.5)}Z"/>`;
  return `<g class="lg-finial"${style}>
    <g fill="url(#${id}-gold)" stroke="#6B4C1B" stroke-opacity=".55" stroke-width=".5">
      ${side(1)}${side(-1)}
      <path d="M0 -45C5.4 -37 8.6 -28 6.2 -18.6C5 -14 2.8 -11 0 -9.4C-2.8 -11 -5 -14 -6.2 -18.6C-8.6 -28 -5.4 -37 0 -45Z"/>
      <rect x="-9.5" y="-10" width="19" height="5" rx="2.5"/>
      <path d="M0 -5C2.6 -2 2.8 2.5 0 7C-2.8 2.5 -2.6 -2 0 -5Z"/>
    </g>
    <ellipse cx="0" cy="-24" rx="2.6" ry="5.2" fill="url(#${id}-mauve)" stroke="#F8E9C6" stroke-opacity=".8" stroke-width=".45"/>
    <circle cx="0" cy="-49" r="3.1" fill="url(#${id}-pearl)" stroke="#B08640" stroke-opacity=".7" stroke-width=".45"/>
  </g>`;
}

export function logoSvg({ id = 'lg', cls = '', animated = false, favicon = false } = {}) {
  const T = LOGO_TIMING;
  const at = (t, d) => ` style="--t:${t}s${d === undefined ? '' : `;--d:${d}s`}"`;
  const B = LL.box;
  const halves = (o, t, d) =>
    [false, true].map((flip) => `<path d="${halfArch(o.hw, o.top, o.bottom, o.notch, flip)}" pathLength="1"${animated ? at(t, d) : ''}/>`).join('');
  const outlines = animated
    ? LL.letters
        .map((l, i) => {
          const t = r2(T.letters[0] + i * T.letters[2]);
          return l.contours.map((c) => `<path d="${c.d}" pathLength="1"${at(t, T.letters[1])}/>`).join('');
        })
        .join('')
    : '';
  const letters = LL.letters.map((l) => l.d).join('');
  // the gold ink flows in left to right: a broad, soft-edged white stroke draws across the mask
  const m = { x: r2(B.x - 30), y: r2(B.y - 24), w: r2(B.w + 60), h: r2(B.h + 48) };
  const inkMask = `<filter id="${id}-soft" filterUnits="userSpaceOnUse" x="${m.x}" y="${m.y}" width="${m.w}" height="${m.h}"><feGaussianBlur stdDeviation="6"/></filter>
    <mask id="${id}-ink" maskUnits="userSpaceOnUse" x="${m.x}" y="${m.y}" width="${m.w}" height="${m.h}">
      <path class="lg-wipe" d="M${m.x} ${r2(m.y + m.h / 2)}H${r2(m.x + m.w)}" stroke="#fff" stroke-width="${m.h}" pathLength="1" filter="url(#${id}-soft)"${at(T.ink[0], T.ink[1])}/>
    </mask>`;
  const flourish = `<g class="lg-flourish"${animated ? at(T.flourish) : ''}>
      <path d="M9 ${FLOURISH_Y}Q25 ${FLOURISH_Y - 1.5} 41 ${FLOURISH_Y}Q25 ${FLOURISH_Y + 1.5} 9 ${FLOURISH_Y}ZM-9 ${FLOURISH_Y}Q-25 ${FLOURISH_Y - 1.5} -41 ${FLOURISH_Y}Q-25 ${FLOURISH_Y + 1.5} -9 ${FLOURISH_Y}Z" fill="url(#${id}-gold)"/>
      <circle cx="44.5" cy="${FLOURISH_Y}" r="1.3" fill="url(#${id}-gold)"/><circle cx="-44.5" cy="${FLOURISH_Y}" r="1.3" fill="url(#${id}-gold)"/>
    </g>
    <path class="lg-gem" d="M0 ${FLOURISH_Y - 5.2}L5.2 ${FLOURISH_Y}L0 ${FLOURISH_Y + 5.2}L-5.2 ${FLOURISH_Y}Z" fill="url(#${id}-mauve)" stroke="url(#${id}-gold)" stroke-width="1.1" stroke-linejoin="round"${animated ? at(T.gem) : ''}/>`;
  const pendant = `<g class="lg-pendant"${animated ? at(T.pendant) : ''}>
      <path d="M-3.2 206.4H3.2L2.2 211H-2.2Z" fill="url(#${id}-gold)" stroke="#6B4C1B" stroke-opacity=".5" stroke-width=".4"/>
      <path d="M0 210.6C5.4 216 7.9 222.4 5.9 227.6C4.2 231.8 -4.2 231.8 -5.9 227.6C-7.9 222.4 -5.4 216 0 210.6Z" fill="url(#${id}-pearl)" stroke="#B89A6A" stroke-opacity=".6" stroke-width=".45"/>
      <ellipse cx="-2.2" cy="220.5" rx="1.5" ry="3" fill="#fff" opacity=".85"/>
    </g>`;
  const sparks = animated
    ? SPARKS.map(
        ([x, y], i) =>
          `<g transform="translate(${x} ${y}) scale(${i % 2 ? 0.55 : 0.7})"><path class="lg-spark${i % 3 === 2 ? ' lg-spark--pearl' : ''}" d="${STAR4}"${at(T.sparks[i])}/></g>`,
      ).join('')
    : '';

  return `<svg class="logo${animated ? ' logo--anim' : ''} ${cls}" viewBox="${favicon ? FAVICON_VIEWBOX : LOGO_VIEWBOX}" aria-hidden="true" focusable="false">
  <defs>
    <linearGradient id="${id}-gold" gradientUnits="userSpaceOnUse" x1="-90" y1="-40" x2="90" y2="230">
      <stop offset="0" stop-color="#7E5C22"/><stop offset=".18" stop-color="#B08A45"/><stop offset=".34" stop-color="#E6CC8E"/>
      <stop offset=".44" stop-color="#F7E9C4"/><stop offset=".56" stop-color="#C9A45E"/><stop offset=".72" stop-color="#8F6A2B"/>
      <stop offset=".87" stop-color="#D2B06A"/><stop offset="1" stop-color="#8A6326"/>
    </linearGradient>
    <linearGradient id="${id}-script" gradientUnits="userSpaceOnUse" x1="${r2(B.x)}" y1="${r2(B.y)}" x2="${r2(B.x + B.w)}" y2="${r2(B.y + B.h)}">
      <stop offset="0" stop-color="#6F4F1B"/><stop offset=".25" stop-color="#A57E38"/><stop offset=".45" stop-color="#D9BC7C"/>
      <stop offset=".62" stop-color="#9C7533"/><stop offset=".8" stop-color="#7A5821"/><stop offset="1" stop-color="#B8914A"/>
    </linearGradient>
    <linearGradient id="${id}-mat" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#EEDFC4"/><stop offset="1" stop-color="#DFC8A3"/>
    </linearGradient>
    <radialGradient id="${id}-ivory" gradientUnits="userSpaceOnUse" cx="0" cy="96" r="128">
      <stop offset="0" stop-color="#FFFEFA"/><stop offset=".6" stop-color="#FBF5EA"/><stop offset="1" stop-color="#EFE2CC"/>
    </radialGradient>
    <linearGradient id="${id}-mauve" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#E7C4CD"/><stop offset=".5" stop-color="#9A6473"/><stop offset="1" stop-color="#5E3242"/>
    </linearGradient>
    <radialGradient id="${id}-pearl" cx=".35" cy=".3" r=".75">
      <stop offset="0" stop-color="#FFFFFF"/><stop offset=".55" stop-color="#F7EEF0"/><stop offset="1" stop-color="#D6C3C8"/>
    </radialGradient>
    <linearGradient id="${id}-sheen" x1="0" y1="0" x2="1" y2="0">
      <stop offset=".38" stop-color="#FFFFFF" stop-opacity="0"/><stop offset=".5" stop-color="#FFFDF2" stop-opacity=".85"/><stop offset=".62" stop-color="#FFFFFF" stop-opacity="0"/>
    </linearGradient>
    ${animated ? inkMask : ''}
    <clipPath id="${id}-plaque"><path d="${outerD}"/></clipPath>
  </defs>
  <g class="lg-plaque"${animated ? at(T.plaque) : ''}>
    <path d="${outerD}" fill="#5A4020" opacity=".16" transform="translate(0 3.2)"/>
    <path d="${outerD}" fill="url(#${id}-mat)"/>
    <path d="${innerD}" fill="url(#${id}-ivory)"/>
    <path class="lg-star" d="${STAR4}" transform="translate(0 47) scale(.55)" fill="url(#${id}-gold)"${animated ? at(T.star) : ''}/>
  </g>
  <g class="lg-frame" fill="none" stroke-linecap="round" stroke-linejoin="round">
    <g class="lg-frame--outer" stroke="url(#${id}-gold)" stroke-width="2.6">${halves(OUTER, T.outer[0], T.outer[1])}</g>
    <g class="lg-frame--inner" stroke="url(#${id}-gold)" stroke-width="1.1">${halves(INNER, T.inner[0], T.inner[1])}</g>
  </g>
  ${favicon ? '' : finial(id, animated ? at(T.finial) : '')}
  <g class="lg-letters">
    ${animated ? `<g class="lg-outline">${outlines}</g>` : ''}
    <g class="lg-ink"${animated ? ` mask="url(#${id}-ink)"` : ''}>
      <path d="${letters}" fill="#3C2A12" opacity=".22" transform="translate(.6 1.1)"/>
      <path d="${letters}" fill="url(#${id}-script)"/>
    </g>
  </g>
  ${flourish}
  ${favicon ? '' : pendant}
  ${animated ? `<g class="lg-glint" clip-path="url(#${id}-plaque)"><rect x="-100" y="-10" width="200" height="230" fill="url(#${id}-sheen)"${at(T.glint)}/></g>` : ''}
  ${sparks}
</svg>`;
}
