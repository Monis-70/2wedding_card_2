// Invitation pages (vertical swipe deck), each set in the same room: a champagne wall with a gold arch, cream
// blossoms and a chandelier (scene.js), with warm light playing over it. Cocoa and gold lettering, the couple's names
// in maroon, mauve accents, all real HTML text, fitted inside the arch and clear of the blossoms on every screen size.
import { config } from '../config.js';
import { divider, icon, lantern, starDivider } from '../lib/art.js';
import { logoSvg } from '../lib/logo.js';
import { sceneMarkup, sceneReady, sceneRows } from '../lib/scene.js';
import { createCountdown } from '../lib/countdown.js';
import { createScratch } from '../lib/scratch.js';
import { $, $$, dateLineHtml, dateParts, esc, mapsUrl, ordinals } from '../lib/dom.js';
import { E, play, rand, spring, vibrate } from '../lib/anim.js';
import { sparkBurst } from '../lib/fx.js';

const T = config.text;
const INV = config.invitation;
const bride = esc(config.bride.name);
const groom = esc(config.groom.name);

const frame = () => sceneMarkup();
const orn = (cls = '') => `<div class="orn ${cls}" data-r>${divider}</div>`;
const starOrn = (cls = '') => `<div class="orn orn--star ${cls}" data-r>${starDivider}</div>`;

function namesPage() {
  return `
  <div class="sheet sheet--names" data-reserve="27">
    ${frame()}
    <div class="content content--names">
      <p class="bismillah" lang="ar" dir="rtl" data-r><span class="foil-gold">&#xFDFD;</span></p>
      <p class="meaning" data-r>${esc(INV.bismillahMeaning)}</p>
      ${starOrn('orn--sm')}
      <p class="dua" data-r>${esc(INV.dua)}</p>
      ${orn('orn--sm')}
      <p class="hosts" data-r>${esc(INV.hosts)}</p>
      <p class="hosts-line" data-r>${esc(INV.hostsLine)}</p>
      <h1 class="name" data-w><span class="foil-maroon shimmer">${bride}</span></h1>
      <p class="joiner" data-r><span>${esc(INV.joiner)}</span></p>
      <p class="name" data-w><span class="foil-maroon shimmer">${groom}</span></p>
      <p class="groom-parents" data-r>(${INV.groomParentsLead ? `${esc(INV.groomParentsLead)} ` : ''}<span class="parents">${esc(INV.groomParents)}</span>)</p>
    </div>
    <p class="swipe-hint" data-r aria-hidden="true">
      <span class="swipe-chev">${icon.chevron}${icon.chevron}</span>
      <span>${esc(T.swipeHint)}</span>
    </p>
  </div>`;
}

function datePage(event) {
  const p = dateParts(event.start);
  return `
  <div class="sheet sheet--date">
    ${frame()}
    <div class="date-glow" aria-hidden="true"></div>
    <div class="content">
      <p class="script-title script-title--md date-title" data-w>
        <span class="t-before"><span class="foil-mauve">${esc(T.revealTitle)}</span></span>
        <span class="t-after" aria-hidden="true"><span class="foil-gold-dark">${esc(T.revealedTitle)}</span></span>
      </p>
      ${starOrn()}
      <div class="date-card" data-r data-noswipe tabindex="0" role="button" aria-label="${esc(T.revealTitle)}">
        <span class="date-face">
          <span class="d-cal">${icon.calendar}</span>
          <span class="d-weekday">${esc(p.weekday)},</span>
          <span class="d-date">${dateLineHtml(p)}</span>
          ${event.hijri ? `<span class="d-hijri">${ordinals(event.hijri)}</span>` : ''}
        </span>
        <span class="scratch-hand" aria-hidden="true">${icon.hand}</span>
      </div>
      <div class="countdown-block" data-r>
        <p class="cd-title">${esc(T.countdownTitle)}</p>
        <div class="countdown" role="timer" aria-live="off"></div>
      </div>
    </div>
  </div>`;
}

// an address line never breaks between initials ("B. N.") or between the town and its PIN code
const keepTogether = (s) => esc(s).replace(/\b([A-Z])\. (?=[A-Z]\.)/g, '$1.&nbsp;').replace(/ - /g, '&nbsp;-&nbsp;');

