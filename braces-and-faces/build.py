#!/usr/bin/env python3
"""Braces & Faces website generator (v4).

  python3 build.py          -> dist/ with local images (for local preview / screenshots)
  python3 build.py --wix    -> dist/ with Wix Media images (what gets uploaded)

Header, footer, mobile bar and icon sprite are shared: build.py writes them into
assets/app.js once, so each page carries only its own content (smaller uploads).
All clinic facts live in CONFIG.
"""
import json, os, re, shutil, sys, html
import urllib.parse as up

ROOT = os.path.dirname(os.path.abspath(__file__))
DIST = os.path.join(ROOT, 'dist')
USE_WIX = '--wix' in sys.argv

CONFIG = {
    'name': 'Braces & Faces – The Dental & Aesthetic Studio',
    'short': 'Braces & Faces',
    'site_url': 'https://headless-wbcznicymwa-eagaloid-1408.wix-site-host.com',  # change when the domain is connected
    'wa': '919894994343',
    'tel': '+919894994343',
    'tel_label': '+91 98949 94343',
    'street': '391/1, 1st Floor (above Green Trends Salon), Trichy Road',
    'landmark': 'Opp. Shanthi Social Services, Vasanth Nagar',
    'area': 'Singanallur, Coimbatore – 641005',
    'hours': '10:00 AM – 8:30 PM',
    'open': '10:00', 'close': '20:30',
    'days': ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],  # CONFIRM open days with clinic
    'maps': 'https://www.google.com/maps/search/?api=1&query=Braces+and+Faces+Dental+Studio+Singanallur+Coimbatore',
    'map_embed': 'https://www.google.com/maps?q=Braces+and+Faces+Dental+Studio+Trichy+Road+Singanallur+Coimbatore+641005&output=embed',
    'instagram': 'https://www.instagram.com/bracesandfaces.cbe/',
    'doctor_title': 'Chief Dental Surgeon &amp; Orthodontist',
    'updated': '22 December 2026',
}
ADDR = f"{CONFIG['street']}, {CONFIG['landmark']}, {CONFIG['area']}"
WIX = json.load(open(os.path.join(ROOT, 'wix_images.json'))) if USE_WIX else {}

# ------------------------------------------------------------------ helpers
def wa(msg):
    return f"https://wa.me/{CONFIG['wa']}?text=" + up.quote(msg, safe='')

def g(t):
    return f'<em class="g">{t}</em>'

def ic(name, cls='ic'):
    return f'<svg class="{cls}" aria-hidden="true"><use href="#i-{name}"/></svg>'

def strip(s):
    return html.unescape(re.sub('<[^>]+>', '', s))

def src(name, w=None, h=None):
    if not USE_WIX:
        return f'images/v4/{name}.jpg'
    return WIX[name] if not w else f'{WIX[name]}/v1/fill/w_{w},h_{h},al_c,q_85,enc_auto/{name}.jpg'

def img(name, alt, eager=False, pos=None, sizes='(max-width:760px) 100vw, 55vw'):
    widths = (540, 820, 1080)
    if USE_WIX:
        ss = ', '.join(f'{src(name, w, round(w * 1.25))} {w}w' for w in widths)
        s = f'src="{src(name, 1080, 1350)}" srcset="{ss}" sizes="{sizes}"'
    else:
        s = f'src="{src(name)}"'
    ld = 'fetchpriority="high"' if eager else 'loading="lazy" decoding="async"'
    st = f' style="object-position:{pos}"' if pos else ''
    return f'<img {s} width="1080" height="1350" alt="{alt}" {ld}{st}>'

def btn_wa(label, msg, cls='btn btn-dark mag'):
    return f'<a class="{cls}" href="{html.escape(wa(msg))}" target="_blank" rel="noopener">{ic("wa")}<span>{label}</span></a>'

def btn_call(label='Call the clinic', cls='btn btn-line mag'):
    return f'<a class="{cls}" href="tel:{CONFIG["tel"]}">{ic("phone")}<span>{label}</span></a>'

def ticks(items):
    return '<ul class="ticks">' + ''.join(f'<li>{i}</li>' for i in items) + '</ul>'

def head_block(eyebrow, title, intro='', center=False):
    i = f'<p class="p">{intro}</p>' if intro else ''
    return f'<div class="head{" center" if center else ""} rv"><p class="eyebrow">{eyebrow}</p><h2>{title}</h2>{i}</div>'

# ------------------------------------------------------------------ services
SERVICES = [  # slug, name, group, icon, one-liner
    ('clear-aligners', 'Invisalign® Clear Aligners', 'Orthodontics', 'aligner', 'Near-invisible, removable trays that straighten teeth.'),
    ('braces', 'Metal &amp; Ceramic Braces', 'Orthodontics', 'braces', 'Fixed braces for crooked, gapped or crowded teeth.'),
    ('dental-implants', 'Dental Implants', 'Restore', 'implant', 'Fixed replacement teeth that look and chew like your own.'),
    ('full-mouth-rehabilitation', 'Full Mouth Rehabilitation', 'Restore', 'crown', 'Worn, broken or missing teeth rebuilt in one plan.'),
    ('root-canal-treatment', 'Root Canal Treatment', 'Restore', 'root', 'Save a painful or infected tooth instead of removing it.'),
    ('smile-makeover', 'Smile Makeover', 'Cosmetic', 'sparkle', 'Veneers, bonding and shaping, designed around your face.'),
    ('teeth-whitening', 'Teeth Whitening', 'Cosmetic', 'sun', 'Dentist-supervised whitening for a brighter, natural shade.'),
    ('teeth-cleaning', 'Teeth Cleaning &amp; Gum Care', 'Everyday care', 'drop', 'Scaling, polishing and gum treatment.'),
    ('kids-dentistry', 'Kids Dentistry', 'Everyday care', 'kid', 'Gentle check-ups and early orthodontic guidance.'),
    ('general-dentistry', 'General Dentistry', 'Everyday care', 'tooth', 'Fillings, extractions, wisdom teeth, crowns and bridges.'),
]
SV = {s[0]: s for s in SERVICES}
GROUPS = ['Orthodontics', 'Restore', 'Cosmetic', 'Everyday care']

# ------------------------------------------------------------------ shared chrome (goes into app.js)
def chrome():
    mega = ''
    for grp in GROUPS:
        items = ''.join(f'<a href="{s}.html">{ic(i)}<span><b>{n}</b><small>{d}</small></span></a>' for s, n, gp, i, d in SERVICES if gp == grp)
        mega += f'<div class="mcol"><p class="mh">{grp}</p>{items}</div>'
    T = CONFIG
    header = f'''<a class="skip" href="#main">Skip to content</a><header class="hdr"><div class="wrap hdr-in">
<a class="brand" href="index.html" aria-label="Braces &amp; Faces home">{ic('logo', 'logo')}<span><b>BRACES &amp; FACES</b><i>The Dental &amp; Aesthetic Studio</i></span></a>
<nav class="nav" aria-label="Main"><a href="index.html">Home</a><div class="has-mega"><a href="services.html" class="mega-t" aria-haspopup="true" aria-expanded="false">Services {ic('chev', 'ic chev')}</a>
<div class="mega"><div class="mega-in">{mega}<div class="mcta"><p class="mh">Not sure what you need?</p><p>Tell us what bothers you. Dr. Gowtham will guide you.</p><a class="btn btn-dark btn-sm" data-wa target="_blank" rel="noopener">{ic('wa')}<span>Ask on WhatsApp</span></a><a class="lnk" href="services.html">See all services →</a></div></div></div></div>
<a href="about.html">About</a><a href="faq.html">FAQ</a><a href="contact.html">Contact</a></nav>
<div class="hdr-cta"><span class="open-badge" data-open><i></i><span>{T['hours']}</span></span><a class="btn btn-line btn-sm call" href="tel:{T['tel']}">{ic('phone')}<span>Call</span></a><a class="btn btn-dark btn-sm" data-wa target="_blank" rel="noopener">{ic('wa')}<span>Book</span></a>
<button class="burger" type="button" aria-label="Open menu" aria-expanded="false" aria-controls="drawer"><span></span><span></span></button></div></div><div class="progress" aria-hidden="true"></div></header>
<div class="drawer" id="drawer" hidden><nav aria-label="Mobile"><a href="index.html">Home</a><details><summary>Services</summary><div>{''.join(f'<a href="{s}.html">{ic(i)}{n}</a>' for s, n, gp, i, d in SERVICES)}<a href="services.html">All services →</a></div></details><a href="about.html">About Dr. Gowtham</a><a href="faq.html">FAQ</a><a href="contact.html">Contact &amp; directions</a></nav>
<div class="drawer-ft"><span class="open-badge" data-open><i></i><span>{T['hours']}</span></span><a class="btn btn-dark" data-wa target="_blank" rel="noopener">{ic('wa')}<span>Book on WhatsApp</span></a><a class="btn btn-line" href="tel:{T['tel']}">{ic('phone')}<span>{T['tel_label']}</span></a></div></div>'''
    footer = f'''<footer class="ftr"><div class="wrap ftr-top"><div class="ftr-brand">{ic('logo', 'logo')}<b>BRACES &amp; FACES</b><i>The Dental &amp; Aesthetic Studio</i>
<p>Orthodontist-led dental care in Singanallur, Coimbatore. Invisalign clear aligners, braces, implants and complete smile care.</p>
<div class="soc"><a href="{T['instagram']}" target="_blank" rel="noopener" aria-label="Instagram">{ic('ig')}</a><a data-wa target="_blank" rel="noopener" aria-label="WhatsApp">{ic('wa')}</a><a href="tel:{T['tel']}" aria-label="Call">{ic('phone')}</a></div></div>
<div><p class="fh">Treatments</p>{''.join(f'<a href="{s}.html">{n}</a>' for s, n, *_ in SERVICES[:5])}</div>
<div><p class="fh">More care</p>{''.join(f'<a href="{s}.html">{n}</a>' for s, n, *_ in SERVICES[5:])}</div>
<div><p class="fh">Visit</p><address>{T['street']},<br>{T['landmark']},<br>{T['area']}</address><p><a href="tel:{T['tel']}">{T['tel_label']}</a><br>Hours: {T['hours']}</p><a class="lnk" href="{T['maps']}" target="_blank" rel="noopener">Get directions →</a></div></div>
<div class="wrap ftr-bot"><span>© <span data-year>2026</span> Braces &amp; Faces, Coimbatore</span><nav aria-label="Legal"><a href="about.html">About</a><a href="services.html">Services</a><a href="privacy-policy.html">Privacy Policy</a><a href="terms-and-conditions.html">Terms &amp; Conditions</a></nav></div></footer>
<a class="fwa" data-wa target="_blank" rel="noopener" aria-label="Chat on WhatsApp">{ic('wa')}<span class="fwa-tip">Chat with us</span></a>
<div class="mbar"><a class="btn btn-line" href="tel:{T['tel']}">{ic('phone')}<span>Call</span></a><a class="btn btn-dark" data-wa target="_blank" rel="noopener">{ic('wa')}<span>Book on WhatsApp</span></a></div>'''
    return {'header': header, 'footer': footer, 'wa': CONFIG['wa'], 'open': CONFIG['open'], 'close': CONFIG['close']}

FAVICON = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 34 34'%3E%3Crect width='34' height='34' rx='8' fill='%231E140D'/%3E%3Cpath d='M10 8c2.6-1.7 4.4 0 7 0s4.4-1.7 7 0c2.6 1.7 2.6 6 .9 9.5-.9 2.6-.9 7.8-2.6 9.5-1.7.9-2.6-5.2-5.3-5.2s-3.5 6.1-5.2 5.2C10 25.3 10 20.1 9.1 17.5 7.4 14 7.4 9.7 10 8z' fill='none' stroke='%23D9B45A' stroke-width='1.6'/%3E%3C/svg%3E"

