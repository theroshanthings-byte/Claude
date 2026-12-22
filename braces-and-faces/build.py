#!/usr/bin/env python3
"""Builds the Braces & Faces static site into dist/.

All clinic facts live in CONFIG. Anything in [brackets] is a placeholder
that must be replaced with real, confirmed information before launch.
Images: local paths by default; if wix_images.json exists (name -> Wix
Media URL) those URLs are used instead.
"""
import json, os, shutil, urllib.parse as up

ROOT = os.path.dirname(os.path.abspath(__file__))
DIST = os.path.join(ROOT, 'dist')

CONFIG = {
    'wa': '919894994343',              # WhatsApp number, digits only, with 91
    'tel': '+919894994343',            # Call number
    'tel_label': '+91 98949 94343',
    'address': '391/1, 1st Floor (above Green Trends Salon), Trichy Road, opp. Shanthi Social Services, Vasanth Nagar, Singanallur, Coimbatore – 641005',
    'hours': 'Call or WhatsApp to book your visit',   # replace with real timings when confirmed
    'maps': 'https://www.google.com/maps/search/?api=1&query=Braces+and+Faces+Dental+Studio+Singanallur+Coimbatore',
    'map_embed': 'https://www.google.com/maps?q=Braces+and+Faces+Dental+Studio+Trichy+Road+Singanallur+Coimbatore+641005&output=embed',
    'instagram': 'https://instagram.com/bracesandfaces.cbe',
    'title': 'Chief Dental Surgeon &amp; Orthodontist',
    'offer': None,                     # e.g. ('OFFER', 'Free consultation this month')
}

IMG_NAMES = ['hero', 'fmr', 'aligners-wide', 'implants', 'd-aligner', 'd-twoaligners', 'd-floss', 'd-xray', 'd-chart',
             'reels/aligners-right', 'reels/crooked', 'reels/scaling', 'reels/grinding', 'reels/stained', 'reels/kids']
WIX = {}
if os.path.exists(os.path.join(ROOT, 'wix_images.json')):
    WIX = json.load(open(os.path.join(ROOT, 'wix_images.json')))

def img(name):
    return WIX.get(name, f'images/{name}.jpg')

def wa(msg):
    return f'https://wa.me/{CONFIG["wa"]}?text=' + up.quote(msg, safe='')

def g(t):
    return f'<em class="g">{t}</em>'

DOT = '<span class="dot"></span>'
LOGO = '<svg width="{s}" height="{s}" viewBox="0 0 34 34" fill="none" stroke="#B8913A" stroke-width="1.5" aria-hidden="true"><path d="M9 6c3-2 5 0 8 0s5-2 8 0c3 2 3 7 1 11-1 3-1 9-3 11-2 1-3-6-6-6s-4 7-6 6c-2-2-2-8-3-11C6 13 6 8 9 6z"/><path d="M12 13c2 1 3 1 5 0s3-1 5 0"/></svg>'
WA_ICON = '<svg width="30" height="30" viewBox="0 0 24 24" fill="#fff" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2c-1.5 0-3-.4-4.3-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.6.1-.7.8-.8 1-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.2-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.8 11.9 11.9 0 0 0 4.6 4c1.7.7 2.4.8 3.2.7a2.8 2.8 0 0 0 1.8-1.3 2.3 2.3 0 0 0 .2-1.3c-.1-.1-.3-.2-.5-.3z"/></svg>'

PAGES = [('index.html', 'Home'), ('clear-aligners.html', 'Clear Aligners'),
         ('dental-implants.html', 'Implants'), ('full-mouth-rehabilitation.html', 'Full Mouth Rehab')]

def btn_wa(label, msg, cls='btn btn-dark'):
    return f'<a class="{cls}" href="{wa(msg)}" target="_blank" rel="noopener">{DOT}{label}</a>'

def btn_call(label='Call the clinic', cls='btn btn-line'):
    return f'<a class="{cls}" href="tel:{CONFIG["tel"]}">{label}</a>'

