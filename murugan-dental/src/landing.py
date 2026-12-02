from parts import *
from art import ART

PAGES = {}

PAGES["dental-implants.html"] = dict(
    art="implant", tx="Dental implants", short="Dental Implants",
    title="Dental Implants in Tiruppur | Fixed Teeth Replacement – Murugan Dental Clinic",
    desc="Permanent, natural-looking dental implants in Tiruppur with Dr. Hemalathaa. Single tooth, multiple teeth and full-arch implants, planned with X-ray scans. Transparent quotes and EMI options. Book on WhatsApp.",
    h1=["Teeth that stay.", "<em class='s'>Implants</em> that feel", "like your own."],
    lead="A dental implant replaces a missing tooth from the root up. It's fixed, strong enough for anything you eat, and it doesn't touch the healthy teeth next to it.",
    points=["Single tooth, multiple teeth or a full fixed arch", "Planned on X-ray and 3D scans before surgery", "Done under local anaesthesia, with minimal discomfort", "Clear quote and timeline before you commit"],
    chips=[("implant", "Titanium post", "Bonds with your jaw bone"), ("shield", "Fixed for life", "With good care & check-ups")],
    ideal=[
        ("tooth", "One or more missing teeth", "Gaps from extraction, injury or decay that you want filled permanently."),
        ("denture", "Loose or uncomfortable dentures", "Implant-supported dentures snap firmly in place. No more slipping."),
        ("food", "Trouble chewing", "Restore full bite strength for chapati, meat, nuts, anything."),
        ("bolt", "You don't want a bridge", "Implants don't need your healthy neighbouring teeth to be cut down."),
        ("face", "Sunken face or bone loss", "Implants stimulate the jaw bone and help preserve your facial structure."),
        ("shield", "Good general health", "Most adults qualify. We check gums, bone and medical history first."),
    ],
    benefits_num="1", benefits_unit="fixed tooth, no compromise", benefits=[
        ("tooth", "Looks completely natural", "A custom-shaded crown matches your neighbouring teeth, so no one will know."),
        ("food", "Eat whatever you like", "Implants restore close to natural bite strength. No food restrictions after healing."),
        ("shield", "Protects healthy teeth", "Unlike a bridge, nothing is cut from the teeth beside the gap."),
        ("infinity", "Built to last", "With good hygiene and regular check-ups, implants can last for decades."),
    ],
    steps=[
        ("Consultation & scans", "Examination, X-rays and 3D scans to check bone height, gum health and the exact implant position.", "Visit 1"),
        ("Personal treatment plan", "Implant type, number, crown material, timeline and cost, all explained clearly before we begin.", "Same visit"),
        ("Implant placement", "A titanium post is placed in the jaw under local anaesthesia. Most patients return to work the next day.", "About 1 hour"),
        ("Healing & integration", "The bone grows around the implant (osseointegration). A temporary tooth can be given where suitable.", "Typically 2–4 months"),
        ("Final crown", "A custom crown is fixed on the implant, shade-matched and adjusted to your bite.", "1–2 visits"),
    ],
    compare_title="Implant vs bridge vs denture",
    compare=(["", "Dental implant", "Bridge", "Removable denture"],
             [["Feels like", "Your own tooth", "Fixed, but joined teeth", "Removable plate"],
              ["Neighbouring teeth", "Untouched", "Cut down to hold the bridge", "Clasps may rest on them"],
              ["Chewing strength", "Close to natural", "Good", "Limited"],
              ["Jaw bone", "Helps preserve bone", "Bone may shrink under gap", "Bone may shrink"],
              ["Typical lifespan", "Decades with care", "10–15 years", "5–8 years"],
              ["Daily care", "Brush & floss normally", "Special floss under bridge", "Remove & clean daily"]]),
    factors=[
        ("Number of implants", "A single tooth, several teeth or a full arch."),
        ("Implant system", "Different implant brands and materials carry different costs."),
        ("Bone grafting", "Needed only if the bone is too thin to hold an implant."),
        ("Crown material", "Metal-ceramic or fully metal-free zirconia crowns."),
        ("Extraction needed", "If a damaged tooth must be removed first."),
        ("Temporary teeth", "A provisional tooth during healing, where suitable."),
    ],
    included=["Consultation and treatment planning", "X-ray and scan review with you", "Implant surgery under local anaesthesia", "Custom shade-matched crown", "Follow-up and review visits"],
    faqs=[
        ("Is getting a dental implant painful?", "The procedure is done under local anaesthesia, so you shouldn't feel pain during it. Afterwards most patients describe mild soreness for a few days, similar to an extraction, and manage well with regular painkillers."),
        ("How long does the full implant treatment take?", "Placing the implant takes about an hour. The bone then needs typically 2–4 months to bond with it before the final crown is fixed. Cases that need bone grafting can take longer. We give you a precise timeline at your consultation."),
        ("How long do dental implants last?", "With good brushing, flossing and regular check-ups, implants can last for decades. The crown on top may need replacement after many years of wear."),
        ("Am I too old for dental implants?", "Age alone isn't a barrier. What matters is your general health, gum health and bone. Many patients in their 60s and 70s get implants. We assess you individually."),
        ("Can I get an implant if I have a medical condition or smoke?", "Often, yes. Most well-managed medical conditions don't rule out implants. We review your health history before planning. Smoking slows healing and increases the risk of failure, so we'll discuss reducing or stopping before treatment."),
        ("What does a dental implant cost in Tiruppur?", "It depends on the number of implants, the implant system, whether bone grafting is needed and the crown material. You'll get a clear, itemised quote after your examination. Ask us about EMI options."),
        ("Can I get teeth on the same day?", "In selected cases with good bone, a temporary tooth can be placed soon after the implant. Whether it suits you depends on your scans; we'll tell you honestly at the consultation."),
    ],
    cta=("Missing a tooth? Let's fix it for good.", "Book an implant consultation. We'll check your bone and gums and give you a clear plan and quote."),
)