# ------------------------------------------------------------------ schema + head
def clinic_ld():
    d = {'@type': ['Dentist', 'MedicalClinic'], '@id': CONFIG['site_url'] + '/#clinic', 'name': CONFIG['name'], 'url': CONFIG['site_url'] + '/',
         'telephone': CONFIG['tel'], 'priceRange': '₹₹', 'medicalSpecialty': ['Dentistry', 'Orthodontics'],
         'address': {'@type': 'PostalAddress', 'streetAddress': '391/1, 1st Floor, Trichy Road, Vasanth Nagar, Singanallur',
                     'addressLocality': 'Coimbatore', 'addressRegion': 'Tamil Nadu', 'postalCode': '641005', 'addressCountry': 'IN'},
         'openingHoursSpecification': [{'@type': 'OpeningHoursSpecification', 'dayOfWeek': CONFIG['days'], 'opens': CONFIG['open'], 'closes': CONFIG['close']}],
         'hasMap': CONFIG['maps'], 'sameAs': [CONFIG['instagram']],
         'employee': {'@type': 'Physician', 'name': 'Dr. Gowtham R', 'jobTitle': 'Chief Dental Surgeon and Orthodontist', 'medicalSpecialty': 'Orthodontics'}}
    if USE_WIX:
        d['image'] = src('dr-seated-teal', 1080, 1350)
    return d

def faq_ld(items):
    return {'@type': 'FAQPage', 'mainEntity': [{'@type': 'Question', 'name': strip(q), 'acceptedAnswer': {'@type': 'Answer', 'text': strip(a)}} for q, a in items]}

def page_url(slug):
    return CONFIG['site_url'] + '/' + ('' if slug == 'index' else f'{slug}.html')

