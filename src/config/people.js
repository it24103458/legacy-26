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

// Legacy ’26 Organizing Committee, by area — from the Master Tracker (roles) and the OC KAIROS HR tool (photos).
// The People page shows each area under its own heading, in this order. Entries with photo: '' show the gold placeholder.
const OC_GROUPS = [
  {
    title: 'Event Managers',
    members: [
      { name: 'Dinadi Jayathilake', role: 'Event Manager', portfolio: 'LCVP Talent Management', photo: '/people/oc-dinadi.webp' },
      { name: 'Dinidi Senanayake', role: 'Event Manager', portfolio: 'LCVP iGV International Relations & Matching', photo: '/people/oc-dinidi.webp' },
      { name: 'Minadi Athukorala', role: 'Event Manager', portfolio: 'LCVP Expansion Management', photo: '/people/oc-minadi.webp' },
    ],
  },
  {
    title: 'Organizing Committee President',
    lead: true,
    members: [
      { name: 'Alex Dinith', role: 'Organizing Committee President', portfolio: '', photo: '/people/oc-alex.webp' },
    ],
  },
  {
    title: 'Marketing',
    members: [
      { name: 'Januth Chathumina', role: 'OC Vice President', portfolio: 'Marketing', photo: '/people/oc-januth.webp' },
      { name: 'Sahathma Dassanayake', role: 'OC Vice President', portfolio: 'Marketing', photo: '/people/oc-sahathma.webp' },
      { name: 'Tareesh Deepak', role: 'OC Vice President', portfolio: 'Marketing', photo: '/people/oc-tareesh.webp' },
      { name: 'Buhuni Levanya', role: 'OC Vice President', portfolio: 'Marketing', photo: '/people/oc-buhuni.webp' },
    ],
  },
  {
    title: 'Delegates & Events',
    members: [
      { name: 'Tedini Milanga', role: 'OC Vice President', portfolio: 'Delegates & Events', photo: '/people/oc-tedini.webp' },
      { name: 'Ishodya Nimnadi', role: 'OC Vice President', portfolio: 'Delegates & Events', photo: '/people/oc-nimnadi.webp' },
      { name: 'Deenadani Weerasinghe', role: 'OC Vice President', portfolio: 'Delegates & Events', photo: '/people/oc-deenadani.webp' },
    ],
  },
  {
    title: 'Events',
    members: [
      { name: 'Oneli Thesansa', role: 'OC Vice President', portfolio: 'Events', photo: '/people/oc-oneli.webp' },
      { name: 'Basidh Nizam', role: 'OC Vice President', portfolio: 'Events', photo: '/people/oc-basidh.webp' },
      { name: 'Senul Mintharu', role: 'OC Vice President', portfolio: 'Events', photo: '/people/oc-senul.webp' },
    ],
  },
  {
    title: 'Partnership Development',
    members: [
      { name: 'Adeeba Saadha', role: 'OC Vice President', portfolio: 'Partnership Development', photo: '/people/oc-adeeba.webp' },
      { name: 'Radin Sathsara', role: 'OC Vice President', portfolio: 'Partnership Development', photo: '/people/oc-radin.webp' },
      { name: 'Sudharshan Abilash', role: 'OC Vice President', portfolio: 'Partnership Development', photo: '/people/oc-abilash.webp' },
      { name: 'Mumtaz Ameer', role: 'OC Vice President', portfolio: 'Partnership Development', photo: '/people/oc-mumtaz.webp' },
      { name: 'Senadha Weerasooriya', role: 'OC Vice President', portfolio: 'Partnership Development', photo: '/people/oc-senadha.webp' },
      { name: 'Disara Wijesundara', role: 'OC Vice President', portfolio: 'Partnership Development', photo: '/people/oc-disara.webp' },
    ],
  },
  {
    title: 'Logistics',
    members: [
      { name: 'Umesh Madhew', role: 'OC Vice President', portfolio: 'Logistics', photo: '/people/oc-umesh.webp' },
      { name: 'Vidun Jayathilake', role: 'OC Vice President', portfolio: 'Logistics', photo: '/people/oc-vidun.webp' },
      { name: 'Viraj Sampath', role: 'OC Vice President', portfolio: 'Logistics', photo: '/people/oc-viraj.webp' },
      { name: 'Kavithaki Dinadi', role: 'OC Vice President', portfolio: 'Logistics', photo: '/people/oc-kavithaki.webp' },
    ],
  },
  {
    title: 'Finance',
    members: [
      { name: 'Amandi Weerakoon', role: 'OC Vice President', portfolio: 'Finance', photo: '/people/oc-amandi.webp' },
    ],
  },
]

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
    groups: OC_GROUPS,
    members: OC_GROUPS.flatMap((g) => g.members),
  },
}