def layout(fname, title, desc, active, msg, body, offer=True):
    nav = ''.join(f'<a href="{h}"{" aria-current=\"page\"" if t == active else ""}>{t}</a>' for h, t in PAGES)
    fnav = ''.join(f'<a href="{h}">{t}</a>' for h, t in PAGES[1:]) + f'<a href="{CONFIG["instagram"]}" target="_blank" rel="noopener">Instagram</a>'
    off = f'<div class="offer"><b>{CONFIG["offer"][0]}</b> {CONFIG["offer"][1]}</div>' if offer and CONFIG['offer'] else ''
    ld = json.dumps({'@context': 'https://schema.org', '@type': 'Dentist', 'name': 'Braces & Faces – The Dental & Aesthetic Studio',
                     'telephone': CONFIG['tel'], 'address': {'@type': 'PostalAddress', 'streetAddress': '391/1, 1st Floor, Trichy Road, Vasanth Nagar, Singanallur', 'addressLocality': 'Coimbatore', 'postalCode': '641005', 'addressRegion': 'Tamil Nadu', 'addressCountry': 'IN'},
                     'sameAs': [CONFIG['instagram']]})
    return f'''<!DOCTYPE html>
<html lang="en" data-wa="{CONFIG['wa']}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>{title}</title>
<meta name="description" content="{desc}">
<meta property="og:title" content="{title}">
<meta property="og:description" content="{desc}">
<meta property="og:image" content="{img('hero')}">
<meta name="theme-color" content="#FFFFFF">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=Playfair+Display:ital,wght@1,600&family=Cormorant+Garamond:ital,wght@1,500&display=swap" rel="stylesheet">
<link rel="stylesheet" href="assets/style.css">
<script type="application/ld+json">{ld}</script>
</head>
<body>
<header class="hdr">
<div class="wrap">
<a class="brand" href="index.html">{LOGO.format(s=36)}<span><b>BRACES &amp; FACES</b><i>The Dental &amp; Aesthetic Studio</i></span></a>
<nav class="nav" aria-label="Main">{nav}</nav>
<div class="hdr-cta">{btn_call('Call', 'btn btn-line btn-sm call')}{btn_wa('WhatsApp', msg, 'btn btn-dark btn-sm')}</div>
</div>
<div class="progress"></div>
</header>
{off}
<main>
{body}
</main>
<footer class="ftr"><div class="wrap">
<div><b>BRACES &amp; FACES</b><i>The Dental &amp; Aesthetic Studio</i><small>{CONFIG['address']}<br>{CONFIG['hours']}</small><small>© 2026 Braces &amp; Faces, Coimbatore</small></div>
<nav aria-label="Footer">{fnav}</nav>
</div></footer>
<a class="fwa" href="{wa(msg)}" target="_blank" rel="noopener" aria-label="Chat on WhatsApp">{WA_ICON}</a>
<div class="mbar">{btn_call('Call', 'btn btn-line')}{btn_wa('WhatsApp us', msg)}</div>
<script src="assets/app.js" defer></script>
</body>
</html>
'''

def photo(name, alt, tag=None, cls='ph frame zm', ratio=None, pos=None):
    st = []
    if ratio: st.append(f'aspect-ratio:{ratio}')
    s = f' style="{";".join(st)}"' if st else ''
    ps = f' style="object-position:{pos}"' if pos else ''
    t = f'<figcaption class="tag"><strong>{tag[0]}</strong>{tag[1]}</figcaption>' if tag else ''
    return f'<figure class="{cls} rv"{s}><img src="{img(name)}" alt="{alt}" loading="lazy"{ps}>{t}</figure>'

def hero(eyebrow, h1, lead, cta, msg, chips, pic, trust=None):
    ch = ''.join(f'<li>{c}</li>' for c in chips)
    tr = ''
    if trust:
        tr = '<div class="trust">' + ''.join(f'<div><b>{a}</b><span>{b}</span></div>' for a, b in trust) + '</div>'
    return f'''<section class="wrap hero">
<div class="copy rv">
<p class="eyebrow">{eyebrow}</p>
<h1>{h1}</h1>
<p class="lead">{lead}</p>
<ul class="chips">{ch}</ul>
<div class="btns">{btn_wa(cta, msg)}{btn_call()}</div>
{tr}
</div>
{pic.replace('loading="lazy"', 'fetchpriority="high"')}
</section>'''

