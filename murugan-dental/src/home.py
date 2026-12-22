from parts import *
from art import ART
from physician import physician_section

HOME_FAQ = [
    ("Is root canal treatment painful?", "Modern root canal treatment is done under local anaesthesia and feels much like getting a filling. Most patients are surprised at how comfortable it is. “Painless treatment” is the thing our patients mention most often in their Google reviews."),
    ("Which treatments are available at Murugan Dental Clinic?", "Complete dental care under one roof: check-ups, cleaning, fillings, root canals, crowns and bridges, dental implants, clear aligners and Invisalign, braces, smile designing, veneers, teeth whitening, dentures, wisdom tooth removal, kids dentistry and full mouth rehabilitation."),
    ("Are you open on Sundays and late evenings?", "Yes. We're open Monday to Saturday from 8:30 AM to 10:00 PM and Sunday from 9:00 AM to 10:00 PM, so you can come before work, after work or on the weekend."),
    ("Do I need an appointment? What about dental emergencies?", "Booking on WhatsApp or by phone means little to no waiting. For severe pain, swelling, a broken tooth or a knocked-out tooth, call us straight away and we'll see you as early as possible."),
    ("How much will my treatment cost?", "It depends on what your teeth need. After the examination, Dr. Hemalathaa explains every option along with its cost and timeline. Nothing starts until you're comfortable with the plan. Ask us about EMI options for larger treatments like implants and aligners."),
    ("How do you keep instruments safe and sterile?", "Every reusable instrument is cleaned, packed and steam-sterilised before use, and single-use items such as needles, gloves and suction tips are discarded after every patient."),
    ("Do you treat children?", "Yes. We see children from their first tooth onwards, for check-ups, fluoride and sealant protection, fillings for milk teeth and early orthodontic guidance, in a calm, friendly setting."),
]


