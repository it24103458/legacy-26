/* ─────────────────────────────────────────────────────────────
   THE PEOPLE — Executive Board & Organizing Committee
   The current team’s photos aren’t in yet, so every entry without
   a `photo` shows an elegant placeholder frame.

   To add someone, replace a slot with:
     { name: 'Firstname Lastname', role: 'Local Committee Vice President',
       portfolio: 'Marketing', photo: '/people/firstname.webp',
       linkedin: 'https://…', instagram: 'https://…' }

   Put the photo files in  public/people/  (portrait, ideally 4:5).
   ───────────────────────────────────────────────────────────── */

const slot = (role, portfolio = '') => ({ name: '', role, portfolio, photo: '' })

export const people = {
  eb: {
    title: 'Executive Board',
    kicker: 'The ones who dared to believe',
    members: [
      slot('Local Committee President'),
      slot('Local Committee Vice President', 'Portfolio'),
      slot('Local Committee Vice President', 'Portfolio'),
      slot('Local Committee Vice President', 'Portfolio'),
      slot('Local Committee Vice President', 'Portfolio'),
      slot('Local Committee Vice President', 'Portfolio'),
    ],
  },
  oc: {
    title: 'Organizing Committee',
    kicker: 'The ones who made it real',
    members: [
      slot('Organizing Committee President'),
      slot('OC Vice President', 'Portfolio'),
      slot('OC Vice President', 'Portfolio'),
      slot('OC Vice President', 'Portfolio'),
      slot('OC Vice President', 'Portfolio'),
      slot('OC Vice President', 'Portfolio'),
      slot('OC Member'),
      slot('OC Member'),
    ],
  },
}
