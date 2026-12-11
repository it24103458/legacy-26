/* ─────────────────────────────────────────────────────────────
   THE PEOPLE — Executive Board & Organizing Committee
   Every entry without a `photo` shows an elegant placeholder frame
   (the Organizing Committee is still to come).

   To add someone, replace a slot with:
     { name: 'Firstname Lastname', role: 'Local Committee Vice President',
       portfolio: 'Marketing', photo: '/people/firstname.webp',
       linkedin: 'https://…', instagram: 'https://…' }

   Put the photo files in  public/people/  (portrait, ideally 4:5).
   ───────────────────────────────────────────────────────────── */

const slot = (role, portfolio = '') => ({ name: '', role, portfolio, photo: '' })

export const people = {
  // AIESEC in SLIIT Executive Board 26.27 — names, roles and links as on aiesec-in-sliit.vercel.app/executive-board
  eb: {
    title: 'Executive Board',
    kicker: 'The ones who dared to believe',
    members: [
      {
        name: 'Chelaka Wijesekara',
        role: 'Local Committee President',
        portfolio: '',
        photo: '/people/chelaka.webp',
        linkedin: 'https://www.linkedin.com/in/chelaka-nivain-wijesekara/',
        instagram: 'https://www.instagram.com/_.chek04._/',
      },
      {
        name: 'Pethara Ranasinghe',
        role: 'Local Committee Vice President',
        portfolio: 'Finance & Legal',
        photo: '/people/pethara.webp',
        linkedin: 'https://www.linkedin.com/in/pethararanasinghe/',
        instagram: 'https://www.instagram.com/pethaa_21/',
      },
      {
        name: 'Dinadi Jayathilake',
        role: 'Local Committee Vice President',
        portfolio: 'Talent Management',
        photo: '/people/dinadi.webp',
        linkedin: 'https://www.linkedin.com/in/dinadijayathilaka/',
        instagram: 'https://www.instagram.com/dinadiii___/',
      },
      {
        name: 'Fahad Faheem',
        role: 'Local Committee Vice President',
        portfolio: 'Marketing',
        photo: '/people/fahad.webp',
        linkedin: 'https://www.linkedin.com/in/fahad-faheem-f/',
        instagram: 'https://www.instagram.com/fahad.faheem_/',
      },
      {
        name: 'Sabeelur Rashaad',
        role: 'Local Committee Vice President',
        portfolio: 'Incoming Global Volunteer – Business to Business',
        photo: '/people/rashaad.webp',
        linkedin: 'https://www.linkedin.com/in/sabeelurrashaad/',
        instagram: 'https://www.instagram.com/rashaad_razeen/',
      },
      {
        name: 'Dinidi Senanayake',
        role: 'Local Committee Vice President',
        portfolio: 'Incoming Global Volunteer – International Relations & Matching',
        photo: '/people/dinidi.webp',
        linkedin: 'https://www.linkedin.com/in/dinidi-senanayake/',
        instagram: 'https://www.instagram.com/hirunya_r/',
      },
      {
        name: 'Dahamya Ranasinghe',
        role: 'Local Committee Vice President',
        portfolio: 'Incoming Global Talent – International Relations & Matching',
        photo: '/people/dahamya.webp',
        linkedin: 'https://www.linkedin.com/in/dahamya-vinradi/',
        instagram: 'https://www.instagram.com/vinradi/',
      },
      {
        name: 'Nadali Hansani',
        role: 'Local Committee Vice President',
        portfolio: 'Outgoing Global Volunteer – Business to Customer',
        photo: '/people/nadali.webp',
        linkedin: 'https://www.linkedin.com/in/nadali-hansani-6360b8285/',
        instagram: 'https://www.instagram.com/nadalihansani/',
      },
      {
        name: 'Chamindi Kaveesha',
        role: 'Local Committee Vice President',
        portfolio: 'Outgoing Global Teacher',
        photo: '/people/chamindi.webp',
        linkedin: 'https://www.linkedin.com/in/chamindi-kaveesha-15649a390/',
        instagram: 'https://www.instagram.com/chaa_gyeoul/',
      },
      {
        name: 'Nadun Weerakkody',
        role: 'Local Committee Vice President',
        portfolio: 'Business Development',
        photo: '/people/nadun.webp',
        linkedin: 'https://www.linkedin.com/in/nadunweerakkody/',
        instagram: 'https://www.instagram.com/nadunwee/',
      },
      {
        name: 'Minadi Athukorala',
        role: 'Local Committee Vice President',
        portfolio: 'Expansion Management',
        photo: '/people/minadi.webp',
        linkedin: 'https://www.linkedin.com/in/minadi-athukorala-272890304/',
        instagram: 'https://www.instagram.com/_aesthete.soul_/',
      },
      {
        name: 'Shenise Pronk',
        role: 'Local Committee Vice President',
        portfolio: 'Public Relations & Information Management',
        photo: '/people/shenise.webp',
        linkedin: 'https://www.linkedin.com/in/shenise-pronk/',
        instagram: 'https://www.instagram.com/shenise_._/',
      },
      {
        name: 'Savinda Sithum',
        role: 'Local Committee Vice President',
        portfolio: 'Incoming Global Volunteer – Customer Experience',
        photo: '/people/savinda.webp',
        linkedin: 'https://www.linkedin.com/in/savinda-sithum/',
        instagram: 'https://www.instagram.com/savinda_ss/',
      },
      {
        name: 'Yenul Perera',
        role: 'Local Committee Vice President',
        portfolio: 'Incoming Global Talent – Business to Business & Value Delivery',
        photo: '/people/yenul.webp',
        linkedin: 'https://www.linkedin.com/in/yenulperera/',
        instagram: 'https://www.instagram.com/yenulperera/',
      },
      {
        name: 'Senaya Jayasuriya',
        role: 'Local Committee Vice President',
        portfolio: 'Outgoing Global Volunteer – Product Strategy',
        photo: '/people/senaya.webp',
        linkedin: 'https://www.linkedin.com/in/senayajayasuriya/',
        instagram: 'https://www.instagram.com/senayaa__/',
      },
      {
        name: 'Bawantha Jayanath',
        role: 'Local Committee Vice President',
        portfolio: 'Outgoing Global Talent',
        photo: '/people/bawantha.webp',
        linkedin: 'https://www.linkedin.com/in/bawantha-jayanath/',
        instagram: 'https://www.instagram.com/bawantha2819/',
      },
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