PAGES["clear-aligners.html"] = dict(
    art="aligner", tx="Clear aligners / Invisalign", short="Clear Aligners",
    title="Invisalign & Clear Aligners in Tiruppur | Invisible Braces – Murugan Dental Clinic",
    desc="Straighten your teeth without wires. Invisalign and clear aligners in Tiruppur with Dr. Hemalathaa: digital smile preview, removable trays, fewer visits. EMI options available. Book a free-flowing WhatsApp consultation.",
    h1=["Straighter teeth,", "<em class='s'>invisibly</em>.", "No wires. No brackets."],
    lead="Clear aligners are thin, transparent trays that move your teeth step by step into place. Take them out to eat, brush normally, and smile through the whole treatment.",
    points=["Invisalign and other clear aligner systems", "See a digital preview of your new smile before starting", "Removable: eat what you like, brush normally", "Fewer clinic visits than traditional braces"],
    chips=[("aligner", "Nearly invisible", "Most people won't notice"), ("eye", "Preview first", "Digital smile simulation")],
    ideal=[
        ("braces", "Crowded teeth", "Overlapping or crooked teeth that are hard to clean."),
        ("smile", "Gaps between teeth", "Spaces in the front teeth you want closed."),
        ("face", "Overbite or underbite", "Many mild to moderate bite problems can be corrected."),
        ("users", "Working professionals", "Discreet treatment that doesn't interrupt meetings or photos."),
        ("sparkle", "Brides and grooms-to-be", "Start early enough and straighten before the big day."),
        ("kid", "Teenagers", "A clear alternative to metal braces during school and college."),
    ],
    benefits_num="22", benefits_unit="hours a day is all it asks", benefits=[
        ("eye", "Discreet in every photo", "Transparent trays are very hard to spot, even up close."),
        ("food", "No food restrictions", "Remove trays to eat and drink, so no broken brackets and no foods to avoid."),
        ("clean", "Easier hygiene", "Brush and floss normally, which is better for your gums than wires."),
        ("calendar", "Fewer, shorter visits", "Progress is planned digitally, so check-ups are quick."),
    ],
    steps=[
        ("Consultation", "We examine your teeth and bite and tell you honestly whether aligners suit your case.", "Visit 1"),
        ("Scans & digital plan", "Records of your teeth are used to plan each tooth movement and preview your final smile.", "1 visit"),
        ("Your first aligners", "You receive your trays with fitting instructions. Wear them about 20–22 hours a day.", "Fitting visit"),
        ("Change trays & check-ins", "Switch to a new set as advised, typically every 1–2 weeks, with short review visits.", "Ongoing"),
        ("Retainers", "Retainers keep your new smile in place once treatment is complete.", "After treatment"),
    ],
    compare_title="Clear aligners vs metal braces",
    compare=(["", "Clear aligners", "Metal braces", "Ceramic braces"],
             [["Visibility", "Nearly invisible", "Clearly visible", "Less visible"],
              ["Removable", "Yes", "No", "No"],
              ["Eating", "No restrictions", "Avoid hard & sticky food", "Avoid hard & sticky food"],
              ["Comfort", "Smooth plastic, no wires", "Wires can rub", "Wires can rub"],
              ["Clinic visits", "Fewer, shorter", "Regular tightening", "Regular tightening"],
              ["Discipline needed", "Wear 20–22 hrs/day", "Low", "Low"]]),
    factors=[
        ("Case complexity", "Mild spacing costs less than complex crowding or bite correction."),
        ("Number of aligners", "More tooth movement means more trays."),
        ("Aligner brand", "Invisalign and other aligner systems are priced differently."),
        ("Refinements", "Some cases need an extra set of trays at the end."),
        ("Retainers", "Usually needed after treatment to hold the result."),
        ("Other treatment first", "Cleaning, fillings or extractions before starting, if needed."),
    ],
    included=["Orthodontic consultation", "Digital records and smile preview", "Your full series of aligners", "Review visits throughout treatment", "Guidance on retainers"],
    faqs=[
        ("How long does clear aligner treatment take?", "Simple cases can finish in a few months, while complex cases may take 12–18 months or more. Your digital plan shows an estimated timeline before you start."),
        ("Do aligners hurt?", "You'll feel pressure for a day or two when you switch to a new set; that's the aligners working. It's generally much more comfortable than braces, with no wires or brackets rubbing."),
        ("What is the difference between Invisalign and other clear aligners?", "Invisalign is one well-known aligner brand. Other clear aligner systems work on the same principle. We'll explain which option suits your teeth and budget."),
        ("Can I eat with aligners in?", "No. Remove them to eat or drink anything except water, then brush before putting them back. That's why there are no food restrictions."),
        ("Am I too old for aligners?", "There's no upper age limit as long as your teeth and gums are healthy. Many of our aligner patients are adults."),
        ("What does Invisalign cost in Tiruppur?", "It depends on how much your teeth need to move, the aligner system and the number of trays. You'll get a clear quote after your consultation, and we can talk you through EMI options."),
        ("Will my teeth move back after treatment?", "Teeth naturally tend to drift, which is why retainers are important. Wear them as advised and your result stays."),
    ],
    cta=("Ready to see your future smile?", "Book an aligner consultation and find out if clear aligners are right for you."),
)

