# Prompt for Claude Code: Park-West Family Dentistry® website

Paste everything below the line into Claude Code. Attach or point it to the `PW_Website_Kit_v2` folder (Frames/, Logo/, this file).

---

Build a launch-ready, premium dental website for **Park-West Family Dentistry®**, Saibaba Colony, Coimbatore. It needs treatments, doctor profiles, a booking CTA, and a floating WhatsApp button. Build it on **Wix using the Wix Website Dev MCP**: the same setup used for the Cure Metrics site (code written and uploaded through `StartDeployWebsite`). Call `WixREADME` first.

Work fully in the cloud and don't stop until the site is built, deployed and checked. Don't ask me for permission on build decisions; make the sensible call and note it in `PROGRESS.md`. The only things that need my yes are listed under "Hard rules".

## 0. Long-running task: keep going

- Keep a `PROGRESS.md` in the working folder. After every finished step, write what's done, what's next, and any decision taken. Also record the Wix site ID and preview URL.
- If you hit a usage or token limit, stop at a clean point and update `PROGRESS.md`. When the session resumes (try again after 30 minutes, or at the reset time the limit message gives), read `PROGRESS.md` first and continue from the next step. Never restart from zero.
- If you can schedule a follow-up for yourself in this environment, set one for the reset time so the work resumes without me.

## 1. Research before building (save findings to `research.md`)

**a) The clinic.** Search the web and verify every fact below. If a source disagrees, prefer the clinic's own pages and Google Business Profile, and list the conflicts in `research.md`.
- Existing site: www.parkwestclinic.com. Read it and reuse any real content, doctor qualifications and services.
- Google Business Profile "Park West Dental": rating, review count, hours, map link, photos.
- Practo, Drlogy, Justdial and WhatClinic listings for Park-West Family Dentistry.
- Instagram @parkwestcbe: services they promote, tone, doctor tags.

**b) Competitors and design references.** Study 6–8 top dental clinic websites: 3–4 premium Indian clinics (Coimbatore, Chennai, Bangalore, Mumbai) and 3–4 international benchmarks known for premium design. For each, note:
- Hero layout
- How they show doctors
- Treatment page structure
- Booking flow
- Trust signals
- Mobile behaviour

Pick the patterns that fit a calm, premium, family-dentistry feel. Don't copy any text, images or layouts one-to-one.

## 2. Clinic facts (starting point: verify in step 1)

| Field | Value |
|---|---|
| Name on site | Park-West Family Dentistry® (always with ®). Google name: "Park West Dental" |
| Tagline | smile.empowered |
| Address | 54, Bharathi Park 7th Cross, next to ICICI Bank, Saibaba Colony, Coimbatore, Tamil Nadu 641043 |
| Phone / WhatsApp | 93843 54888 (primary, used on all reels). Old listings show 098947 51309: flag which is current |
| Website | www.parkwestclinic.com |
| Instagram | @parkwestcbe |
| Hours (from listings, verify) | Mon–Sat 9:30 AM–1:30 PM and 4:30 PM–7:30 PM; Sunday closed |
| Established | 2009; listings say ISO 9001:2015 certified (verify before using) |
| Doctors | Dr. Abhishek John Samuel (cosmetic/aesthetic dentist, implantologist per listings); Dr. Jane Elizabeth John. Get qualifications from the clinic site or GBP; if none are found, leave a clearly marked placeholder, never invent degrees |
| Clinic's own welcome line | "Our highest priority is providing the very best international-standard dental care, but at the same time, creating a pleasant and relaxing dental experience." |

