// The logo: the couple's initials M & F in script, standing free (no plaque or frame around them) - in gold (the intro,
// the favicon) or in bold maroon enamel rimmed with gold (the brooch on the envelope's bow, the last page). Pure markup
// (no DOM access), so vite.config.js can inline the animated version into index.html (it draws itself before any
// JavaScript runs). Each copy carries its own gradients (ids prefixed with `id`).
import { LOGO_LETTERS as LL } from './logo-data.js';

const r2 = (v) => Math.round(v * 100) / 100;
const B = LL.box;

// the logo's box in logo units: the letters with a little room for their shadow (the sparks twinkle around it)
const PAD = 5;
export const LOGO_BOX = { x: r2(B.x - PAD), y: r2(B.y - PAD), w: r2(B.w + 2 * PAD), h: r2(B.h + 2 * PAD) };
const VIEWBOX = `${LOGO_BOX.x} ${LOGO_BOX.y} ${LOGO_BOX.w} ${LOGO_BOX.h}`;
// the favicon is square, the letters across its width
const FV = Math.max(B.w, B.h) + 4;
const FAVICON_VIEWBOX = `${r2(B.x + B.w / 2 - FV / 2)} ${r2(B.y + B.h / 2 - FV / 2)} ${r2(FV)} ${r2(FV)}`;

// Seconds from the start of the drawing; [start, duration] where it matters.
export const LOGO_TIMING = {
  // fine pen lines trace the letters one after another: [first start, duration, stagger]
  letters: [0.25, 1.35, 0.32],
  // the gold ink flows in behind them, left to right
  ink: [1.15, 1.45],
  // a sweep of light runs across the gold
  glint: 2.85,
  sparks: [2.55, 2.75, 2.95, 3.1, 3.25, 3.4],
  done: 3.9,
};

const STAR4 = 'M0-10C1.2-2.4 2.4-1.2 10 0C2.4 1.2 1.2 2.4 0 10C-1.2 2.4-2.4 1.2-10 0C-2.4-1.2-1.2-2.4 0-10Z';
// glints at the swashes' ends: [x, y, scale]
const SPARKS = [
  [-64, 66, 0.55],
  [60, 70, 0.42],
  [-70, 128, 0.42],
  [68, 116, 0.55],
  [-34, 158, 0.42],
  [36, 160, 0.5],
];

// The maroon monogram in logo units: its letters are drawn this much thicker than the font's (a stroke of their own
// colour around them), and rimmed with polished gold this far beyond their edge.
const BOLD = 1.3;
const RIM = 3.2;

