import { config } from './config.js';
import { DEFS, icon } from './lib/art.js';
import { $, $$, el, esc } from './lib/dom.js';
import { E, finished, play, reducedMotion as reduced, wait } from './lib/anim.js';
import { Music } from './lib/audio.js';
import { Particles } from './lib/particles.js';
import { sparkBurst } from './lib/fx.js';
import { loadAssets, logoToClasp } from './scenes/loader.js';
import { createEnvelope } from './scenes/envelope.js';
import { createDeck } from './deck/deck.js';
import { decoratePages, fitText, pageList, revealPage, sceneReady, setupPages } from './pages/pages.js';

const variant =
  document.documentElement.dataset.variant === 'reception' || /^\/reception\/?$/.test(window.location.pathname) ? 'reception' : 'full';
const replayed = sessionStorage.getItem('mf-replay') === '1';
sessionStorage.removeItem('mf-replay');
if (replayed) $('#loader')?.classList.add('quick');
// the room's photo downloads while the intro plays
sceneReady();

document.body.insertAdjacentHTML('afterbegin', DEFS);

const pages = pageList(variant);
const couple = `${config.bride.name} and ${config.groom.name}`;
document.body.appendChild(
  el(`<div id="app">
  <div id="backdrop" aria-hidden="true"></div>
  <main id="deck" aria-roledescription="carousel" aria-label="${esc(`Wedding invitation of ${couple}`)}">
    ${pages
      .map(
        (p, i) => `<section class="page is-deferred" data-page="${p.id}" aria-roledescription="slide" aria-label="${i + 1} of ${pages.length}: ${esc(p.label)}">
      ${p.html}<div class="shade" aria-hidden="true"></div></section>`,
      )
      .join('')}
  </main>
  <div id="tapfx" aria-hidden="true"></div>
  <nav class="deck-nav" aria-label="Invitation pages">
    <button class="nav-btn nav-prev" type="button" aria-label="Previous page">${icon.chevron}</button>
    <div class="dots">${pages.map((p, i) => `<button class="dot" type="button" aria-label="Page ${i + 1}: ${esc(p.label)}"></button>`).join('')}</div>
    <button class="nav-btn nav-next" type="button" aria-label="Next page">${icon.chevron}</button>
  </nav>
  <button id="music" type="button" aria-label="Mute music" aria-pressed="false" hidden><span class="eq" aria-hidden="true"><i></i><i></i><i></i><i></i></span></button>
  <div id="intro"><section class="scene scene--env" aria-hidden="true"></section></div>
  <canvas id="petals" aria-hidden="true"></canvas>
  <div id="fade" aria-hidden="true"></div>
  <div id="rotate" aria-hidden="true"><p>Please turn your phone upright</p></div>
</div>`),
);

const deckEl = $('#deck');
const pageEls = $$('.page', deckEl);
const nav = $('.deck-nav');
const dots = $$('.dot', nav);
const prevBtn = $('.nav-prev', nav);
const nextBtn = $('.nav-next', nav);
const musicBtn = $('#music');

const particles = new Particles($('#petals'), { reduced });
const music = new Music(config.music);
music.onChange((m) => {
  musicBtn.classList.toggle('is-playing', m.playing);
  musicBtn.setAttribute('aria-pressed', String(!m.playing));
  musicBtn.setAttribute('aria-label', m.playing ? 'Mute music' : 'Play music');
  if (!m.available) musicBtn.hidden = true;
});
musicBtn.addEventListener('click', () => {
  // the press that just started the song must not also mute it
  if (performance.now() - musicStartedAt > 500) music.toggle();
});

function replay() {
  play($('#fade'), [{ opacity: 0 }, { opacity: 1 }], { duration: 850, easing: E.inOutSoft }).finished.then(() => {
    sessionStorage.setItem('mf-replay', '1');
    window.location.reload();
  });
}

decoratePages(deckEl, { reduced });
const hooks = setupPages(deckEl, { variant, particles, reduced, onReplay: replay });
let interacted = false;

function onPage(i) {
  dots.forEach((d, k) => d.setAttribute('aria-current', k === i ? 'true' : 'false'));
  prevBtn.disabled = i === 0;
  nextBtn.disabled = i === pages.length - 1;
  for (const [id, h] of Object.entries(hooks)) (pages[i].id === id ? h.enter : h.leave)?.();
  if (i > 0) {
    interacted = true;
    document.body.classList.add('has-turned');
  }
}

const deck = createDeck(deckEl, pageEls, {
  reduced,
  onTurnStart: (i) => revealPage(pageEls[i], { reduced }),
  onChange: onPage,
});
onPage(0);
prevBtn.addEventListener('click', () => deck.prev());
nextBtn.addEventListener('click', () => deck.next());
dots.forEach((d, i) => d.addEventListener('click', () => deck.go(i)));

