// Downloads the Google Fonts (OFL) used by the invitation and self-hosts them in src/fonts, writing
// src/styles/fonts.css (latin + latin-ext of each family, plus Amiri's Arabic part for the Bismillah) and
// src/fonts/LICENSE.txt. Also fetches the Imperial Script TTF that scripts/build-logo.mjs turns into the logo's monogram,
// and builds the one-letter "Great Vibes A" face (see below).
// Usage: node --use-system-ca scripts/fetch-fonts.mjs (the system CA store matters behind TLS-inspecting proxies)
import { mkdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import opentype from 'opentype.js';

const root = new URL('..', import.meta.url);
const out = (p) => fileURLToPath(new URL(p, root));
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36';

const FAMILIES = [
  { css: 'Great+Vibes', slug: 'great-vibes', subsets: ['latin', 'latin-ext'], ofl: 'greatvibes' },
  { css: 'Mea+Culpa', slug: 'mea-culpa', subsets: ['latin', 'latin-ext'], ofl: 'meaculpa' },
  { css: 'Marcellus', slug: 'marcellus', subsets: ['latin', 'latin-ext'], ofl: 'marcellus' },
  { css: 'EB+Garamond:ital,wght@0,400;0,500;0,600;0,700;1,400;1,500', slug: 'eb-garamond', subsets: ['latin', 'latin-ext'], ofl: 'ebgaramond' },
  { css: 'Amiri', slug: 'amiri', subsets: ['arabic', 'latin', 'latin-ext'], ofl: 'amiri' },
];

async function get(url, binary = false) {
  const res = await fetch(url, { headers: { 'User-Agent': UA } });
  if (!res.ok) throw new Error(`${res.status} ${url}`);
  return binary ? Buffer.from(await res.arrayBuffer()) : res.text();
}

mkdirSync(out('src/fonts'), { recursive: true });
mkdirSync(out('scripts/fonts'), { recursive: true });

const faces = [];
const licenses = [];
// variable fonts serve one file for every weight: each url is saved once and shared by its faces
const files = new Map();
for (const fam of FAMILIES) {
  const css = await get(`https://fonts.googleapis.com/css2?family=${fam.css}&display=swap`);
  // blocks look like: /* latin */ @font-face { font-family: ...; font-style: ...; font-weight: ...; src: url(...) format('woff2'); unicode-range: ...; }
  const re = /\/\*\s*([\w-]+)\s*\*\/\s*@font-face\s*{([^}]*)}/g;
  let m;
  while ((m = re.exec(css))) {
    const [, subset, body] = m;
    if (!fam.subsets.includes(subset)) continue;
    const prop = (k) => (body.match(new RegExp(`${k}:\\s*([^;]+);`)) || [])[1]?.trim();
    const family = prop('font-family').replace(/['"]/g, '');
    const style = prop('font-style');
    const weight = prop('font-weight');
    const url = (prop('src').match(/url\(([^)]+)\)/) || [])[1];
    const range = prop('unicode-range');
    if (!files.has(url)) {
      const file = `${fam.slug}${style === 'italic' ? '-italic' : ''}${weight !== '400' ? `-${weight}` : ''}-${subset}.woff2`;
      files.set(url, file);
      writeFileSync(out(`src/fonts/${file}`), await get(url, true));
      console.log('font', file);
    }
    faces.push(`@font-face {
  font-family: '${family}';
  font-style: ${style};
  font-weight: ${weight};
  font-display: swap;
  src: url('../fonts/${files.get(url)}') format('woff2');
  unicode-range: ${range};
}`);
  }
  const lic = await get(`https://cdn.jsdelivr.net/gh/google/fonts@main/ofl/${fam.ofl}/OFL.txt`);
  licenses.push(`===== ${fam.css.split(':')[0].replace(/\+/g, ' ')} =====\n\n${lic.trim()}\n`);
}

// Great Vibes' capital A reads like a large lowercase a. Its stylistic alternate (ss02) is a plain script A, but the
// Google Fonts API serves the font without its alternates - so that one glyph is lifted from the full font into a tiny
// face of its own, "Great Vibes A" (U+0041 only), listed before Great Vibes wherever the names font is used.
const toArrayBuffer = (buf) => buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength);
const gv = opentype.parse(toArrayBuffer(await get('https://cdn.jsdelivr.net/gh/google/fonts@main/ofl/greatvibes/GreatVibes-Regular.ttf', true)));
let altA;
for (let i = 0; i < gv.numGlyphs && !altA; i++) if (gv.glyphs.get(i).name === 'A.ss02') altA = gv.glyphs.get(i);
if (!altA) throw new Error('Great Vibes has no A.ss02 glyph any more');
const letterA = new opentype.Font({
  familyName: 'Great Vibes A',
  styleName: 'Regular',
  unitsPerEm: gv.unitsPerEm,
  ascender: gv.ascender,
  descender: gv.descender,
  copyright: gv.getEnglishName('copyright'),
  license: 'This Font Software is licensed under the SIL Open Font License, Version 1.1.',
  licenseURL: 'https://openfontlicense.org',
  version: gv.getEnglishName('version') || '1.0',
  glyphs: [
    new opentype.Glyph({ name: '.notdef', advanceWidth: Math.round(gv.unitsPerEm / 2), path: new opentype.Path() }),
    new opentype.Glyph({ name: 'A', unicode: 0x41, advanceWidth: altA.advanceWidth, path: altA.path }),
  ],
});
writeFileSync(out('src/fonts/great-vibes-a.otf'), Buffer.from(letterA.toArrayBuffer()));
faces.unshift(`@font-face {
  font-family: 'Great Vibes A';
  font-style: normal;
  font-weight: 400;
  font-display: swap;
  src: url('../fonts/great-vibes-a.otf') format('opentype');
  unicode-range: U+0041;
}`);

writeFileSync(
  out('src/styles/fonts.css'),
  `/* Google Fonts (SIL Open Font License), self-hosted so no third-party stylesheet holds up the first paint:
   Great Vibes (the couple's names; its capital A from the font's own stylistic set 2, in "Great Vibes A"), Mea Culpa
   (script titles), Marcellus (headings), EB Garamond (text), Amiri (the Bismillah). Generated by
   scripts/fetch-fonts.mjs. */
${faces.join('\n')}
`,
);
writeFileSync(out('src/fonts/LICENSE.txt'), licenses.join('\n'));

// the logo's initials M & F are drawn from Imperial Script (outlines baked in at build time, never loaded by guests)
writeFileSync(out('scripts/fonts/ImperialScript-Regular.ttf'), await get('https://cdn.jsdelivr.net/gh/google/fonts@main/ofl/imperialscript/ImperialScript-Regular.ttf', true));
writeFileSync(out('scripts/fonts/OFL-ImperialScript.txt'), await get('https://cdn.jsdelivr.net/gh/google/fonts@main/ofl/imperialscript/OFL.txt'));
console.log('done', faces.length, 'faces');