PAGES["smile-designing.html"] = dict(
    art="smile", tx="Smile designing / veneers", short="Smile Designing",
    title="Smile Designing & Smile Makeover in Tiruppur | Veneers – Murugan Dental Clinic",
    desc="Digital smile designing in Tiruppur with Dr. Hemalathaa. Veneers, whitening, gum contouring and bonding planned around your face. Ideal for weddings and special occasions. Book your smile consultation on WhatsApp.",
    h1=["A smile designed", "<em class='s'>around your face</em>,", "not a template."],
    lead="Smile designing combines careful planning with cosmetic dentistry such as veneers, whitening, bonding and contouring to create a smile that fits your face, your features and your personality.",
    points=["Your smile planned with photos and proportions before any work", "Veneers, whitening, bonding and gum contouring", "Natural results: no over-white or ‘fake’ look", "Popular for brides, grooms and special occasions"],
    chips=[("sparkle", "Planned digitally", "Preview the result first"), ("heart", "Natural look", "Matched to your face")],
    ideal=[
        ("sparkle", "Stained or yellow teeth", "Discolouration that whitening alone can't fix."),
        ("veneer", "Chipped or worn edges", "Rebuild shape and length for an even smile line."),
        ("smile", "Gaps or uneven sizes", "Close small gaps and balance tooth proportions."),
        ("gum", "Gummy smile", "Contour gums so more of your teeth show."),
        ("heart", "Wedding or event", "Plan ahead for a confident smile in every photo."),
        ("face", "Old, dull fillings or crowns", "Replace them with natural-looking modern materials."),
    ],
    benefits_num="1:0.618", benefits_unit="the golden proportion we design with", benefits=[
        ("grid", "Facial proportions", "Smile width, midline and tooth ratios are planned around your face."),
        ("eye", "See it before we start", "A preview of the planned smile, so you can give your input."),
        ("veneer", "Minimal tooth reduction", "Conservative techniques that preserve as much natural tooth as possible."),
        ("sparkle", "Shade that suits you", "Brightness chosen for your skin tone, not the whitest shade available."),
    ],
    steps=[
        ("Smile consultation", "We listen to what you'd like to change and examine your teeth, gums and bite.", "Visit 1"),
        ("Photos & smile design", "Photos and measurements are used to plan tooth shape, size, shade and smile line.", "Planning"),
        ("Preview", "Review the planned smile and fine-tune it with us before any treatment.", "Approval"),
        ("Treatment", "Whitening, contouring, bonding or veneers are done as planned.", "2–3 visits typical"),
        ("Final polish & care", "Bite check, finishing and a care routine to keep your smile looking its best.", "Final visit"),
    ],
    compare_title="Which smile treatment fits you?",
    compare=(["", "Veneers", "Composite bonding", "Teeth whitening"],
             [["Best for", "Shape, colour and size", "Small chips and gaps", "Colour only"],
              ["Tooth preparation", "Minimal", "Little to none", "None"],
              ["Visits", "2–3", "Often 1", "1–2"],
              ["Stain resistance", "Excellent", "Moderate", "Depends on habits"],
              ["Typical lifespan", "10–15 years", "4–8 years", "Touch-ups needed"],
              ["Changes shape", "Yes", "Yes, smaller changes", "No"]]),
    factors=[
        ("Number of teeth", "Most smiles involve the 6–10 teeth that show when you smile."),
        ("Material", "Ceramic veneers, composite bonding or a combination."),
        ("Whitening", "In-clinic whitening before or alongside veneers."),
        ("Gum contouring", "Only if your gum line needs reshaping."),
        ("Preparatory care", "Cleaning, fillings or alignment first, if required."),
        ("Mock-up & planning", "Digital planning and trial smile, where needed."),
    ],
    included=["Smile consultation and photos", "Digital smile plan and preview", "Shade selection with you", "Your chosen cosmetic treatment", "Final bite check and care plan"],
    faqs=[
        ("What exactly is smile designing?", "It's the planning process behind a smile makeover. We study your face, lips, teeth and gums, then plan the ideal shape, size, shade and alignment, before choosing treatments like veneers, whitening or bonding to achieve it."),
        ("Will my smile look fake?", "Not when it's designed properly. We plan proportions around your face and choose a shade that suits your skin tone, so the result looks like your own best smile."),
        ("How long do veneers last?", "Well-made ceramic veneers commonly last 10–15 years or more with good care. Composite bonding lasts less and may need touch-ups."),
        ("Is the treatment painful?", "Most smile-design treatments are minimally invasive. Where tooth preparation is needed, it's done under local anaesthesia."),
        ("How early should I start before my wedding?", "Ideally 2–3 months ahead, or 6–12 months if alignment with aligners is needed first. Even with a few weeks, whitening and bonding can make a visible difference."),
        ("What does a smile makeover cost?", "It depends on the number of teeth, the materials and whether whitening, contouring or alignment is included. You'll get a clear plan and quote after your smile consultation."),
    ],
    cta=("Let's design the smile you've always wanted.", "Book a smile consultation and see what's possible for your teeth."),
)