function eventPage(event, kind, blessed = false) {
  const p = dateParts(event.start);
  const url = mapsUrl(event);
  const reception = kind === 'reception';
  // the main event of the invitation carries "Insha Allah" above its title, written like the Nikah's
  const eyebrow = event.eyebrow || (blessed ? T.blessing : '');
  return `
  <div class="sheet sheet--event sheet--${kind}" data-kmax="1.1">
    ${frame()}
    ${reception ? '<div class="bokeh" aria-hidden="true"></div>' : ''}
    <div class="content content--event">
      ${reception ? `<button class="event-art event-art--lantern" type="button" data-r aria-label="Light the lantern">${lantern}<span class="art-glow" aria-hidden="true"></span></button>` : ''}
      ${eyebrow ? `<p class="eyebrow" data-r>${esc(eyebrow)}</p>` : ''}
      <h2 class="script-title script-title--xl" data-w><span class="foil-mauve">${esc(event.title)}</span></h2>
      ${event.subtitle ? `<p class="event-sub" data-r>${esc(event.subtitle)}</p>` : ''}
      ${starOrn()}
      <ul class="details">
        <li data-r>${icon.calendar}<span class="det det--date"><em>${esc(event.dayText)}</em><strong>${dateLineHtml(p)}</strong>${event.hijri ? `<em>${ordinals(event.hijri)}</em>` : ''}</span></li>
        <li data-r>${icon.clock}<span class="det"><em>${esc(event.timeText)}</em></span></li>
        <li class="det-li--venue" data-r>${icon.pin}<strong class="det det-venue">${esc(event.venuePrefix)} <span class="nb">${esc(event.venue)}</span>${event.venueNote ? ` <span class="det-note">${esc(event.venueNote)}</span>` : ''}</strong><span class="det det-addr">${[].concat(event.address).map((a) => `<span>${keepTogether(a)}</span>`).join('')}</span></li>
      </ul>
      ${url ? `<a class="map-btn" data-r href="${esc(url)}" target="_blank" rel="noopener" aria-label="Open the ${esc(event.title)} venue in Google Maps">${icon.pin}<span>Open in Maps</span></a>` : ''}
    </div>
  </div>`;
}

function closingPage() {
  const CL = config.closing;
  return `
  <div class="sheet sheet--closing">
    ${frame()}
    <div class="closing-rays" aria-hidden="true"></div>
    <div class="bokeh" aria-hidden="true"></div>
    <div class="content">
      <div class="closing-logo" data-r>${logoSvg({ id: 'cl', animated: true, tone: 'maroon' })}</div>
      <p class="script-title script-title--md closing-kicker" data-w><span class="foil-mauve-deep">${esc(CL.kicker)}</span></p>
      <p class="closing-text" data-r>${esc(CL.text)}</p>
      ${starOrn()}
      <p class="closing-family" data-w><span class="foil-maroon">${esc(CL.family)}</span></p>
      <p class="gift-note" data-r>${icon.gift}<span>${esc(CL.note)}</span></p>
      <button class="replay" type="button" data-r>${icon.replay}<span>Watch again</span></button>
    </div>
  </div>`;
}

export function pageList(variant) {
  const pages = [
    { id: 'names', label: 'Invitation', html: namesPage() },
    { id: 'date', label: 'Save the date', html: datePage(variant === 'reception' ? config.reception : config.nikah) },
  ];
  if (variant !== 'reception') pages.push({ id: 'nikah', label: 'Nikah', html: eventPage(config.nikah, 'nikah') });
  pages.push({ id: 'reception', label: 'Reception', html: eventPage(config.reception, 'reception', variant === 'reception') });
  pages.push({ id: 'closing', label: 'With love', html: closingPage() });
  return pages;
}

/* ---------- layout on the photo ---------- */

let layout = null;

// The text column for the current card size, per page. It starts where a centred line of 40% of the card fits under
// the crown (short lines such as the Bismillah may rise into the arch's shoulders), ends where the blossoms close in at
// the bottom or the navigation begins, and is as wide as the narrowest row of the arch's straight part allows - so the
// lines never have to shrink to clear the flowers, they only wrap.
const floors = new WeakMap();

