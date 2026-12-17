# Legacy ’26 — website

The website for **Legacy ’26, the AIESEC in SLIIT Award Ceremony**. It follows the structure and motion of the
[AIESEC in SLIIT site](https://aiesec-in-sliit.vercel.app/) (opening loader, photo-column hero, pinned kinetic
type, card carousel, page-transition scribble, boxed navigation), recut in the Legacy brand: midnight navy,
gold, marble, Cinzel + Playfair Display + Raleway.

Built with **React 18 + Vite**, GSAP ScrollTrigger for scroll animation, and Lenis for smooth scrolling.

## Pages

| Route        | What it is                                                                                      |
| ------------ | ----------------------------------------------------------------------------------------------- |
| `/`          | Loader → photo-column hero that opens into the logo-reveal film → story → kinetic creed → “four ways to be part of it” cards → what we celebrate → Legacy ’25 fly-through → people preview → invitation |
| `/people`    | Executive Board and Organizing Committee. Placeholder frames until the current team’s photos arrive |
| `/memories`  | All Legacy ’25 photos in a masonry grid with a full-screen viewer                                 |
| `/awards`    | Awards page + **Apply** button that opens the Google Form                                       |
| `/register`  | Custom registration form with photo upload (stored in Google Sheets + Drive)                    |

The **Apply for awards** button in the top bar opens the Google Form directly once its link is set.

## Run it locally

```bash
cd legacy-site
npm install
npm run dev        # http://localhost:5173
```

Add `?noloader` to the URL to skip the opening loader while you work. The loader plays every time the home page loads or is refreshed.

## Everything you’ll edit

| File                           | For                                                                              |
| ------------------------------ | -------------------------------------------------------------------------------- |
| `src/config/site.js`           | Event date (enables the countdown), venue, **awards Google Form link**, awards deadline/categories, **registration endpoint**, opening/closing registrations |
| `src/config/registration.js`   | The registration questions (from *LEGACY 26 – Registration form.docx*), event details and contacts |
| `src/config/footer.js`         | Footer words, links, logos and credits (based on the AIESEC in SLIIT site footer) |
| `src/config/people.js`         | EB / OC names, roles, portfolios, photos, socials                                |
| `public/people/`               | Team portraits (portrait 4:5 works best)                                         |

### Registration questions

Each field is one object in `src/config/registration.js` — `text`, `email`, `tel`, `number`, `date`, `textarea`,
`select`, `radio`, `checkbox`, `consent` or `photo`. Change, reorder or add fields freely; the Google Sheet
creates a column for each new `name` automatically.

`showIf` shows a question (or a whole section) only for certain answers — that’s how AIESECers, non-AIESECers and
alumni each get their own questions: `showIf: { field: 'category', is: ['AIESECer', 'Alumni'] }`. Hidden questions
are never required, and are saved as empty cells so the sheet keeps one tidy column order.

### Team photos

Put files in `public/people/` and fill in a member, e.g.

```js
{ name: 'Firstname Lastname', role: 'Local Committee Vice President', portfolio: 'Marketing',
  photo: '/people/firstname.webp', linkedin: 'https://…', instagram: 'https://…' }
```

Anyone without a `photo` keeps the gold placeholder frame.

Phones load a smaller copy of each portrait from `public/people/sm/` (same file name, 360 px wide). When you add a
new photo, also save a 360 px wide copy there; until you do, phones simply load the full-size photo.

### Photo archive

Photos come from the `../Pictures` folder (your originals are never changed). After adding photos there:

```bash
npm run images     # needs Python + Pillow:  pip install pillow
```

This trims the white sponsor strip the photographers added at the bottom of each photo, makes web-sized WebP
copies in `public/memories/`, and refreshes `src/data/memories.json`.

## Registration storage (Google Sheet + Drive)

Registrations are saved by a small Google Apps Script: details go into a Google Sheet, photos into a private
Google Drive folder, with a link to each photo in the sheet. It’s free, and the committee can read, filter and
export everything in Sheets. **Until it’s connected, the form runs in preview mode** and only saves in the
visitor’s own browser — set this up before sharing the link.

1. Using the committee’s Google account, create a new Google Sheet, e.g. *Legacy ’26 Registrations*.
2. In the sheet: **Extensions → Apps Script**. Delete the sample code, paste in `apps-script/Code.gs`, save.
3. **Deploy → New deployment →** gear icon → **Web app**.
   - Execute as: **Me**
   - Who has access: **Anyone**
4. Click **Deploy**, allow the permissions, and copy the **Web app URL** (ends in `/exec`).
5. Paste it into `src/config/site.js` → `registration.endpoint`, then redeploy the website.
6. Test once: submit the form, and a **Registrations** tab plus a Drive folder *Legacy 26 — Registration photos*
   will appear. Opening the Web app URL in a browser should show `{"ok":true,…}`.

