// Scene 1: the ivory silk envelope. Its doors slide in from both sides and close around the logo, which settles on
// the knot of the satin bow like a brooch. While it waits, warm golden magic plays around the bow: a soft glow
// breathing behind it, glints twinkling, a sheen along the satin. The guest's tap: the brooch flares, a flash runs
// along the ribbon and a whirl of motes spins away, the brooch dissolves into gold light, the knot comes undone, the
// bow slips loose and the ribbon slides off both sides, light seeps through the seam and the doors swing open.
import { envelopeMarkup } from '../lib/envelope-art.js';
import { $, $$, esc } from '../lib/dom.js';
import { E, finished, play, vibrate, wait } from '../lib/anim.js';
import { sparkBurst, twinkles } from '../lib/fx.js';

const DRIFT = 'cubic-bezier(.35,0,.65,1)';
const SPEED_UP = 'cubic-bezier(.5,0,.86,.32)';

export function createEnvelope(root, { reduced, particles, hint, words }) {
  root.innerHTML = `
    <div class="env is-apart">
      <div class="env-liner"></div>
      <div class="env-glow"></div>
      <div class="env-doors"></div>
      <div class="env-seam"></div>
      <div class="env-clasp-slot"></div>
      <div class="env-magic">
        <div class="env-aura"></div>
        <div class="env-wave"></div>
      </div>
      <div class="env-twinkles"></div>
      <p class="env-hint" aria-hidden="true"><span>${esc(hint)}</span></p>
    </div>
    <button class="env-tap" type="button" aria-label="Open the invitation" hidden></button>`;
  const env = $('.env', root);
  const hintEl = $('.env-hint', root);
  const magic = $('.env-magic', root);
  let L;
  let built = '';

  // both names share one size: the largest at which the longer one still fits its door
  function fitWords() {
    if (!L) return;
    const els = $$('.door-word', root);
    const fs = L.W * 0.135;
    els.forEach((p) => (p.style.fontSize = `${fs}px`));
    const k = Math.min(1, ...els.map((p) => p.clientWidth / ($('span', p).offsetWidth || 1)));
    els.forEach((p) => (p.style.fontSize = `${(fs * k * 0.98).toFixed(2)}px`));
  }

  function build() {
    const W = env.offsetWidth;
    const H = env.offsetHeight;
    if (!W || !H) return;
    built = `${W}x${H}`;
    const m = envelopeMarkup(W, H, words);
    L = m.layout;
    $('.env-doors', root).innerHTML = m.doors;
    $('.env-clasp-slot', root).innerHTML = m.clasp;
    magic.style.cssText = `left:${L.cx}px;top:${L.cy}px;--R:${L.Rs.toFixed(1)}px`;
    hintEl.style.top = `${L.hintY.toFixed(1)}px`;
    fitWords();
    const tw = $('.env-twinkles', root);
    tw.innerHTML = '';
    if (!reduced) {
      // glints play around the bow, and here and there over the silk
      const bowTop = ((L.cy - 20 * L.u) / H) * 100;
      const bowBottom = ((L.cy + 32 * L.u) / H) * 100;
      twinkles(tw, 7, { x: [14, 86], y: [bowTop, bowBottom], size: [6, 12], pearl: 0.35 });
      twinkles(tw, 4, { x: [12, 88], y: [14, 32], size: [6, 11], pearl: 0.4 });
      twinkles(tw, 3, { x: [12, 88], y: [80, 92], size: [6, 11], pearl: 0.4 });
    }
  }
  build();
  let opening = false;
  // The doors are drawn for the card's exact size, so redraw whenever that size changes - also when no window
  // "resize" event comes (in-app browsers that settle their viewport after the page has started).
  const sizeWatch = new ResizeObserver(() => !opening && `${env.offsetWidth}x${env.offsetHeight}` !== built && build());
  sizeWatch.observe(env);
  const part = (c) => $(`.${c}`, root);

  return {
    // where the clasp sits on screen (the intro's logo flies there)
    claspRect: () => part('env-clasp').getBoundingClientRect(),

    // the doors slide in from both sides and meet at the seam; the clasp appears when `land` is called
    async slideIn(duration) {
      if (reduced) {
        env.classList.remove('is-apart');
        return;
      }
      env.classList.add('is-sliding');
      env.classList.remove('is-apart');
      const ease = 'cubic-bezier(.3,.1,.18,1)';
      const runs = $$('.door', root).map((door, k) =>
        play(door, [{ transform: `translateX(${k ? 101 : -101}%)` }, { transform: 'translateX(0)' }], { duration, easing: ease, fill: 'none' }),
      );
      await Promise.all(runs.map(finished));
    },

    // the logo has landed: the brooch takes over, the bow settles and the doors give off a small bounce of light
    land() {
      env.classList.remove('is-sliding');
      if (reduced) return;
      const clasp = part('env-clasp');
      play(clasp, [{ transform: 'scale(1.07)' }, { transform: 'scale(.98)', offset: 0.5 }, { transform: 'none' }], { duration: 520, easing: 'ease-out', fill: 'none' });
      $$('.door-bow', root).forEach((bow) =>
        play(bow, [{ transform: 'scale(.9)' }, { transform: 'scale(1.04)', offset: 0.55 }, { transform: 'none' }], { duration: 700, easing: 'ease-out', fill: 'none' }),
      );
      sparkBurst(env, (L.cx / L.W) * 100, (L.cy / L.H) * 100, { count: 14, reach: [0.12, 0.3], size: [7, 13], pearl: 0.4 });
      sparkBurst(env, 50, 30, { count: 8, reach: [0.02, 0.2], size: [6, 11], pearl: 0.3 });
    },

    // the names write in once the doors have closed (fonts are loaded by then, so they are measured exactly)
    showTitle() {
      fitWords();
      env.classList.add('has-title');
    },

    // anywhere on the screen opens it; onTap runs inside the tap itself, so phones allow the song to start
    waitForTap(onTap) {
      const btn = $('.env-tap', root);
      root.removeAttribute('aria-hidden');
      btn.hidden = false;
      env.classList.add('is-waiting');
      const show = setTimeout(() => hintEl.classList.add('is-on'), 600);
      return new Promise((resolve) => {
        btn.addEventListener(
          'click',
          () => {
            onTap();
            clearTimeout(show);
            btn.remove();
            root.setAttribute('aria-hidden', 'true');
            resolve();
          },
          { once: true },
        );
      });
    },

    async open(onReveal) {
      opening = true;
      sizeWatch.disconnect();
      env.classList.remove('is-waiting');
      hintEl.classList.remove('is-on');
      if (reduced) {
        onReveal();
        await finished(play(root, [{ opacity: 1 }, { opacity: 0 }], { duration: 700 }));
        return;
      }
      const clasp = part('env-clasp');
      const sx = (L.cx / L.W) * 100;
      const sy = (L.cy / L.H) * 100;
      const r = env.getBoundingClientRect();
      const px = r.left + L.cx * (r.width / L.W);
      const py = r.top + L.cy * (r.height / L.H);

      // 1. the brooch flares with light: a flash runs along the ribbon, glints and motes whirl away
      vibrate(30);
      play(clasp, [{ transform: 'scale(1)' }, { transform: 'scale(.94)', offset: 0.4 }, { transform: 'scale(1.06)' }], { duration: 380, easing: 'cubic-bezier(.3,.7,.4,1)' });
      play(part('env-aura'), [{ opacity: 0.85, transform: 'scale(1)' }, { opacity: 1, transform: 'scale(1.3)', offset: 0.35 }, { opacity: 0, transform: 'scale(1.7)' }], {
        duration: 1300,
        easing: E.out,
      });
      play(part('env-wave'), [{ opacity: 0.95, transform: 'scaleX(.35)' }, { opacity: 0, transform: 'scaleX(1.8)' }], { duration: 1100, easing: 'cubic-bezier(.2,.7,.3,1)' });
      sparkBurst(env, sx, sy, { count: 18, reach: [0.14, 0.36], size: [8, 15], pearl: 0.6, spin: 0.9 });
      particles?.swirl({ x: px, y: py, count: 44, radius: 190, turns: 1.1 });
      play(hintEl, [{ opacity: 1 }, { opacity: 0 }], { duration: 300 });
      await wait(340);

      // 2. the brooch dissolves into gold light and the knot comes undone
      play(clasp, [
        { opacity: 1, transform: 'scale(1.06)', filter: 'drop-shadow(0 6px 8px rgba(70,45,25,.38)) brightness(1)' },
        { opacity: 1, transform: 'scale(1.16)', filter: 'drop-shadow(0 0 14px rgba(255,236,170,.9)) brightness(1.5)', offset: 0.4 },
        { opacity: 0, transform: 'scale(1.34)', filter: 'drop-shadow(0 0 24px rgba(255,236,170,0)) brightness(2)' },
      ], { duration: 680, easing: 'cubic-bezier(.4,0,.6,1)' });
      play(part('env-knot'), [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'scale(.4, .8)' }], { duration: 520, delay: 260, easing: E.in, fill: 'forwards' });
      setTimeout(() => {
        sparkBurst(env, sx, sy, { count: 22, reach: [0.08, 0.3], size: [8, 16], pearl: 0.35, spin: 0.5 });
        particles?.burst({ x: px, y: py, angle: -90, spread: 300, count: 18, speed: [180, 420] });
      }, 260);
      await wait(380);

      // 3. the bow slips loose and the ribbon slides off both sides: a slow drift, then fast
      const rd = 1250;
      $$('.door-ribbon', root).forEach((rb, k) => {
        const dir = k === 0 ? -1 : 1;
        play(rb, [
          { transform: 'translateX(0)', easing: DRIFT },
          { transform: `translateX(${dir * 5}%)`, offset: 0.34, easing: SPEED_UP },
          { transform: `translateX(${dir * 115}%)` },
        ], { duration: rd });
      });
      $$('.door-bow', root).forEach((bow, k) => {
        const dir = k === 0 ? -1 : 1;
        play(bow, [
          { transform: 'none', opacity: 1, easing: DRIFT },
          { transform: `translateX(${dir * 7}%) rotate(${dir * 5}deg)`, offset: 0.3, easing: SPEED_UP },
          { transform: `translateX(${dir * 125}%) rotate(${dir * 18}deg) scale(.85)`, opacity: 0 },
        ], { duration: rd, fill: 'forwards' });
      });
      await wait(rd * 0.6);

      // 4. light seeps through the seam, the doors unlatch, creep, then swing wide; light pours out
      const seam = part('env-seam');
      play(seam, [{ opacity: 0, transform: 'scaleY(.15)' }, { opacity: 1, transform: 'scaleY(1)' }], { duration: 380, easing: E.out });
      await wait(220);
      const dd = 1800;
      $$('.door', root).forEach((door, k) => {
        const dir = k === 0 ? -1 : 1;
        play(door, [
          { transform: 'rotateY(0deg)', easing: 'cubic-bezier(.2,.8,.3,1)' },
          { transform: `rotateY(${dir * 7}deg)`, offset: 0.1, easing: 'linear' },
          { transform: `rotateY(${dir * 12}deg)`, offset: 0.24, easing: 'cubic-bezier(.45,0,.75,.55)' },
          { transform: `rotateY(${dir * 108}deg)` },
        ], { duration: dd });
        play(door, [{ opacity: 1 }, { opacity: 1, offset: 0.84 }, { opacity: 0 }], { duration: dd });
        play($('.door-shade', door), [{ opacity: 0 }, { opacity: 0.12, offset: 0.24 }, { opacity: 0.65 }], { duration: dd, easing: 'ease-in' });
      });
      play(seam, [
        { opacity: 1, transform: 'scaleX(1)' },
        { opacity: 0.9, transform: 'scaleX(4)', offset: 0.3 },
        { opacity: 0, transform: 'scaleX(26)' },
      ], { duration: dd * 0.6, easing: 'ease-in' });
      play(part('env-glow'), [{ opacity: 0, transform: 'scale(.5)' }, { opacity: 1, transform: 'scale(1.15)', offset: 0.45 }, { opacity: 0, transform: 'scale(1.6)' }], {
        duration: dd,
        delay: 150,
        easing: E.outSoft,
      });
      play(part('env-liner'), [{ opacity: 1 }, { opacity: 1, offset: 0.25 }, { opacity: 0 }], { duration: dd * 0.62, easing: 'linear' });
      play(part('env-twinkles'), [{ opacity: 1 }, { opacity: 0 }], { duration: 500 });
      setTimeout(() => {
        onReveal();
        particles?.burst({ x: px, y: py, angle: 180, spread: 70, count: 22, speed: [300, 620] });
        particles?.burst({ x: px, y: py, angle: 0, spread: 70, count: 22, speed: [300, 620] });
        particles?.burst({ x: px, y: py - r.height * 0.16, angle: -90, spread: 46, count: 14, speed: [380, 720] });
        particles?.swirl({ x: px, y: py - r.height * 0.05, count: 30, radius: 260, turns: 0.6, duration: [1.6, 2.8] });
      }, dd * 0.3);
      await wait(dd + 80);
    },
  };
}