function placeText(root) {
  const { W, H, rows, pad } = layout;
  const cx = W / 2;
  const n = rows.l.length;
  const cw = (y) => Math.max(0, 2 * Math.min(cx - rows.l[y], rows.r[y] - cx));
  let top = 0;
  while (top < n - 1 && cw(top) < W * 0.4) top++;
  let widest = 0;
  for (let y = top; y < n; y++) widest = Math.max(widest, cw(y));
  let full = top;
  while (full < n - 1 && cw(full) < widest * 0.97) full++;
  let end = full;
  while (end < n - 1 && cw(end + 1) >= W * 0.5) end++;
  $$('.sheet', root).forEach((sheet) => {
    const floor = Math.min(end, Math.round(H - ((parseFloat(sheet.dataset.reserve) || 21) * W) / 100));
    let col = widest;
    for (let y = full; y <= floor; y++) col = Math.min(col, cw(y));
    floors.set(sheet, floor);
    sheet.style.setProperty('--ct', `${top}px`);
    sheet.style.setProperty('--cb', `${H - floor}px`);
    sheet.style.setProperty('--cs', `${Math.ceil((W - col + pad) / 2)}px`);
  });
}

// Lays the pages out for the current card size. Resolves when the photo is ready to show.
export function decoratePages(root) {
  const sheets = $$('.sheet', root);
  const W = sheets[0]?.offsetWidth;
  const H = sheets[0]?.offsetHeight;
  if (W && H && !(layout && layout.W === W && layout.H === H)) {
    layout = { W, H, rows: sceneRows(W, H), pad: W * 0.03 };
    placeText(root);
  }
  return sceneReady();
}

export { sceneReady };
/* ---------- text fitting ---------- */

const WHOLE = '.orn, .joiner, .countdown-block, .map-btn, .event-art, .closing-logo, .replay, .gift-note';
// text inside these must also stay inside their padding
const CARDS = '.date-card, .details';

// The boxes a page's text occupies: whole ornaments and buttons, and every line of text (with the inner edges of the
// card it sits on, if any).
function lineRects(node) {
  if (node.matches(WHOLE)) return [{ r: node.getBoundingClientRect() }];
  const out = node.matches('.date-card') ? [{ r: node.getBoundingClientRect() }] : [];
  if (node.matches('.details li')) out.push({ r: $('svg', node).getBoundingClientRect() });
  const card = node.closest(CARDS);
  let box = null;
  if (card) {
    const cr = card.getBoundingClientRect();
    const cs = getComputedStyle(card);
    box = [cr.left + parseFloat(cs.paddingLeft) - 1, cr.right - parseFloat(cs.paddingRight) + 1];
  }
  const walk = document.createTreeWalker(node, NodeFilter.SHOW_TEXT);
  const range = document.createRange();
  while (walk.nextNode()) {
    if (!walk.currentNode.data.trim()) continue;
    range.selectNodeContents(walk.currentNode);
    for (const r of range.getClientRects()) out.push({ r, box });
  }
  return out;
}

function leaves(content) {
  return [...content.children].flatMap((n) => (n.matches('.details') ? [...n.children] : [n]));
}

// Sizes every page's text as large as its column allows (CSS --k): the lines must stay inside the arch, clear of the
// blossoms and above the navigation. The text block may slide up or down a little to find room.
const K_MAX = 1.25;
const K_MIN = 0.55;

