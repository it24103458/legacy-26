/* ─────────────────────────────────────────────────────────────
   REGISTRATION FORM — FIELDS
   The form is built from this list, and the Google Sheet adds a
   column for every new `name` automatically. Edit freely.

   Field types: text · email · tel · number · date · textarea
                select · radio · checkbox (multi-choice) · consent · photo

   Common options:
     name        unique key (becomes the sheet column) — letters/numbers/underscores
     label       question shown to the person
     required    true/false
     placeholder hint text inside the box
     help        small helper text under the question
     options     for select / radio / checkbox: ['A', 'B', …]
     width       'half' to sit side by side with the next half field
     pattern     regex string for custom validation (with patternMessage)
     showIf      only show (and require) the question when another answer matches:
                 { field: 'category', is: 'AIESECer' }  or  is: ['AIESECer', 'Alumni']
                 Works on whole sections too.
   Photo options:
     maxFiles    how many photos (default 1)
     maxSizeMB   largest allowed upload before compression (default 15)
     dropLabel   text inside the drop box (default “Drop a photo here, or browse”)

   Questions follow “LEGACY 26 – Registration form.docx”.
   ───────────────────────────────────────────────────────────── */

const AIESECER = 'AIESECer'
const NON = 'Non-AIESECer'
const ALUMNI = 'Alumni'
const ANY = [AIESECER, NON, ALUMNI]

const FACULTIES = [
  'Faculty of Computing',
  'Faculty of Business',
  'Faculty of Humanities and Sciences',
  'Faculty of Engineering',
  'Faculty of Architecture',
  'Colombo Academy of Hospitality Management',
  'Other',
]
const YEARS = ['Y1S1', 'Y1S2', 'Y2S1', 'Y2S2', 'Y3S1', 'Y3S2', 'Y4S1', 'Y4S2']
const YES_NO = ['Yes', 'No']
const COUNT = { pattern: '^[1-9][0-9]?$', patternMessage: 'Enter a number from 1 to 99.' }