def stats(items):
    return '<div class="stats"><div class="wrap rv">' + ''.join(f'<div><b>{a}</b><span>{b}</span></div>' for a, b in items) + '</div></div>'

def table(title, cols, rows, note=''):
    th = ''.join(f'<th scope="col">{c}</th>' for c in cols)
    tb = ''.join('<tr><th scope="row">' + r[0] + '</th>' + ''.join(f'<td>{v}</td>' for v in r[1:]) + '</tr>' for r in rows)
    n = f'<p class="note">{note}</p>' if note else ''
    return f'''<section class="sec"><div class="wrap">
<div class="head rv"><h2>{title}</h2></div>
<div class="tbl rv"><table><thead><tr>{th}</tr></thead><tbody>{tb}</tbody></table></div>{n}
</div></section>'''

def journey(eyebrow, title, intro, steps, bg=''):
    st = ''.join(f'<div class="step rv"><span class="n">{i+1:02d}</span><div><h3>{a}</h3><p>{b}</p></div></div>' for i, (a, b) in enumerate(steps))
    return f'''<section class="sec {bg}"><div class="wrap journey">
<div class="stick"><p class="eyebrow">{eyebrow}</p><h2>{title}</h2><p class="p">{intro}</p></div>
<div>{st}</div>
</div></section>'''

def invest(cta, price, sub, lines, msg, pic=None, bg='ivory'):
    li = ''.join(f'<li>{x}</li>' for x in lines)
    p = pic or ''
    grid = 'invest' if pic else ''
    return f'''<section class="sec {bg}"><div class="wrap {grid}">
{p}
<div class="panel rv" style="max-width:760px;margin:0 auto">
<p class="eyebrow">INVESTMENT</p>
<div class="price">{price}</div>
<p style="margin:0;font-weight:600;color:var(--gold-d)">{sub}</p>
<ul class="ticks">{li}</ul>
<div class="btns" style="padding-top:8px">{btn_wa(cta, msg)}</div>
</div>
</div></section>'''

def reels(title):
    items = [('aligners-right', 'Are aligners right for you?'), ('crooked', 'Crooked teeth? Get them aligned'), ('scaling', 'What scaling really does'),
             ('grinding', 'Do you grind your teeth?'), ('stained', 'Why teeth stain'), ('kids', 'Kids dental care')]
    r = ''.join(f'<a href="{CONFIG["instagram"]}" target="_blank" rel="noopener"><img src="{img("reels/" + s)}" alt="Instagram reel: {a}" loading="lazy"></a>' for s, a in items)
    return f'''<section class="sec"><div class="wrap">
<div class="head rv"><h2>{title}</h2><a href="{CONFIG['instagram']}" target="_blank" rel="noopener" style="font-weight:600">Follow @bracesandfaces.cbe →</a></div>
<div class="reels rv">{r}</div>
</div></section>'''

def final(title, msg, cta):
    return f'''<section class="sec"><div class="wrap final">
<div class="rv">{LOGO.format(s=44)}</div>
<h2 class="rv">{title}</h2>
<p class="lead rv" style="text-align:center">Message or call us to book your visit with Dr. Gowtham.</p>
<div class="btns rv">{btn_wa(cta, msg)}{btn_call('Call ' + CONFIG['tel_label'])}</div>
</div></section>'''

def faq(items):
    d = ''.join(f'<details{" open" if i == 0 else ""}><summary>{q}</summary><p>{a}</p></details>' for i, (q, a) in enumerate(items))
    return f'<div class="faq rv">{d}</div>'