def head(title, desc, slug, extra=(), crumbs=None, image='dr-seated-teal', noindex=False):
    url = page_url(slug)
    cl = clinic_ld() if slug in ('index', 'about', 'contact', 'services') else {'@type': 'Dentist', '@id': CONFIG['site_url'] + '/#clinic', 'name': CONFIG['name'], 'telephone': CONFIG['tel'], 'url': CONFIG['site_url'] + '/'}
    graph = [cl, {'@type': 'WebPage', '@id': url, 'url': url, 'name': title, 'description': desc, 'inLanguage': 'en-IN', 'about': {'@id': CONFIG['site_url'] + '/#clinic'}}]
    if crumbs:
        items = [('Home', 'index')] + crumbs
        graph.append({'@type': 'BreadcrumbList', 'itemListElement': [{'@type': 'ListItem', 'position': i + 1, 'name': strip(n), 'item': page_url(s)} for i, (n, s) in enumerate(items)]})
    graph += list(extra)
    ld = json.dumps({'@context': 'https://schema.org', '@graph': graph}, ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/')
    ogi = src(image, 1200, 630) if USE_WIX else f'images/v4/{image}.jpg'
    t, d = html.escape(title), html.escape(desc)
    robots = 'noindex' if noindex else 'index, follow, max-image-preview:large'
    return (f'<title>{t}</title><meta name="description" content="{d}"><meta name="robots" content="{robots}"><link rel="canonical" href="{url}">'
            f'<meta property="og:type" content="website"><meta property="og:locale" content="en_IN"><meta property="og:site_name" content="Braces &amp; Faces">'
            f'<meta property="og:title" content="{t}"><meta property="og:description" content="{d}"><meta property="og:url" content="{url}"><meta property="og:image" content="{ogi}">'
            f'<meta name="twitter:card" content="summary_large_image"><meta name="geo.region" content="IN-TN"><meta name="geo.placename" content="Coimbatore">'
            f'<script type="application/ld+json">{ld}</script>')

def page(hd, body, msg):
    return f'''<!DOCTYPE html>
<html lang="en-IN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
{hd}
<meta name="theme-color" content="#FAF7F1">
<link rel="icon" href="{FAVICON}">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link rel="preconnect" href="https://static.wixstatic.com">
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&amp;family=Playfair+Display:ital,wght@1,500;1,600&amp;display=swap" rel="stylesheet">
<link rel="stylesheet" href="assets/style.css">
<script src="assets/app.js" defer></script>
</head>
<body data-msg="{html.escape(msg)}">
<main id="main">
{body}
</main>
</body>
</html>
'''

# ------------------------------------------------------------------ components
GOLD = '<svg class="goldlines" viewBox="0 0 1000 800" preserveAspectRatio="none" aria-hidden="true"><path d="M-40 760 420 120 760 820"/><path d="M180-20 640 640 980 120"/><path d="M-60 300 300 820"/><path d="M520-40 1040 520"/></svg>'

def crumbs_html(items):
    out = '<a href="index.html">Home</a>'
    for n, s in items:
        out += '<span>/</span>' + (f'<a href="{s}.html">{n}</a>' if s else f'<span aria-current="page">{n}</span>')
    return f'<nav class="crumbs" aria-label="Breadcrumb">{out}</nav>'

def hero(photo, alt, eyebrow, h1, lead, chips, msg, cta='Book on WhatsApp', crumbs=None, pos='50% 35%', tag=None, tone='teal', home=False):
    ch = ''.join(f'<li>{ic("check")}{c}</li>' for c in chips)
    tg = f'<div class="htag">{ic(tag[0])}<span><b>{tag[1]}</b><small>{tag[2]}</small></span></div>' if tag else ''
    return (f'<section class="hero tone-{tone}{" hero-home" if home else ""}"><div class="hero-media"><div class="hm-in" data-parallax="0.1">{img(photo, alt, True, pos, "(max-width:1020px) 100vw, 60vw")}</div></div>{GOLD}'
            f'<div class="wrap hero-in"><div class="hero-copy">{crumbs_html(crumbs) if crumbs else ""}<p class="eyebrow rv">{eyebrow}</p><h1 class="sh">{h1}</h1>'
            f'<p class="lead rv d2">{lead}</p><ul class="chips rv d3">{ch}</ul><div class="btns rv d3">{btn_wa(cta, msg)}{btn_call()}</div></div>{tg}</div>'
            f'<a class="scroll-cue" href="#next" aria-label="Scroll to content"><span></span></a></section><span id="next"></span>')

def facts(items):
    return '<section class="facts"><div class="wrap facts-in">' + ''.join(f'<div class="fact rv d{i}">{ic(a)}<b>{b}</b><span>{c}</span></div>' for i, (a, b, c) in enumerate(items)) + '</div></section>'

def signs(title, items, prefix, eyebrow='QUICK SELF-CHECK', note='Tick what applies. It goes to Dr. Gowtham on WhatsApp, so the first reply is already about you.'):
    t = ''.join(f'<button class="tick" type="button" aria-pressed="false"><span class="bx">{ic("check")}</span><span class="tx">{s}</span></button>' for s in items)
    return (f'<section class="sec ivory"><div class="wrap split top" data-signs data-prefix="{html.escape(prefix)}"><div class="stack rv">{head_block(eyebrow, title)}<p class="p">{note}</p>'
            f'<div class="panel score-p" aria-live="polite"><div class="score"><b data-n>0</b><span>of {len(items)} ticked</span></div><div class="meter"><i></i></div>'
            f'<a class="btn btn-dark btn-sm" data-send href="{html.escape(wa(prefix))}" target="_blank" rel="noopener">{ic("wa")}<span>Send my answers</span></a></div></div><div class="check rv d1">{t}</div></div></section>')

def benefits(title, items, eyebrow='WHY PATIENTS CHOOSE IT', bg=''):
    c = ''.join(f'<article class="feat-c tilt rv d{i}">{ic(a, "ic big")}<h3>{b}</h3><p>{d}</p></article>' for i, (a, b, d) in enumerate(items))
    return f'<section class="sec {bg}"><div class="wrap">{head_block(eyebrow, title)}<div class="feat">{c}</div></div></section>'

def steps(title, intro, items, eyebrow='HOW IT WORKS', bg=''):
    st = ''.join(f'<li class="step rv"><span class="n">{i + 1:02d}</span><div><h3>{a}</h3><p>{b}</p></div></li>' for i, (a, b) in enumerate(items))
    return f'<section class="sec {bg}"><div class="wrap journey"><div class="stick">{head_block(eyebrow, title, intro)}</div><ol class="steps" data-line><span class="line"><i></i></span>{st}</ol></div></section>'

def faq_block(items, title=None, eyebrow='FAQ', bg='ivory', search=False):
    d = ''.join(f'<details class="qa"{" open" if i == 0 else ""}><summary>{q}</summary><div class="ans"><p>{a}</p></div></details>' for i, (q, a) in enumerate(items))
    s = f'<label class="fsearch">{ic("search")}<input type="search" placeholder="Search questions…" data-fsearch aria-label="Search questions"></label>' if search else ''
    return (f'<section class="sec {bg}"><div class="wrap split top"><div class="stack rv">{head_block(eyebrow, title or "Questions, " + g("answered"), "Still unsure? Ask us on WhatsApp. A real person from the clinic replies.")}'
            f'{btn_wa("Ask a question", "Hi, I have a question about my teeth.", "btn btn-line mag")}</div><div class="faq rv d1" data-faq>{s}{d}<p class="fempty" hidden>No match. Ask us on WhatsApp instead.</p></div></div></section>')

def svc_card(s, i):
    return f'<a class="svc tilt rv d{i % 3}" href="{s}.html">{ic(SV[s][3], "ic big")}<h3>{SV[s][1]}</h3><p>{SV[s][4]}</p><span class="arr">{ic("arrow")}</span></a>'

def related(slugs):
    return f'<section class="sec"><div class="wrap">{head_block("EXPLORE MORE", "Related " + g("treatments"))}<div class="svc-grid">{"".join(svc_card(s, i) for i, s in enumerate(slugs))}</div></div></section>'

def final_cta(title, msg, cta='Book on WhatsApp', photo='dr-standing', pos='50% 25%'):
    return (f'<section class="final"><div class="final-media"><div class="hm-in" data-parallax="0.08">{img(photo, "Dr. Gowtham R, Braces &amp; Faces, Coimbatore", pos=pos, sizes="(max-width:760px) 100vw, 45vw")}</div></div>'
            f'<div class="wrap final-in"><div class="final-copy rv">{ic("logo", "logo big")}<h2>{title}</h2><p class="lead">Message or call us. Tell us what bothers you and pick a time, {CONFIG["hours"]}.</p>'
            f'<div class="btns">{btn_wa(cta, msg, "btn btn-gold mag")}{btn_call("Call " + CONFIG["tel_label"], "btn btn-ghost mag")}</div></div></div></section>')

def booking(bg='ivory'):
    grp = [('What do you need?', 't', ['Invisalign / aligners', 'Braces', 'Dental implants', 'Full mouth rehab', 'Root canal', 'Cleaning', 'Whitening', 'Kids check-up', 'Tooth pain', 'Not sure']),
           ('When would you like to come?', 'd', ['Today', 'Tomorrow', 'This week', 'This weekend', 'Next week']),
           ('Preferred time', 'h', ['Morning (10–12)', 'Afternoon (12–4)', 'Evening (4–8:30)'])]
    rows = ''.join(f'<fieldset class="bgrp"><legend>{n}</legend><div class="pills">' + ''.join(f'<button type="button" class="pill" data-k="{k}" aria-pressed="false">{o}</button>' for o in opts) + '</div></fieldset>' for n, k, opts in grp)
    return (f'<section class="sec {bg}" id="book"><div class="wrap split top"><div class="stack rv">{head_block("BOOK IN 20 SECONDS", "Pick a slot, we " + g("confirm") + " on WhatsApp", "No forms and no waiting on hold. Choose below and send. The clinic confirms your appointment in the chat.")}'
            f'{ticks(["Evening slots till 8:30 PM, after work or college", "Your message goes straight to the clinic", "Prefer to talk? Call " + CONFIG["tel_label"]])}</div>'
            f'<div class="panel booker rv d1" data-booker>{rows}<div class="bout"><p data-bsum>Choose a treatment and a time.</p><a class="btn btn-dark mag" data-bwa href="{html.escape(wa("Hi, I would like to book an appointment at Braces & Faces."))}" target="_blank" rel="noopener">{ic("wa")}<span>Send to clinic</span></a></div></div></div></section>')

def visit(bg=''):
    T = CONFIG
    return (f'<section class="sec {bg}" id="visit"><div class="wrap visit"><div class="map rv"><iframe src="{T["map_embed"]}" title="Map to Braces &amp; Faces, Singanallur, Coimbatore" loading="lazy" referrerpolicy="no-referrer-when-downgrade"></iframe></div>'
            f'<div class="visit-c rv d1"><p class="eyebrow">VISIT THE STUDIO</p><h2>Find us in {g("Singanallur")}</h2><ul class="vlist">'
            f'<li>{ic("pin")}<span><b>Address</b>{T["street"]},<br>{T["landmark"]}, {T["area"]}</span></li>'
            f'<li>{ic("clock")}<span><b>Clinic hours</b>{T["hours"]} <span class="open-badge sm" data-open><i></i><span></span></span></span></li>'
            f'<li>{ic("phone")}<span><b>Call or WhatsApp</b><a href="tel:{T["tel"]}">{T["tel_label"]}</a></span></li>'
            f'<li>{ic("nav")}<span><b>Landmark</b>1st floor, right above Green Trends Salon on Trichy Road</span></li></ul>'
            f'<div class="btns"><a class="btn btn-dark mag" href="{T["maps"]}" target="_blank" rel="noopener">{ic("nav")}<span>Get directions</span></a>{btn_call()}</div></div></div></section>')

def teeth(state, cls='teeth'):
    return f'<svg class="{cls}" data-teeth="{state}" viewBox="0 0 520 240" role="img" aria-label="Illustration of {"crooked" if state != "straight" else "straight"} front teeth"></svg>'

def ba_teeth():
    return (f'<figure class="ba rv" data-ba><div class="ba-pane after">{teeth("straight")}<span class="ba-lab r">After</span></div><div class="ba-pane before">{teeth("crooked")}<span class="ba-lab">Before</span></div>'
            f'<div class="ba-handle" aria-hidden="true"><span>{ic("drag")}</span></div><input class="ba-range" type="range" min="0" max="100" value="50" aria-label="Drag to compare before and after">'
            f'<figcaption>Illustration of aligner treatment, not a patient photo. Your own 3D plan is shown at the clinic.</figcaption></figure>')

def teeth_scene():
    st = [('Your starting smile', 'Crowding, gaps and rotations are mapped on a 3D scan.'), ('Trays start the movement', 'Each set applies gentle, planned pressure to specific teeth.'),
          ('Spaces close, teeth turn', 'Teeth move a little at a time, set after set.'), ('Your aligned smile', 'Retainers then hold the result in place.')]
    li = ''.join(f'<li data-stage="{i}"{" class=\"on\"" if i == 0 else ""}><b>{a}</b><span>{b}</span></li>' for i, (a, b) in enumerate(st))
    return (f'<section class="scene" data-scene><div class="scene-sticky"><div class="wrap scene-in"><div class="scene-copy"><p class="eyebrow">SCROLL TO STRAIGHTEN</p><h2>Watch crooked teeth {g("align")}</h2>'
            f'<ol class="stages">{li}</ol><p class="note">Illustration only. Your timeline depends on your teeth; Dr. Gowtham gives it to you after your scan.</p></div>'
            f'<div class="scene-art"><div class="ring"><svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="46"/><circle class="pr" cx="50" cy="50" r="46" pathLength="100"/></svg><span data-pct>0%</span></div>{teeth("anim", "teeth live")}</div></div></div></section>')

def shade_demo():
    return (f'<section class="sec"><div class="wrap split"><div class="stack rv">{head_block("SEE THE DIFFERENCE", "Slide to " + g("brighten"), "A simple demo of how professional whitening lifts the shade of natural teeth. Your real result depends on your enamel and habits.")}</div>'
            f'<div class="panel shade rv d1" data-shade>{teeth("straight", "teeth shade-t")}<input type="range" min="0" max="100" value="0" aria-label="Whitening shade demo"><div class="shade-scale"><span>Stained</span><span>After whitening</span></div>'
            f'<p class="note">Illustration. Crowns, veneers and fillings do not change colour with whitening.</p></div></div></section>')

def tabs(items, eyebrow, title, bg='ivory'):
    tb = ''.join(f'<button role="tab" type="button" aria-selected="{"true" if i == 0 else "false"}" data-tab="{i}">{t}</button>' for i, (t, b) in enumerate(items))
    pn = ''.join(f'<div role="tabpanel" class="tp" data-panel="{i}"{" hidden" if i else ""}>{b}</div>' for i, (t, b) in enumerate(items))
    return f'<section class="sec {bg}"><div class="wrap">{head_block(eyebrow, title)}<div class="tabs rv" data-tabs><div class="tablist" role="tablist">{tb}</div><div class="tabpanels">{pn}</div></div></div></section>'

def tp(h, p, li=()):
    return f'<h3>{h}</h3><p>{p}</p>' + (ticks(li) if li else '')

def flips(items, eyebrow, title):
    c = ''.join(f'<button type="button" class="flip rv d{i % 3}" aria-pressed="false"><span class="fr"><small>MYTH</small><b>{m}</b><i>Tap to see the fact</i></span><span class="bk"><small>FACT</small><b>{f}</b></span></button>' for i, (m, f) in enumerate(items))
    return f'<section class="sec"><div class="wrap">{head_block(eyebrow, title)}<div class="flips">{c}</div></div></section>'

def compare(cols, rows, title, note=''):
    th = ''.join(f'<th scope="col">{c}</th>' for c in cols)
    tr = ''.join('<tr><th scope="row">' + r[0] + '</th>' + ''.join(f'<td>{v}</td>' for v in r[1:]) + '</tr>' for r in rows)
    n = f'<p class="note">{note}</p>' if note else ''
    return f'<section class="sec"><div class="wrap">{head_block("COMPARE", title)}<div class="tbl rv"><table><thead><tr><th></th>{th}</tr></thead><tbody>{tr}</tbody></table></div>{n}</div></section>'

def marquee(words):
    m = ''.join(f'<span>{w}</span><i>✦</i>' for w in words)
    return f'<div class="mq" aria-hidden="true"><div class="mq-t">{m}{m}</div></div>'

def band(photo, alt, eyebrow, title, text, pos='50% 40%', extra='', flip=False, tone='sand'):
    return (f'<section class="band tone-{tone}{" flip" if flip else ""}"><div class="band-media"><div class="hm-in" data-parallax="0.1">{img(photo, alt, pos=pos)}</div></div>'
            f'<div class="wrap band-in"><div class="band-copy rv"><p class="eyebrow">{eyebrow}</p><h2>{title}</h2>{text}{extra}</div></div></section>')

def pains(title, items, eyebrow='SOUND FAMILIAR?'):
    return f'<section class="sec"><div class="wrap">{head_block(eyebrow, title)}<div class="pains">' + ''.join(f'<div class="pain rv d{i}"><i>{i + 1:02d}</i><p>{t}</p></div>' for i, t in enumerate(items)) + '</div></div></section>'

# ================================================================== CONTENT
PAGES = {}
H_MSG = 'Hi, I would like to book a consultation at Braces & Faces.'
FIRST_VISIT = [('Say hi on WhatsApp or call', 'Tell us what bothers you and choose a time that suits you.'),
               ('Check-up with Dr. Gowtham', 'A full look at your teeth, gums and bite. X-ray or scan only if needed.'),
               ('Your options, explained', 'What each choice involves, how long it may take and what it costs.'),
               ('Start when you are ready', 'No pressure. Simple care can start the same day; bigger treatment is booked when you decide.')]
WHY = [('ortho', 'Orthodontist-led', 'Straightening is planned by an orthodontist, not tried out by a general dentist.'),
       ('aligner', 'Invisalign® provider', 'Clear aligners with a 3D preview of how your teeth are planned to move.'),
       ('doc', 'Written plan, clear cost', 'You get the plan and the cost in writing before treatment starts.'),
       ('clock', 'Open till 8:30 PM', 'Evening appointments for working people and students.'),
       ('wa', 'WhatsApp-first', 'Book, ask questions and get reminders in the chat you already use.'),
       ('shield', 'Clean, modern studio', 'Sterilised instruments and a calm, unhurried clinic on Trichy Road.')]
WHY_HTML = '<div class="why">' + ''.join(f'<div class="why-c rv d{i % 3}">{ic(a, "ic big")}<h3>{b}</h3><p>{c}</p></div>' for i, (a, b, c) in enumerate(WHY)) + '</div>'

# ---------------------------------------------------------------- HOME
GOALS = [('align', 'aligner', 'Crooked or gappy teeth'), ('missing', 'implant', 'Missing teeth'), ('makeover', 'crown', 'Worn or broken teeth'),
         ('pain', 'root', 'Tooth pain'), ('bright', 'sun', 'Yellow or stained teeth'), ('care', 'drop', 'Cleaning or check-up')]
goal = (f'<section class="sec" id="goal"><div class="wrap split"><div class="stack rv">{head_block("SMILE GOAL FINDER", "What would you like to " + g("fix") + " first?", "Tap one. We point you to the right treatment, and you can ask Dr. Gowtham directly.")}<div class="choices" data-goal>'
        + ''.join(f'<button class="choice" type="button" data-g="{k}" aria-pressed="{"true" if i == 0 else "false"}">{ic(c)}<span>{t}</span></button>' for i, (k, c, t) in enumerate(GOALS))
        + f'</div></div><div class="panel rec rv d1" aria-live="polite"><p class="eyebrow">WE RECOMMEND</p><div class="rec-ic">{ic("aligner", "ic big")}</div><h3 class="ttl" data-rt>Invisalign or braces</h3>'
        f'<p class="p" data-rx>Invisalign clear aligners, or metal or ceramic braces. Dr. Gowtham tells you which suits you after a check-up.</p>'
        f'<div class="btns"><a class="btn btn-dark mag" data-rw href="{html.escape(wa(H_MSG))}" target="_blank" rel="noopener">{ic("wa")}<span>Ask on WhatsApp</span></a><a class="btn btn-line" data-rp href="clear-aligners.html"><span>See treatment</span>{ic("arrow")}</a></div></div></div></section>')

bento = ''.join(f'<a class="bento-c b{i} tilt rv d{i}" href="{s}.html"><span class="bk">{SV[s][2]}</span>{ic(SV[s][3], "ic huge")}<h3>{SV[s][1]}</h3><p>{SV[s][4]}</p><span class="arr">{ic("arrow")}</span></a>'
                for i, s in enumerate(['clear-aligners', 'braces', 'dental-implants', 'full-mouth-rehabilitation']))
minis = ''.join(f'<a class="mini rv" href="{s[0]}.html">{ic(s[3])}<span>{s[1]}</span>{ic("arrow", "ic a")}</a>' for s in SERVICES[4:])

HOME_FAQ = [('Do you offer Invisalign in Coimbatore?', 'Yes. Braces &amp; Faces in Singanallur is an Invisalign provider. Dr. Gowtham checks your teeth first and tells you honestly whether aligners or braces suit you better.'),
            ('What are your clinic timings?', f'The clinic is open {CONFIG["hours"]}. Message us on WhatsApp or call {CONFIG["tel_label"]} to book a time.'),
            ('Metal or ceramic braces: which is better?', 'Both work well. Ceramic brackets are tooth-coloured and less visible; metal brackets are the sturdiest and most economical. You decide after the check-up.'),
            ('How much do treatments cost?', 'It depends on your teeth and the plan. After your check-up you get a written plan with the full cost, before anything starts.'),
            ('Where exactly is the clinic?', f'{ADDR}. It is on the 1st floor, above Green Trends Salon.'),
            ('What happens at the first visit?', 'A full check-up, an X-ray or scan if needed, and a clear explanation of your options and costs. No treatment starts without your go-ahead.')]

home = hero('dr-seated-teal', 'Dr. Gowtham R, orthodontist, in the Braces &amp; Faces treatment room, Singanallur, Coimbatore', 'ORTHODONTIST-LED DENTAL STUDIO · COIMBATORE',
            f'Straight teeth. Healthy smile. {g("Designed")} for you.',
            'Invisalign clear aligners, metal and ceramic braces, implants and complete smile care by Dr. Gowtham R, Chief Dental Surgeon and Orthodontist.',
            ['Invisalign® provider', 'Metal &amp; ceramic braces', 'Open till 8:30 PM'], H_MSG, pos='40% 40%', tag=('aligner', 'Invisalign® provider', 'Clear aligners in Coimbatore'), home=True)
home += marquee(['Invisalign Clear Aligners', 'Metal Braces', 'Ceramic Braces', 'Dental Implants', 'Full Mouth Rehabilitation', 'Root Canal', 'Smile Makeover', 'Teeth Whitening', 'Kids Dentistry'])
home += goal
home += (f'<section class="sec ivory"><div class="wrap">{head_block("TREATMENTS", "Everything your smile needs, " + g("under one roof"), "From straightening to replacing teeth, every treatment starts with a proper check-up and a clear, written plan.")}'
         f'<div class="bento">{bento}</div><div class="minis">{minis}</div><div class="center rv"><a class="btn btn-line mag" href="services.html"><span>View all services</span>{ic("arrow")}</a></div></div></section>')
home += teeth_scene()
home += (f'<section class="sec"><div class="wrap split"><div class="stack rv">{head_block("BEFORE &amp; AFTER", "Drag to see aligners " + g("at work"), "Clear aligners move teeth in small, planned steps. At your consultation you see your own teeth on screen, and the planned result, before you decide.")}'
         f'{ticks(["Crowding, gaps and rotations", "Near-invisible, removable trays", "Planned and supervised by an orthodontist"])}<div class="btns">{btn_wa("Book my aligner consult", "Hi, I want to know if clear aligners are right for me.")}'
         f'<a class="btn btn-line" href="clear-aligners.html"><span>About aligners</span>{ic("arrow")}</a></div></div>{ba_teeth()}</div></section>')
home += band('dr-desk', 'Dr. Gowtham R, Chief Dental Surgeon and Orthodontist, at his consultation desk', 'MEET YOUR DOCTOR', 'Dr. Gowtham R',
             f'<p class="role">{CONFIG["doctor_title"]}</p><p class="quote">“I’ll show you your plan on screen and explain every option before we touch a single tooth.”</p>'
             + ticks(['Orthodontics: aligners and braces', 'Invisalign® provider', 'Implants and full mouth rehabilitation']),
             pos='50% 38%', extra=f'<div class="btns">{btn_wa("Ask Dr. Gowtham", "Hi Dr. Gowtham, I have a question about my teeth.")}<a class="btn btn-line" href="about.html"><span>About the doctor</span>{ic("arrow")}</a></div>')
home += f'<section class="sec"><div class="wrap">{head_block("WHY BRACES &amp; FACES", "Care that feels " + g("personal"), "", True)}{WHY_HTML}</div></section>'
home += steps('Your first visit, ' + g('simplified'), 'Four easy steps. You leave knowing what you need and what it costs.', FIRST_VISIT, 'YOUR FIRST VISIT', 'ivory')
home += band('dr-clinic', 'Treatment room at Braces &amp; Faces dental studio, Singanallur', 'INSIDE THE STUDIO', 'Calm, clean and ' + g('unhurried'),
             '<p class="p">A modern treatment room, sterilised instruments and time to answer your questions. On Trichy Road, Singanallur, 1st floor above Green Trends.</p>',
             pos='50% 45%', extra=f'<div class="btns"><a class="btn btn-dark mag" href="{CONFIG["maps"]}" target="_blank" rel="noopener">{ic("nav")}<span>Get directions</span></a></div>', flip=True, tone='mist')
home += booking('') + faq_block(HOME_FAQ) + visit('') + final_cta('Ready for a smile you ' + g('love') + '?', H_MSG, photo='dr-explaining', pos='50% 28%')
PAGES['index'] = (head('Orthodontist & Invisalign Clinic in Singanallur, Coimbatore | Braces & Faces',
                       'Braces & Faces: orthodontist-led dental studio in Singanallur, Coimbatore. Invisalign clear aligners, braces, implants, root canal and smile care. Open 10 AM–8:30 PM.',
                       'index', [faq_ld(HOME_FAQ)]), home, H_MSG)

# ---------------------------------------------------------------- SERVICE PAGES
def service(slug, photo, pos, alt, title, desc, eyebrow, h1, lead, chips, msg, cta, tag, tone, fcts, blocks, faq, rel, final, final_photo, how):
    crumbs = [('Services', 'services'), (SV[slug][1], None)]
    body = hero(photo, alt, eyebrow, h1, lead, chips, msg, cta, crumbs, pos, tag, tone) + facts(fcts) + ''.join(blocks)
    body += faq_block(faq) + related(rel) + final_cta(final, msg, cta, final_photo)
    proc = {'@type': 'MedicalProcedure', 'name': strip(SV[slug][1]), 'description': desc, 'howPerformed': '; '.join(how), 'provider': {'@id': CONFIG['site_url'] + '/#clinic'}}
    PAGES[slug] = (head(title, desc, slug, [proc, faq_ld(faq)], [('Services', 'services'), (SV[slug][1], slug)], photo), body, msg)

AL_MSG = 'Hi, I want to know if Invisalign clear aligners are right for me.'
service('clear-aligners', 'dr-explaining', '50% 30%', 'Dr. Gowtham R explaining Invisalign clear aligners in Coimbatore',
    'Invisalign Clear Aligners in Coimbatore | Braces & Faces, Singanallur',
    'Straighten teeth with Invisalign clear aligners in Coimbatore. Orthodontist-led planning, 3D preview, removable near-invisible trays. Book on WhatsApp.',
    'INVISALIGN® CLEAR ALIGNERS · COIMBATORE', f'Straighten your teeth, {g("invisibly")}.',
    'Near-invisible, removable trays planned by an orthodontist. See how your teeth are planned to move on screen before you start.',
    ['Invisalign® provider', 'No wires, no brackets', 'Eat what you like'], AL_MSG, 'Book my aligner consult', ('aligner', 'Removable trays', 'Take them out to eat and brush'), 'teal',
    [('aligner', 'Invisalign®', 'Provider clinic'), ('scan', '3D plan', 'See the movement first'), ('smile', 'Removable', 'Eat, brush, floss normally'), ('ortho', 'Orthodontist', 'Plans and supervises')],
    [signs('Are aligners ' + g('right') + ' for you?', ['My teeth are crowded or overlapping', 'I have gaps between my teeth', 'My front teeth stick out', 'My bite feels uneven', 'My teeth shifted after old braces', 'I want straight teeth without wires'], 'Hi, I did the aligner check on your website. What applies to me:'),
     teeth_scene(),
     f'<section class="sec"><div class="wrap split">{ba_teeth()}<div class="stack rv d1">{head_block("BEFORE &amp; AFTER", "Drag the " + g("handle"), "This illustration shows the kind of change aligners make: crowding unwound, gaps closed, teeth turned into line. Your own plan is shown in 3D at the clinic.")}{ticks(["Crowding and overlapping", "Gaps and spacing", "Rotated and tipped teeth"])}</div></div></section>',
     benefits('Why people pick ' + g('aligners'), [('eye', 'Near-invisible', 'Clear trays most people will not notice at work, in college or in photos.'), ('smile', 'Removable', 'Take them out to eat, brush and floss. No food rules.'), ('heart', 'Comfortable', 'Smooth plastic, no wires or brackets rubbing your cheeks.'), ('scan', 'Planned in 3D', 'See how your teeth are planned to move before you begin.')], bg='ivory'),
     steps('Your aligner ' + g('journey'), 'From first scan to final smile, every step is explained upfront.', [('Consultation', 'Dr. Gowtham checks your teeth, gums and bite and tells you if aligners suit you.'), ('Digital scan', 'A quick 3D scan of your teeth.'), ('Your 3D plan', 'See how each tooth is planned to move, and approve the plan.'), ('Wear and switch', 'Wear each set about 22 hours a day and switch as advised, with short check-ins.'), ('Keep it with retainers', 'Retainers hold your new smile in place.')]),
     compare(['Invisalign aligners', 'Ceramic braces', 'Metal braces'], [['Look', 'Near-invisible', 'Tooth-coloured, subtle', 'Visible metal'], ['Food', 'No limits, trays come out', 'Avoid hard &amp; sticky', 'Avoid hard &amp; sticky'], ['Cleaning', 'Brush and floss normally', 'Around brackets', 'Around brackets'], ['Discipline', 'Wear ~22 hrs a day', 'None, fixed in place', 'None, fixed in place'], ['See result first', 'Yes, 3D plan', 'No', 'No']],
             'Aligners ' + g('vs') + ' braces', 'We offer all three. Braces are still the better choice for some cases, and Dr. Gowtham will tell you honestly which suits you.')],
    [('Do clear aligners hurt?', 'Most people feel mild pressure for a day or two with each new set. There are no wires or brackets to cut your cheeks.'),
     ('How long does aligner treatment take?', 'It depends on how much your teeth need to move. Mild cases can take a few months; complex ones longer. Dr. Gowtham gives you a timeline after your scan.'),
     ('Can I eat with aligners on?', 'Take them out to eat and drink anything other than plain water, then brush and put them back.'),
     ('How many hours a day do I wear them?', 'About 20–22 hours a day. Wearing them less slows treatment or takes it off track.'),
     ('Are aligners suitable for teenagers?', 'Often, yes, if the teen wears them as advised. Dr. Gowtham checks whether aligners or braces suit the case better.'),
     ('Do I need retainers afterwards?', 'Yes. Teeth tend to drift back, so retainers hold your new smile in place.')],
    ['braces', 'smile-makeover', 'teeth-whitening'], 'Your straighter smile starts with ' + g('one scan') + '.', 'dr-standing',
    ['Consultation', 'Digital scan', '3D treatment plan', 'Aligner trays worn about 22 hours a day', 'Retainers'])

service('braces', 'dr-portrait', '50% 30%', 'Dr. Gowtham R, orthodontist offering metal and ceramic braces in Coimbatore',
    'Metal & Ceramic Braces in Coimbatore | Orthodontist | Braces & Faces',
    'Metal and ceramic braces by an orthodontist in Singanallur, Coimbatore. For crowded, gapped or protruding teeth and bite problems. Book on WhatsApp.',
    'BRACES · ORTHODONTICS · COIMBATORE', f'Braces that fix it {g("properly")}.',
    'Metal or tooth-coloured ceramic braces, planned and adjusted by an orthodontist. For simple and complex cases alike.',
    ['Metal &amp; ceramic', 'Orthodontist-led', 'Teens and adults'], 'Hi, I want to know about braces (metal or ceramic).', 'Book a braces consult', ('braces', 'Ceramic braces', 'Tooth-coloured option'), 'mist',
    [('braces', 'Metal &amp; ceramic', 'Choose your look'), ('ortho', 'Orthodontist', 'Plans every adjustment'), ('shield', 'Fixed', 'Works 24/7'), ('smile', 'All cases', 'Simple to complex')],
    [signs('Could braces ' + g('help') + ' you?', ['Crowded or overlapping teeth', 'Gaps between teeth', 'Front teeth that stick out', 'Deep bite or open bite', 'Crossbite or off-centre jaw', 'Looking for the most economical option'], 'Hi, I did the braces check on your website. What applies to me:'),
     f'''<section class="sec"><div class="wrap split"><div class="stack rv">{head_block("METAL OR CERAMIC?", "Tap to " + g("compare"), "Same orthodontic result, different look and feel.")}</div><div class="panel cmp rv d1" data-cmp><div class="seg" role="tablist"><button type="button" role="tab" aria-selected="true" data-c="0">Metal braces</button><button type="button" role="tab" aria-selected="false" data-c="1">Ceramic braces</button><span class="seg-k"></span></div><div class="cmp-art" data-c="0"><svg class="teeth" data-teeth="metal" viewBox="0 0 520 240" aria-hidden="true"></svg></div><div class="cmp-art" data-c="1" hidden><svg class="teeth" data-teeth="ceramic" viewBox="0 0 520 240" aria-hidden="true"></svg></div><dl class="cmp-l" data-c="0"><div><dt>Look</dt><dd>Visible silver brackets</dd></div><div><dt>Strength</dt><dd>Most robust</dd></div><div><dt>Cost</dt><dd>Most economical</dd></div><div><dt>Best for</dt><dd>Teens, complex cases, budget</dd></div></dl><dl class="cmp-l" data-c="1" hidden><div><dt>Look</dt><dd>Tooth-coloured, blends in</dd></div><div><dt>Strength</dt><dd>Strong, needs a little care</dd></div><div><dt>Cost</dt><dd>Higher than metal</dd></div><div><dt>Best for</dt><dd>Adults and working professionals</dd></div></dl></div></div></section>''',
     benefits('Why braces still ' + g('win'), [('ortho', 'Handles complex cases', 'Precise control for crowding, bite and jaw problems.'), ('shield', 'Nothing to remember', 'Fixed in place, working day and night.'), ('smile', 'Ceramic option', 'Tooth-coloured brackets for a subtler look.'), ('wallet', 'Economical', 'Metal braces are the most budget-friendly way to straighten teeth.')], bg='ivory'),
     steps('How braces ' + g('work'), 'Planned from the first visit to the day they come off.', [('Check-up and records', 'Photos, X-rays and an assessment of your bite.'), ('Braces placed', 'Brackets bonded and the wire fitted in one visit.'), ('Regular adjustments', 'Short visits every few weeks to guide teeth into place.'), ('Braces off, retainers on', 'Retainers keep your new smile in place.')])],
    [('Metal or ceramic braces: which should I choose?', 'Both straighten teeth well. Ceramic brackets are tooth-coloured and blend in; metal brackets are the sturdiest and most economical. Dr. Gowtham helps you choose.'),
     ('Do braces hurt?', 'Teeth feel sore for a few days after placement and after adjustments. It settles quickly; soft food helps.'),
     ('How often do I visit during treatment?', 'Usually every few weeks for an adjustment. Each visit is short.'),
     ('What can I not eat with braces?', 'Avoid hard and sticky foods such as nuts, hard sweets and chewing gum. Cut fruit into small pieces.'),
     ('Am I too old for braces?', 'No. Adults can have braces as long as their teeth and gums are healthy.'),
     ('Do I need retainers after braces?', 'Yes. Retainers stop your teeth drifting back after the braces come off.')],
    ['clear-aligners', 'kids-dentistry', 'teeth-cleaning'], 'Straight teeth, ' + g('built to last') + '.', 'dr-explaining',
    ['Orthodontic check-up and records', 'Bracket placement', 'Regular adjustments', 'Removal and retainers'])

IM_MSG = 'Hi, I have missing teeth and want to know about dental implants.'
service('dental-implants', 'dr-clinic', '50% 42%', 'Treatment room for dental implants at Braces &amp; Faces, Coimbatore',
    'Dental Implants in Coimbatore | Fixed Teeth | Braces & Faces Singanallur',
    'Replace missing teeth with dental implants in Singanallur, Coimbatore. Single tooth to full arch, planned on X-rays and scans, with a written quote. Book on WhatsApp.',
    'DENTAL IMPLANTS · COIMBATORE', f'Missing teeth? Get {g("fixed")} ones.',
    'Implant teeth that stay put. Bite, chew and smile like they are your own: no slipping dentures, no glue.',
    ['Fixed, not removable', 'Natural look', 'Planned on a scan'], IM_MSG, 'Get my implant plan', ('implant', 'Planned on a scan', 'Before any surgery'), 'mist',
    [('implant', 'Fixed', 'Not removable'), ('smile', 'Natural', 'Shade-matched crowns'), ('scan', 'Scan-planned', 'Position mapped first'), ('doc', 'Written quote', 'Before you start')],
    [pains('Life with ' + g('missing teeth'), ['Your denture slips when you talk or eat', 'You avoid smiling in photos because of a gap', 'You chew only on one side', 'A bridge would mean cutting healthy teeth']),
     f'''<section class="sec ivory"><div class="wrap split"><div class="stack rv">{head_block("IMPLANT PLANNER", "How many teeth are " + g("missing") + "?")}<div class="choices" data-planner><button class="choice" type="button" data-p="0" aria-pressed="true">{ic("tooth")}<span>1 tooth</span></button><button class="choice" type="button" data-p="1" aria-pressed="false">{ic("tooth")}<span>2–3 teeth</span></button><button class="choice" type="button" data-p="2" aria-pressed="false">{ic("tooth")}<span>4+ teeth</span></button><button class="choice" type="button" data-p="3" aria-pressed="false">{ic("tooth")}<span>All teeth / loose denture</span></button></div></div><div class="panel rec rv d1" aria-live="polite"><p class="eyebrow">LIKELY PLAN</p><h3 class="ttl" data-pt>Single implant + crown</h3><p class="p" data-px>Replaces one tooth without touching the teeth beside it.</p><p class="note">Final plan only after Dr. Gowtham checks your X-ray or scan.</p><div class="btns"><a class="btn btn-dark mag" data-pw href="{html.escape(wa(IM_MSG))}" target="_blank" rel="noopener">{ic("wa")}<span>Ask about this plan</span></a></div></div></div></section>''',
     compare(['Implant', 'Bridge', 'Denture'], [['Fixed in place', 'Yes', 'Yes', 'No'], ['Cuts nearby teeth', 'No', 'Yes', 'No'], ['Protects jaw bone', 'Yes', 'No', 'No'], ['Chewing', 'Like natural teeth', 'Good', 'Limited'], ['Lifespan', 'Long-term with care', 'Many years', 'Needs relining or replacing']], 'Why an ' + g('implant') + '?'),
     steps('Your implant ' + g('journey'), 'Planned with care at every stage.', [('Check-up and scan', 'Dr. Gowtham checks your gums and bone on an X-ray or scan.'), ('Implant placed', 'A small titanium post is placed under local anaesthesia.'), ('Healing', 'Over the following months, the bone bonds with the implant.'), ('Crown fitted', 'A shade-matched crown completes your new tooth.'), ('Aftercare', 'Regular reviews keep your implant healthy.')], bg='ivory')],
    [('Is getting an implant painful?', 'The area is numbed with local anaesthesia, so you feel pressure rather than pain. Mild soreness for a few days afterwards is normal.'),
     ('How long does the implant process take?', 'The implant usually needs a few months to bond with the bone before the final crown is fitted. Your timeline depends on your bone and gums.'),
     ('Who can get dental implants?', 'Most adults with healthy gums and enough bone. Smoking and uncontrolled diabetes can affect healing, so Dr. Gowtham checks your health first.'),
     ('How long do implants last?', 'With good brushing, flossing and regular check-ups, implants can last many years.'),
     ('How much do dental implants cost?', 'It depends on how many teeth, your bone and the type of crown. You get a written quote after your scan.')],
    ['full-mouth-rehabilitation', 'general-dentistry', 'root-canal-treatment'], 'Eat what you love ' + g('again') + '.', 'dr-standing',
    ['Check-up and X-ray or scan', 'Implant placement under local anaesthesia', 'Healing', 'Crown fitted'])

service('full-mouth-rehabilitation', 'dr-desk', '50% 38%', 'Dr. Gowtham R planning a full mouth rehabilitation at his desk',
    'Full Mouth Rehabilitation in Coimbatore | Braces & Faces Dental Studio',
    'Full mouth rehabilitation in Coimbatore: worn, broken and missing teeth restored in one planned, staged treatment with a written quote. Book on WhatsApp.',
    'FULL MOUTH REHABILITATION · COIMBATORE', f'Your whole smile, {g("rebuilt")}.',
    'One plan, one team. Comfort, bite and looks restored together, instead of fixing teeth one by one.',
    ['One written plan', 'Clear cost', 'Step by step'], 'Hi, I need a full mouth treatment plan. Can I book a consultation?', 'Talk to Dr. Gowtham', ('crown', 'Smile design', 'Approve your smile first'), 'sand',
    [('doc', '1 plan', 'For your whole mouth'), ('scan', '3D records', 'Bite and smile design'), ('wallet', 'Written', 'Plan and quote'), ('steps', 'Staged', 'In planned steps')],
    [signs('Tick what you ' + g('live with'), ['Several missing teeth', 'Worn-down or short teeth', 'Broken or old fillings and crowns', 'Jaw pain or headaches', 'Loose or uncomfortable denture', 'Hiding my smile in photos'], 'Hi, I did the full mouth self-check on your website. What applies to me:', note='Three or more usually means one complete plan works better, and costs less over time, than fixing teeth one by one.'),
     steps('Five steps, ' + g('one plan'), 'Every stage is explained and priced before it begins.', [('Full check-up and 3D records', 'X-rays, scans, photos and bite analysis.'), ('Smile design', 'See and approve your new smile first.'), ('Healthy foundation', 'Gum treatment, root canals and extractions if needed.'), ('Implants, crowns and bite correction', 'Built to your approved design.'), ('Your new smile and care plan', 'Regular reviews keep it lasting.')]),
     benefits('One plan beats ' + g('five fixes'), [('doc', 'Everything in writing', 'The full plan and cost before treatment starts.'), ('steps', 'The right order', 'Foundation first, then the teeth that sit on it.'), ('smile', 'Designed to your face', 'Tooth shape and size planned around your smile.'), ('shield', 'Built to last', 'Bite balanced so new work is not overloaded.')], bg='ivory')],
    [('What is full mouth rehabilitation?', 'A complete, planned rebuild of the teeth and bite using treatments such as crowns, implants, root canals and gum care, done in a set order.'),
     ('Who needs it?', 'People with many worn, broken, missing or failing teeth, or bite problems causing pain.'),
     ('How many visits does it take?', 'Several, spread over weeks or months. Every stage is explained and priced before it begins.'),
     ('Is it painful?', 'Treatment is done under local anaesthesia. Some soreness between stages is normal and manageable.'),
     ('Can I pay in stages?', 'The treatment is staged, and the cost of each stage is explained before it starts.')],
    ['dental-implants', 'root-canal-treatment', 'smile-makeover'], 'Smile, chew and speak with ' + g('confidence') + '.', 'dr-portrait',
    ['Full check-up and records', 'Smile design', 'Foundation treatment', 'Implants, crowns and bite correction', 'Care plan'])

service('root-canal-treatment', 'dr-standing', '50% 30%', 'Dr. Gowtham R at the Braces &amp; Faces clinic, Coimbatore',
    'Root Canal Treatment in Coimbatore | Braces & Faces, Singanallur',
    'Root canal treatment in Singanallur, Coimbatore to save a painful or infected tooth. Done under local anaesthesia. Book on WhatsApp.',
    'ROOT CANAL TREATMENT · COIMBATORE', f'Save the tooth. {g("Stop")} the pain.',
    'A root canal removes infection from inside the tooth so you can keep it. Under local anaesthesia it feels much like a filling.',
    ['Local anaesthesia', 'Saves your natural tooth', 'Crown if needed'], 'Hi, I have tooth pain. Can I get an appointment?', 'I have tooth pain', ('root', 'Toothache?', 'WhatsApp us now'), 'teal',
    [('root', 'Saves', 'Your natural tooth'), ('heart', 'Numbed', 'Local anaesthesia'), ('clock', '1–3 visits', 'Depending on the tooth'), ('crown', 'Crown', 'Protects back teeth')],
    [signs('Signs you may ' + g('need') + ' a root canal', ['Pain that lingers after hot or cold', 'Severe toothache, worse at night', 'Swelling in the gum or face', 'A tooth that has turned dark', 'Pain when biting or chewing', 'A pimple-like bump on the gum'], 'Hi, I have tooth trouble. Symptoms:', 'SYMPTOM CHECK', 'Tick your symptoms and send them. We suggest the earliest slot.'),
     flips([('Root canals are extremely painful.', 'With local anaesthesia it feels much like a filling, and it relieves the pain.'), ('It is better to pull the tooth out.', 'Saving your natural tooth is usually better for chewing and for the bone.'), ('A root canal takes many visits.', 'Many teeth are done in one to three visits.'), ('If the pain stops, the problem is gone.', 'Pain can stop when the nerve dies, but the infection stays.'), ('Root canal teeth do not last.', 'With a good filling or crown, treated teeth can last many years.'), ('Antibiotics alone can cure it.', 'They may calm swelling, but the infection inside the tooth needs treatment.')], 'MYTH VS FACT', 'Tap the cards. Bust the ' + g('myths') + '.'),
     steps('How a root canal ' + g('works'), 'Simple, step by step.', [('Check-up and X-ray', 'We find the problem tooth and see the roots.'), ('Numb and clean', 'Under local anaesthesia the infected pulp is removed and the canals cleaned.'), ('Seal', 'The canals are filled and sealed to keep bacteria out.'), ('Restore', 'A filling or crown protects the tooth so you can chew normally.')], bg='ivory')],
    [('Is root canal treatment painful?', 'The tooth is numbed with local anaesthesia, so most people say it feels like getting a filling.'),
     ('How many visits does a root canal take?', 'Usually one to three, depending on the tooth and the infection.'),
     ('Do I need a crown after a root canal?', 'Back teeth often do, because a treated tooth can become brittle. Dr. Gowtham will advise for your tooth.'),
     ('Is it better to just remove the tooth?', 'Keeping your natural tooth is usually better. A removed tooth often needs an implant or bridge later.'),
     ('What if I ignore the pain?', 'Infection can spread, cause swelling and make the tooth harder to save. Get it checked early.')],
    ['general-dentistry', 'dental-implants', 'teeth-cleaning'], 'Toothache? Let’s ' + g('fix it') + '.', 'dr-explaining',
    ['Examination and X-ray', 'Cleaning the root canals under local anaesthesia', 'Sealing the canals', 'Filling or crown'])

service('smile-makeover', 'dr-portrait', '50% 30%', 'Dr. Gowtham R, smile makeover dentist in Coimbatore',
    'Smile Makeover in Coimbatore | Veneers, Bonding & Smile Design | Braces & Faces',
    'Smile makeover in Coimbatore: smile design, veneers, composite bonding, whitening and alignment planned around your face. Book a consultation on WhatsApp.',
    'SMILE MAKEOVER · COSMETIC DENTISTRY', f'A smile that looks like {g("you")}, only better.',
    'Veneers, bonding, whitening and alignment combined into one smile designed around your face, not a template.',
    ['Smile design first', 'Natural results', 'Combined treatments'], 'Hi, I am interested in a smile makeover.', 'Plan my smile', ('sparkle', 'Smile design', 'Preview before treatment'), 'sand',
    [('sparkle', 'Designed', 'Around your face'), ('smile', 'Natural', 'Not too white, not fake'), ('steps', 'Combined', 'The right mix for you'), ('doc', 'Written', 'Plan and cost first')],
    [signs('What would you ' + g('change') + '?', ['Colour: yellow or stained teeth', 'Shape: chipped or uneven edges', 'Size: small or worn teeth', 'Gaps between front teeth', 'Crooked front teeth', 'Gummy smile'], 'Hi, I want a smile makeover. What I would like to change:', 'YOUR SMILE GOALS', 'Pick your goals. They go to Dr. Gowtham so your consultation starts with what matters to you.'),
     tabs([('Veneers', tp('Porcelain veneers', 'Thin custom shells bonded to the front of teeth to change colour, shape and size. Long-lasting and stain-resistant.', ['Best for: several front teeth that need a new look', 'Needs: a thin layer of enamel removed'])),
           ('Bonding', tp('Composite bonding', 'Tooth-coloured resin shaped directly on the tooth to fix chips, gaps and uneven edges, often in one visit.', ['Best for: small chips and gaps', 'Needs: little or no drilling'])),
           ('Whitening', tp('Professional whitening', 'Lifts the shade of natural teeth safely under supervision. Often the first step of a makeover.', ['Best for: yellow or stained teeth', '<a href="teeth-whitening.html">More about whitening →</a>'])),
           ('Alignment', tp('Straighten first', 'Aligning teeth before cosmetic work can mean less drilling and a more natural result.', ['Best for: crooked or crowded front teeth', '<a href="clear-aligners.html">About Invisalign →</a>']))], 'TREATMENT OPTIONS', 'Your makeover ' + g('toolkit'), ''),
     steps('How we design your ' + g('smile'), 'You approve the design before treatment.', [('Consultation', 'What you like and do not like about your smile.'), ('Photos and records', 'Photos, scans and measurements of your teeth and face.'), ('Smile design', 'A plan of shape, size and shade, shown to you first.'), ('Treatment', 'Carried out in the agreed order.')], bg='ivory')],
    [('What is included in a smile makeover?', 'It depends on your goals. It can include whitening, bonding, veneers, crowns, gum shaping or teeth straightening.'),
     ('Will my smile look natural?', 'That is the aim. Shape, size and shade are planned around your face, lips and skin tone.'),
     ('Are veneers permanent?', 'Porcelain veneers usually need a thin layer of enamel removed, so they are a long-term commitment. Bonding is more conservative.'),
     ('Do I need straight teeth first?', 'Sometimes. Aligners before cosmetic work can mean less drilling and a better result.')],
    ['teeth-whitening', 'clear-aligners', 'full-mouth-rehabilitation'], 'Let’s design your ' + g('smile') + '.', 'dr-desk',
    ['Consultation and photos', 'Smile design', 'Treatment', 'Review'])

service('teeth-whitening', 'dr-portrait', '50% 30%', 'Dr. Gowtham R, teeth whitening in Coimbatore',
    'Teeth Whitening in Coimbatore | Professional Whitening | Braces & Faces',
    'Professional teeth whitening in Singanallur, Coimbatore. Dentist-supervised, gums protected, natural-looking results. Book on WhatsApp.',
    'TEETH WHITENING · COIMBATORE', f'A brighter smile, {g("safely")}.',
    'Professional whitening under a dentist’s supervision. Brighter, natural-looking teeth with your gums protected.',
    ['Dentist-supervised', 'Gums protected', 'Natural shade'], 'Hi, I want to know about teeth whitening.', 'Ask about whitening', ('sun', 'Brighter teeth', 'Natural-looking shade'), 'sand',
    [('sun', 'Brighter', 'Lighter, even shade'), ('shield', 'Supervised', 'Gums protected'), ('clock', 'Quick', 'In-clinic session'), ('smile', 'Natural', 'Matched to your face')],
    [shade_demo(),
     benefits('Why whiten at a ' + g('clinic'), [('shield', 'Gums protected', 'A barrier keeps the gel off your gums.'), ('sun', 'Even result', 'Applied evenly for a consistent shade.'), ('scan', 'Checked first', 'Decay or gum problems are treated before whitening.'), ('smile', 'Natural shade', 'Bright, but still looks like your teeth.')], bg='ivory'),
     steps('Your whitening ' + g('visit'), 'Simple and comfortable.', [('Check-up', 'We check for decay, gum problems and sensitivity.'), ('Cleaning', 'Removes surface stains and tartar first.'), ('Whitening', 'The gel is applied with your gums protected.'), ('Aftercare', 'Tips to keep your new shade longer.')])],
    [('Is teeth whitening safe?', 'Yes, when done or supervised by a dentist. Gums are protected and the strength is controlled.'),
     ('Will my teeth be sensitive?', 'Some people feel temporary sensitivity for a day or two. It settles on its own.'),
     ('How long does whitening last?', 'From months to a couple of years, depending on tea, coffee, smoking and how you care for your teeth.'),
     ('Will my crowns or fillings whiten?', 'No. Whitening works on natural enamel only, so existing crowns or fillings may need replacing to match.'),
     ('Who should avoid whitening?', 'People with untreated decay or gum disease should treat those first. Whitening is usually avoided during pregnancy.')],
    ['smile-makeover', 'teeth-cleaning', 'clear-aligners'], 'Ready to ' + g('brighten up') + '?', 'dr-standing',
    ['Check-up and cleaning', 'Shade recording', 'Whitening session', 'Aftercare advice'])

service('teeth-cleaning', 'dr-clinic', '50% 42%', 'Dental cleaning room at Braces &amp; Faces, Singanallur',
    'Teeth Cleaning & Scaling in Coimbatore | Gum Care | Braces & Faces',
    'Professional teeth cleaning, scaling, polishing and gum treatment in Singanallur, Coimbatore. Fresher breath, healthier gums. Book on WhatsApp.',
    'TEETH CLEANING &amp; GUM CARE', f'Clean teeth. {g("Healthy")} gums.',
    'Scaling and polishing remove the tartar your brush cannot. The best way to prevent gum disease, bad breath and stains.',
    ['Scaling &amp; polishing', 'Gum treatment', 'Fresher breath'], 'Hi, I would like to book a teeth cleaning.', 'Book a cleaning', ('drop', 'Every 6 months', 'Recommended for most people'), 'mist',
    [('drop', 'Scaling', 'Removes hard tartar'), ('sparkle', 'Polishing', 'Removes surface stains'), ('heart', 'Gum care', 'Calms bleeding gums'), ('clock', 'Quick', 'One short visit')],
    [signs('Is it time for a ' + g('cleaning') + '?', ['My gums bleed when I brush', 'I have bad breath', 'There are yellow or brown stains', 'I can feel rough deposits on my teeth', 'My teeth feel sensitive', 'My last cleaning was over 6 months ago'], 'Hi, I would like a teeth cleaning. What I notice:'),
     benefits('More than just ' + g('clean teeth'), [('heart', 'Healthier gums', 'Removing tartar is the first step against gum disease.'), ('drop', 'Fresher breath', 'Bacteria in tartar are a common cause of bad breath.'), ('sparkle', 'Brighter look', 'Polishing removes surface stains.'), ('scan', 'Early checks', 'Problems are spotted while they are small.')]),
     steps('What happens at a ' + g('cleaning'), 'One short, comfortable visit.', [('Check-up', 'A look at your teeth and gums.'), ('Scaling', 'Tartar removed with an ultrasonic scaler.'), ('Polishing', 'Surface stains polished away.'), ('Advice', 'Simple brushing and flossing tips for your mouth.')], bg='ivory')],
    [('How often should I get my teeth cleaned?', 'Every six months is right for most people. Some gum conditions need more frequent visits.'),
     ('Does scaling damage enamel?', 'No. Scaling removes tartar from the tooth surface; it does not remove enamel.'),
     ('Why do my gums bleed during cleaning?', 'Bleeding usually means inflamed gums. It reduces once the tartar is removed and you keep up good brushing.'),
     ('Will cleaning remove stains?', 'Polishing removes most surface stains from tea, coffee and tobacco. Deeper discolouration may need whitening.'),
     ('Does cleaning hurt?', 'Most people feel only vibration and water. Tell us if your teeth are sensitive and we will keep you comfortable.')],
    ['general-dentistry', 'teeth-whitening', 'kids-dentistry'], 'Due for a ' + g('cleaning') + '?', 'dr-explaining',
    ['Check-up', 'Scaling', 'Polishing', 'Home-care advice'])

service('kids-dentistry', 'dr-standing', '50% 30%', 'Dr. Gowtham R, dentist for children in Coimbatore',
    'Kids Dentist in Coimbatore | Children’s Dental Care | Braces & Faces',
    'Gentle dental care for children in Singanallur, Coimbatore: check-ups, cavity prevention and early orthodontic checks. Book on WhatsApp.',
    'KIDS DENTISTRY · COIMBATORE', f'Happy visits, {g("healthy")} little smiles.',
    'Gentle check-ups, cavity prevention and early orthodontic guidance, so your child grows up unafraid of the dentist.',
    ['Gentle and patient', 'Cavity prevention', 'Early orthodontic check'], 'Hi, I would like to book a dental check-up for my child.', 'Book for my child', ('kid', 'Orthodontic check', 'Recommended around age 7'), 'teal',
    [('kid', 'Gentle', 'Child-friendly approach'), ('shield', 'Prevention', 'Fluoride and sealants'), ('ortho', 'Ortho check', 'Spot problems early'), ('heart', 'Calm', 'No-rush appointments')],
    [tabs([('0–3 years', tp('Babies and toddlers', 'Start early so the first visits are easy ones.', ['First visit when the first tooth appears', 'Brush first teeth with a smear of fluoride toothpaste', 'Avoid putting a baby to sleep with a milk bottle'])),
           ('3–6 years', tp('Pre-schoolers', 'Building the brushing habit.', ['Pea-sized fluoride toothpaste, brushing with a parent', 'Check-ups every six months', 'Watch for early cavities between back teeth'])),
           ('6–12 years', tp('School-age', 'Adult teeth arrive.', ['Sealants can protect the grooves of new molars', 'Orthodontic check around age 7', 'Mouthguards for contact sports'])),
           ('12+ years', tp('Teens', 'Straightening and staying cavity-free.', ['Braces or aligners if teeth are crooked', 'Good brushing around braces', 'Wisdom teeth monitored as they develop']))], 'AGE-BY-AGE GUIDE', 'What your child needs, ' + g('when')),
     benefits('Why early visits ' + g('matter'), [('shield', 'Prevent cavities', 'Small problems are caught before they hurt.'), ('ortho', 'Guide growth', 'Bite problems spotted early can be simpler to treat.'), ('heart', 'No fear', 'Calm early visits build a lifetime of comfort.'), ('doc', 'Parent tips', 'Simple, practical advice for home.')])],
    [('When should my child first see a dentist?', 'When the first tooth appears, or by the first birthday.'),
     ('Do milk teeth really matter?', 'Yes. They help children chew and speak and hold space for the adult teeth.'),
     ('When should my child have an orthodontic check?', 'Around age 7. Some problems are easier to correct while the jaw is still growing.'),
     ('How can I prevent cavities?', 'Twice-daily brushing with the right amount of fluoride toothpaste, fewer sticky sweets between meals and regular check-ups.'),
     ('My child sucks their thumb. Is that a problem?', 'Most children stop on their own. If it continues once adult teeth come in, it can affect the bite, so let us take a look.')],
    ['braces', 'teeth-cleaning', 'general-dentistry'], 'Book a ' + g('happy') + ' first visit.', 'dr-seated-teal',
    ['Friendly check-up', 'Cleaning and fluoride', 'Orthodontic screening', 'Advice for parents'])

service('general-dentistry', 'dr-seated-teal', '40% 40%', 'Dr. Gowtham R in the Braces &amp; Faces treatment room',
    'Dentist in Singanallur, Coimbatore | Fillings, Extractions, Crowns | Braces & Faces',
    'General dentistry in Singanallur, Coimbatore: check-ups, tooth-coloured fillings, extractions, wisdom teeth, crowns, bridges and dentures. Open 10 AM–8:30 PM.',
    'GENERAL DENTISTRY · SINGANALLUR', f'Everyday dental care, {g("done right")}.',
    'Check-ups, fillings, extractions, wisdom teeth, crowns, bridges and dentures, all at one calm, modern studio.',
    ['Tooth-coloured fillings', 'Wisdom teeth', 'Crowns &amp; bridges'], 'Hi, I would like to book a dental check-up.', 'Book a check-up', ('tooth', 'Open till 8:30 PM', 'Evening appointments'), 'teal',
    [('tooth', 'Fillings', 'Tooth-coloured'), ('heart', 'Extractions', 'Gentle, numbed'), ('crown', 'Crowns', 'And bridges'), ('smile', 'Dentures', 'Comfortable fit')],
    [tabs([('Fillings', tp('Tooth-coloured fillings', 'Cavities repaired with composite material that matches your tooth.')),
           ('Extractions', tp('Gentle extractions', 'When a tooth cannot be saved, it is removed under local anaesthesia, with clear aftercare advice.')),
           ('Wisdom teeth', tp('Wisdom teeth', 'Checked on X-ray and removed only when they cause pain, infection or damage to nearby teeth.')),
           ('Crowns &amp; bridges', tp('Crowns and bridges', 'Crowns protect weak or root-canal-treated teeth; bridges replace a missing tooth using its neighbours.')),
           ('Dentures', tp('Dentures', 'Removable replacement teeth, full or partial. Ask about implant-supported options for a firmer fit.'))], 'WHAT WE DO', 'All your everyday ' + g('care')),
     signs('Something ' + g('bothering') + ' you?', ['Toothache', 'Sensitivity to hot or cold', 'Food getting stuck between teeth', 'A broken or chipped tooth', 'Pain at the back of the mouth', 'Just due for a check-up'], 'Hi, I would like an appointment. What is bothering me:', 'TELL US')],
    [('How often should I have a dental check-up?', 'Every six months for most people, so small problems are caught early.'),
     ('Are tooth-coloured fillings strong?', 'Yes. Modern composite fillings are strong for most cavities and match your tooth colour.'),
     ('Do wisdom teeth always need removal?', 'No. Only when they cause pain, infection, damage nearby teeth or cannot come through properly.'),
     ('What is the difference between a crown and a bridge?', 'A crown covers one damaged tooth. A bridge replaces a missing tooth using the teeth on either side for support.'),
     ('What should I do in a dental emergency?', f'Call or WhatsApp {CONFIG["tel_label"]} during clinic hours ({CONFIG["hours"]}) and we will fit you in as soon as we can.')],
    ['root-canal-treatment', 'teeth-cleaning', 'dental-implants'], 'Due for a ' + g('check-up') + '?', 'dr-standing',
    ['Check-up and diagnosis', 'Treatment under local anaesthesia where needed', 'Follow-up'])

# ---------------------------------------------------------------- SERVICES HUB
hub_groups = ''.join(f'<div class="sgrp"><h2 class="sgrp-t rv">{grp}</h2><div class="svc-grid">' + ''.join(svc_card(s[0], i) for i, s in enumerate([x for x in SERVICES if x[2] == grp])) + '</div></div>' for grp in GROUPS)
hub = hero('dr-standing', 'Dr. Gowtham R at the Braces &amp; Faces dental studio, Coimbatore', 'ALL SERVICES', f'Complete dental care, {g("one studio")}.',
           'Orthodontics, implants, cosmetic and everyday dentistry in Singanallur, Coimbatore. Every treatment starts with a check-up and a written plan.',
           ['10 treatments', 'Orthodontist-led', 'Written plans'], H_MSG, crumbs=[('Services', None)], pos='50% 28%', tone='sand')
hub += f'<section class="sec"><div class="wrap">{hub_groups}</div></section>' + booking('ivory') + final_cta('Not sure what you ' + g('need') + '?', 'Hi, I am not sure which treatment I need. Can you help?', 'Ask Dr. Gowtham', 'dr-explaining', '50% 28%')
PAGES['services'] = (head('Dental Services in Coimbatore | Aligners, Braces, Implants | Braces & Faces',
                          'All dental services at Braces & Faces, Singanallur, Coimbatore: Invisalign, braces, implants, root canal, smile makeover, whitening, cleaning and kids dentistry.',
                          'services', [{'@type': 'ItemList', 'itemListElement': [{'@type': 'ListItem', 'position': i + 1, 'name': strip(s[1]), 'url': page_url(s[0])} for i, s in enumerate(SERVICES)]}],
                          [('Services', 'services')], 'dr-standing'), hub, H_MSG)

# ---------------------------------------------------------------- ABOUT
AB_MSG = 'Hi Dr. Gowtham, I would like to book a consultation.'
ab = hero('dr-desk', 'Dr. Gowtham R, Chief Dental Surgeon and Orthodontist, Braces &amp; Faces', 'ABOUT US', f'Meet {g("Dr. Gowtham R")}.',
          'Chief Dental Surgeon and Orthodontist at Braces &amp; Faces, The Dental &amp; Aesthetic Studio in Singanallur, Coimbatore.',
          ['Orthodontist', 'Invisalign® provider', 'Singanallur, Coimbatore'], AB_MSG, crumbs=[('About', None)], pos='50% 38%', tone='sand')
ab += (f'<section class="sec"><div class="wrap split"><div class="stack rv">{head_block("OUR STORY", "A studio built on " + g("straight talk"))}'
       '<p class="p">Braces &amp; Faces was set up on a simple idea: people deserve to understand their teeth and their options before anyone starts treatment.</p>'
       '<p class="p">As an orthodontist, Dr. Gowtham R focuses on straightening teeth with Invisalign clear aligners and metal or ceramic braces, alongside implants, full mouth rehabilitation and everyday dental care.</p>'
       '<p class="p">You get time to ask questions, a written plan and a clear cost before anything begins.</p></div>'
       f'<div class="quote-card rv d1">{ic("quote", "ic big")}<p class="quote">“The best treatment is the one you fully understand. I’ll show you your options on screen, and the choice is always yours.”</p><p class="sig">Dr. Gowtham R<small>{CONFIG["doctor_title"]}</small></p></div></div></section>')
ab += f'<section class="sec ivory"><div class="wrap">{head_block("OUR PROMISES", "What you can " + g("expect"), "", True)}{WHY_HTML}</div></section>'
ab += band('dr-seated-teal', 'Braces &amp; Faces treatment room with dental chair, Singanallur', 'THE STUDIO', 'Designed to feel ' + g('calm'),
           '<p class="p">Soft colours, modern equipment and sterilised instruments in a quiet treatment room on Trichy Road, Singanallur.</p>', pos='40% 40%', flip=True, tone='mist')
ab += steps('Your first visit, ' + g('simplified'), 'Four easy steps.', FIRST_VISIT, 'WHAT TO EXPECT')
ab += ('<section class="sec ivory"><div class="wrap gallery">' + ''.join(f'<figure class="gi rv d{i}"><div class="hm-in">{img(n, a, pos=p, sizes="(max-width:760px) 100vw, 33vw")}</div></figure>'
       for i, (n, a, p) in enumerate([('dr-explaining', 'Dr. Gowtham R explaining treatment options', '50% 30%'), ('dr-clinic', 'Treatment room at Braces &amp; Faces', '50% 42%'), ('dr-portrait', 'Portrait of Dr. Gowtham R', '50% 30%')])) + '</div></section>')
ab += visit('') + final_cta('Come and ' + g('say hello') + '.', AB_MSG, photo='dr-standing')
PAGES['about'] = (head('About Dr. Gowtham R, Orthodontist in Coimbatore | Braces & Faces',
                       'Meet Dr. Gowtham R, Chief Dental Surgeon and Orthodontist at Braces & Faces, Singanallur, Coimbatore. Invisalign provider. Clear plans, honest advice.',
                       'about', [{'@type': 'Physician', 'name': 'Dr. Gowtham R', 'jobTitle': 'Chief Dental Surgeon and Orthodontist', 'medicalSpecialty': 'Orthodontics', 'worksFor': {'@id': CONFIG['site_url'] + '/#clinic'}}],
                       [('About', 'about')], 'dr-desk'), ab, AB_MSG)

# ---------------------------------------------------------------- FAQ (all questions, searchable)
def all_faq():
    out = list(HOME_FAQ)
    for slug in [s[0] for s in SERVICES]:
        body = PAGES[slug][1]
        for q, a in re.findall(r'<details class="qa"[^>]*><summary>(.*?)</summary><div class="ans"><p>(.*?)</p>', body)[:3]:
            out.append((q, a))
    return out
ALL_FAQ = all_faq()
FQ_MSG = 'Hi, I have a question about my teeth.'
fq = hero('dr-explaining', 'Dr. Gowtham R answering patient questions', 'FREQUENTLY ASKED QUESTIONS', f'Answers, {g("before")} you ask.',
          'Treatments, costs, comfort and appointments, explained simply. Search below or ask us on WhatsApp.', ['Searchable', 'Plain language', 'Honest answers'], FQ_MSG,
          'Ask on WhatsApp', [('FAQ', None)], '50% 30%')
fq += faq_block(ALL_FAQ, 'Search ' + g('any') + ' question', 'ALL QUESTIONS', '', True) + final_cta('Still have a ' + g('question') + '?', FQ_MSG, 'Ask on WhatsApp', 'dr-portrait')
PAGES['faq'] = (head('Dental FAQs: Invisalign, Braces, Implants, Root Canal | Braces & Faces Coimbatore',
                     'Answers to common questions about Invisalign, braces, implants, root canals, whitening, kids dentistry, costs and appointments at Braces & Faces, Coimbatore.',
                     'faq', [faq_ld(ALL_FAQ)], [('FAQ', 'faq')], 'dr-explaining'), fq, FQ_MSG)

# ---------------------------------------------------------------- CONTACT
T = CONFIG
ct = hero('dr-clinic', 'Braces &amp; Faces dental studio, Singanallur, Coimbatore', 'CONTACT &amp; DIRECTIONS', f'Come and {g("see us")}.',
          f'1st floor, above Green Trends Salon, Trichy Road, Singanallur. Open {T["hours"]}.', ['WhatsApp booking', 'Call ' + T['tel_label'], 'Easy to find'], H_MSG,
          crumbs=[('Contact', None)], pos='50% 42%', tone='mist')
cards = [(html.escape(wa(H_MSG)), 'wa', 'WhatsApp', 'Fastest way to book. A real person replies.', 'Chat now →', True), (f'tel:{T["tel"]}', 'phone', 'Call', T['tel_label'], 'Call now →', False),
         (T['maps'], 'nav', 'Directions', 'Trichy Road, Singanallur', 'Open Google Maps →', True), (T['instagram'], 'ig', 'Instagram', '@bracesandfaces.cbe', 'Follow →', True)]
ct += '<section class="sec"><div class="wrap cgrid">' + ''.join(f'<a class="cc tilt rv d{i}" href="{h}"{" target=\"_blank\" rel=\"noopener\"" if ext else ""}>{ic(c, "ic big")}<h3>{t}</h3><p>{p}</p><span class="lnk">{l}</span></a>' for i, (h, c, t, p, l, ext) in enumerate(cards)) + '</div></section>'
ct += visit('ivory') + booking('')
ct += (f'<section class="sec ivory"><div class="wrap split top"><div class="stack rv">{head_block("HOURS", "When we are " + g("open"))}</div><div class="panel rv d1"><table class="hours"><tbody>'
       f'<tr><th>Clinic hours</th><td>{T["hours"]}</td></tr><tr><th>Appointments</th><td>WhatsApp or call to book</td></tr><tr><th>Phone</th><td><a href="tel:{T["tel"]}">{T["tel_label"]}</a></td></tr></tbody></table>'
       '<p class="note">Please message ahead on public holidays.</p></div></div></section>')
PAGES['contact'] = (head('Contact Braces & Faces | Dentist on Trichy Road, Singanallur, Coimbatore',
                         f'Visit Braces & Faces dental studio: {strip(ADDR)}. Call or WhatsApp {T["tel_label"]}. Open {T["hours"]}.', 'contact', crumbs=[('Contact', 'contact')], image='dr-clinic'), ct, H_MSG)

# ---------------------------------------------------------------- LEGAL
CONTACT_P = f'<p>Braces &amp; Faces – The Dental &amp; Aesthetic Studio, {ADDR}. Phone / WhatsApp: <a href="tel:{T["tel"]}">{T["tel_label"]}</a>.</p>'

def legal(slug, title, h1, desc, sections):
    toc = ''.join(f'<a href="#s{i}">{t}</a>' for i, (t, b) in enumerate(sections))
    art = ''.join(f'<h2 id="s{i}">{t}</h2>{b}' for i, (t, b) in enumerate(sections))
    body = (f'<section class="legal-hero"><div class="wrap">{crumbs_html([(h1, None)])}<p class="eyebrow">LEGAL</p><h1>{h1}</h1><p class="p">Last updated: {T["updated"]}</p></div></section>'
            f'<section class="sec legal"><div class="wrap legal-in"><nav class="toc" aria-label="On this page"><p class="mh">On this page</p>{toc}</nav><article class="prose">{art}</article></div></section>')
    PAGES[slug] = (head(title, desc, slug, crumbs=[(h1, slug)]), body, H_MSG)

legal('privacy-policy', 'Privacy Policy | Braces & Faces Dental Studio, Coimbatore', 'Privacy Policy', 'How Braces & Faces collects, uses and protects your personal and health information.', [
    ('Who we are', f'<p>This website is run by Braces &amp; Faces – The Dental &amp; Aesthetic Studio (“we”, “us”). This policy explains how we handle personal data in line with the Digital Personal Data Protection Act, 2023 and other applicable Indian law.</p>{CONTACT_P}'),
    ('Information we collect', '<p>This website has no sign-up or contact forms. We receive personal information only when you choose to contact us, for example by WhatsApp, phone, Instagram or in person. This may include:</p><ul><li>your name, phone number and messages;</li><li>appointment preferences;</li><li>health and dental information you share or that we record during treatment, such as medical history, X-rays, photos and treatment notes.</li></ul>'),
    ('How we use it', '<ul><li>To reply to you and schedule appointments.</li><li>To examine, diagnose and treat you, and to keep clinical records.</li><li>To send appointment reminders and treatment information.</li><li>To meet legal, regulatory and professional obligations.</li></ul><p>We do not sell your personal data. We do not use patient photos for marketing without your separate written consent.</p>'),
    ('Third-party services', '<p>Some data is processed by third-party services with their own privacy policies:</p><ul><li><b>WhatsApp (Meta)</b>, when you message us;</li><li><b>Google Maps and Google Fonts</b>, embedded on this site;</li><li><b>Wix</b>, which hosts this website and may record standard technical logs such as IP address and browser type.</li></ul>'),
    ('Cookies', '<p>We do not set advertising or tracking cookies of our own. Embedded services such as Google Maps may set their own cookies. You can block cookies in your browser settings.</p>'),
    ('How long we keep data', '<p>Clinical records are kept for as long as law and professional guidelines require. Other messages are kept only as long as needed to serve you.</p>'),
    ('Your rights', '<p>You may ask to access, correct or update your personal data, withdraw consent where processing is based on consent, or raise a grievance. Some clinical records must be kept by law even if you ask us to delete them.</p>'),
    ('Security', '<p>We take reasonable technical and organisational measures to protect your information. No method of transmission over the internet is completely secure.</p>'),
    ('Children', '<p>Information about children is collected from, and with the consent of, a parent or guardian.</p>'),
    ('Changes and contact', f'<p>We may update this policy; the date above shows the latest version. For questions or requests, contact us:</p>{CONTACT_P}')])

legal('terms-and-conditions', 'Terms & Conditions | Braces & Faces Dental Studio, Coimbatore', 'Terms &amp; Conditions', 'Terms for using the Braces & Faces website and booking appointments.', [
    ('About these terms', f'<p>By using this website you agree to these terms. The website is run by Braces &amp; Faces – The Dental &amp; Aesthetic Studio, Coimbatore.</p>{CONTACT_P}'),
    ('Not medical advice', '<p>Content on this website, including self-checks, planners, quizzes and illustrations, is general information only. It is not a diagnosis or a substitute for an examination by a qualified dentist. Whether a treatment suits you is decided only after a clinical consultation.</p>'),
    ('Illustrations and results', '<p>Before-and-after visuals and simulations on this site are illustrations, not photographs of real patients, unless stated otherwise. Results, treatment time and comfort vary from person to person.</p>'),
    ('Appointments', '<p>An appointment requested by WhatsApp or phone is confirmed only when the clinic replies to confirm it. Please tell us as early as possible if you need to reschedule or cancel.</p>'),
    ('Fees and estimates', '<p>Treatment fees are given after examination. Any estimate depends on your clinical findings and may change if your treatment plan changes; we will explain and agree any change with you first.</p>'),
    ('Third-party links', '<p>This site links to services such as WhatsApp, Google Maps and Instagram. We are not responsible for their content or policies.</p>'),
    ('Intellectual property', '<p>Text, photographs, illustrations and design on this website belong to Braces &amp; Faces or are used with permission. Do not copy or reuse them without written consent. Invisalign® is a trademark of Align Technology, Inc.</p>'),
    ('Limitation of liability', '<p>We try to keep information accurate and up to date but do not guarantee it is complete or error-free. To the extent permitted by law, we are not liable for any loss arising from use of this website.</p>'),
    ('Privacy', '<p>Our <a href="privacy-policy.html">Privacy Policy</a> explains how we handle personal data.</p>'),
    ('Governing law', '<p>These terms are governed by the laws of India. Courts in Coimbatore, Tamil Nadu have jurisdiction.</p>'),
    ('Changes', '<p>We may update these terms. The date at the top shows the latest version.</p>')])

# ---------------------------------------------------------------- 404
PAGES['404'] = (head('Page not found | Braces & Faces', 'This page could not be found.', '404', noindex=True),
                f'<section class="nf"><div class="wrap nf-in">{teeth("crooked", "teeth nf-t")}<p class="eyebrow">ERROR 404</p><h1>This page is a little {g("crooked")}.</h1>'
                f'<p class="p">The page you are looking for does not exist or has moved.</p><div class="btns"><a class="btn btn-dark mag" href="index.html"><span>Back to home</span></a><a class="btn btn-line" href="services.html"><span>See services</span></a></div></div></section>', H_MSG)

# ================================================================== WRITE
def main():
    shutil.rmtree(DIST, ignore_errors=True)
    os.makedirs(os.path.join(DIST, 'assets'))
    shutil.copy(os.path.join(ROOT, 'src', 'style.css'), os.path.join(DIST, 'assets', 'style.css'))
    js = open(os.path.join(ROOT, 'src', 'app.js')).read()
    icons = open(os.path.join(ROOT, 'src', 'icons.svg')).read().strip()
    cfg = dict(chrome(), icons=icons)
    pre = f"window.BF={{wa:'{cfg['wa']}',open:'{cfg['open']}',close:'{cfg['close']}'}};\nBF.icons=`{icons}`;\nBF.header=`{cfg['header']}`;\nBF.footer=`{cfg['footer']}`;\n"
    assert '`' not in icons + cfg['header'] + cfg['footer'] and '${' not in icons + cfg['header'] + cfg['footer']
    open(os.path.join(DIST, 'assets', 'app.js'), 'w').write(pre + js)
    if not USE_WIX:
        shutil.copytree(os.path.join(ROOT, 'images', 'v4'), os.path.join(DIST, 'images', 'v4'))
    for slug, (hd, body, msg) in PAGES.items():
        open(os.path.join(DIST, f'{slug}.html'), 'w').write(page(hd, body, msg))
    print(f'built {len(PAGES)} pages ({"wix" if USE_WIX else "local"} images)')

if __name__ == '__main__':
    main()