export function logoSvg({ id = 'lg', cls = '', animated = false, tone = 'gold', halo = false, favicon = false } = {}) {
  const T = LOGO_TIMING;
  const maroon = tone === 'maroon';
  const at = (t, d) => ` style="--t:${t}s${d === undefined ? '' : `;--d:${d}s`}"`;
  const letters = LL.letters.map((l) => l.d).join('');
  const outlines = animated
    ? LL.letters
        .map((l, i) => {
          const t = r2(T.letters[0] + i * T.letters[2]);
          return l.contours.map((c) => `<path d="${c.d}" pathLength="1"${at(t, T.letters[1])}/>`).join('');
        })
        .join('')
    : '';
  // the gold ink flows in left to right: a broad, soft-edged white stroke draws across the mask
  const m = { x: r2(B.x - 30), y: r2(B.y - 24), w: r2(B.w + 60), h: r2(B.h + 48) };
  const motion = `<linearGradient id="${id}-sheen" x1="0" y1="0" x2="1" y2="0">
      <stop offset=".38" stop-color="#FFFFFF" stop-opacity="0"/><stop offset=".5" stop-color="#FFFDF2" stop-opacity=".9"/><stop offset=".62" stop-color="#FFFFFF" stop-opacity="0"/>
    </linearGradient>
    <filter id="${id}-soft" filterUnits="userSpaceOnUse" x="${m.x}" y="${m.y}" width="${m.w}" height="${m.h}"><feGaussianBlur stdDeviation="6"/></filter>
    <mask id="${id}-ink" maskUnits="userSpaceOnUse" x="${m.x}" y="${m.y}" width="${m.w}" height="${m.h}">
      <path class="lg-wipe" d="M${m.x} ${r2(m.y + m.h / 2)}H${r2(m.x + m.w)}" stroke="#fff" stroke-width="${m.h}" pathLength="1" filter="url(#${id}-soft)"${at(T.ink[0], T.ink[1])}/>
    </mask>
    <clipPath id="${id}-letters"><path d="${letters}"/></clipPath>`;
  const sparks = animated
    ? SPARKS.map(
        ([x, y, s], i) =>
          `<g transform="translate(${x} ${y}) scale(${s})"><path class="lg-spark${i % 3 === 2 ? ' lg-spark--pearl' : ''}" d="${STAR4}"${at(T.sparks[i])}/></g>`,
      ).join('')
    : '';

  const span = `gradientUnits="userSpaceOnUse" x1="${r2(B.x)}" y1="${r2(B.y)}" x2="${r2(B.x + B.w)}" y2="${r2(B.y + B.h)}"`;
  const metal = `<linearGradient id="${id}-metal" ${span}>
      <stop offset="0" stop-color="#A88442"/><stop offset=".22" stop-color="#F2DC9C"/><stop offset=".38" stop-color="#FFF7DC"/><stop offset=".52" stop-color="#E0BE76"/>
      <stop offset=".7" stop-color="#B58D47"/><stop offset=".86" stop-color="#EFD48E"/><stop offset="1" stop-color="#C29B53"/>
    </linearGradient>`;
  const script = `<linearGradient id="${id}-script" ${span}>
      <stop offset="0" stop-color="#6F4F1B"/><stop offset=".25" stop-color="#A57E38"/><stop offset=".45" stop-color="#D9BC7C"/>
      <stop offset=".62" stop-color="#9C7533"/><stop offset=".8" stop-color="#7A5821"/><stop offset="1" stop-color="#B8914A"/>
    </linearGradient>`;
  const enamel = `<linearGradient id="${id}-maroon" ${span}>
      <stop offset="0" stop-color="#5A1022"/><stop offset=".24" stop-color="#7C1D35"/><stop offset=".42" stop-color="#A8465E"/>
      <stop offset=".58" stop-color="#741A31"/><stop offset=".78" stop-color="#4F0E1D"/><stop offset="1" stop-color="#86283F"/>
    </linearGradient>`;
  // a soft glow of light around the letters, so they lift off a busy ground (the satin of the bow)
  const glow = `<filter id="${id}-halo" filterUnits="userSpaceOnUse" x="${r2(B.x - 30)}" y="${r2(B.y - 30)}" width="${r2(B.w + 60)}" height="${r2(B.h + 60)}"><feGaussianBlur stdDeviation="2.4"/></filter>`;
  const defs = favicon ? metal : maroon ? `${metal}\n    ${enamel}${halo ? `\n    ${glow}` : ''}` : script;

  let ink;
  if (favicon) {
    // in a browser tab the gold letters are bolder, so they still read at 16 px
    ink = `<path d="${letters}" fill="none" stroke="#6B4C1B" stroke-opacity=".55" stroke-width="6.2" stroke-linejoin="round"/>
      <path d="${letters}" fill="url(#${id}-metal)" stroke="#C9A45E" stroke-width="4" stroke-linejoin="round" paint-order="stroke"/>`;
  } else if (maroon) {
    ink = `${halo ? `<path d="${letters}" fill="none" stroke="#FFF4DC" stroke-width="7" stroke-linejoin="round" opacity=".7" filter="url(#${id}-halo)"/>\n      ` : ''}<path d="${letters}" fill="#1E0710" stroke="#1E0710" stroke-width="${RIM}" stroke-linejoin="round" opacity="${halo ? 0.42 : 0.25}" transform="translate(${halo ? '.7 1.4' : '.6 1.1'})"/>
      <path d="${letters}" fill="url(#${id}-metal)" stroke="url(#${id}-metal)" stroke-width="${RIM}" stroke-linejoin="round"/>
      <path d="${letters}" fill="url(#${id}-maroon)" stroke="url(#${id}-maroon)" stroke-width="${BOLD}" stroke-linejoin="round"/>`;
  } else {
    ink = `<path d="${letters}" fill="#3C2A12" opacity=".22" transform="translate(.6 1.1)"/>
      <path d="${letters}" fill="url(#${id}-script)"/>`;
  }

  return `<svg class="logo${animated ? ' logo--anim' : ''}${maroon ? ' logo--maroon' : ''} ${cls}" viewBox="${favicon ? FAVICON_VIEWBOX : VIEWBOX}" aria-hidden="true" focusable="false">
  <defs>
    ${defs}
    ${animated ? motion : ''}
  </defs>
  <g class="lg-letters">
    ${animated ? `<g class="lg-outline">${outlines}</g>` : ''}
    <g class="lg-ink"${animated ? ` mask="url(#${id}-ink)"` : ''}>
      ${ink}
    </g>
  </g>
  ${animated ? `<g class="lg-glint" clip-path="url(#${id}-letters)"><rect x="${LOGO_BOX.x}" y="${LOGO_BOX.y}" width="${LOGO_BOX.w}" height="${LOGO_BOX.h}" fill="url(#${id}-sheen)"${at(T.glint)}/></g>` : ''}
  ${sparks}
</svg>`;
}