# ---------------- HOME ----------------
H_MSG = 'Hi, I would like to book a consultation at Braces & Faces.'
MQ = ''.join(f'<span>{t}</span><span class="s">✦</span>' for t in ['Invisalign Clear Aligners', 'Metal Braces', 'Ceramic Braces', 'Teeth Alignment', 'Dental Implants', 'Full Mouth Rehabilitation', 'Smile Design'])
home = hero('ORTHODONTIST-LED DENTAL STUDIO · SINGANALLUR, COIMBATORE', f'Your smile, {g("designed")} to last.',
            'Invisalign clear aligners, metal and ceramic braces, and complete smile makeovers by Dr. Gowtham R, Chief Dental Surgeon and Orthodontist.',
            'Book on WhatsApp', H_MSG, ['Invisalign provider', 'Metal &amp; ceramic braces', 'Written treatment plan'],
            photo('fmr', 'Dr. Gowtham R explaining a treatment plan with a jaw model', ('Dr. Gowtham R', 'Orthodontist'), pos='50% 30%'),
            [('Invisalign®', 'Provider'), ('Orthodontist', 'Led studio'), ('Trichy Rd', 'Singanallur')])
home += f'<div class="mq" aria-hidden="true"><div class="mq-track">{MQ}{MQ}</div></div>'
cards = [('clear-aligners.html', 'd-twoaligners', 'Clear aligner trays', 'MOST ASKED', 'Clear Aligners', 'Invisible straightening. See your final smile before day one.', 'Invisalign provider'),
         ('dental-implants.html', 'd-xray', 'Dental X-ray used to plan implants', 'FIXED TEETH', 'Dental Implants', 'Replace missing teeth or loose dentures with teeth that stay.', 'Written plan &amp; quote'),
         ('full-mouth-rehabilitation.html', 'd-chart', 'Treatment chart explained by the doctor', 'COMPLETE MAKEOVER', 'Full Mouth Rehab', 'Worn, broken or missing teeth restored in one planned journey.', 'Custom fixed quote')]
