"""Shared building blocks for the Murugan Dental Clinic site."""
import json

PHONE = "+917904279585"
PHONE_TXT = "+91 79042 79585"
WA = "917904279585"
DOCTOR_IMG = "https://static.wixstatic.com/media/070915_2e59a744624041708b67bde8ed90271f~mv2.png"
LOGO_IMG = "https://static.wixstatic.com/media/070915_9e1d5c0195e94f709a48d5108fc272da~mv2.png"
FAVICON = "https://static.wixstatic.com/media/070915_252dcbfa76044938b3badd9bd34b1f47~mv2.png"
MAPS = "https://www.google.com/maps?cid=15274262004874429888"
DIRECTIONS = "https://www.google.com/maps/dir/?api=1&destination=11.0984856,77.3555295"
ADDRESS = "Sri GP Complex, Kangayam Cross Road, near Usha Theatre Signal, Pudhukkadu, Tiruppur, Tamil Nadu 641604"

ICONS = {
    "phone": '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/>',
    "pin": '<path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/>',
    "clock": '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    "arrow": '<path d="M5 12h14M13 6l6 6-6 6"/>',
    "arrow-ur": '<path d="M7 17L17 7M8 7h9v9"/>',
    "chev": '<path d="M6 9l6 6 6-6"/>',
    "check": '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
    "shield": '<path d="M12 3l8 3v6c0 5-3.6 8.6-8 9.9C7.6 20.6 4 17 4 12V6z"/><path d="M9 12l2 2 4-4"/>',
    "star": '<path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9 6.8 19.6l1-5.8L3.5 9.7l5.9-.9z"/>',
    "tooth": '<path d="M7.5 3C5 3 3.5 5 3.5 7.5c0 3 1.5 4.5 2 7 .5 3 1 6.5 2.5 6.5s1.8-4 2.8-6c.4-.8 1-.9 1.2-.9s.8.1 1.2.9c1 2 1.3 6 2.8 6s2-3.5 2.5-6.5c.5-2.5 2-4 2-7C20.5 5 19 3 16.5 3c-2 0-2.8 1-4.5 1S9.5 3 7.5 3z"/>',
    "implant": '<path d="M7 3h10l-1 5H8z"/><path d="M9 8h6v2H9z"/><path d="M9.5 10h5l-.5 2h-4zM10 12h4l-.4 2h-3.2zM10.4 14h3.2l-.3 2h-2.6zM10.7 16h2.6L12 21z"/>',
    "aligner": '<path d="M3 14c0-5 4-8 9-8s9 3 9 8"/><path d="M6 14.5c0-3.5 2.7-5.5 6-5.5s6 2 6 5.5"/><path d="M3 14c1 1.5 2 1.5 3 .5M18 14.5c1 1 2 1 3-.5"/>',
    "sparkle": '<path d="M12 3l1.8 4.7L18.5 9l-4.7 1.8L12 15.5l-1.8-4.7L5.5 9l4.7-1.3z"/><path d="M18 15l.8 2.2L21 18l-2.2.8L18 21l-.8-2.2L15 18l2.2-.8z"/>',
    "smile": '<circle cx="12" cy="12" r="9"/><path d="M8 14s1.5 2.5 4 2.5 4-2.5 4-2.5M9 9.5h.01M15 9.5h.01"/>',
    "layers": '<path d="M12 3l9 5-9 5-9-5z"/><path d="M3 13l9 5 9-5"/>',
    "root": '<path d="M8 3c-2 0-3.5 1.6-3.5 4 0 2.6 1.4 3.8 1.8 6 .4 2.6.9 6 2.2 6 1.6 0 1.2-6 3.5-6s1.9 6 3.5 6c1.3 0 1.8-3.4 2.2-6 .4-2.2 1.8-3.4 1.8-6 0-2.4-1.5-4-3.5-4-1.6 0-2.4.9-4 .9S9.6 3 8 3z"/><path d="M12 8v8" stroke-dasharray="2 2"/>',
    "fill": '<path d="M7.5 3C5 3 3.5 5 3.5 7.5c0 3 1.5 4.5 2 7 .5 3 1 6.5 2.5 6.5s1.8-4 2.8-6c.4-.8 1-.9 1.2-.9s.8.1 1.2.9c1 2 1.3 6 2.8 6s2-3.5 2.5-6.5c.5-2.5 2-4 2-7C20.5 5 19 3 16.5 3c-2 0-2.8 1-4.5 1S9.5 3 7.5 3z"/><circle cx="12" cy="8.5" r="2"/>',
    "clean": '<path d="M4 20l7-7"/><path d="M14 4l6 6-5 5-6-6z"/><path d="M9 9l6 6"/>',
    "extract": '<path d="M12 2v6M9 5l3 3 3-3"/><path d="M8 11c-1.6 0-2.8 1.2-2.8 3 0 2 1 3 1.4 4.6.3 1.6.6 3.4 1.6 3.4 1.2 0 1.1-3.5 3.8-3.5s2.6 3.5 3.8 3.5c1 0 1.3-1.8 1.6-3.4.4-1.6 1.4-2.6 1.4-4.6 0-1.8-1.2-3-2.8-3-1.3 0-2 .7-4 .7s-2.7-.7-4-.7z"/>',
    "crown": '<path d="M4 9l3 3 5-6 5 6 3-3-1.5 9h-13z"/><path d="M5.5 21h13"/>',
    "denture": '<path d="M3 10c0-3 4-5 9-5s9 2 9 5v3c0 2-1 3-3 3H6c-2 0-3-1-3-3z"/><path d="M7 10v3M10 10v3M14 10v3M17 10v3"/>',
    "kid": '<circle cx="12" cy="7" r="3.5"/><path d="M5 21c0-4 3-7 7-7s7 3 7 7"/><path d="M10.5 7.5s.6.8 1.5.8 1.5-.8 1.5-.8"/>',
    "gum": '<path d="M3 9c3 2 6 2 9 2s6 0 9-2"/><path d="M5 10.5v4c0 2 1 4 2.5 4S9 17 9 15v-3.5M15 11.5V15c0 2 .5 3.5 1.5 3.5s2.5-2 2.5-4v-4"/>',
    "braces": '<rect x="3" y="8" width="18" height="8" rx="4"/><path d="M7 8v8M12 8v8M17 8v8M3 12h18"/>',
    "alert": '<path d="M12 3l9.5 17h-19z"/><path d="M12 10v4M12 17h.01"/>',
    "veneer": '<path d="M8 3h8c1.5 0 2.5 1 2.5 2.5V15c0 3.5-3 6-6.5 6S5.5 18.5 5.5 15V5.5C5.5 4 6.5 3 8 3z"/><path d="M8.5 6c1 .6 2.2 1 3.5 1s2.5-.4 3.5-1"/>',
    "scan": '<path d="M4 8V5a1 1 0 0 1 1-1h3M16 4h3a1 1 0 0 1 1 1v3M20 16v3a1 1 0 0 1-1 1h-3M8 20H5a1 1 0 0 1-1-1v-3"/><path d="M4 12h16"/>',
    "heart": '<path d="M12 20s-7-4.4-9-9a5 5 0 0 1 9-3 5 5 0 0 1 9 3c-2 4.6-9 9-9 9z"/>',
    "users": '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c0-3.6 2.9-6.5 6.5-6.5s6.5 2.9 6.5 6.5"/><path d="M16 4.5a3.5 3.5 0 0 1 0 7M18 13.8c2 .8 3.5 3 3.5 5.7"/>',
    "wallet": '<rect x="3" y="6" width="18" height="14" rx="3"/><path d="M3 10h18M16 15h2"/>',
    "calendar": '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/>',
    "moon": '<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>',
    "eye": '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    "bolt": '<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>',
    "infinity": '<path d="M6.5 8.5C3 8.5 3 15.5 6.5 15.5S11 12 12 12s2.5 3.5 5.5 3.5S21 8.5 17.5 8.5 13 12 12 12 9.5 8.5 6.5 8.5z"/>',
    "food": '<path d="M7 3v8M5 3v5a2 2 0 0 0 4 0V3M7 11v10"/><path d="M17 3c-1.7 1-3 3.5-3 6.5V13h3v8"/>',
    "mic": '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>',
    "face": '<path d="M12 3c4.4 0 7 3.3 7 8 0 5-3 10-7 10s-7-5-7-10c0-4.7 2.6-8 7-8z"/><path d="M9 15s1.2 1.5 3 1.5 3-1.5 3-1.5"/>',
    "grid": '<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M9 3v18M15 3v18M3 9h18M3 15h18"/>',
    "chat": '<path d="M4 5h16v11H9l-5 4z"/>',
    "plus": '<path d="M12 5v14M5 12h14"/>',
    "drop": '<path d="M12 3s-6 6.8-6 11a6 6 0 0 0 12 0c0-4.2-6-11-6-11z"/><path d="M9.5 14.5a2.5 2.5 0 0 0 2.5 2.5"/>',
    "steth": '<path d="M5 3v5a4 4 0 0 0 8 0V3"/><path d="M9 12v2a5 5 0 0 0 10 0v-2"/><circle cx="19" cy="10" r="2"/>',
}


