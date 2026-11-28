// Vertical page deck: swipe up and the next page glides up over the current one, which sinks back behind it (drifts up
// a little, shrinks and dims, like a card left on the table). Swipe down to bring the previous page back. Drag, flick,
// the arrow buttons, the dots, the mouse wheel and the keyboard all drive the same move. Finished moves run as Web
// Animations (on the compositor), so they stay smooth even while the page content is busy animating in.
import { clamp } from '../lib/anim.js';

const LIFT = 0.22; // how far the page underneath drifts up by the end of a move (share of the card height)
const SINK = 0.07; // how much it shrinks
const DIM = 0.36; // how dark it gets
const EASE_GO = 'cubic-bezier(.65,0,.25,1)';
const EASE_RELEASE = 'cubic-bezier(.22,.8,.3,1)';

export function createDeck(root, pages, { reduced, onChange, onTurnStart }) {
  let index = 0;
  let busy = false;
  let locked = true;
  let drag = null;
  let lastMoveEnd = 0;
  let peeking = null;
  let suppressClick = false;
  const shade = pages.map((p) => p.querySelector(':scope > .shade'));

  const cardH = () => pages[index].offsetHeight || innerHeight;
  // from the resting place to just below the screen, with the page's shadow out of sight too
  const travel = (h = cardH()) => (innerHeight + h) / 2 + h * 0.05 + 24;

  const upperT = (p, D) => `translate3d(0, ${((1 - p) * D).toFixed(2)}px, 0)`;
  const lowerT = (p, h) => `translate3d(0, ${(-p * LIFT * h).toFixed(2)}px, 0) scale(${(1 - SINK * p).toFixed(4)})`;

  // At rest the next page already waits, painted, just below the screen: a swipe starts without any repaint.
  function rest() {
    const D = travel();
    pages.forEach((pg, i) => {
      const cur = i === index;
      const parked = i === index + 1 && !reduced;
      pg.style.zIndex = cur ? '2' : parked ? '3' : '1';
      pg.style.visibility = cur || parked ? 'visible' : 'hidden';
      pg.style.transform = parked ? upperT(0, D) : '';
      pg.style.opacity = '';
      pg.inert = !cur;
      pg.setAttribute('aria-hidden', String(!cur));
      pg.classList.toggle('is-current', cur);
      pg.classList.toggle('is-parked', parked);
      pg.classList.remove('is-upper', 'is-moving');
      shade[i].style.opacity = '0';
    });
  }

  // a < b: b is the page on top (coming up, or going back down), a the one underneath
  function stage(a, b) {
    const A = pages[a];
    const B = pages[b];
    A.style.zIndex = '2';
    B.style.zIndex = '3';
    A.style.visibility = B.style.visibility = 'visible';
    A.classList.add('is-moving');
    B.classList.add('is-upper', 'is-moving');
  }

  // p = 0 shows a, p = 1 shows b (dims measured beforehand, so no layout is forced mid-gesture)
  function draw(a, b, p, D, h) {
    stage(a, b);
    pages[b].style.transform = upperT(p, D);
    pages[a].style.transform = lowerT(p, h);
    shade[a].style.opacity = (DIM * p).toFixed(3);
  }

  // the same move as Web Animations, from p0 to p1 (h, D: card height and travel, measured before anything changed)
  async function animate(a, b, p0, p1, duration, easing, h = cardH(), D = travel(h)) {
    stage(a, b);
    const opts = { duration, easing, fill: 'forwards' };
    const anims = [
      pages[b].animate([{ transform: upperT(p0, D) }, { transform: upperT(p1, D) }], opts),
      pages[a].animate([{ transform: lowerT(p0, h) }, { transform: lowerT(p1, h) }], opts),
      shade[a].animate([{ opacity: DIM * p0 }, { opacity: DIM * p1 }], opts),
    ];
    await Promise.all(anims.map((x) => x.finished.catch(() => {})));
    return anims;
  }

  async function crossfade(a, b, fwd) {
    stage(a, b);
    const an = pages[b].animate([{ opacity: fwd ? 0 : 1 }, { opacity: fwd ? 1 : 0 }], { duration: 450, easing: 'ease-in-out', fill: 'forwards' });
    await an.finished.catch(() => {});
    return [an];
  }

  // finish: final inline state first, then drop the animations (no flash between the two)
  function settleOn(i, anims) {
    index = i;
    rest();
    anims.forEach((x) => x.cancel());
  }

  function stopPeek() {
    if (!peeking) return;
    const p = peeking;
    peeking = null;
    p.forEach((x) => x.cancel());
    if (!busy) rest();
  }

  async function go(target, from = null, speed = 0) {
    if (target === index || target < 0 || target >= pages.length) return;
    stopPeek();
    busy = true;
    const fwd = target > index;
    const a = fwd ? index : target;
    const b = fwd ? target : index;
    const h = cardH();
    const D = travel(h);
    onTurnStart?.(target);
    let anims;
    if (reduced) anims = await crossfade(a, b, fwd);
    else {
      const p0 = from ?? (fwd ? 0 : 1);
      const p1 = fwd ? 1 : 0;
      const manual = from !== null;
      const left = Math.abs(p1 - p0);
      // a flick carries on at the finger's speed and eases out; buttons, wheel and keys take an unhurried glide
      const dur = manual ? clamp(speed > 0.2 ? (3.2 * left * D) / speed : left * 820, 260, 640) : 950;
      anims = await animate(a, b, p0, p1, dur, manual ? EASE_RELEASE : EASE_GO, h, D);
    }
    settleOn(target, anims);
    busy = false;
    lastMoveEnd = performance.now();
    onChange?.(index);
  }

  async function settle(a, b, from, to, h, D) {
    busy = true;
    const anims = await animate(a, b, from, to, clamp(Math.abs(to - from) * 700, 220, 480), EASE_RELEASE, h, D);
    settleOn(index, anims);
    busy = false;
  }

  /* ----- pointer drag ----- */

  root.addEventListener('pointerdown', (e) => {
    if (locked || busy || (e.pointerType === 'mouse' && e.button !== 0)) return;
    // things that use the drag themselves (the scratch card) never turn the page
    if (e.target.closest?.('[data-noswipe]')) return;
    stopPeek();
    const h = cardH();
    drag = { x0: e.clientX, y0: e.clientY, id: e.pointerId, active: false, samples: [[e.timeStamp, e.clientY]], h, D: travel(h) };
  });

  root.addEventListener('pointermove', (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    const dx = e.clientX - drag.x0;
    const dy = e.clientY - drag.y0;
    if (!drag.active) {
      if (Math.abs(dy) > 8 && Math.abs(dy) > Math.abs(dx) * 1.1) {
        drag.active = true;
        drag.fwd = dy < 0;
        drag.edge = (drag.fwd && index === pages.length - 1) || (!drag.fwd && index === 0);
        root.setPointerCapture?.(e.pointerId);
        root.classList.add('is-dragging');
      } else if (Math.abs(dx) > 18) {
        drag = null;
        return;
      } else return;
    }
    drag.samples.push([e.timeStamp, e.clientY]);
    if (drag.samples.length > 6) drag.samples.shift();
    const q = clamp((drag.fwd ? -dy : dy) / drag.D, 0, 1);
    if (reduced) return;
    if (drag.edge) {
      // resist at the ends: the page gives a little, then springs back
      const off = 34 * (1 - Math.exp(-q * 4)) * (drag.fwd ? -1 : 1);
      pages[index].style.transform = `translate3d(0, ${off.toFixed(2)}px, 0)`;
      return;
    }
    drag.p = drag.fwd ? q : 1 - q;
    if (drag.fwd) draw(index, index + 1, drag.p, drag.D, drag.h);
    else draw(index - 1, index, drag.p, drag.D, drag.h);
    if (!drag.started) {
      drag.started = true;
      onTurnStart?.(drag.fwd ? index + 1 : index - 1);
    }
  });

  function release(e) {
    if (!drag || e.pointerId !== drag.id) return;
    const d = drag;
    drag = null;
    root.classList.remove('is-dragging');
    if (!d.active) return;
    suppressClick = true;
    setTimeout(() => (suppressClick = false), 350);
    const dy = e.clientY - d.y0;
    const q = clamp((d.fwd ? -dy : dy) / d.D, 0, 1);
    const [t0, y0] = d.samples[0];
    const v = (e.clientY - y0) / Math.max(1, e.timeStamp - t0); // px per ms, negative = up
    const speed = d.fwd ? -v : v;
    if (d.edge) {
      const page = pages[index];
      const from = page.style.transform || 'none';
      page.style.transform = '';
      busy = true;
      page
        .animate([{ transform: from }, { transform: 'translate3d(0, 0, 0)' }], { duration: 520, easing: 'cubic-bezier(.3,1.35,.5,1)' })
        .finished.catch(() => {})
        .then(() => (busy = false));
      return;
    }
    const complete = e.type !== 'pointercancel' && speed > -0.25 && (q > 0.2 || speed > 0.35);
    if (reduced) {
      if (complete) go(d.fwd ? index + 1 : index - 1);
      return;
    }
    const a = d.fwd ? index : index - 1;
    const p = d.p ?? (d.fwd ? 0 : 1);
    if (complete) go(d.fwd ? index + 1 : index - 1, p, Math.max(0, speed));
    else settle(a, a + 1, p, d.fwd ? 0 : 1, d.h, d.D);
  }
  root.addEventListener('pointerup', release);
  root.addEventListener('pointercancel', release);
  root.addEventListener(
    'click',
    (e) => {
      if (suppressClick) {
        e.preventDefault();
        e.stopPropagation();
      }
    },
    true,
  );

  /* ----- wheel & keyboard ----- */

  let acc = 0;
  let accTimer = 0;
  root.addEventListener(
    'wheel',
    (e) => {
      e.preventDefault();
      if (locked || busy || performance.now() - lastMoveEnd < 450) return;
      const d = Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
      acc += e.deltaMode === 1 ? d * 30 : d;
      clearTimeout(accTimer);
      accTimer = setTimeout(() => (acc = 0), 200);
      if (Math.abs(acc) > 60) {
        const dir = Math.sign(acc);
        acc = 0;
        go(index + dir);
      }
    },
    { passive: false },
  );

  document.addEventListener('keydown', (e) => {
    if (locked || busy || e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.key === ' ' && e.target.closest?.('button, a')) return;
    const next = ['ArrowDown', 'PageDown', 'ArrowRight', ' '].includes(e.key);
    const prev = ['ArrowUp', 'PageUp', 'ArrowLeft'].includes(e.key);
    if (e.key === 'Home') go(0);
    else if (e.key === 'End') go(pages.length - 1);
    else if (next || prev) {
      e.preventDefault();
      go(index + (next ? 1 : -1));
    }
  });

  rest();

  // a new viewport size moves the parking spot of the next page
  let resizeTimer = 0;
  addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      if (busy || drag) return;
      stopPeek();
      rest();
    }, 120);
  });

  return {
    get index() {
      return index;
    },
    get count() {
      return pages.length;
    },
    unlock() {
      locked = false;
    },
    go: (i) => !locked && !busy && go(i),
    next: () => !locked && !busy && go(index + 1),
    prev: () => !locked && !busy && go(index - 1),
    // The next page peeks up from below for a moment, inviting the first swipe.
    async peek() {
      if (reduced || busy || locked || index !== 0 || drag || pages.length < 2) return;
      const h = cardH();
      const D = travel(h);
      // rise out of the parking spot and show the top 9% of the page
      const k = (D - (innerHeight + h) / 2 + h * 0.09) / D;
      stage(0, 1);
      pages[1].style.transform = upperT(0, D);
      const opts = { duration: 1500, easing: 'ease-in-out' };
      const run = [
        pages[1].animate([{ transform: upperT(0, D) }, { transform: upperT(k, D), offset: 0.5 }, { transform: upperT(0, D) }], opts),
        pages[0].animate([{ transform: lowerT(0, h) }, { transform: lowerT(k * 0.35, h), offset: 0.5 }, { transform: lowerT(0, h) }], opts),
        shade[0].animate([{ opacity: 0 }, { opacity: DIM * k * 0.35, offset: 0.5 }, { opacity: 0 }], opts),
      ];
      peeking = run;
      const ok = await Promise.all(run.map((x) => x.finished.then(() => true, () => false)));
      if (peeking === run && ok.every(Boolean)) {
        peeking = null;
        if (!busy && !drag) rest();
      }
    },
  };
}