// A tap anywhere on a page leaves a small spray of glints and a puff of golden magic.
const tapfx = $('#tapfx');
let press = null;
deckEl.addEventListener('pointerdown', (e) => (press = { x: e.clientX, y: e.clientY, t: e.timeStamp }));
deckEl.addEventListener('pointerup', (e) => {
  const p = press;
  press = null;
  if (!p || reduced || Math.hypot(e.clientX - p.x, e.clientY - p.y) > 10 || e.timeStamp - p.t > 600) return;
  sparkBurst(tapfx, (e.clientX / innerWidth) * 100, (e.clientY / innerHeight) * 100, { count: 9, reach: [0.025, 0.08], size: [7, 13], pearl: 0.5 });
  particles.swirl({ x: e.clientX, y: e.clientY, count: 6, radius: 60, turns: 0.6, duration: [0.9, 1.4] });
});

const envelope = createEnvelope($('.scene--env'), {
  reduced,
  particles,
  hint: config.text.tapHint,
  words: [config.bride.name, config.groom.name],
});

// Browsers only allow sound after a touch, so the song starts with the guest's tap on the envelope.
let musicStartedAt = 0;
function startMusic() {
  if (music.started || !music.available) return;
  music.start();
  musicStartedAt = performance.now();
  if (musicBtn.hidden) {
    musicBtn.hidden = false;
    requestAnimationFrame(() => musicBtn.classList.add('is-visible'));
  }
}
['pointerup', 'touchend', 'keydown'].forEach((type) => window.addEventListener(type, startMusic, { passive: true }));

async function invitePeeks() {
  deckEl.addEventListener('pointerdown', () => (interacted = true), { once: true });
  await wait(3200);
  while (!interacted && deck.index === 0) {
    await deck.peek();
    await wait(5200);
  }
}

const cardSize = () => `${pageEls[0].offsetWidth}x${pageEls[0].offsetHeight}`;
let fittedSize = '';
let fitRun = 0;

// Sizes the pages' text one page per frame, so the work never stalls an animation; a newer run replaces an older one.
async function fitPages() {
  const run = ++fitRun;
  for (const page of pageEls) {
    if (run !== fitRun) return;
    page.classList.remove('is-deferred');
    fitText(page);
    await Promise.race([new Promise(requestAnimationFrame), wait(100)]);
  }
}

// lays the pages out for the card's current size (also the first time, once the intro has loaded the fonts)
function refit() {
  fittedSize = cardSize();
  decoratePages(deckEl, { reduced });
  return fitPages();
}

async function run() {
  await loadAssets({ music, quick: replayed, reduced });
  await refit();
  // the photo has been downloading since the start; never wait long for it
  await Promise.race([sceneReady(), wait(2500)]);
  // refit when the card's size really changes, with or without a window "resize" event
  let fitTimer;
  new ResizeObserver(() => {
    if (cardSize() === fittedSize) return;
    clearTimeout(fitTimer);
    fitTimer = setTimeout(refit, 150);
  }).observe(pageEls[0]);
  document.fonts?.addEventListener('loadingdone', fitPages);
  particles.setCount(reduced ? 3 : 7);
  particles.setMotes(reduced ? 2 : 10);
  particles.start();

  // the pages wait hidden until the envelope covers them
  deckEl.style.opacity = '0';
  await logoToClasp({ reduced, envelope });
  envelope.showTitle();
  deckEl.style.opacity = '';
  await envelope.waitForTap(startMusic);

  document.body.classList.remove('intro-playing');
  particles.setCount(reduced ? 4 : 14);
  particles.setMotes(reduced ? 2 : 7);
  await envelope.open(() => {
    revealPage(pageEls[0], { reduced, delay: 450 });
    if (!reduced) play(pageEls[0], [{ transform: 'scale(1.07)' }, { transform: 'none' }], { duration: 2400, easing: E.out, fill: 'none' });
  });
  $('#intro').remove();
  deck.unlock();
  nav.classList.add('is-visible');
  invitePeeks();
}

run().catch(async (err) => {
  // Never leave a guest stuck on the intro: drop straight to the pages.
  console.error(err);
  $('#loader')?.remove();
  $('#intro')?.remove();
  document.body.classList.remove('intro-playing');
  deckEl.style.opacity = '';
  refit();
  revealPage(pageEls[0], { reduced: true });
  deck.unlock();
  nav.classList.add('is-visible');
  await finished(play(deckEl, [{ opacity: 0 }, { opacity: 1 }], { duration: 400, fill: 'none' }));
});