export function fitText(root) {
  if (!layout) return;
  const { W, H, rows, pad } = layout;
  const n = rows.l.length;
  // free [left, right] over the card rows t..b, less the text margin
  const free = (t, b) => {
    let left = 0;
    let right = W;
    for (let y = Math.max(0, t); y <= Math.min(n - 1, b); y++) {
      left = Math.max(left, rows.l[y]);
      right = Math.min(right, rows.r[y]);
    }
    return [left + pad * 0.5, right - pad * 0.5];
  };
  $$('.sheet', root).forEach((sheet) => {
    const content = $('.content', sheet);
    const S = sheet.getBoundingClientRect();
    if (!S.width || !content) return;
    const sx = W / S.width;
    const sy = H / S.height;
    const floor = floors.get(sheet) ?? H;
    // the smallest vertical shift (card px) at which every line is clear at size k, or null
    const shiftAt = (k) => {
      content.style.setProperty('--k', k.toFixed(3));
      content.style.translate = '';
      const X = (x) => (x - S.left) * sx;
      const lines = leaves(content)
        .flatMap((node) => lineRects(node))
        .filter(({ r }) => r.width)
        .map(({ r, box }) => [Math.floor((r.top - S.top) * sy), Math.ceil((r.bottom - S.top) * sy), X(r.left), X(r.right), box && [X(box[0]), X(box[1])]]);
      // text running out of its card fails wherever the block sits
      if (lines.some(([, , l, r, box]) => box && (l < box[0] || r > box[1]))) return null;
      const clear = (dy) =>
        lines.every(([t, b, l, r]) => {
          if (b + dy > floor) return false;
          const [a, z] = free(t + dy, b + dy);
          return l >= a && r <= z;
        });
      for (let d = 0; d <= H * 0.12; d += 2) {
        if (clear(d)) return d;
        if (clear(-d)) return -d;
      }
      return null;
    };
    // the largest size that fits, by halving [K_MIN, K_MAX] (lines re-wrap as the size changes, so whether a size
    // fits is not strictly monotonic - but close enough for this to find a size that fits, within 0.022)
    let lo = null;
    let dy = null;
    let a = K_MIN;
    let b = parseFloat(sheet.dataset.kmax) || K_MAX;
    for (let i = 0; i < 5; i++) {
      const mid = (a + b) / 2;
      const d = shiftAt(mid);
      if (d === null) b = mid;
      else {
        lo = mid;
        dy = d;
        a = mid;
      }
    }
    if (lo === null) {
      lo = K_MIN;
      dy = shiftAt(K_MIN);
    }
    content.style.setProperty('--k', lo.toFixed(3));
    content.style.translate = dy ? `0 ${dy}px` : '';
    // the last page's rays of light spread from behind its logo, wherever the fit has put it
    const rays = $('.closing-rays', sheet);
    const logo = rays && $('.closing-logo', sheet);
    if (logo) {
      const r = logo.getBoundingClientRect();
      rays.style.top = `${(((r.top + r.height / 2 - S.top) / S.height) * 100).toFixed(2)}%`;
    }
  });
}

/* ---------- reveal choreography ---------- */

const WRITE = { duration: 1600, easing: 'cubic-bezier(.45,.05,.25,1)' };
const write = (node, delay) =>
  play(node, [{ clipPath: 'inset(-30% 104% -30% -14%)' }, { clipPath: 'inset(-30% -14% -30% -14%)' }], { ...WRITE, delay, fill: 'backwards' });