cc = ''.join(f'<a class="card rv d{i+1}" href="{h}"><div class="im"><img src="{img(im)}" alt="{alt}" loading="lazy"></div><div class="bd"><span class="k">{k}</span><h3>{t}</h3><p style="margin:0">{d}</p><div class="ft"><span>{p}</span><span>Explore →</span></div></div></a>' for i, (h, im, alt, k, t, d, p) in enumerate(cards))
home += f'''<section class="sec"><div class="wrap">
<div class="head rv"><h2>Three treatments that {g("change lives")}</h2><p class="p">Each one starts with a 3D scan and a clear, written plan. No surprises.</p></div>
<div class="cards">{cc}</div>
</div></section>
<section class="sec ivory" id="goal"><div class="wrap split">
<div class="stack rv"><p class="eyebrow">SMILE GOAL FINDER</p><h2>What would you like to {g("fix")} first?</h2>
<div class="choices">
<button class="choice" data-goal="align" aria-pressed="true">Crooked or gappy teeth</button>
<button class="choice" data-goal="missing" aria-pressed="false">Missing teeth</button>
<button class="choice" data-goal="makeover" aria-pressed="false">Worn, broken, many issues</button>
<button class="choice" data-goal="care" aria-pressed="false">Pain, cleaning, check-up</button>
</div></div>
<div class="panel rv d1" aria-live="polite"><p class="eyebrow" style="margin:0">WE RECOMMEND</p>
<div class="ttl" id="rec-title">Aligners or Braces</div><p class="p" id="rec-text" style="max-width:none">Invisalign aligners, or metal or ceramic braces. Dr. Gowtham tells you which suits you after a check-up.</p>
<div class="btns"><a class="btn btn-dark" id="rec-wa" href="{wa(H_MSG)}" target="_blank" rel="noopener">{DOT}Ask on WhatsApp</a><a class="btn btn-line" id="rec-page" href="clear-aligners.html">See treatment</a></div>
</div>
</div></section>
<section class="sec"><div class="wrap split">
{photo('hero', 'Portrait of Dr. Gowtham R at the Braces &amp; Faces studio', None, ratio='4/3.6', pos='50% 20%')}
<div class="stack rv d1"><p class="eyebrow">MEET YOUR DOCTOR</p><h2>Dr. Gowtham R</h2>
<p style="margin:0;font-weight:600;color:var(--gold-d)">{CONFIG['title']}</p>
<p class="quote">“I'll show you your new smile on screen before we touch a single tooth.”</p>
<div class="doc-stats"><div><b>Ortho</b><span>Specialist in teeth alignment</span></div><div><b>Invisalign®</b><span>Provider</span></div><div><b>3 ways</b><span>Aligners, metal or ceramic braces</span></div></div>
<div class="btns">{btn_wa('Ask Dr. Gowtham on WhatsApp', 'Hi Dr. Gowtham, I have a question about my teeth.')}</div>
</div>
</div></section>
{reels(f'Dr. Gowtham {g("explains")}')}
<section class="sec ivory" id="visit"><div class="wrap split top">
<div class="stack rv"><h2>Questions, {g("answered")}</h2>
{faq([('Do aligners hurt?', 'Most people feel mild pressure for a day or two with each new tray. No wires, no cuts.'),
      ('How long do implants take?', 'It depends on your bone and gums. You get a written timeline after your 3D scan.'),
      ('Do you offer Invisalign?', 'Yes. Braces &amp; Faces is an Invisalign provider. Dr. Gowtham checks your teeth first and tells you honestly whether aligners or braces suit you better.'),
      ('Metal or ceramic braces?', 'Both work well. Ceramic brackets are tooth-coloured and less visible; metal brackets are the sturdiest and most economical. You decide after the check-up.'),
      ('What happens at the first visit?', 'A full check-up, a scan or X-ray if needed, and a clear plan with costs before any treatment.')])}
</div>
<div class="visit rv d1" style="background:var(--white)"><div class="map"><iframe src="{CONFIG['map_embed']}" title="Map to Braces &amp; Faces, Singanallur" loading="lazy" referrerpolicy="no-referrer-when-downgrade"></iframe></div>
<h3>Visit the studio</h3><p class="p">{CONFIG['address']}<br>{CONFIG['hours']}</p>
<div class="btns"><a class="btn btn-line" href="{CONFIG['maps']}" target="_blank" rel="noopener">Get directions</a>{btn_call('Call ' + CONFIG['tel_label'], 'btn btn-dark')}</div></div>
</div></section>
{final(f'Ready for a smile you {g("love")}?', H_MSG, 'Book on WhatsApp')}'''

# ---------------- ALIGNERS ----------------
AL_MSG = 'Hi, I want to know about clear aligners and book a 3D smile scan.'
qs = ['Are your teeth crowded, gapped or crooked?', 'Are you 13 years or older?', 'Can you wear trays about 22 hours a day?']
qhtml = ''.join(f'<div class="q"><p>{i+1}. {q}</p><div class="yn"><button class="choice" data-q="{i}" data-v="1" aria-pressed="false">Yes</button><button class="choice" data-q="{i}" data-v="0" aria-pressed="false">No</button></div></div>' for i, q in enumerate(qs))
al = hero('INVISALIGN® CLEAR ALIGNERS · COIMBATORE', f'Straighten teeth, {g("invisibly")}.',
          'See your new smile on screen before you start. Then wear trays nobody notices.',
          'Book my 3D smile scan', AL_MSG, ['Invisalign provider', 'No wires', 'Removable', 'Eat what you love'],
          photo('aligners-wide', 'Dr. Gowtham R at the clinic, ready to explain clear aligners', ('Wear time', 'About 22 hours a day'), pos='38% 30%'))
