// Vector artwork drawn in code: crisp at every screen size. Palette: deep champagne gold on ivory and champagne, dusky
// mauve accents.

const GOLD_STOPS = `
  <stop offset="0" stop-color="#7E5C22"/><stop offset=".2" stop-color="#B08A45"/>
  <stop offset=".4" stop-color="#D9BC7C"/><stop offset=".58" stop-color="#9C7533"/>
  <stop offset=".8" stop-color="#7A5821"/><stop offset="1" stop-color="#C29D57"/>`;

// Shared gradients/filters, referenced by id from every inline SVG (never display:none, or Chrome drops them).
export const DEFS = `
<svg class="svg-defs" aria-hidden="true" focusable="false">
  <defs>
    <linearGradient id="g-foil" x1="0" y1="0" x2="1" y2="1">${GOLD_STOPS}</linearGradient>
    <linearGradient id="g-foil-h" x1="0" y1="0" x2="1" y2="0">${GOLD_STOPS}</linearGradient>
    <radialGradient id="g-flame" cx=".5" cy=".65" r=".6">
      <stop offset="0" stop-color="#FFF8E0"/><stop offset=".45" stop-color="#FFD98A"/><stop offset="1" stop-color="#F0A64A" stop-opacity=".1"/>
    </radialGradient>
    <linearGradient id="g-satin" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#4E2A38"/><stop offset=".22" stop-color="#7A4A5B"/><stop offset=".42" stop-color="#C49AA7"/>
      <stop offset=".58" stop-color="#835264"/><stop offset=".84" stop-color="#55303F"/><stop offset="1" stop-color="#6A3F50"/>
    </linearGradient>
    <linearGradient id="g-glint" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#FFFFFF" stop-opacity="0"/><stop offset=".5" stop-color="#FFFFFF" stop-opacity=".6"/><stop offset="1" stop-color="#FFFFFF" stop-opacity="0"/>
    </linearGradient>
    <filter id="f-blur3" x="-20%" y="-30%" width="140%" height="160%"><feGaussianBlur stdDeviation="3"/></filter>
    <filter id="f-glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="2.2"/></filter>
  </defs>
</svg>`;

/* ---------- ornaments ---------- */

export const divider = `<svg class="divider" viewBox="0 0 240 14" aria-hidden="true" focusable="false" fill="none" stroke="currentColor">
  <path d="M6 7h92M142 7h92" stroke-width=".8" stroke-linecap="round"/>
  <path d="M106 7l4-3 4 3-4 3zM126 7l4-3 4 3-4 3z" stroke-width=".7"/>
  <path d="M120 1.6l5.4 5.4-5.4 5.4-5.4-5.4z" fill="currentColor" stroke="none"/>
  <circle cx="101" cy="7" r="1.1" fill="currentColor" stroke="none"/><circle cx="139" cy="7" r="1.1" fill="currentColor" stroke="none"/>
</svg>`;

// Gold rules meeting at a small eight-point star with a mauve heart.
export const starDivider = `<svg class="divider divider--star" viewBox="0 0 240 24" aria-hidden="true" focusable="false">
  <path d="M6 12h88M146 12h88" fill="none" stroke="currentColor" stroke-width=".8" stroke-linecap="round"/>
  <path d="M98 12l3-2.4 3 2.4-3 2.4zM136 12l3-2.4 3 2.4-3 2.4z" fill="currentColor"/>
  <path d="M120 1.5l3 7.2 7.2-3-3 7.3 3 7.2-7.2-3-3 7.3-3-7.3-7.2 3 3-7.2-3-7.3 7.2 3z" fill="none" stroke="currentColor" stroke-width=".9" stroke-linejoin="round"/>
  <circle cx="120" cy="12" r="3.4" fill="#A2717F"/><circle cx="119" cy="11" r="1.2" fill="#F3DDE2"/>
</svg>`;