PAGES["full-mouth-rehabilitation.html"] = dict(
    art="fullmouth", tx="Full mouth rehabilitation", short="Full Mouth Rehabilitation",
    title="Full Mouth Rehabilitation in Tiruppur | Complete Smile Restoration – Murugan Dental Clinic",
    desc="Full mouth rehabilitation in Tiruppur with Dr. Hemalathaa. Restore worn, broken or missing teeth and your bite with implants, crowns and bridges in one coordinated plan. Book your consultation.",
    h1=["Rebuild your bite.", "<em class='s'>Restore</em> your smile.", "Eat with confidence."],
    lead="Full mouth rehabilitation is a complete plan to restore every tooth that needs it, so your bite works properly, chewing is comfortable again, and your smile looks whole.",
    points=["One coordinated plan instead of patchwork fixes", "Implants, crowns, bridges, root canals and gum care combined", "Bite and jaw comfort restored, not just appearance", "Treatment staged to suit your health and budget"],
    chips=[("layers", "Complete plan", "Every tooth considered"), ("food", "Chew comfortably", "Balanced, even bite")],
    ideal=[
        ("tooth", "Many missing teeth", "Several gaps that affect chewing and appearance."),
        ("veneer", "Severely worn teeth", "Teeth worn down by grinding, acid or age."),
        ("alert", "Multiple broken or decayed teeth", "Extensive damage that needs a complete approach."),
        ("face", "Jaw pain or headaches", "Bite problems that strain the jaw joints."),
        ("denture", "Failing old dental work", "Old crowns, bridges or dentures that no longer fit."),
        ("gum", "Gum disease with tooth loss", "Restore health first, then function and looks."),
    ],
    benefits_num="360°", benefits_unit="care: health, function and looks", benefits=[
        ("food", "Chew properly again", "Even contacts across your bite make eating comfortable."),
        ("face", "Better facial support", "Restoring tooth height can soften a collapsed or aged look."),
        ("shield", "Long-term stability", "A planned bite protects new and natural teeth from overload."),
        ("smile", "A smile you'll show", "How your teeth work and how they look are designed together."),
    ],
    steps=[
        ("Complete examination", "Teeth, gums, bite, jaw joints, X-rays and scans: the full picture.", "Visit 1"),
        ("Phased treatment plan", "Every step, its order, timeline and cost, laid out and explained clearly.", "Planning visit"),
        ("Foundation phase", "Gum treatment, root canals, extractions and fillings to make the mouth healthy.", "As needed"),
        ("Rebuilding phase", "Implants, crowns and bridges restore missing and damaged teeth, often with trial teeth first.", "Staged visits"),
        ("Bite balance & maintenance", "Fine bite adjustments, a night guard if needed, and regular reviews.", "Ongoing"),
    ],
    compare_title="Full mouth rehab vs piece-by-piece repairs",
    compare=(["", "Full mouth rehabilitation", "Treating teeth one at a time"],
             [["Planning", "Whole mouth planned together", "Each problem fixed separately"],
              ["Bite", "Designed to be balanced", "Can become uneven over time"],
              ["Appearance", "Consistent shade and shape", "Mixed materials and colours"],
              ["Long-term", "Fewer surprise failures", "Repeated repairs likely"],
              ["Cost clarity", "Known upfront, in phases", "Unpredictable"]]),
    factors=[
        ("Number of teeth involved", "Rehabilitation can involve part or all of both arches."),
        ("Implants vs bridges", "Implants cost more upfront but protect remaining teeth."),
        ("Root canals & gum care", "Foundation work needed to save teeth first."),
        ("Crown materials", "Metal-ceramic or metal-free zirconia and ceramic."),
        ("Bite correction", "Trial restorations and adjustments for complex bites."),
        ("Phasing", "Treatment can be staged over time to spread cost."),
    ],
    included=["Complete examination and records", "Phased plan with timeline and costs", "Coordinated treatment by our team", "Trial teeth and bite checks where needed", "Maintenance and review plan"],
    faqs=[
        ("What is full mouth rehabilitation?", "It's a comprehensive plan to rebuild or restore all the teeth in your upper and lower jaws as one system, so your bite, chewing and smile work together, rather than fixing teeth one at a time."),
        ("How long does full mouth rehabilitation take?", "Usually several weeks to a few months, depending on whether implants, root canals or gum treatment are needed. We stage treatment and give you a full timeline upfront."),
        ("Can treatment be done in stages to manage cost?", "Yes. We plan in phases: urgent and foundation work first, then rebuilding. You'll know the cost of each phase in advance. Ask us about EMI options."),
        ("Will I have teeth during treatment?", "Yes. Temporary or trial teeth are used where needed, so you're never left without a smile."),
        ("Is it suitable for elderly patients?", "Very often, yes. Many older patients benefit the most, with better chewing, nutrition and comfort. We plan around your overall health."),
        ("Does it hurt?", "Procedures are done under local anaesthesia. Some soreness after surgical steps is normal and manageable. We pace treatment for your comfort."),
    ],
    cta=("It's never too late for a complete smile.", "Book a full mouth consultation and get a clear, phased plan for your teeth."),
)