// The first time a page is shown, its content arrives in sequence: script lines are written in, the rest rises.
export function revealPage(page, { reduced, delay = 0 } = {}) {
  if (page.dataset.revealed) return;
  page.dataset.revealed = '1';
  page.classList.add('is-revealed');
  const pop = spring({ stiffness: 220, damping: 13 });
  $$('[data-r], [data-w]', page).forEach((node, i) => {
    const d = delay + 260 + i * 90;
    if (reduced) {
      play(node, [{ opacity: 0 }, { opacity: 1 }], { duration: 400, delay: d, fill: 'backwards' });
      return;
    }
    if (node.hasAttribute('data-w')) {
      write(node, d);
      return;
    }
    if (node.classList.contains('orn')) {
      play(node, [{ clipPath: 'inset(0 50% 0 50%)', opacity: 0.4 }, { clipPath: 'inset(0 0 0 0)', opacity: 1 }], { duration: 1100, delay: d, easing: E.out, fill: 'backwards' });
      return;
    }
    play(node, [{ opacity: 0, transform: 'translateY(18px)' }, { opacity: 1, transform: 'none' }], { duration: 1000, delay: d, easing: E.out, fill: 'backwards' });
    const svg = node.matches('li') && $('svg', node);
    if (svg) play(svg, [{ transform: 'scale(.3) rotate(-25deg)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: pop.duration, delay: d + 220, easing: pop.easing, fill: 'backwards' });
  });
}

export function setupPages(root, { variant, particles, reduced, onReplay }) {
  const hooks = {};

  // Date: scratch (or tap) the gold foil; the title turns into "Insha Allah", petals and golden magic burst
  const date = $('[data-page="date"]', root);
  if (date) {
    const event = variant === 'reception' ? config.reception : config.nikah;
    const cd = createCountdown($('.countdown', date), event.start, { doneText: T.countdownDone, label: `until the ${event.title}`, reduced });
    const card = $('.date-card', date);
    const face = $('.date-face', card);
    const title = $('.date-title', date);
    const before = $('.t-before', title);
    const after = $('.t-after', title);
    const scratch = createScratch(card, {
      reduced,
      label: T.scratchLabel,
      onStart: () => vibrate(15),
      onReveal: () => {
        // revealed, the card is plain text again: no longer a button, and swipes may start on it
        ['aria-label', 'role', 'tabindex', 'data-noswipe'].forEach((a) => card.removeAttribute(a));
        after.removeAttribute('aria-hidden');
        before.setAttribute('aria-hidden', 'true');
        vibrate(35);
        if (reduced) {
          play(before, [{ opacity: 1 }, { opacity: 0 }], { duration: 400 });
          play(after, [{ opacity: 0 }, { opacity: 1 }], { duration: 400 });
          return;
        }
        play(before, [{ opacity: 1, filter: 'blur(0)' }, { opacity: 0, filter: 'blur(4px)' }], { duration: 500, easing: E.in });
        after.style.opacity = '1';
        write(after, 300);
        play(face, [{ transform: 'scale(.96)' }, { transform: 'scale(1.03)', offset: 0.5 }, { transform: 'none' }], { duration: 900, easing: 'ease-out', fill: 'none' });
        play($('.date-glow', date), [{ opacity: 0, transform: 'scale(.7)' }, { opacity: 1, transform: 'scale(1.05)', offset: 0.45 }, { opacity: 0.55, transform: 'scale(1)' }], {
          duration: 2600,
          delay: 200,
          easing: E.outSoft,
        });
        const r = card.getBoundingClientRect();
        sparkBurst(card, 50, 50, { count: 18, reach: [0.25, 0.6], size: [8, 16], pearl: 0.5 });
        particles.swirl({ x: r.left + r.width / 2, y: r.top + r.height / 2, count: 26, radius: 150, turns: 0.9 });
        const y = r.top + r.height * 0.8;
        particles.burst({ x: -10, y: y + 60, angle: -58, spread: 40, count: 30 });
        particles.burst({ x: innerWidth + 10, y: y + 60, angle: -122, spread: 40, count: 30 });
      },
    });
    hooks.date = {
      enter: () => {
        cd.setActive(true);
        scratch.paint();
      },
      leave: () => cd.setActive(false),
    };
  }

  // Reception: the lantern answers a tap with a glow of light, glints and golden magic
  $$('.event-art', root).forEach((btn) =>
    btn.addEventListener('click', () => {
      vibrate(20);
      const svg = $('svg', btn);
      play(svg, [{ transform: 'none' }, { transform: 'translateY(-4%) scale(1.08)', offset: 0.3 }, { transform: 'scale(.98)', offset: 0.65 }, { transform: 'none' }], {
        duration: 900,
        easing: 'ease-out',
        fill: 'none',
      });
      play($('.art-glow', btn), [{ opacity: 0, transform: 'scale(.6)' }, { opacity: 1, transform: 'scale(1.2)', offset: 0.35 }, { opacity: 0, transform: 'scale(1.7)' }], {
        duration: 1300,
        easing: E.out,
      });
      sparkBurst(btn, 50, 45, { count: 16, reach: [0.3, 0.8], size: [7, 14], pearl: 0.5 });
      const r = btn.getBoundingClientRect();
      particles.swirl({ x: r.left + r.width / 2, y: r.top + r.height / 2, count: 18, radius: 110, turns: 0.8, duration: [1.1, 1.9] });
      particles.burst({ x: r.left + r.width / 2, y: r.top + r.height / 2, angle: -90, spread: 160, count: 12, speed: [260, 520] });
    }),
  );

  // Reception and last page: motes of warm gold light drifting up
  if (!reduced) {
    $$('.bokeh', root).forEach((bokeh) => {
      for (let k = 0; k < 14; k++) {
        const i = document.createElement('i');
        if (k % 3 === 2) i.className = 'gold';
        i.style.left = `${rand(10, 90).toFixed(1)}%`;
        i.style.setProperty('--s', `${rand(1.8, 4.4).toFixed(2)}cqw`);
        i.style.setProperty('--x', `${rand(-6, 6).toFixed(1)}cqw`);
        i.style.animationDuration = `${rand(9, 15).toFixed(1)}s`;
        i.style.animationDelay = `${(-rand(0, 15)).toFixed(1)}s`;
        bokeh.appendChild(i);
      }
    });
  }

  $('.replay', root)?.addEventListener('click', onReplay);
  return hooks;
}
