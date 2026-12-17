/* ─────────────────────────────────────────────────────────────
   FOOTER — words, links, logos and credits
   Built on the AIESEC in SLIIT website footer, styled for Legacy.
   Links starting with “http” open in a new tab with a ↗ arrow.
   ───────────────────────────────────────────────────────────── */

import { site } from './site.js'
import { registerLabel } from '../lib/registration.js'

export const footer = {
  kicker: 'Ready when you are',
  big: { bold: 'Be there', light: 'on the night' },
  cta: { label: registerLabel('Register now'), to: '/register' },

  columns: [
    {
      title: 'The night',
      links: [
        { label: registerLabel('Register to attend'), to: '/register' },
        { label: 'Apply for an award', awards: true },
        { label: 'About the awards', to: '/awards' },
      ],
    },
    {
      title: 'The story',
      links: [
        { label: 'What is Legacy', to: '/' },
        { label: 'Executive Board', to: '/people' },
        { label: 'Organizing Committee', to: '/people#oc' },
        { label: 'Legacy ’25 memories', to: '/memories' },
      ],
    },
    {
      title: 'AIESEC in SLIIT',
      links: [
        { label: 'Main website', href: site.links.mainSite },
        { label: 'Instagram · @lc_sliit', href: site.links.instagram },
        { label: 'AIESEC International', href: 'https://aiesec.org' },
      ],
    },
  ],

  // The huge “AIESEC in SLIIT” wordmark of the main site. Off for Legacy — set showWord: true to bring it back.
  word: 'AIESEC in SLIIT',
  showWord: false,

  logos: {
    legacy: { src: '/brand/legacy-logo-sm.webp', width: 159, height: 200, to: '/', label: 'Legacy ’26 home' },
    entity: { src: '/brand/aiesec-sliit-white.png', width: 1200, height: 354, href: site.links.mainSite, label: 'AIESEC in SLIIT' },
    aiesec: { src: '/brand/aiesec-blue.png', width: 1198, height: 171, href: 'https://aiesec.org', label: 'AIESEC' },
  },
  note: 'Part of AIESEC, the world’s largest youth-run organisation.',

  // Credits row is hidden when `people` is empty. Round photos (square, ~240 px) go in public/people/.
  credits: {
    line: 'Prepared by the IM Team of',
    people: [
      { name: 'Shenise Pronk', role: 'LCVP PR & IM 26.27', image: '/people/shenise-round.webp' },
      { name: 'Alex Dinith', role: 'Developer', image: '/people/alex-round.webp' },
      { name: 'Basidh Nizam', role: 'Developer', image: '/people/basidh-round.webp' },
    ],
  },
}