def ico(name, cls="ico"):
    return f'<svg class="{cls}" viewBox="0 0 24 24" aria-hidden="true">{ICONS[name]}</svg>'


WA_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true" class="ico ico-fill"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm5.3 14.1c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .2-3.3-.7-2.8-1.1-4.6-4-4.7-4.2-.1-.2-1.1-1.5-1.1-2.9s.7-2.1 1-2.4c.3-.3.6-.3.8-.3h.6c.2 0 .4 0 .6.5l.9 2.1c.1.2.1.4 0 .5l-.4.6-.4.4c-.1.1-.3.3-.1.6.2.3.8 1.3 1.7 2.1 1.2 1 2.1 1.4 2.4 1.5.3.1.5.1.6-.1l.9-1.1c.2-.3.4-.2.7-.1l2 1c.3.1.5.2.6.3.1.2.1.8-.1 1.4z"/></svg>'

G_SVG = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path fill="#4285F4" d="M22.6 12.2c0-.8-.1-1.5-.2-2.2H12v4.2h6a5.1 5.1 0 0 1-2.2 3.4v2.8h3.6c2-1.9 3.2-4.7 3.2-8.2z"/><path fill="#34A853" d="M12 23c3 0 5.5-1 7.3-2.7l-3.6-2.8c-1 .7-2.2 1.1-3.7 1.1-2.9 0-5.3-1.9-6.2-4.5H2.1v2.9A11 11 0 0 0 12 23z"/><path fill="#FBBC05" d="M5.8 14.1a6.6 6.6 0 0 1 0-4.2V7H2.1a11 11 0 0 0 0 10z"/><path fill="#EA4335" d="M12 5.4c1.6 0 3 .6 4.2 1.6l3.1-3.1A11 11 0 0 0 2.1 7l3.7 2.9C6.7 7.3 9.1 5.4 12 5.4z"/></svg>'