al += stats([('Invisalign®', 'Provider'), ('Orthodontist', 'Plans your case'), ('3D', 'Preview before you start'), ('Braces too', 'Metal &amp; ceramic')])
al += f'''<section class="sec ivory"><div class="wrap split">
<div class="stack rv"><p class="eyebrow">30-SECOND CHECK</p><h2>Are aligners {g("right")} for you?</h2>
<p class="p">Three quick answers. We send them to Dr. Gowtham on WhatsApp so your first reply is already personal.</p>
{photo('d-aligner', 'Clear aligner held up to the camera', None, cls='ph zm', ratio='16/9')}</div>
<div class="panel rv d1" id="quiz">{qhtml}
<div class="result" aria-live="polite"><p><strong id="quiz-t">Answer all three</strong><span id="quiz-x"> to see your result.</span></p><a class="btn btn-dark btn-sm" id="quiz-wa" href="{wa(AL_MSG)}" target="_blank" rel="noopener">{DOT}Send my answers</a></div>
</div>
</div></section>'''
al += table(f'Aligners {g("vs")} braces', ['', 'Invisalign aligners', 'Ceramic braces', 'Metal braces'],
            [['How it looks', 'Near-invisible', 'Tooth-coloured, subtle', 'Visible metal'], ['Food', 'No limits, trays come out', 'Avoid hard &amp; sticky', 'Avoid hard &amp; sticky'], ['Cleaning', 'Brush and floss normally', 'Around brackets', 'Around brackets'], ['Clinic visits', 'Fewer, shorter', 'Regular adjustments', 'Regular adjustments'], ['See result first', 'Yes, 3D preview', 'No', 'No']],
            'We offer all three. Braces are still the better choice for some cases. Dr. Gowtham will tell you honestly which suits you.')
al += journey('HOW IT WORKS', f'Your 4-step {g("journey")}', 'From first scan to final smile, you know every step and every cost upfront.', [
    ('3D scan, no messy moulds', 'A quick digital scan of your teeth. No trays of putty.'),
    ('See your future smile', 'Dr. Gowtham shows you a digital preview. You approve it before anything is made.'),
    ('Wear, switch, repeat', 'A new set of trays every one to two weeks. Short check-ins at the studio.'),
    ('Keep it with retainers', 'Retainers hold your new smile in place for good.')])
al += invest('Ask the cost on WhatsApp', 'Priced for your case', 'Total cost in writing before you start',
             ['Check-up by Dr. Gowtham', '3D scan and digital smile preview', 'Written plan with the full cost', 'Check-ups during treatment'],
             'Hi, I want to know the cost of clear aligners.',
             photo('d-twoaligners', 'Two clear aligner trays', None, cls='ph zm', ratio='4/3'))
al += reels(f'Watch {g("before")} you decide')
al += final(f'Your new smile starts with {g("one scan")}.', AL_MSG, 'Book my 3D smile scan')

# ---------------- IMPLANTS ----------------
IM_MSG = 'Hi, I have missing teeth and want to know about dental implants.'
im = hero('DENTAL IMPLANTS · COIMBATORE', f'Missing teeth? Get {g("fixed")} ones.',
          "Bite, chew and smile like they're your own. No slipping, no glue.",
          'Get my implant plan', IM_MSG, ['Fixed, not removable', 'Looks natural', '3D planned'],
          photo('implants', 'Dr. Gowtham R pointing at a dental X-ray while planning implants', ('Planned on a scan', 'Before any surgery'), pos='60% 40%'))