**Treatments** (from the clinic's own posts):
- Dental implants
- Root canal treatment
- Laser gum surgery
- Invisalign / clear aligners
- Orthodontic braces
- Wisdom tooth removal
- Teeth whitening
- Ceramic veneers
- Zirconia crowns
- Smile design
- Dentures
- Kids' dentistry
- Snoring appliances

## 3. Brand

- **Colours:**
  - Primary #479B96
  - Secondary #2E7A75
  - Mint #7FE0D6
  - Pearl #A8F0E8
  - Deep teal #163E3B (dark sections, footer)
  - Ink #0B2220 (text)
  - Lots of white and warm off-white space.
- **Fonts:** Inter Tight (headings and body). Playfair Display Bold Italic for one or two accent words per heading, in a teal gradient (the same look as the reels).
- **Feel:** calm, premium, clinical but warm. No stock-photo clutter, no loud gradients, no glow effects.

**Logo** (`Logo/`; use the `_R` versions):

| File | Use |
|---|---|
| `PW_Logo_Full_Color_R.png` | Header on light backgrounds |
| `PW_Logo_Full_White_R.png` / `PW_Logo_Full_Reverse_DarkBG_R.png` | Footer and dark sections |
| `PW_Icon_Color_R.png` | Favicon and small marks |

**Doctor photos** (`Frames/`, all Dr. Abhishek John Samuel, 1080×920 / 1080×900):

| File | Pose | Suggested use |
|---|---|---|
| `PW_web_01_calm_hands_clasped.jpg` | Calm, mouth closed | Doctor profile / About |
| `PW_web_02_explaining.jpg` | Explaining with hand | "Why choose us" / patient education |
| `PW_web_03_talking_to_patient.jpg` | Speaking to camera | Consultation / booking section |
| `PW_web_04_closeup.jpg` | Close, steady look | Hero (right side, or with a soft gradient mask) |
| `PW_web_05_hands_together.jpg` | Close, hands together | Doctor card / contact |

- Upload them with `UploadImageToWixSite`.
- Don't crop the face. Use `object-position` so the face stays in frame on mobile.
- There is no photo of Dr. Jane: use a tasteful initials/monogram card until a real photo comes.

## 4. Site structure

**1. Home**
- Hero:
  - Headline about family dental care in Coimbatore
  - Tagline "smile.empowered"
  - Primary CTA "Book your consultation"
  - Secondary CTA "WhatsApp us"
  - Doctor photo
- Trust strip: since 2009, ISO certified (if verified), Google rating (only the real number, with a link to GBP)
- Treatments grid: 6 featured treatments plus a "View all" link
- Why Park-West: 4 points drawn from real facts
- Doctors preview
- How a visit works: 3 steps
- Location with an embedded Google map and hours
- Final booking CTA band in deep teal

**2. Treatments:** an overview page, plus one page per main treatment (implants, root canal, aligners/Invisalign, braces, whitening, veneers & crowns, kids' dentistry, gum care). Each page has:
- What it is
- Who it's for
- What to expect, step by step
- Recovery basics
- FAQ (3–5)
- A CTA

Write plain, accurate patient-education text. Don't promise results, quote prices, or claim "painless" / "100%" / "best".

**3. Doctors:** profiles for both doctors.

**4. About:** clinic story (2009 onward), approach, facilities.

**5. Contact / Book:**
- Booking form: name, phone, preferred date, time slot, treatment of interest, message. Store submissions in Wix and email the clinic.
- Click-to-call, WhatsApp, map, hours.

**6. Global elements:**
- Sticky header with a "Book" button.
- Floating WhatsApp button on every page: `https://wa.me/919384354888?text=Hi%20Park-West%2C%20I%27d%20like%20to%20book%20a%20consultation`.
- Mobile sticky bottom bar with Call, WhatsApp and Book.
- Footer: logo, address, hours, phone, Instagram, quick links.

## 5. Quality bar

- **Mobile first:** most patients will come from Instagram on phones. Test at 375px, 768px and 1440px.
- **Speed:** compressed WebP images, lazy loading, no heavy libraries. Aim for 90+ on Lighthouse for performance and accessibility on mobile.
- **SEO:**
  - Title and meta description for each page ("Dentist in Saibaba Colony, Coimbatore", "Dental implants in Coimbatore", and so on).
  - LocalBusiness/Dentist schema with the address, hours, phone and geo.
  - Open Graph image.
  - sitemap.xml.
- **Accessibility:** WCAG AA contrast (check teal text on white), alt text on every image, visible focus states, form labels.
- **Motion:** subtle fade/slide on scroll only, and respect `prefers-reduced-motion`.

## 6. Hard rules

1. Never invent reviews, testimonials, star ratings, patient counts, prices, degrees or awards. Use only verified facts; anything unverified becomes a marked placeholder listed in `PROGRESS.md`.
2. No before/after patient photos unless the clinic supplies them with consent.
3. No medical claims beyond standard patient-education information.
4. "Park-West Family Dentistry®" always carries the ®.
5. Deploy to the free Wix preview/site URL. **Ask me first** before:
   - buying a Wix plan or domain,
   - connecting or pointing www.parkwestclinic.com (an existing site may be live there),
   - publishing anything under the clinic's live domain.
6. No API keys or secrets in the site code.

## 7. Finish

1. Open the deployed site at 375px and 1440px, screenshot every page, and fix anything broken, overflowing or misaligned.
2. Click every CTA: call link, WhatsApp link, booking form (submit a test entry, then delete it), map.
3. Report back with:
   - the live preview URL,
   - a page list,
   - the open placeholders and facts I need to confirm (phone number, hours, doctor qualifications, Dr. Jane's photo),
   - one honest weak spot.