def wa(text):
    from urllib.parse import quote
    return f"https://wa.me/{WA}?text={quote(text)}"


TREATMENT_PAGES = [
    ("dental-implants.html", "Dental Implants", "Fixed, permanent tooth replacement", "implant"),
    ("clear-aligners.html", "Clear Aligners & Invisalign", "Invisible teeth straightening", "aligner"),
    ("smile-designing.html", "Smile Designing", "Digitally planned smile makeovers", "sparkle"),
    ("full-mouth-rehabilitation.html", "Full Mouth Rehabilitation", "Rebuild bite, function & looks", "layers"),
]

TX_OPTIONS = [
    "Dental check-up / consultation", "Tooth pain / emergency", "Root canal treatment", "Dental implants",
    "Clear aligners / Invisalign", "Braces", "Smile designing / veneers", "Full mouth rehabilitation",
    "Crowns & bridges", "Dentures", "Teeth cleaning / scaling", "Teeth whitening", "Tooth / wisdom tooth removal",
    "Kids dentistry", "Diabetes / general physician consultation", "Something else",
]


def head(title, desc, canonical, extra_ld=None, og_img=DOCTOR_IMG):
    ld = [{
        "@context": "https://schema.org",
        "@type": "Dentist",
        "name": "Murugan Dental Clinic",
        "alternateName": "Murugan Clinic Tiruppur",
        "image": DOCTOR_IMG,
        "logo": LOGO_IMG,
        "telephone": "+91-7904279585",
        "priceRange": "₹₹",
        "address": {"@type": "PostalAddress", "streetAddress": "Sri GP Complex, Kangayam Cross Road, near Usha Theatre Signal, Pudhukkadu", "addressLocality": "Tiruppur", "addressRegion": "Tamil Nadu", "postalCode": "641604", "addressCountry": "IN"},
        "geo": {"@type": "GeoCoordinates", "latitude": 11.0984856, "longitude": 77.3555295},
        "openingHoursSpecification": [
            {"@type": "OpeningHoursSpecification", "dayOfWeek": ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"], "opens": "08:30", "closes": "22:00"},
            {"@type": "OpeningHoursSpecification", "dayOfWeek": "Sunday", "opens": "09:00", "closes": "22:00"},
        ],
        "hasMap": MAPS,
        "employee": [{"@type": "Person", "name": "Dr. Hemalathaa", "jobTitle": "Lead Dentist"}, {"@type": "Person", "name": "Dr. J. Sakthi Murugan", "jobTitle": "Physician – Diabetes & General Medicine", "hasCredential": ["MD Physician (UKR)", "CPCDM", "PGDOM", "PGDCC", "CPE"]}],
    }]
    if extra_ld:
        ld.extend(extra_ld)
    lds = "\n".join(f'<script type="application/ld+json">{json.dumps(x, ensure_ascii=False)}</script>' for x in ld)
    return f"""<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>{title}</title>
<meta name="description" content="{desc}">
<meta name="theme-color" content="#06182A">
<link rel="canonical" href="{canonical}">
<meta property="og:type" content="website">
<meta property="og:title" content="{title}">
<meta property="og:description" content="{desc}">
<meta property="og:image" content="{og_img}">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="{FAVICON}" type="image/png">
<link rel="apple-touch-icon" href="{FAVICON}">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="preconnect" href="https://static.wixstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Noto+Sans+Tamil:wght@500;600&display=swap" rel="stylesheet">
<link rel="stylesheet" href="assets/site.css">
{lds}
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
<div class="progress" aria-hidden="true"></div>
<div class="cursor" aria-hidden="true"></div>
"""


def header(active=""):
    dd = "".join(
        f'<a href="{href}"><span class="dd-ic">{ico(ic)}</span><span><b>{name}</b><small>{sub}</small></span></a>'
        for href, name, sub, ic in TREATMENT_PAGES
    )
    mlinks = "".join(f'<a href="{h}">{n}<small>{s}</small></a>' for h, n, s, _ in TREATMENT_PAGES)
    cur = lambda k: ' aria-current="page"' if k == active else ""
    return f"""
<div class="topbar">
  <div class="wrap">
    <span class="tb-l">{ico('clock')}Open all 7 days · 8:30 AM – 10:00 PM</span>
    <div class="tb-r">
      <a href="tel:{PHONE}">{ico('phone')}{PHONE_TXT}</a>
      <a href="{DIRECTIONS}" target="_blank" rel="noopener">{ico('pin')}Near Usha Theatre Signal, Tiruppur</a>
    </div>
  </div>
</div>
<header class="hdr">
  <div class="wrap">
    <a class="brand" href="index.html" aria-label="Murugan Dental Clinic home">
      <img src="{LOGO_IMG}/v1/fit/w_120,h_150,q_90,enc_auto/logo.png" alt="" width="42" height="54">
      <span><b>Murugan</b><small>Dental Clinic</small></span>
    </a>
    <nav class="nav" aria-label="Main">
      <a href="index.html"{cur('home')}>Home</a>
      <div class="dd">
        <button type="button" aria-expanded="false" aria-haspopup="true">Specialities {ico('chev')}</button>
        <div class="dd-menu">{dd}</div>
      </div>
      <a href="index.html#treatments" class="hide-md">All Treatments</a>
      <a href="index.html#doctor">Our Dentist</a>
      <a href="index.html#reviews" class="hide-md">Reviews</a>
      <a href="index.html#visit">Contact</a>
    </nav>
    <div class="hdr-cta">
      <a class="hdr-call" href="tel:{PHONE}">{ico('phone')}<span>{PHONE_TXT}</span></a>
      <a class="btn btn-teal" href="#book">Book Visit {ico('arrow', 'ico arr')}</a>
      <button class="burger" type="button" aria-label="Menu" aria-expanded="false" aria-controls="mnav"><span></span><span></span></button>
    </div>
  </div>
</header>
<nav class="mnav" id="mnav" aria-label="Mobile">
  <a href="index.html">Home<small>Murugan Dental Clinic</small></a>
  {mlinks}
  <a href="index.html#treatments">All Treatments<small>Root canals, kids, cleaning & more</small></a>
  <a href="index.html#doctor">Our Dentist<small>Dr. Hemalathaa</small></a>
  <a href="index.html#visit">Visit &amp; Contact<small>Open 7 days till 10 PM</small></a>
  <a class="btn btn-teal" href="#book">Book an Appointment</a>
</nav>
"""


def booking(selected="Dental check-up / consultation", src="Home"):
    opts = "".join(f'<option{" selected" if o == selected else ""}>{o}</option>' for o in TX_OPTIONS)
    slots = "".join(
        f'<label><input type="radio" name="slot" value="{v}"{" checked" if i == 0 else ""}><span>{v}</span></label>'
        for i, v in enumerate(["Morning", "Afternoon", "Evening", "Late evening"])
    )
    return f"""
<section class="sec dark" id="book">
  <div class="wrap book-grid">
    <div data-r="left">
      <p class="eyebrow"><i></i>Book your visit</p>
      <h2 data-split>Your appointment is <em class="s">one message</em> away.</h2>
      <p class="lead">Fill this in and WhatsApp opens with everything ready to send. Our team replies to confirm your slot, usually within working hours the same day.</p>
      <div class="contact-list">
        <a href="tel:{PHONE}">{ico('phone')}<span><small>Call the clinic</small><b>{PHONE_TXT}</b></span></a>
        <a href="{wa('Hello Murugan Dental Clinic, I would like to book an appointment.')}" target="_blank" rel="noopener">{WA_SVG.replace('class="ico ico-fill"', 'class="ico ico-fill"')}<span><small>WhatsApp</small><b>Chat with our team</b></span></a>
        <div>{ico('clock')}<span><small>Timings</small><b>Mon–Sat 8:30 AM – 10 PM · Sun 9 AM – 10 PM</b></span></div>
      </div>
    </div>
    <form class="form" id="book-form" novalidate data-r="up">
      <h3>Request an appointment</h3>
      <p>Takes 20 seconds. No payment needed to book.</p>
      <input type="hidden" name="src" value="{src}">
      <div class="row2">
        <div class="field"><input id="f-name" name="name" type="text" autocomplete="name" required placeholder=" "><label for="f-name">Full name</label></div>
        <div class="field"><input id="f-phone" name="phone" type="tel" inputmode="tel" autocomplete="tel" required placeholder=" "><label for="f-phone">Mobile number</label></div>
      </div>
      <div class="field"><select id="f-tx" name="tx">{opts}</select><label for="f-tx">Treatment</label></div>
      <div class="field"><input id="f-date" name="date" type="date"><label for="f-date">Preferred date</label></div>
      <div class="chips-sel" role="radiogroup" aria-label="Preferred time">{slots}</div>
      <p class="err" role="alert" hidden>Please enter your name and a valid 10-digit mobile number.</p>
      <button class="btn btn-teal btn-lg btn-block" type="submit">{WA_SVG} Send on WhatsApp</button>
      <p class="note">Your details go straight to the clinic on WhatsApp. Nothing is stored on this website.</p>
    </form>
  </div>
</section>
"""


def visit():
    rows = "".join(
        f'<tr data-d="{d}"><th>{n}</th><td>{t}</td></tr>'
        for d, n, t in [(1, "Monday", "8:30 AM – 10:00 PM"), (2, "Tuesday", "8:30 AM – 10:00 PM"), (3, "Wednesday", "8:30 AM – 10:00 PM"), (4, "Thursday", "8:30 AM – 10:00 PM"), (5, "Friday", "8:30 AM – 10:00 PM"), (6, "Saturday", "8:30 AM – 10:00 PM"), (0, "Sunday", "9:00 AM – 10:00 PM")]
    )
    return f"""
<section class="sec" id="visit">
  <div class="wrap">
    <div class="sec-head split">
      <div><p class="eyebrow"><i></i>Visit us</p><h2 data-split>Right at the <em class="s">Usha Theatre</em> signal.</h2></div>
      <p class="lead" data-r="up">Easy to reach from the Tiruppur old bus stand, Kangayam Road and Pudhukkadu, with early-morning and late-evening slots for working families.</p>
    </div>
    <div class="visit-grid">
      <div class="visit-card" data-r="left">
        <span class="open-now"><i></i><span>Open all week</span></span>
        <h3 style="margin-top:1.2rem">Murugan Dental Clinic</h3>
        <p style="color:var(--muted);margin:0">{ADDRESS}</p>
        <div class="landmarks"><span>Kangayam Cross Road</span><span>Near Usha Theatre</span><span>Sri GP Complex</span></div>
        <table class="hours"><tbody>{rows}</tbody></table>
        <div class="hero-ctas" style="margin:0">
          <a class="btn btn-navy" href="{DIRECTIONS}" target="_blank" rel="noopener">{ico('pin')} Get directions</a>
          <a class="btn btn-line" href="tel:{PHONE}">{ico('phone')} Call now</a>
        </div>
      </div>
      <div class="map" data-r="clip">
        <iframe title="Map to Murugan Dental Clinic, Tiruppur" src="https://maps.google.com/maps?q=11.0984856,77.3555295&z=16&output=embed" loading="lazy" referrerpolicy="no-referrer-when-downgrade"></iframe>
      </div>
    </div>
  </div>
</section>
"""


def footer():
    tlinks = "".join(f'<a href="{h}">{n}</a>' for h, n, _, _ in TREATMENT_PAGES)
    return f"""
<footer class="ftr">
  <div class="wrap">
    <div class="ftr-grid">
      <div>
        <a class="brand" href="index.html"><img src="{LOGO_IMG}/v1/fit/w_120,h_150,q_90,enc_auto/logo.png" alt="" width="42" height="54"><span><b style="color:#fff">Murugan</b><small>Dental Clinic</small></span></a>
        <p>Painless, precise dentistry in Tiruppur, led by Dr. Hemalathaa. Implants, aligners, smile design and complete family dental care, open 7 days till 10 PM.</p>
        <p class="tamil" style="color:var(--teal-2)">உங்கள் புன்னகை, எங்கள் பொறுப்பு</p>
      </div>
      <div><h4>Specialities</h4>{tlinks}</div>
      <div><h4>Clinic</h4><a href="index.html#treatments">All treatments</a><a href="index.html#doctor">Our dentist</a><a href="index.html#reviews">Patient reviews</a><a href="index.html#faq">FAQs</a><a href="index.html#visit">Directions</a></div>
      <div><h4>Contact</h4><a href="tel:{PHONE}">{PHONE_TXT}</a><a href="{wa('Hello Murugan Dental Clinic')}" target="_blank" rel="noopener">WhatsApp us</a><a href="{MAPS}" target="_blank" rel="noopener">Google Maps</a><p style="margin-top:.6rem">Mon–Sat 8:30 AM – 10 PM<br>Sunday 9 AM – 10 PM</p></div>
    </div>
    <div class="ftr-base"><p>© <span id="yr">2026</span> Murugan Dental Clinic, Tiruppur. All rights reserved.</p><p>Treatment outcomes vary from person to person. Information here is general and not a substitute for a dental consultation.</p></div>
    <div class="ftr-big" aria-hidden="true">Murugan Dental</div>
  </div>
</footer>
<a class="wa-fab" href="{wa('Hello Murugan Dental Clinic, I would like to book an appointment.')}" target="_blank" rel="noopener" aria-label="Chat on WhatsApp">{WA_SVG}</a>
<button class="totop" type="button" aria-label="Back to top"><svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="22"/></svg>{ico('chev').replace('<path d="M6 9l6 6 6-6"/>', '<path d="M6 15l6-6 6 6"/>')}</button>
<nav class="mbar" aria-label="Quick actions">
  <a href="tel:{PHONE}">{ico('phone')}Call</a>
  <a class="wa" href="{wa('Hello Murugan Dental Clinic, I would like to book an appointment.')}" target="_blank" rel="noopener">{WA_SVG}WhatsApp</a>
  <a class="main" href="#book">{ico('calendar')}Book Visit</a>
</nav>
<script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/gsap.min.js" defer></script>
<script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/ScrollTrigger.min.js" defer></script>
<script src="https://cdn.jsdelivr.net/npm/lenis@1.1.13/dist/lenis.min.js" defer></script>
<script src="assets/site.js" defer></script>
</body>
</html>
"""


def faq_block(items, title="Questions patients ask us", eyebrow="FAQs", sec_class="sec tint"):
    det = "".join(f'<details data-r="up"><summary>{q}</summary><div class="ans"><p>{a}</p></div></details>' for q, a in items)
    return f"""
<section class="{sec_class}" id="faq">
  <div class="wrap faq-grid">
    <div class="sec-head" style="margin:0">
      <p class="eyebrow"><i></i>{eyebrow}</p>
      <h2 data-split>{title}</h2>
      <p class="lead" data-r="up">Still unsure? Send us a WhatsApp and Dr. Hemalathaa's team will answer you personally.</p>
      <a class="btn btn-wa" data-r="up" href="{wa('Hello, I have a question about my teeth.')}" target="_blank" rel="noopener">{WA_SVG} Ask on WhatsApp</a>
    </div>
    <div class="faq" data-stagger>{det}</div>
  </div>
</section>
"""


def faq_ld(items):
    import re
    strip = lambda s: re.sub(r"<[^>]+>", "", s)
    return {"@context": "https://schema.org", "@type": "FAQPage", "mainEntity": [{"@type": "Question", "name": strip(q), "acceptedAnswer": {"@type": "Answer", "text": strip(a)}} for q, a in items]}


def cta_band(title, text, tx="Dental check-up / consultation"):
    return f"""
<section class="sec" style="padding-top:0;padding-bottom:clamp(4rem,8vw,7rem)">
  <div class="wrap">
    <div class="cta-band" data-r="scale">
      <div><h2>{title}</h2><p>{text}</p></div>
      <div class="acts">
        <a class="btn btn-teal btn-lg" href="#book" data-tx="{tx}">Book consultation {ico('arrow', 'ico arr')}</a>
        <a class="btn btn-ghost btn-lg" href="tel:{PHONE}">{ico('phone')} Call now</a>
      </div>
    </div>
  </div>
</section>
"""
