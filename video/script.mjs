// video/script.mjs — The promo's single source of truth: scene order, voiceover lines, captions.
// capture.mjs records each scene, voice.mjs turns each `vo` line into speech, build.mjs cuts every
// scene to the length of its voiceover and stitches the film together.
//
// Writing notes for a human-sounding read: short sentences, contractions, a little wit, and
// punctuation that gives the voice room to breathe (commas, em dashes, full stops).

export const BASE = process.env.FIELDNOTES_URL ?? 'https://fieldnotes-green.vercel.app';

export const scenes = [
  {
    id: '01-intro',
    caption: '',
    vo: "Every AI landing page looks like this. A glowing orb. A purple gradient. And a promise nobody can check.",
    fallbackSeconds: 7.5,
  },
  {
    id: '02-opposite',
    caption: '',
    vo: "So… we built the opposite.",
    fallbackSeconds: 2.6,
  },
  {
    id: '03-hero',
    caption: 'A landing page that shows its work',
    vo: "This is Fieldnotes — a landing page template that doesn't ask for trust. It earns it.",
    fallbackSeconds: 5,
  },
  {
    id: '04-demo',
    caption: 'A live demo, right in the hero',
    vo: "Visitors watch your product actually do a task. And every claim? It links back to the exact line it came from.",
    fallbackSeconds: 6.5,
  },
  {
    id: '05-steps',
    caption: 'Every step, one click away',
    vo: "One click opens the steps. No black box. No magic.",
    fallbackSeconds: 4,
  },
  {
    id: '06-pile',
    caption: '24 messages → 4 groups',
    vo: "Twenty-four messy messages become four tidy groups — and nothing gets deleted.",
    fallbackSeconds: 5,
  },
  {
    id: '07-limits',
    caption: 'What it can’t do (yet)',
    vo: "Then comes the part nobody else is brave enough to build: a section that tells buyers what your product can't do yet.",
    fallbackSeconds: 6.5,
  },
  {
    id: '08-data',
    caption: 'Where the data goes',
    vo: "Where their data goes. How long it stays. And who touches it along the way.",
    fallbackSeconds: 5,
  },
  {
    id: '09-themes',
    caption: 'Light, dark, and five languages',
    vo: "Light mode, night mode, and five languages — right-to-left included.",
    fallbackSeconds: 5.5,
  },
  {
    id: '10-pricing',
    caption: 'Honest numbers, built in',
    vo: "Plain pricing, a value calculator that won't inflate the numbers, and a changelog that stamps itself.",
    fallbackSeconds: 6,
  },
  {
    id: '11-ship',
    caption: 'Next.js · Framer · Ready to ship',
    vo: "It's Next.js and Framer, accessible, fast, and ready to ship this week.",
    fallbackSeconds: 4.5,
  },
  {
    id: '12-end',
    caption: '',
    vo: "Fieldnotes. Stop promising. Start showing.",
    fallbackSeconds: 4,
  },
];
