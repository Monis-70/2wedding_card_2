// Scene 0: the gold logo draws itself over a turning gold rosette (pure CSS, starts before any JS) and the names
// appear beneath it. Then the ivory silk doors slide in from both sides while the logo glides down onto them and
// settles as their clasp.
import { $ } from '../lib/dom.js';
import { E, finished, play, wait } from '../lib/anim.js';
import { LOGO_TIMING } from '../lib/logo.js';

const capped = (p, ms) => Promise.race([p, wait(ms)]);
// the logo is done, and the names have had a moment to be read
const INTRO_MS = Math.round(LOGO_TIMING.done * 1000) + 700;

export async function loadAssets({ music, quick, reduced }) {
  const bar = $('#loader .loader-line span');
  const fonts = document.fonts
    ? Promise.all([
        document.fonts.load('400 40px "Great Vibes"'),
        document.fonts.load('400 40px "Great Vibes A"', 'A'),
        document.fonts.load('400 40px "Mea Culpa"'),
        document.fonts.load('400 20px "Marcellus"'),
        document.fonts.load('400 20px "EB Garamond"'),
        document.fonts.load('italic 400 20px "EB Garamond"'),
        document.fonts.load('600 20px "EB Garamond"'),
        document.fonts.load('400 40px "Amiri"', '\uFDFD'),
      ]).catch(() => {})
    : Promise.resolve();
  const tasks = [capped(fonts, 4500), capped(music.preload(), 4500)];
  let done = 0;
  const step = () => {
    done++;
    if (bar) bar.style.transform = `scaleX(${(0.15 + (0.85 * done) / tasks.length).toFixed(3)})`;
  };
  tasks.forEach((t) => t.then(step));
  await Promise.all([...tasks, wait(quick || reduced ? 900 : INTRO_MS)]);
  if (bar) bar.style.transform = 'scaleX(1)';
  await wait(150);
}

// The doors close around the logo, which becomes their clasp.
export async function logoToClasp({ reduced, envelope }) {
  const loader = $('#loader');
  if (!loader) return;
  if (reduced) {
    await envelope.slideIn(0);
    envelope.land();
    await finished(play(loader, [{ opacity: 1 }, { opacity: 0 }], { duration: 500 }));
    loader.remove();
    return;
  }
  const logo = $('.loader-logo', loader);
  const fadeOut = { duration: 600, easing: E.inOutSoft, fill: 'forwards' };
  play($('.loader-line', loader), [{ opacity: 1 }, { opacity: 0 }], fadeOut);
  play($('.loader-text', loader), [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(14px)' }], fadeOut);
  play($('.rosette-wrap', loader), [{ opacity: 0.2, transform: 'scale(1)' }, { opacity: 0, transform: 'scale(1.25)' }], { ...fadeOut, duration: 1100 });
  play($('.loader-glow', loader), [{ opacity: 1 }, { opacity: 0 }], fadeOut);
  await wait(260);

  // the backdrop behind is the same champagne silk, so the loader's paper can go; the doors slide in over it
  $('.loader-bg', loader).style.opacity = '0';
  const from = logo.getBoundingClientRect();
  const to = envelope.claspRect();
  const dx = to.left + to.width / 2 - (from.left + from.width / 2);
  const dy = to.top + to.height / 2 - (from.top + from.height / 2);
  const s = to.width / from.width;
  const dur = 1250;
  const flight = play(
    logo,
    [
      { transform: 'none' },
      { transform: `translate(${(dx * 0.5).toFixed(1)}px, ${(dy * 0.42).toFixed(1)}px) scale(${((1 + s) / 2 + 0.06).toFixed(3)})`, offset: 0.5 },
      { transform: `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px) scale(${s.toFixed(4)})` },
    ],
    { duration: dur, easing: 'cubic-bezier(.45,.05,.3,1)', fill: 'forwards' },
  );
  await Promise.all([envelope.slideIn(dur), finished(flight)]);
  envelope.land();
  // the brooch is the same monogram in maroon enamel rimmed with gold (it sits on satin): the flown gold logo settles
  // with it and melts into it
  play(logo, [{ transform: 'scale(1.07)' }, { transform: 'scale(.98)', offset: 0.5 }, { transform: 'none' }], { duration: 520, easing: 'ease-out', composite: 'add', fill: 'none' });
  await finished(play(logo, [{ opacity: 1 }, { opacity: 0 }], { duration: 420, easing: 'ease-in-out', fill: 'forwards' }));
  loader.remove();
}