im += stats([('Scan', 'Planned before surgery'), ('Fixed', 'Not removable'), ('Natural', 'Shade-matched crowns'), ('Written', 'Quote before you start')])
pains = ''.join(f'<div class="rv d{i % 3 + 1}"><i>{n}</i><p>{t}</p></div>' for i, (n, t) in enumerate([('01', 'Your denture slips when you talk or eat'), ('02', 'You avoid smiling in photos because of a gap'), ('03', 'You chew only on one side'), ('04', 'A bridge would mean cutting healthy teeth')]))
im += f'''<section class="sec"><div class="wrap">
<div class="head rv"><h2>Sound {g("familiar")}?</h2><p class="p">If any of these is you, implants can give you teeth that stay put.</p></div>
<div class="pains">{pains}</div>
</div></section>
<section class="sec ivory"><div class="wrap split">
<div class="stack rv"><p class="eyebrow">IMPLANT PLANNER</p><h2>How many teeth are {g("missing")}?</h2>
<div class="choices" id="planner">
<button class="choice" data-plan="one" aria-pressed="true">1 tooth</button>
<button class="choice" data-plan="few" aria-pressed="false">2–3 teeth</button>
<button class="choice" data-plan="many" aria-pressed="false">4+ teeth</button>
<button class="choice" data-plan="all" aria-pressed="false">All teeth / loose denture</button>
</div></div>
<div class="panel rv d1" aria-live="polite"><p class="eyebrow" style="margin:0">LIKELY PLAN</p>
<div class="ttl" id="plan-t">Single implant + crown</div><p class="p" id="plan-x" style="max-width:none">Replaces one tooth without touching the teeth beside it.</p>
<p class="note" style="margin:0">Final plan only after Dr. Gowtham checks your scan.</p>
<div class="btns"><a class="btn btn-dark" id="plan-wa" href="{wa(IM_MSG)}" target="_blank" rel="noopener">{DOT}Ask about this plan</a></div>
</div>
</div></section>'''
im += table(f'Why an {g("implant")}?', ['', 'Implant', 'Bridge', 'Denture'],
            [['Fixed in place', 'Yes', 'Yes', 'No'], ['Cuts nearby teeth', 'No', 'Yes', 'No'], ['Protects jaw bone', 'Yes', 'No', 'No'], ['Chewing', 'Like natural', 'Good', 'Limited'], ['Lifespan', 'Long-term with care', 'Many years', 'Needs relining or replacing']])
feats = ''.join(f'<div class="rv d{i % 3 + 1}"><h3>{a}</h3><p>{b}</p></div>' for i, (a, b) in enumerate([
    ('Scan-based planning', 'Implant position mapped on X-rays and scans before surgery.'),
    ('Gentle procedure', 'Local anaesthesia and a calm, unhurried studio.'),
    ('Natural-looking crowns', 'Shade-matched to your own teeth.'),
    ('Aftercare plan', 'Review visits so your implant lasts.')]))
im += f'''<section class="sec" style="padding-top:0"><div class="wrap">
<div class="head rv"><h2>Planned with {g("precision")}</h2></div>
<div class="feat">{feats}</div>
</div></section>'''
im += invest('Get my exact quote', 'Priced after your scan', 'Written quote before treatment',
             ['Final cost given in writing after your scan', 'What is included explained upfront', 'No hidden charges'],
             'Hi, I want to know the cost of dental implants.',
             photo('d-xray', 'Dental X-ray used for implant planning', None, cls='ph zm', ratio='4/3'))
im += final(f'Eat what you love {g("again")}.', IM_MSG, 'Book implant consult')

# ---------------- FULL MOUTH ----------------
FM_MSG = 'Hi, I need a full mouth treatment plan. Can I book a consultation?'
ticks = ['Several missing teeth', 'Worn-down or short teeth', 'Broken or old fillings and crowns', 'Jaw pain or headaches', 'Loose or uncomfortable denture', 'Hiding my smile in photos']
th = ''.join(f'<button class="tick" aria-pressed="false"><span class="bx">✓</span>{t}</button>' for t in ticks)
fm = hero('FULL MOUTH REHABILITATION · COIMBATORE', f'Your whole smile, {g("rebuilt")}.',
          'One plan. One team. Comfort, bite and looks restored together.',
          'Talk to Dr. Gowtham', FM_MSG, ['One written plan', 'Fixed quote', 'Step-by-step treatment'],
          photo('fmr', 'Dr. Gowtham R explaining a full smile plan with a jaw model', ('Digital smile design', 'Approve your new smile first'), pos='50% 30%'))
