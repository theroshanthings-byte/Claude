# Park-West Family Dentistry®: website progress

Status (22 Dec 2026): built and live on the free Wix address. Not connected to www.parkwestclinic.com.

## Links and IDs
| Item | Value |
|---|---|
| Live preview | https://headless-jkkvguvqsln-eagaloid-1408.wix-site-host.com |
| Dashboard | https://manage.wix.com/dashboard/37902e3f-2219-4c97-b305-d5a9c3742845 |
| Wix site ID | 37902e3f-2219-4c97-b305-d5a9c3742845 |
| App ID (public) | b1cbc3c5-58df-4582-a320-c73866ce7046 |
| Booking form ID | 8d5f6ca0-2cd5-4bc0-8d8b-294d11e0d718 |
| Clinic alert automation | 6ab32388-1ecf-48a6-9484-4cf60f5dfc74 (emails parkwestcare@gmail.com) |
| Broken first site, unused | 7af99c0a-2e4c-4abd-a7a0-e1ced13b7fdb (safe to delete, owner to confirm) |

## Decisions
- Wix Headless with Astro, server-rendered on Wix hosting. Every service and guide is its own page file, because Wix's sitemap lists only fixed pages.
- The first Wix site was created half-finished (error 428) and answered 504 on every page, so a new site was made.
- No details of any second doctor, as asked.
- Before/after sliders are drawings, labelled as drawings. No patient photos without consent from the clinic.
- Doctor photos: five poses cut from the 20 supplied thumbnails, enlarged 2x on this machine, colour-corrected and lightly retouched. Face shape and skin tone are not changed.
- No patient quotes (review text was not available) and no "painless" topic, although Google lists it, because the brief bans that claim.
- No star-rating schema: Google does not allow a business to mark up its own reviews.
- Alerts: Wix's built-in alert emails the site owner. A second automation emails the clinic.
- The Wix free-plan badge stays visible; the WhatsApp button and phone bar are moved clear of it.

## How to change and release
1. Edit `site/`, then `npx astro build`.
2. Zip `dist` and `.wix`, and release it to the site ID above with the Wix upload tool.
3. Preview without Wix: `npx astro build --config astro.local.mjs`, then serve `.local/`.

## Waiting on the clinic (nothing invented on the site)
| Item | State |
|---|---|
| Hours | TO CONFIRM. Site shows 9:30-1:30 and 4:30-7:30. Google says mornings from 9 to 2 or 2:30, evenings from 5 to 6:30, 7 or 7:30 depending on the day, and no Wednesday evening. The clinic's own site says 10-7, Practo says 9-2 and 4:30-7 |
| Phone | CONFIRMED by the owner on 22 December 2026: 93843 54888. The Google profile still shows 98947 51309 and needs changing there |
| Phone | 93843 54888 used. Older numbers still appear on the clinic's current site |
| Google rating | DONE. Read from the Google profile on 22 December 2026: 4.9, 348 reviews (327/17/2/0/2 from five to one star). Not live-synced: update `google` in `site/src/data/clinic.ts` and the share image `og.jpg` together |
| "Since 2009", ISO 9001:2015 | Not verified, left off |
| Doctor's years of experience | Sources conflict, left off |
| Parking and access | Unknown, left off |
| Clinic and equipment photos | Needed |
| Before/after patient photos | Needed, with written consent |
| Terms, privacy, medical disclaimer | Drafts. Need a lawyer's review |

## Leftovers
- `site/public/img/doc5.webp` and `doc5-s.webp` are unused and can be deleted.