export const registrationForm = {
  title: 'Reserve your place',
  intro:
    'Legacy is the annual awards ceremony of AIESEC in SLIIT and our most glamorous night, where exceptional people are recognised for their talent, commitment and dedication, in front of members, parents, undergraduates and friends of AIESEC.',

  // event details shown above the form
  details: [
    { label: 'Date', value: 'Saturday, 30th January 2027' },
    { label: 'Venue', value: 'SLIIT Auditorium' },
    { label: 'Delegates check-in', value: '5.30 pm to 6.30 pm' },
    { label: 'Dress code', value: 'Gala night: elegant dresses for girls, formal attire for boys' },
  ],
  // “More info” contacts — each opens a WhatsApp chat. Round photos (square, ~240 px) go in public/people/.
  contacts: [
    { name: 'Deenadani', phone: '0777383275', photo: '/people/deenadani-round.webp' },
    { name: 'Nimnadi', phone: '0769972699', photo: '/people/nimnadi-round.webp' },
    { name: 'Tedini', phone: '0704367923', photo: '/people/tedini-round.webp' },
  ],

  sections: [
    {
      title: 'Who’s coming',
      fields: [
        { name: 'category', label: 'Which category do you belong to?', type: 'radio', required: true, options: ANY },
      ],
    },
    {
      title: 'About you',
      showIf: { field: 'category', is: ANY },
      fields: [
        { name: 'full_name', label: 'Full name', type: 'text', required: true, placeholder: 'As you’d like it on your name card' },
        {
          name: 'email',
          label: 'Email address',
          type: 'email',
          required: true,
          placeholder: 'you@example.com',
          width: 'half',
          help: 'AIESECers: your AIESEC email if you have one, otherwise your personal email.',
        },
        {
          name: 'phone',
          label: 'Contact number (preferably WhatsApp)',
          type: 'tel',
          required: true,
          placeholder: '07X XXX XXXX',
          width: 'half',
          pattern: '^[+0-9 ()-]{9,16}$',
          patternMessage: 'Enter a valid phone number.',
        },
        { name: 'address', label: 'Home address', type: 'text', required: true, placeholder: 'Street, city' },
      ],
    },
    {
      title: 'Your studies',
      showIf: { field: 'category', is: [AIESECER, NON] },
      fields: [
        { name: 'faculty', label: 'Your faculty', type: 'select', required: true, options: FACULTIES, placeholder: 'Choose your faculty', width: 'half' },
        { name: 'year_semester', label: 'Current year and semester', type: 'select', required: true, options: YEARS, placeholder: 'e.g. Y2S1', width: 'half' },
        {
          name: 'faculty_other',
          label: 'Your faculty (other)',
          type: 'text',
          required: true,
          placeholder: 'Which faculty or institute?',
          showIf: { field: 'faculty', is: 'Other' },
        },
      ],
    },
    {
      title: 'Your AIESEC journey',
      showIf: { field: 'category', is: AIESECER },
      fields: [
        { name: 'front_office', label: 'Your current front office', type: 'radio', required: true, options: ['oGV', 'oGT', 'iGT', 'iGV', 'EB'] },
        {
          name: 'back_office',
          label: 'Your current back office',
          type: 'checkbox', // more than one can be chosen; saved as e.g. "TM, MKT"
          required: true,
          help: 'Select all that apply.',
          options: ['TM', 'FNL', 'EM', 'MKT', 'PR', 'BD'],
        },
      ],
    },
    {
      title: 'Your AIESEC story',
      showIf: { field: 'category', is: ALUMNI },
      fields: [
        { name: 'last_term', label: 'What was your last active term in AIESEC?', type: 'text', required: true, placeholder: 'e.g. 2023/24' },
        { name: 'undergraduate', label: 'Are you currently an undergraduate?', type: 'radio', required: true, options: YES_NO, width: 'half' },
        { name: 'abroad_interest', label: 'Interested in working or studying abroad?', type: 'radio', required: true, options: YES_NO, width: 'half' },
        {
          name: 'abroad_field',
          label: 'Which field would you continue your work or studies in?',
          type: 'text',
          required: true,
          placeholder: 'e.g. Data science, marketing, medicine',
          showIf: { field: 'abroad_interest', is: 'Yes' },
        },
      ],
    },
    {
      title: 'On the night',
      showIf: { field: 'category', is: ANY },
      fields: [
        { name: 'food', label: 'What is your food preference?', type: 'radio', required: true, options: ['Vegetarian', 'Non-Vegetarian'] },
        {
          name: 'attended_before',
          label: 'Have you attended any AIESEC events before?',
          type: 'radio',
          required: true,
          options: YES_NO,
          showIf: { field: 'category', is: NON },
        },
        {
          name: 'can_attend',
          label: 'Will you be able to join the Legacy Awards Ceremony on 30th January 2027?',
          type: 'radio',
          required: true,
          options: YES_NO,
          showIf: { field: 'category', is: [NON, ALUMNI] },
        },
        {
          name: 'bringing_friends',
          label: 'Will you be bringing non-AIESEC friends with you?',
          type: 'radio',
          required: true,
          options: YES_NO,
          showIf: { field: 'category', is: AIESECER },
        },
        {
          name: 'friends_count',
          label: 'How many friends will be coming?',
          type: 'number',
          required: true,
          placeholder: 'e.g. 2',
          ...COUNT,
          showIf: { field: 'bringing_friends', is: 'Yes' },
        },
        {
          name: 'family_joining',
          label: 'Will your family members participate in Legacy?',
          type: 'radio',
          required: true,
          options: YES_NO,
          showIf: { field: 'category', is: AIESECER },
        },
        {
          name: 'family_count',
          label: 'How many family members will be coming?',
          type: 'number',
          required: true,
          placeholder: 'e.g. 2',
          ...COUNT,
          showIf: { field: 'family_joining', is: 'Yes' },
        },
      ],
    },
    {
      title: 'Your favourite memory',
      showIf: { field: 'category', is: ANY },
      intro: 'Optional. Share a moment for the big screen on the night.',
      fields: [
        {
          name: 'memory_photo',
          label: 'A photo of your favourite AIESEC memory',
          type: 'photo',
          maxFiles: 1,
          dropLabel: 'Drop your favourite memory here, or browse',
          help:
            'The moment you’d relive in a heartbeat: a conference, a project, your team, a late night that became a story. Some memories may be shared on the big screen on the night. JPG, PNG or HEIC, up to 15 MB.',
        },
        {
          name: 'memory_story',
          label: 'What makes it special?',
          type: 'textarea',
          placeholder: 'A line or two about the moment: where it was, who was there, and why it stays with you.',
        },
      ],
    },
    {
      title: 'Terms and conditions',
      showIf: { field: 'category', is: ANY },
      fields: [
        {
          name: 'consent',
          label:
            'I have read and agree to AIESEC Sri Lanka’s Privacy Policy, and I give my consent to share my details with the partners of Legacy 2026 for marketing and communication purposes. AIESEC will ensure that partners do not share this information with any other parties.',
          type: 'consent',
          required: true,
        },
      ],
    },
  ],
  successTitle: 'Your place is reserved.',
  successMessage: 'We’ve saved your registration. Keep your confirmation code, as you may be asked for it at check-in.',
}
