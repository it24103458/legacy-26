/* ─────────────────────────────────────────────────────────────
   LEGACY ’26 — SITE SETTINGS
   This is the one file to edit for links, dates and the venue.
   ───────────────────────────────────────────────────────────── */

export const site = {
  name: 'Legacy ’26',
  org: 'AIESEC in SLIIT',
  tagline: 'The stories that stay',

  event: {
    // ISO date-time of the ceremony, e.g. '2026-03-14T18:00:00+05:30'.
    // Leave empty to show "To be announced" and hide the countdown.
    date: '2027-01-30T17:30:00+05:30',
    // Shown when date is empty or as a label next to the countdown.
    dateLabel: 'To be announced',
    venue: 'SLIIT Auditorium', // e.g. 'Main Auditorium, SLIIT Malabe'
    dressCode: 'Gala night', // e.g. 'Black tie'
  },

  links: {
    // Google Form for award applications. Leave empty to show an "opening soon" message.
    awardsForm: '',
    instagram: 'https://www.instagram.com/lc_sliit/',
    mainSite: 'https://aiesec-in-sliit.vercel.app/',
  },

  awards: {
    // Shown on the Awards page, e.g. '28 February 2026, 11:59 PM'. Leave empty to hide.
    deadline: '',
    // Optional award categories. Leave empty to hide the categories block.
    // { title: 'Best Newcomer', description: 'For a member in their first term who…' }
    categories: [],
  },

  registration: {
    // Web App URL of the Google Apps Script that stores registrations (see README → "Registration storage").
    // While this is empty the form runs in PREVIEW MODE: submissions are kept in this browser only.
    endpoint: 'https://script.google.com/macros/s/AKfycbwuapyA4nXw5ngmJPA_JdEd73i0p6HuYJ7HMQfno_U9W0MfvzupP-XY39dQjOD_7iMK/exec',
    // Delegates’ WhatsApp group invite link, shown on the confirmation ticket. Leave empty to hide.
    whatsappGroup: '',
    // Set to false to close registrations. The page will show `closedMessage` instead of the form.
    open: true,
    closedMessage: 'Registrations for Legacy ’26 are now closed. Thank you for the overwhelming response.',
  },

  // Footer credits — “Prepared by the IM Team of AIESEC in SLIIT” (the brand name is added after the line).
  // Put each photo in public/people/ and set its path, e.g. photo: '/people/shenise.jpg'.
  // Without a photo, the person’s initials show in the gold circle.
  credits: {
    line: 'Prepared by the IM Team of',
    people: [
      { name: 'Shenise Pronk', role: 'LCVP PR & IM 26.27', photo: '/people/shenise-pronk.webp' },
      { name: 'Developer name', role: 'Developer', photo: '' }, // TODO: developer details to come
    ],
  },
}