def build_home():
    sig_data = [
        ("dental-implants.html", "Dental Implants", "Replace missing teeth with a fixed implant that looks, feels and chews like your own. Planned around your bone and bite.", ["Single tooth", "Multiple teeth", "Full arch"], "implant", "Most chosen"),
        ("clear-aligners.html", "Clear Aligners & Invisalign", "Straighten teeth without wires or brackets. Nearly invisible, removable trays planned digitally.", ["Invisalign", "Clear aligners", "Teens & adults"], "aligner", "No metal"),
        ("smile-designing.html", "Smile Designing", "A digitally planned smile makeover, with veneers, whitening and contouring designed around your face.", ["Veneers", "Whitening", "Bridal smiles"], "smile", "Signature"),
        ("full-mouth-rehabilitation.html", "Full Mouth Rehabilitation", "Rebuild worn, broken or missing teeth to restore your bite, comfort and confidence in one complete plan.", ["Worn teeth", "Bite correction", "Implants + crowns"], "fullmouth", "Complex care"),
    ]
    sigs = "".join(
        f'''<a class="sig" href="{h}" data-r="up" data-tilt>
  <div><span class="tag">{tag}</span><h3>{n}</h3><p>{d}</p><ul>{"".join(f"<li>{x}</li>" for x in li)}</ul></div>
  <span class="go"><span>{ico("arrow-ur")}</span>Explore treatment</span>
  {ART[a](uid="s" + a[:2], cls="art")}
</a>''' for h, n, d, li, a, tag in sig_data)

    tx = [
        ("root", "Root Canal Treatment", "Save an infected or painful tooth with gentle, often single-visit root canal care."),
        ("fill", "Tooth-Coloured Fillings", "Repair cavities and chips with fillings that blend invisibly with your teeth."),
        ("clean", "Cleaning & Scaling", "Remove tartar and stains, stop bleeding gums and keep your breath fresh."),
        ("crown", "Crowns & Bridges", "Strong, natural-looking caps and bridges, including metal-free zirconia options."),
        ("extract", "Wisdom Tooth Removal", "Comfortable extraction of decayed or impacted teeth, with clear after-care."),
        ("braces", "Braces", "Metal and ceramic braces for crowded, gapped or protruding teeth."),
        ("kid", "Kids Dentistry", "Gentle first visits, fluoride, sealants and fillings for little smiles."),
        ("denture", "Dentures", "Complete and partial dentures, plus implant-supported options for a firmer fit."),
        ("gum", "Gum Treatment", "Deep cleaning and care for bleeding, swollen or receding gums."),
        ("sparkle", "Teeth Whitening", "Brighten your smile by several shades in a safe, supervised session."),
        ("veneer", "Veneers & Bonding", "Reshape chipped, gapped or stained teeth for an even, confident smile."),
        ("alert", "Dental Emergencies", "Severe pain, swelling or a broken tooth? Call us for the earliest slot."),
    ]
    txh = "".join(f'<article class="tx" data-r="up"><span class="ti">{ico(i)}</span><h3>{n}</h3><p>{d}</p></article>' for i, n, d in tx)

    why = [
        ("heart", "Painless by design", "Gentle technique, local anaesthesia and a no-rush approach. It's why patients keep calling us painless."),
        ("eye", "You see the plan first", "Every option, its cost and its timeline is explained before treatment. No surprises on the bill."),
        ("shield", "Sterile, every time", "Instruments are cleaned, pouched and steam-sterilised. Single-use items are never reused."),
        ("moon", "Open till 10 PM, all 7 days", "Morning, late-evening and Sunday slots that fit around work, school and family."),
        ("users", "One clinic, every speciality", "From kids' check-ups to implants and full mouth rehabilitation, without referrals across town."),
        ("chat", "Answers on WhatsApp", "Questions before or after treatment? Message us and get a reply from the clinic team."),
    ]
    whyh = "".join(f'<div class="why" data-r="up"><span class="n">0{k+1}</span>{ico(i)}<h3>{n}</h3><p>{d}</p></div>' for k, (i, n, d) in enumerate(why))

    journey = [
        ("Book", "WhatsApp, call or use the form. Choose a morning, evening or Sunday slot."),
        ("Examine", "A detailed check-up of teeth, gums and bite, with X-rays when needed."),
        ("Plan", "Dr. Hemalathaa walks you through every option, its cost and its timeline."),
        ("Treat", "Comfortable, unhurried treatment, only after you've agreed to the plan."),
        ("Follow-up", "Review visits and reminders so your results last for years."),
    ]
    jh = "".join(f'<div class="step"><span class="dot">0{k+1}</span><div><h3>{n}</h3><p>{d}</p></div></div>' for k, (n, d) in enumerate(journey))

    themes = [
        ("Painless treatment", "Most mentioned", "10+"),
        ("Clean environment", "Hygiene & sterilisation", "8+"),
        ("Safe procedure", "Careful, unhurried care", "6+"),
        ("Crown fixing", "Crowns & bridges", "4+"),
        ("Brighter smile", "Cosmetic results", "3+"),
        ("Impacted tooth extraction", "Wisdom teeth", "2+"),
    ]
    th = "".join(f'<div class="theme" data-r="up"><q>{q}</q><span>{s}<b>{m} mentions</b></span></div>' for q, s, m in themes)

    marquee_items = ["Dental Implants", "Invisalign & Clear Aligners", "Smile Designing", "Root Canal Treatment", "Full Mouth Rehabilitation", "Kids Dentistry", "Crowns & Bridges", "Teeth Whitening", "Wisdom Tooth Removal", "Veneers"]
    mq = "".join(f"<span>{m}</span>" for m in marquee_items) * 2

    html = head(
        "Murugan Dental Clinic, Tiruppur | Implants, Invisalign & Smile Design – Dr. Hemalathaa",
        "Painless dental care in Tiruppur led by Dr. Hemalathaa. Dental implants, Invisalign and clear aligners, smile designing, root canals and full mouth rehabilitation. Rated 4.9★ on Google. Open 7 days till 10 PM near Usha Theatre Signal.",
        "index.html", [faq_ld(HOME_FAQ)])
    html += header("home")
    html += f"""
<main id="main">
<section class="hero">
  <div class="grid-bg"></div><div class="orb orb-a"></div><div class="orb orb-b"></div>
  <div class="wrap hero-in">
    <div class="hero-copy">
      <p class="eyebrow"><i></i>Murugan Dental Clinic · Tiruppur</p>
      <h1><span class="line"><span>Precise dentistry.</span></span><span class="line"><span><em class="s">Painless</em> care.</span></span><span class="line"><span>Smiles that last.</span></span></h1>
      <p class="lead">Dental implants, Invisalign, smile designing and complete family dental care, led by Dr. Hemalathaa and planned around you. Open all 7 days, till 10 PM.</p>
      <div class="hero-ctas">
        <a class="btn btn-teal btn-lg" href="#book">Book appointment {ico('arrow', 'ico arr')}</a>
        <a class="btn btn-ghost btn-lg" href="{wa('Hello Murugan Dental Clinic, I would like to book an appointment.')}" target="_blank" rel="noopener">{WA_SVG} WhatsApp us</a>
      </div>
      <div class="hero-proof">
        <div class="g-badge"><span class="g">{G_SVG}</span><span><b>4.9</b> <span class="stars">★★★★★</span><small>146 Google reviews</small></span></div>
        <span class="tamil">உங்கள் புன்னகை, எங்கள் பொறுப்பு</span>
      </div>
    </div>
    <div class="hero-doc">
      <div class="doc-ring"></div>
      <img class="doc-img" src="{DOCTOR_IMG}/v1/fit/w_820,h_1200,q_90,enc_auto/dr-hemalathaa.png" alt="Dr. Hemalathaa, lead dentist at Murugan Dental Clinic, Tiruppur" width="820" height="1200" fetchpriority="high">
      <div class="doc-name"><b>Dr. Hemalathaa</b><small>Lead Dentist</small></div>
      <div class="chip chip-1"><span class="ci">{ico('aligner')}</span><span>Invisalign &amp;<br>Smile Designing<small>Digitally planned</small></span></div>
      <div class="chip chip-2"><span class="ci">{ico('implant')}</span><span>Implants &amp;<br>Root Canals<small>Painless, precise</small></span></div>
      <div class="chip chip-3"><span class="ci">{ico('star')}</span><span>4.9 / 5 rating<small>136 five-star reviews</small></span></div>
    </div>
  </div>
</section>

<div class="marquee" aria-hidden="true"><div class="marquee-track">{mq}</div></div>

<section class="sec" style="padding-bottom:clamp(3rem,6vw,5rem)">
  <div class="wrap">
    <div class="stats" data-stagger>
      <div class="stat" data-r="up">{ico('star')}<b><span data-count="4.9">4.9</span><sup>★</sup></b><span>Google rating</span></div>
      <div class="stat" data-r="up">{ico('users')}<b><span data-count="146">146</span><sup>+</sup></b><span>Patient reviews</span></div>
      <div class="stat" data-r="up">{ico('calendar')}<b><span data-count="7">7</span><sup>days</sup></b><span>Open every week</span></div>
      <div class="stat" data-r="up">{ico('moon')}<b><span data-count="10">10</span><sup>PM</sup></b><span>Late-evening appointments</span></div>
    </div>
  </div>
</section>

{physician_section()}

<section class="sec" id="specialities" style="padding-top:clamp(2rem,4vw,3rem)">
  <div class="wrap">
    <div class="sec-head split">
      <div><p class="eyebrow"><i></i>Signature treatments</p><h2 data-split>Specialist care for the smiles that <em class="s">matter most</em>.</h2></div>
      <p class="lead" data-r="up">Our most-requested advanced treatments, each with its own detailed guide covering who it's for, how it works, how long it takes and what affects the cost.</p>
    </div>
    <div class="sig-grid" data-stagger>{sigs}</div>
  </div>
</section>

<section class="sec tint" id="treatments">
  <div class="wrap">
    <div class="sec-head center">
      <p class="eyebrow"><i></i>Complete dental care</p>
      <h2 data-split>Everything your family's teeth need, <em class="s">under one roof</em>.</h2>
      <p class="lead" data-r="up">From a child's first check-up to a root canal at 9 PM, routine and urgent care, done gently.</p>
    </div>
    <div class="tx-grid" data-stagger>{txh}</div>
  </div>
</section>

<section class="sec doc-sec" id="doctor">
  <div class="wrap doc-grid">
    <div class="doc-card" data-r="clip">
      <span class="sig-name">Dr. Hemalathaa<small>Lead Dentist</small></span>
      <img src="{DOCTOR_IMG}/v1/fit/w_820,h_1200,q_90,enc_auto/dr-hemalathaa.png" alt="Portrait of Dr. Hemalathaa" width="820" height="1200" loading="lazy">
    </div>
    <div>
      <p class="eyebrow"><i></i>Meet your dentist</p>
      <h2 data-split>Led by <em class="s">Dr. Hemalathaa</em>, trusted across Tiruppur.</h2>
      <p class="quote" data-r="up">Understand your treatment. Feel no pain during it. Love the result after it. That's the promise at every chair.</p>
      <p class="lead" data-r="up">Dr. Hemalathaa leads the dental team at Murugan Clinic, with a special focus on Invisalign and smile designing, dental implants and root canal treatment. Her approach is simple: take time to explain, never rush a procedure, and plan every smile around the person wearing it.</p>
      <div class="creds" data-stagger>
        <div class="cred" data-r="up">{ico('aligner')}<span><b>Invisalign &amp; aligners</b><span>Digitally planned straightening</span></span></div>
        <div class="cred" data-r="up">{ico('sparkle')}<span><b>Smile designing</b><span>Veneers, whitening, contouring</span></span></div>
        <div class="cred" data-r="up">{ico('implant')}<span><b>Dental implants</b><span>Single tooth to full arch</span></span></div>
        <div class="cred" data-r="up">{ico('root')}<span><b>Root canal treatment</b><span>Gentle, tooth-saving care</span></span></div>
      </div>
      <div class="hero-ctas" data-r="up" style="margin:0">
        <a class="btn btn-navy" href="#book">Book with Dr. Hemalathaa {ico('arrow', 'ico arr')}</a>
      </div>
    </div>
  </div>
</section>

<section class="sec dark">
  <div class="wrap">
    <div class="sec-head split">
      <div><p class="eyebrow"><i></i>Why Murugan Dental</p><h2 data-split>Six promises we keep <em class="s">at every visit</em>.</h2></div>
      <p class="lead" data-r="up">The reasons 136 of our 146 Google reviewers gave us five stars, and the standards our whole team is held to.</p>
    </div>
    <div class="why-grid" data-stagger>{whyh}</div>
  </div>
</section>

<section class="sec sky">
  <div class="wrap">
    <div class="sec-head center">
      <p class="eyebrow"><i></i>Infection control</p>
      <h2 data-split>Our <em class="s">4-step</em> sterilisation routine.</h2>
      <p class="lead" data-r="up">“Clean environment” is one of the things our patients mention most. Here's what happens behind the scenes before every appointment.</p>
    </div>
    <div class="steri" data-stagger>
      <div data-r="up"><b>Clean</b><p>Instruments are scrubbed and washed to remove every trace of debris.</p></div>
      <div data-r="up"><b>Pack</b><p>Each set is sealed in its own sterilisation pouch.</p></div>
      <div data-r="up"><b>Sterilise</b><p>Pouches go through a high-temperature steam sterilisation cycle.</p></div>
      <div data-r="up"><b>Open for you</b><p>Pouches are opened only at your chair. Disposables are single-use, always.</p></div>
    </div>
  </div>
</section>

<section class="sec tint">
  <div class="wrap">
    <div class="sec-head">
      <p class="eyebrow"><i></i>Your visit, step by step</p>
      <h2 data-split>Simple, clear and <em class="s">unhurried</em>.</h2>
    </div>
    <div class="journey">
      <svg class="path" viewBox="0 0 100 4" preserveAspectRatio="none" aria-hidden="true"><line x1="0" y1="2" x2="100" y2="2" stroke="#E5F6F5" stroke-width="4" vector-effect="non-scaling-stroke"/><line x1="0" y1="2" x2="100" y2="2" stroke="#01A49F" stroke-width="4" vector-effect="non-scaling-stroke"/></svg>
      {jh}
    </div>
  </div>
</section>

<section class="sec" id="reviews">
  <div class="wrap">
    <div class="sec-head split">
      <div><p class="eyebrow"><i></i>Patient reviews</p><h2 data-split>Rated <em class="s">4.9 out of 5</em> by our patients.</h2></div>
      <p class="lead" data-r="up">The themes patients bring up most often in their Google reviews of Murugan Clinic. Read every review on Google Maps.</p>
    </div>
    <div class="rv-wrap">
      <div class="rv-score" data-r="left">
        <span style="display:inline-flex;align-items:center;gap:.5rem;font-weight:700;font-size:.85rem;background:#fff;color:var(--ink);padding:.4rem .8rem;border-radius:99px">{G_SVG} Google Reviews</span>
        <div class="big" style="margin-top:1.4rem"><span data-count="4.9">4.9</span></div>
        <div class="stars">★★★★★</div>
        <p>Based on 146 reviews</p>
        <ul class="bars"><li><span>5 ★</span><i style="--w:93%"></i><em>136</em></li><li><span>4 ★</span><i style="--w:7%"></i><em>10</em></li><li><span>3 ★</span><i style="--w:0%"></i><em>0</em></li><li><span>2 ★</span><i style="--w:0%"></i><em>0</em></li><li><span>1 ★</span><i style="--w:0%"></i><em>0</em></li></ul>
        <a class="btn btn-ghost" href="{MAPS}" target="_blank" rel="noopener">Read all reviews {ico('arrow-ur')}</a>
      </div>
      <div class="themes" data-stagger>{th}</div>
    </div>
  </div>
</section>

{cta_band("Not sure which treatment you need?", "Book a consultation. We'll examine, explain your options with costs, and you decide, with zero pressure.")}

{booking()}

{faq_block(HOME_FAQ)}

{visit()}
</main>
"""
    html += footer()
    return html