// Line drawings that write themselves when their page arrives (stroke paths with pathLength 1).
export const lantern = `<svg class="line-icon lantern-icon" viewBox="0 0 44 100" aria-hidden="true" focusable="false" fill="none" stroke="url(#g-foil)" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
  <path pathLength="1" d="M22 1V11"/>
  <circle pathLength="1" cx="22" cy="13.6" r="2.4"/>
  <path pathLength="1" d="M13 27C13 21.4 17 17.8 22 16.4C27 17.8 31 21.4 31 27Z"/>
  <path pathLength="1" d="M10 27H34"/>
  <path pathLength="1" d="M12 27L8.5 41V64L12 76H32L35.5 64V41L32 27"/>
  <path pathLength="1" d="M15 70V46C15 40.4 18.4 37 22 35.8C25.6 37 29 40.4 29 46V70Z"/>
  <path class="flame" d="M18.6 66V55C18.6 51 20.4 48.2 22 47.2C23.6 48.2 25.4 51 25.4 55V66Z" fill="url(#g-flame)" stroke="none"/>
  <path pathLength="1" d="M8.5 64H35.5M8.5 41H35.5"/>
  <path pathLength="1" d="M15 76L22 86L29 76M22 86V92"/>
  <circle pathLength="1" cx="22" cy="95" r="2.3"/>
</svg>`;

export const icon = {
  pin: '<svg class="i-pin" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 21.5s-6.6-5.7-6.6-11.2a6.6 6.6 0 1 1 13.2 0c0 5.5-6.6 11.2-6.6 11.2z"/><circle cx="12" cy="10.2" r="2.5"/></svg>',
  calendar:
    '<svg class="i-cal" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><rect x="3.5" y="5" width="17" height="15.5" rx="2.2"/><path d="M3.5 9.6h17M8 3v4M16 3v4"/><path d="M8 13.4h.01M12 13.4h.01M16 13.4h.01M8 16.8h.01M12 16.8h.01" stroke-width="2.2"/></svg>',
  clock:
    '<svg class="i-clock" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="8.6"/><path class="i-hour" d="M12 12V8"/><path class="i-min" d="M12 12l3.6 2.1"/></svg>',
  chevron: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M5.5 15l6.5-6.5 6.5 6.5"/></svg>',
  replay: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M4.5 12a7.5 7.5 0 1 0 2.4-5.5"/><path d="M4.5 4.5v4h4"/></svg>',
  gift: '<svg class="i-gift" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><rect x="4" y="10" width="16" height="10.5" rx="1.4"/><path d="M3 7.2h18V10H3zM12 7.2v13.3"/><path d="M12 7.2C10.6 4 7.2 3.4 7 5.6 6.9 7 9.6 7.2 12 7.2ZM12 7.2C13.4 4 16.8 3.4 17 5.6 17.1 7 14.4 7.2 12 7.2Z"/></svg>',
  hand: `<svg class="i-hand" viewBox="0 0 48 48" aria-hidden="true" focusable="false">
    <path d="M18.8 27.6V12a2.9 2.9 0 0 1 5.8 0v10.2m0-1.4v-1.5a2.7 2.7 0 0 1 5.4 0v2.3m0-.8v-.5a2.6 2.6 0 0 1 5.2 0v2m0-.5a2.5 2.5 0 0 1 5 0V32c0 6.6-4.4 11-10.6 11h-3c-3.8 0-6.4-1.7-8.4-4.8l-5.2-8.2a2.7 2.7 0 0 1 4.3-3.2l1.5 1.8"/>
  </svg>`,
};

// Faint gold jaali (eight-point stars on a square grid) used as the backdrop texture.
export const PATTERN_URL = `url("data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns='http://www.w3.org/2000/svg' width='60' height='60' viewBox='0 0 60 60'><g fill='none' stroke='#A8823C' stroke-opacity='.4' stroke-width='.7'><path d='M30 20.5l3 6.5 6.5-3-3 6.5 3 6.5-6.5-3-3 6.5-3-6.5-6.5 3 3-6.5-3-6.5 6.5 3z'/><path d='M39.5 30H60M0 30h20.5M30 0v20.5M30 39.5V60'/><circle cx='0' cy='0' r='3'/><circle cx='60' cy='0' r='3'/><circle cx='0' cy='60' r='3'/><circle cx='60' cy='60' r='3'/></g></svg>`,
)}")`;