fm += stats([('1', 'Planner for your whole mouth'), ('3D', 'Records and smile design'), ('Written', 'Plan and quote'), ('Staged', 'Treatment in planned steps')])
fm += f'''<section class="sec ivory"><div class="wrap split top" id="selfcheck">
<div class="stack rv"><p class="eyebrow">SELF-CHECK</p><h2>Tick what you {g("live with")}</h2>
<p class="p">Three or more usually means one complete plan works better, and costs less, than fixing teeth one by one.</p>
<div class="panel" aria-live="polite"><div class="score"><span id="sc-n" style="font-size:inherit;color:inherit">0</span><span> / 6</span></div>
<p class="p" id="sc-v" style="max-width:none">Tick anything that applies to you.</p>
<div class="btns"><a class="btn btn-dark btn-sm" id="sc-wa" href="{wa(FM_MSG)}" target="_blank" rel="noopener">{DOT}Send my self-check</a></div></div>
</div>
<div class="check rv d1">{th}</div>
</div></section>'''
fm += journey('THE JOURNEY', f'Five steps, {g("one plan")}', 'Every stage is explained and priced before it begins.', [
    ('Full check-up &amp; 3D records', 'X-rays, scans, photos and bite analysis.'),
    ('Digital smile design', 'See and approve your new smile first.'),
    ('Healthy foundation', 'Gums, root canals and extractions if needed.'),
    ('Implants, crowns &amp; bite correction', 'Built to your approved design.'),
    ('Your new smile + care plan', 'Regular reviews to keep it lasting.')])
fm += f'''<section class="sec ivory"><div class="wrap split">
{photo('hero', 'Portrait of Dr. Gowtham R', None, ratio='4/3.6', pos='50% 20%')}
<div class="stack rv d1"><p class="quote" style="color:var(--ink)">“Full-mouth cases need one planner, not five separate fixes.”</p>
<p class="eyebrow" style="margin:0">DR. GOWTHAM R · CHIEF DENTAL SURGEON &amp; ORTHODONTIST</p>
<div class="btns">{btn_wa('Ask Dr. Gowtham on WhatsApp', FM_MSG)}</div>
</div>
</div></section>'''
fm += invest('Ask for my plan', 'Custom plan, fixed quote', 'Written cost before treatment starts',
             ['Treatment in planned stages', 'Cost explained before each stage', 'Every step itemised, no surprises'],
             'Hi, I want to understand the cost of full mouth rehabilitation.', None, '')
fm += final(f'Smile, chew and speak with {g("confidence")}.', FM_MSG, 'Book my consultation')

# ---------------- WRITE ----------------
shutil.rmtree(DIST, ignore_errors=True)
os.makedirs(os.path.join(DIST, 'assets'))
for f in ('style.css', 'app.js'):
    shutil.copy(os.path.join(ROOT, 'src', f), os.path.join(DIST, 'assets', f))
if not WIX:
    shutil.copytree(os.path.join(ROOT, 'images'), os.path.join(DIST, 'images'))
out = [
    ('index.html', 'Braces & Faces – Dental & Aesthetic Studio, Coimbatore', 'Clear aligners, dental implants and full mouth rehabilitation in Coimbatore by Dr. Gowtham R. Book on WhatsApp.', 'Home', H_MSG, home),
    ('clear-aligners.html', 'Clear Aligners in Coimbatore – Braces & Faces', 'Invisalign clear aligners, metal and ceramic braces by orthodontist Dr. Gowtham R, Singanallur, Coimbatore.', 'Clear Aligners', AL_MSG, al),
    ('dental-implants.html', 'Dental Implants in Coimbatore – Braces & Faces', 'Fixed dental implants planned on a scan, single tooth to full arch, at Braces & Faces, Singanallur, Coimbatore.', 'Implants', IM_MSG, im),
    ('full-mouth-rehabilitation.html', 'Full Mouth Rehabilitation in Coimbatore – Braces & Faces', 'One planned journey to restore bite, comfort and looks. Full mouth rehabilitation by Dr. Gowtham R, Coimbatore.', 'Full Mouth Rehab', FM_MSG, fm),
]
for fname, title, desc, active, msg, body in out:
    open(os.path.join(DIST, fname), 'w').write(layout(fname, title.replace('&', '&amp;'), desc, active, msg, body))
print('built', len(out), 'pages', '(wix images)' if WIX else '(local images)')
