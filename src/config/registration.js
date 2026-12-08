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
   Photo options:
     maxFiles    how many photos (default 1)
     maxSizeMB   largest allowed upload before compression (default 15)
     dropLabel   text inside the drop box (default “Drop a photo here, or browse”)

   ⚠ PLACEHOLDER FIELDS — replace with the final list from the team.
   ───────────────────────────────────────────────────────────── */

export const registrationForm = {
  title: 'Reserve your place',
  intro:
    'Tell us who’s coming. It takes about two minutes, and you’ll get a confirmation code at the end.',
  sections: [
    {
      title: 'About you',
      fields: [
        { name: 'full_name', label: 'Full name', type: 'text', required: true, placeholder: 'As you’d like it on your name card', width: 'half' },
        { name: 'preferred_name', label: 'Preferred name', type: 'text', placeholder: 'What should we call you?', width: 'half' },
        { name: 'email', label: 'Email address', type: 'email', required: true, placeholder: 'you@example.com', width: 'half' },
        {
          name: 'phone',
          label: 'Mobile number',
          type: 'tel',
          required: true,
          placeholder: '07X XXX XXXX',
          width: 'half',
          pattern: '^[+0-9 ()-]{9,16}$',
          patternMessage: 'Enter a valid phone number.',
        },
      ],
    },
    {
      title: 'Your AIESEC journey',
      fields: [
        {
          name: 'attendee_type',
          label: 'I’m attending as',
          type: 'radio',
          required: true,
          options: ['Member', 'Alumni', 'Guest', 'Partner'],
        },
        { name: 'entity', label: 'Entity / LC', type: 'text', placeholder: 'e.g. AIESEC in SLIIT', width: 'half' },
        { name: 'role', label: 'Current role', type: 'text', placeholder: 'e.g. Team Leader, oGV', width: 'half' },
      ],
    },
    {
      title: 'Your favourite memory',
      fields: [
        {
          name: 'memory_photo',
          label: 'A photo of your favourite AIESEC memory',
          type: 'photo',
          required: true,
          maxFiles: 1,
          dropLabel: 'Drop your favourite memory here, or browse',
          help:
            'The moment you’d relive in a heartbeat — a conference, a project, your team, a late night that became a story. Some memories may be shared on the big screen on the night. JPG, PNG or HEIC, up to 15 MB.',
        },
        {
          name: 'memory_story',
          label: 'What makes it special?',
          type: 'textarea',
          placeholder: 'A line or two about the moment — where it was, who was there, and why it stays with you.',
        },
      ],
    },
    {
      title: 'Final details',
      fields: [
        { name: 'notes', label: 'Anything we should know?', type: 'textarea', placeholder: 'Dietary needs, accessibility, questions…' },
        {
          name: 'consent',
          label:
            'I agree that AIESEC in SLIIT may store these details and my photo to organise Legacy ’26, may show my memory photo at the event, and may contact me about the event.',
          type: 'consent',
          required: true,
        },
      ],
    },
  ],
  successTitle: 'Your place is reserved.',
  successMessage:
    'We’ve saved your registration. Keep your confirmation code — you may be asked for it at the door.',
}