def build_landing(slug):
    p = PAGES[slug]
    art = ART[p["art"]](uid="h" + p["art"][:2], cls="main")
    h1 = "".join(f'<span class="line"><span>{l}</span></span>' for l in p["h1"])
    points = "".join(f"<li>{ico('check')}<span>{x}</span></li>" for x in p["points"])
    chips = "".join(f'<div class="chip chip-{"ab"[i]}"><span class="ci">{ico(ic)}</span><span>{a}<small>{b}</small></span></div>' for i, (ic, a, b) in enumerate(p["chips"]))
    ideal = "".join(f'<div data-r="up">{ico(i)}<span><b>{a}</b><p>{b}</p></span></div>' for i, a, b in p["ideal"])
    ben = "".join(f'<div class="benefit" data-r="up">{ico(i)}<span><b>{a}</b><p>{b}</p></span></div>' for i, a, b in p["benefits"])
    steps = "".join(f'<div class="stack-card"><span class="k">0{k+1}</span><div><h3>{a}</h3><p>{b}</p></div><span class="dur">{c}</span></div>' for k, (a, b, c) in enumerate(p["steps"]))
    hd, rows = p["compare"]
    thead = "".join(f'<th{" class=\"hl\"" if i == 1 else ""} scope="col">{h}</th>' for i, h in enumerate(hd))
    tbody = "".join("<tr>" + "".join((f'<th scope="row">{c}</th>' if i == 0 else f'<td{" class=\"hl\"" if i == 1 else ""}>{c}</td>') for i, c in enumerate(r)) + "</tr>" for r in rows)
    factors = "".join(f'<div class="factor" data-r="up"><b>{a}</b><p>{b}</p></div>' for a, b in p["factors"])
    incl = "".join(f"<li>{ico('check')}<span>{x}</span></li>" for x in p["included"])
    related = "".join(f'<a href="{h}" data-r="up"><span>{n}<small>{s}</small></span>{ico("arrow-ur")}</a>' for h, n, s, _ in TREATMENT_PAGES if h != slug)

    proc_ld = {"@context": "https://schema.org", "@type": "MedicalProcedure", "name": p["short"], "description": p["desc"],
               "procedureType": "https://schema.org/TherapeuticProcedure", "bodyLocation": "Teeth and jaw",
               "howPerformed": " ".join(f"{a}: {b}" for a, b, _ in p["steps"])}
    crumbs_ld = {"@context": "https://schema.org", "@type": "BreadcrumbList", "itemListElement": [
        {"@type": "ListItem", "position": 1, "name": "Home", "item": "index.html"},
        {"@type": "ListItem", "position": 2, "name": p["short"], "item": slug}]}

    html = head(p["title"], p["desc"], slug, [proc_ld, crumbs_ld, faq_ld(p["faqs"])])
    html += header("tx")
    html += f"""
<main id="main">
<section class="lp-hero">
  <div class="grid-bg"></div><div class="orb orb-a"></div>
  <div class="wrap lp-in">
    <div>
      <nav class="crumbs" aria-label="Breadcrumb"><a href="index.html">Home</a><span>/</span><a href="index.html#specialities">Specialities</a><span>/</span><span aria-current="page">{p['short']}</span></nav>
      <p class="eyebrow"><i></i>{p['short']} · Tiruppur</p>
      <h1>{h1}</h1>
      <p class="lead">{p['lead']}</p>
      <ul class="lp-points">{points}</ul>
      <div class="hero-ctas">
        <a class="btn btn-teal btn-lg" href="#book">Book consultation {ico('arrow', 'ico arr')}</a>
        <a class="btn btn-ghost btn-lg" href="{wa('Hello Murugan Dental Clinic, I would like to know more about ' + p['short'] + '.')}" target="_blank" rel="noopener">{WA_SVG} Ask on WhatsApp</a>
      </div>
      <div class="lp-trust">
        <span>{ico('star')}4.9★ · 146 Google reviews</span>
        <span>{ico('wallet')}Clear quote before treatment</span>
        <span>{ico('clock')}Open 7 days till 10 PM</span>
      </div>
    </div>
    <div class="lp-art"><div class="glow"></div>{art}{chips}</div>
  </div>
</section>

<section class="sec tint">
  <div class="wrap">
    <div class="sec-head">
      <p class="eyebrow"><i></i>Is it right for you?</p>
      <h2 data-split>{p['short']} could be ideal <em class="s">if you have</em>…</h2>
    </div>
    <div class="ideal" data-stagger>{ideal}</div>
  </div>
</section>

<section class="sec dark">
  <div class="wrap benefit-grid">
    <div data-r="left">
      <p class="eyebrow"><i></i>Why patients choose it</p>
      <div class="big-num">{p['benefits_num']}</div>
      <h2 style="margin-top:1rem" data-split>{p['benefits_unit']}</h2>
      <p class="lead">Planned and delivered by Dr. Hemalathaa's team at Murugan Dental Clinic, with every step explained before it happens.</p>
    </div>
    <div class="benefits" data-stagger>{ben}</div>
  </div>
</section>

<section class="sec">
  <div class="wrap">
    <div class="sec-head split">
      <div><p class="eyebrow"><i></i>The treatment journey</p><h2 data-split>What happens, <em class="s">step by step</em>.</h2></div>
      <p class="lead" data-r="up">Timelines are typical and vary from person to person. You'll get your own exact plan at the consultation.</p>
    </div>
    <div class="stack">{steps}</div>
  </div>
</section>

<section class="sec sky">
  <div class="wrap">
    <div class="sec-head center"><p class="eyebrow"><i></i>Compare your options</p><h2 data-split>{p['compare_title']}</h2></div>
    <div class="table-scroll" data-r="up"><table class="compare"><thead><tr>{thead}</tr></thead><tbody>{tbody}</tbody></table></div>
  </div>
</section>

<section class="sec">
  <div class="wrap cost-grid">
    <div>
      <p class="eyebrow"><i></i>Cost &amp; transparency</p>
      <h2 data-split>What decides the <em class="s">cost</em>?</h2>
      <p class="lead" data-r="up" style="margin-bottom:2rem">Every mouth is different, so we never quote a one-size price. Here are the factors that shape yours. You'll get the full figure before anything begins.</p>
      <div class="factors" data-stagger>{factors}</div>
    </div>
    <div class="price-card" data-r="right">
      <p class="eyebrow"><i></i>Your consultation</p>
      <h3>What your plan includes</h3>
      <ul>{incl}</ul>
      <p style="color:#93A9BF;font-size:.9rem">Ask us about <b style="color:#fff">EMI options</b> for larger treatments.</p>
      <a class="btn btn-teal btn-block btn-lg" href="#book">Get my personal quote {ico('arrow', 'ico arr')}</a>
    </div>
  </div>
</section>

{cta_band(p['cta'][0], p['cta'][1], p['tx'])}

{booking(p['tx'], p['short'] + ' page')}

{faq_block(p['faqs'], title=p['short'] + ': your questions, <em class="s">answered</em>.')}

<section class="sec sky" style="padding:clamp(4rem,7vw,6rem) 0">
  <div class="wrap">
    <div class="sec-head"><p class="eyebrow"><i></i>Other specialities</p><h2 data-split>Explore more <em class="s">treatments</em>.</h2></div>
    <div class="related" data-stagger>{related}</div>
  </div>
</section>
{visit()}
</main>
"""
    html += footer()
    return html
