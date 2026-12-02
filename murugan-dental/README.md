# Murugan Dental Clinic — website

Static multi-page site deployed to Wix Headless hosting.

- Live: https://headless-cohikmptcse-eagaloid-1408.wix-site-host.com
- Wix dashboard: https://manage.wix.com/dashboard/758b6992-4ce6-4e1a-9f08-6b8b59404926
- Wix site ID: `758b6992-4ce6-4e1a-9f08-6b8b59404926`

## Pages
| File | Page |
|---|---|
| `index.html` | Home |
| `dental-implants.html` | Dental Implants landing page |
| `clear-aligners.html` | Clear Aligners & Invisalign landing page |
| `smile-designing.html` | Smile Designing landing page |
| `full-mouth-rehabilitation.html` | Full Mouth Rehabilitation landing page |

## Editing
Content lives in `src/` (`home.py`, `landing.py`, shared blocks in `parts.py`, illustrations in `art.py`).
Rebuild all pages with:

```bash
python3 src/build.py
```

Styles: `assets/site.css`. Motion and interactions: `assets/site.js` (GSAP + ScrollTrigger + Lenis from CDN; the page stays fully readable if they fail to load).
Doctor photo and logo are served from the site's Wix Media Manager; originals are in `assets/img/`.
