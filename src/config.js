// All personal details live here (from the invitation card "in the name of Allah,.pdf"). Text is shown exactly as
// written. Dates use ISO format with the India offset (+05:30); the date lines are generated from them.

export const config = {
  bride: { name: 'Muznah' },
  groom: { name: 'Fouzan' },
  timeZone: 'Asia/Kolkata',
  // the date under the couple's names on the opening screen and in the tab title / link preview, on both links
  // (empty = each link's main event)
  introDate: '2026-12-25T00:00:00+05:30',

  // page 1 (inside the arch)
  invitation: {
    bismillahMeaning: 'In the name of Allah, the most Beneficent and the most Merciful',
    dua: '\u201CMay Allah bless you, and shower His blessings upon you, and unite you both in goodness\u201D',
    hosts: 'Mrs. & Mr. Faiyaz Nizamuddin Ansari',
    hostsLine: 'solicit your esteemed presence and graciously invite you, to bless and celebrate the auspicious occasion of the Wedding Ceremony of our beloved Daughter',
    joiner: 'with',
    groomParents: '(S/o of Mrs. & Mr. Shaukat Ali Shaikh)',
  },

  nikah: {
    eyebrow: 'Insha Allah',
    title: 'Nikah',
    subtitle: '',
    start: '2026-12-24T14:00:00+05:30',
    dayText: 'on Thursday',
    hijri: '(14th Rajjab 1448 Hijri)',
    timeText: 'sharp at 2:00 pm',
    venuePrefix: 'Venue:',
    venue: 'Dargah Masjid',
    address: ['327 B. N. Pai Marg,', 'Dockyard Road, Mumbai - 400010.'],
    // the family's Google Maps share link (the query is only used if `url` is empty)
    map: { url: 'https://maps.app.goo.gl/PTXbaCQnWEgEt7bq5', lat: null, lng: null, query: 'Dargah Masjid, 327 B. N. Pai Marg, Dockyard Road, Mumbai 400010' },
  },

  reception: {
    eyebrow: '',
    title: 'Reception',
    subtitle: 'followed by Dinner',
    start: '2026-12-25T20:00:00+05:30',
    dayText: 'on Friday',
    hijri: '',
    timeText: '8.00 pm onwards',
    venuePrefix: 'Venue:',
    venue: 'Richardson & Cruddas',
    venueNote: '',
    address: ['Corporate Ground, Sir J. J. Road,', 'Byculla, Mumbai - 400008.'],
    map: { url: 'https://maps.app.goo.gl/TAKtSnLjvC8kooiW6', lat: null, lng: null, query: 'Richardson & Cruddas, Sir J. J. Road, Byculla, Mumbai 400008' },
  },

  // last page
  closing: {
    kicker: 'Awaiting to welcome you,',
    text: 'Your graceful presence and Duas will make our joy more memorable',
    family: 'Ansari family & well wishers',
    note: 'Gifts in Blessings only',
  },

  // Put the song in /public/music/ and set e.g. src: '/music/song.mp3' (use a new file name when changing it, so
  // returning guests don't hear a cached old one). Empty = no music button. The song loops, so it should end softly.
  // Now: 'Kuch To Hai Tujhse Raabta' (instrumental), trimmed to a 28.6 s loop that fades out at a phrase end.
  music: { src: '/music/raabta.mp3', volume: 0.6, startAt: 0 },

  text: {
    tapHint: 'Tap to open',
    revealTitle: 'Scratch to Reveal',
    scratchLabel: 'Scratch here',
    revealedTitle: 'Insha Allah',
    blessing: 'Insha Allah',
    countdownTitle: 'Counting down to the big day',
    countdownDone: 'Today is the day \u2014 Alhamdulillah',
    swipeHint: 'Swipe up to open the invitation',
  },

  // Public address after deploying (used for share previews), e.g. 'https://muznah-fouzan.vercel.app'.
  siteUrl: '',
};