If you edit the script later: **Deploy → Manage deployments → ✏️ → Version: New version → Deploy** (the URL stays
the same). Photos stay private to the account that owns the script; share the folder only with the OC.

Registration has three states, set with `registration.status` in `site.js`:
`'soon'` (every Register button says it is opening soon and the page shows the event details instead of the form),
`'open'` (the form is live) and `'closed'` (the page shows `closedMessage`). The form, the Sheet and `/admin` keep
working in every state, so switching to `'open'` is all it takes on launch day. To show the delegates’ WhatsApp group on the
confirmation ticket, paste its invite link into `registration.whatsappGroup`.

## Delegates dashboard (`/admin`)

A private page at **`/admin`** (e.g. `https://<your-site>/admin`) — not linked anywhere on the site and hidden from
search engines. It reads the registrations live from the Google Sheet through the same Apps Script:

- totals (delegates, AIESECers / non-AIESECers / alumni, veg vs non-veg meals, friends and family coming,
  expected attendance, memories shared) — they follow the filters, so you can see e.g. “Alumni · Vegetarian”;
- registrations per day, and breakdowns by faculty, year, front office and back office;
- a searchable list (name, email, phone, confirmation code) with filters; click a delegate to see every answer
  and their memory photo;
- **Export to Excel (CSV)** of the filtered list.

**Setup (once, after “Registration storage” above):**

1. Paste the latest `apps-script/Code.gs` into the Apps Script editor and save.
2. **Project Settings (⚙) → Script Properties → Add script property**: name `ADMIN_PASSWORD`, value = a strong
   password for the committee (long — e.g. four random words). Share it only with the OC.
3. **Deploy → Manage deployments → ✏️ → Version: New version → Deploy** (the URL stays the same).
4. Open `/admin` and sign in with that password.

The password is checked by the Google script, never stored in the website code; the browser forgets it when the
tab is closed. After 15 wrong passwords within 10 minutes, sign-in pauses for 10 minutes. To change the password,
just edit the Script Property — no redeploy needed. While `registration.endpoint` is empty, `/admin` runs in
preview mode with the test registrations made in that browser.

## Host on GitHub Pages (free)

The repository already contains a workflow (`.github/workflows/deploy.yml`) that builds and publishes the site
every time you push to `main`.

1. On github.com: **New repository** → name it, e.g. `legacy-26` → **Public** (GitHub Pages is free for public
   repositories) → don’t add a README → **Create repository**.
2. Upload this `legacy-site` folder as the repository (not the whole `Web` folder — the workflow file must sit at
   the top of the repository). From inside `legacy-site`:

   ```bash
   git init
   git add .
   git commit -m "Legacy 26 website"
   git branch -M main
   git remote add origin https://github.com/<your-username>/legacy-26.git
   git push -u origin main
   ```

3. In the repository: **Settings → Pages → Build and deployment → Source: GitHub Actions**.
4. Open the **Actions** tab and wait for *Deploy to GitHub Pages* to turn green (about a minute). If it ran before
   step 3 and failed, click it → **Re-run all jobs**.
5. The site is live at `https://<your-username>.github.io/legacy-26/`.

Every later change is just `git add . && git commit -m "…" && git push` — it redeploys automatically.

Notes

- The site works from the `/legacy-26/` sub-folder automatically; the address is worked out from the repository
  name, so renaming the repository is fine.
- Refreshing on `/register`, `/people`, etc. works: the workflow copies the app to `404.html`, which GitHub Pages
  serves for those addresses.
- **Custom domain** (e.g. `legacy.example.com`): Settings → Pages → Custom domain. The workflow picks it up on the
  next deploy; no code change needed.
- To publish under an organisation account (e.g. an AIESEC in SLIIT GitHub org), create the repository there
  instead — the steps are the same.

## Deploy on Vercel

1. Push this folder to a GitHub repository (either the whole `Web` folder or just `legacy-site`).
2. In Vercel: **Add New → Project →** import the repository.
3. If you pushed the whole `Web` folder, set **Root Directory** to `legacy-site`.
4. Framework preset **Vite** (build `npm run build`, output `dist`) — detected automatically.
5. Deploy. `vercel.json` already handles page refreshes on `/people`, `/register`, etc.

## Before launch

- [ ] Paste the awards Google Form link (`site.js → links.awardsForm`)
- [ ] Connect registration storage (`site.js → registration.endpoint`) and do one test submission
- [ ] Replace the placeholder registration questions
- [ ] Event date, venue (and dress code if any)
- [ ] EB and OC names, roles and photos
- [ ] Footer credits
- [ ] Check on a real phone (iOS Safari + Android Chrome)
