import { defineConfig } from 'vite';
import { fileURLToPath } from 'node:url';
import { config } from './src/config.js';
import { logoSvg } from './src/lib/logo.js';
import { rosetteSvg } from './src/lib/rosette.js';
import { PATTERN_URL } from './src/lib/art.js';

const file = (p) => fileURLToPath(new URL(p, import.meta.url));
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const placeholder = (s) => !s || /^\[.*\]$/.test(String(s).trim());

function when(iso) {
  const d = new Date(iso);
  const f = (o) => new Intl.DateTimeFormat('en-GB', { timeZone: config.timeZone, ...o }).format(d);
  const time = new Intl.DateTimeFormat('en-US', { timeZone: config.timeZone, hour: 'numeric', minute: '2-digit' }).format(d);
  return {
    long: `${f({ weekday: 'long' })}, ${f({ day: 'numeric', month: 'long', year: 'numeric' })}`,
    short: f({ day: 'numeric', month: 'long', year: 'numeric' }),
    dots: [f({ day: '2-digit' }), f({ month: '2-digit' }), f({ year: 'numeric' })].join(' \u00b7 '),
    time,
  };
}

const mainEvent = (variant) => (variant === 'reception' ? config.reception : config.nikah);

function meta(variant) {
  const couple = `${config.bride.name} & ${config.groom.name}`;
  const main = mainEvent(variant);
  const w = when(config.introDate || main.start);
  // the main link's preview announces the wedding on that date, at the venue of that day's event
  const day = [config.nikah, config.reception].find((e) => when(e.start).short === w.short) || main;
  const title = `${couple} · ${variant === 'reception' ? main.title : 'Wedding'} · ${w.short}`;
  const where = placeholder(day.venue) ? '' : `, ${day.venue}`;
  const what = variant === 'reception' ? 'wedding reception' : 'wedding';
  const description = `You're invited to the ${what} of ${couple} — ${w.long}${where}`;
  const url = config.siteUrl ? config.siteUrl.replace(/\/$/, '') + (variant === 'reception' ? '/reception' : '') : '';
  const tags = [
    `<title>${esc(title)}</title>`,
    `<meta name="description" content="${esc(description)}" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:site_name" content="${esc(couple)}" />`,
    `<meta property="og:title" content="${esc(title)}" />`,
    `<meta property="og:description" content="${esc(description)}" />`,
    `<meta name="twitter:card" content="summary" />`,
    `<meta name="twitter:title" content="${esc(title)}" />`,
    `<meta name="twitter:description" content="${esc(description)}" />`,
  ];
  if (url) tags.push(`<meta property="og:url" content="${esc(url)}" />`, `<link rel="canonical" href="${esc(url)}" />`);
  // the jaali texture of the champagne backdrop, there before any JavaScript
  tags.push(`<style>:root{--pattern:${PATTERN_URL}}</style>`);
  return tags.join('\n    ');
}

function noscript(variant) {
  const lines = (variant === 'reception' ? [config.reception] : [config.nikah, config.reception]).map((e) => {
    const w = when(e.start);
    return `${esc(e.title)}: ${esc(w.long)}, ${esc(e.timeText || w.time)}${placeholder(e.venue) ? '' : ` at ${esc(e.venue)}`}`;
  });
  return `<noscript><div class="noscript"><p>${esc(config.bride.name)} &amp; ${esc(config.groom.name)}<br />${lines.join('<br />')}</p></div></noscript>`;
}

// The intro is plain markup + CSS, so the logo starts drawing itself before any JavaScript has loaded.
const loader = (variant) => `<div id="loader" role="status" aria-label="Loading the invitation">
    <div class="loader-bg"></div>
    <div class="loader-inner">
      <div class="rosette-wrap" aria-hidden="true">${rosetteSvg()}</div>
      <div class="loader-glow" aria-hidden="true"></div>
      ${logoSvg({ id: 'll', cls: 'loader-logo', animated: true })}
      <div class="loader-text" aria-hidden="true">
        <p class="loader-names">${esc(config.bride.name)} <i>&amp;</i> ${esc(config.groom.name)}</p>
        <p class="loader-date">${esc(when(config.introDate || mainEvent(variant).start).dots)}</p>
      </div>
      <div class="loader-line"><span></span></div>
    </div>
  </div>`;

function invitationHtml() {
  // Local dev/preview: serve /reception like Vercel's cleanUrls does (no trailing slash needed).
  const rewrite = (req, _res, next) => {
    if (/^\/reception(\?|$)/.test(req.url)) req.url = req.url.replace('/reception', '/reception/');
    next();
  };
  return {
    name: 'invitation-html',
    configureServer: (server) => void server.middlewares.use(rewrite),
    configurePreviewServer: (server) => void server.middlewares.use(rewrite),
    transformIndexHtml(html, ctx) {
      const variant = /reception[\\/]index\.html$/.test(ctx.filename) ? 'reception' : 'full';
      return html.replace('<!--meta-->', meta(variant)).replace('<!--loader-->', loader(variant)).replace('<!--noscript-->', noscript(variant));
    },
  };
}

// Production build: preload the fonts the intro and the first page need, and the photo the pages are set in (their
// hashed names are only known here). The photo downloads while the intro plays.
function preloadAssets() {
  const families = ['great-vibes', 'mea-culpa', 'marcellus', 'eb-garamond', 'eb-garamond-italic'];
  return {
    name: 'preload-assets',
    transformIndexHtml: {
      order: 'post',
      handler(html, ctx) {
        if (!ctx.bundle) return html;
        const names = Object.keys(ctx.bundle);
        const fonts = names.filter((name) =>
          families.some((fam) => name.startsWith(`assets/${fam}-latin-`) && !name.startsWith(`assets/${fam}-latin-ext-`) && name.endsWith('.woff2')),
        );
        const photo = names.find((name) => /^assets\/arch-[\w-]+\.webp$/.test(name));
        const links = [
          ...fonts.map((name) => `<link rel="preload" href="/${name}" as="font" type="font/woff2" crossorigin />`),
          ...(photo ? [`<link rel="preload" href="/${photo}" as="image" type="image/webp" />`] : []),
        ].join('\n    ');
        return html.replace('</title>', `</title>\n    ${links}`);
      },
    },
  };
}

export default defineConfig({
  appType: 'mpa',
  plugins: [invitationHtml(), preloadAssets()],
  build: {
    target: 'es2020',
    rolldownOptions: {
      input: {
        main: file('./index.html'),
        reception: file('./reception/index.html'),
      },
    },
  },
});
