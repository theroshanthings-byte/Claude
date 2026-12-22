from parts import ico

PHYS_IMG = "https://static.wixstatic.com/media/070915_254cc458d3c14530bc090b870eb4ba85~mv2.png"

CREDS = ["MD Physician (UKR)", "CPCDM", "PGDOM", "PGDCC", "CPE"]

CHECKS = {
    "diabetes": ("Diabetes Care", "drop", [
        ("drop", "Diagnosis & sugar review", "Fasting, post-meal and HbA1c reports reviewed and explained clearly."),
        ("layers", "Personal medicine plan", "Tablets or insulin planned and adjusted to your readings and routine."),
        ("food", "Diet & lifestyle guidance", "Practical food and activity advice that fits a Tamil Nadu kitchen."),
        ("eye", "Complication screening advice", "Guidance on regular eye, kidney, nerve and foot checks."),
    ]),
    "general": ("General Medicine", "steth", [
        ("heart", "Blood pressure", "Diagnosis, monitoring and long-term BP control."),
        ("alert", "Fever & infections", "Assessment and treatment of common illnesses for the whole family."),
        ("bolt", "Thyroid & cholesterol", "Reports reviewed and treatment planned where needed."),
        ("users", "Family physician", "One doctor who knows your history, for every age."),
    ]),
    "prevention": ("Health Check-ups", "shield", [
        ("calendar", "Routine check-ups", "Regular reviews to catch problems early."),
        ("drop", "Pre-diabetes screening", "For those with a family history or borderline sugar."),
        ("heart", "Heart risk review", "BP, cholesterol and lifestyle factors assessed together."),
        ("check", "Clear next steps", "Simple advice on tests, diet and follow-up."),
    ]),
    "followup": ("Long-term Follow-up", "calendar", [
        ("calendar", "Scheduled reviews", "Regular visits to keep sugar and BP on target."),
        ("layers", "Medicine adjustments", "Doses updated as your readings change."),
        ("chat", "Questions answered", "Reach the clinic on WhatsApp between visits."),
        ("check", "Steady progress", "Small, consistent changes tracked over time."),
    ]),
}


def ecg_svg():
    d = ("M0 40 H40 L48 40 L54 30 L60 40 H78 L84 46 L92 6 L100 70 L106 40 H130 L140 32 L150 40 H200 "
         "L208 40 L214 30 L220 40 H238 L244 46 L252 6 L260 70 L266 40 H290 L300 32 L310 40 H360")
    return (f'<svg class="ecg" viewBox="0 0 360 80" preserveAspectRatio="none" aria-hidden="true">'
            f'<path class="ecg-bg" d="{d}"/><path class="ecg-ln" d="{d}"/></svg>')


def physician_section():
    creds = "".join(f'<span class="cred-pill" data-r="up">{c}</span>' for c in CREDS)
    tabs, panels = [], []
    for i, (k, (label, ic, items)) in enumerate(CHECKS.items()):
        sel = "true" if i == 0 else "false"
        tabs.append(f'<button type="button" role="tab" id="pt-{k}" aria-controls="pp-{k}" aria-selected="{sel}" tabindex="{0 if i == 0 else -1}">'
                    f'{ico(ic)}<span>{label}</span></button>')
        lis = "".join(f'<li><span class="pc-ic">{ico(a)}</span><span><b>{b}</b><small>{c}</small></span><span class="pc-ok">{ico("check")}</span></li>' for a, b, c in items)
        panels.append(f'<div class="phys-panel" role="tabpanel" id="pp-{k}" aria-labelledby="pt-{k}"{"" if i == 0 else " hidden"}><ul>{lis}</ul></div>')

    return f"""
<section class="sec phys" id="physician">
  <div class="phys-bg" aria-hidden="true"></div>
  <div class="wrap phys-grid">
    <div class="phys-visual" data-r="scale">
      <div class="phys-card">
        <div class="phys-orb" aria-hidden="true"></div>
        <div class="phys-rings" aria-hidden="true"><span></span><span></span><span></span></div>
        <svg class="phys-cross" viewBox="0 0 60 60" aria-hidden="true"><path d="M22 6h16v16h16v16H38v16H22V38H6V22h16z"/></svg>
        <img class="phys-img" src="{PHYS_IMG}/v1/fit/w_900,h_1020,q_90,enc_auto/dr-sakthi-murugan.png" alt="Dr. J. Sakthi Murugan, diabetologist and physician at Murugan Clinic, Tiruppur" width="800" height="902" loading="lazy">
        <div class="phys-name"><b>Dr. J. Sakthi Murugan</b><small>MD Physician · Diabetes Care</small></div>
      </div>
      <div class="phys-monitor" aria-hidden="true">
        <div class="pm-top"><span class="pm-dot"></span>Vitals<b>Monitored</b></div>
        {ecg_svg()}
      </div>
      <div class="phys-chip pc-1">{ico('drop')}<span>Blood sugar<small>Tracked over time</small></span></div>
      <div class="phys-chip pc-2">{ico('heart')}<span>Blood pressure<small>Checked every visit</small></span></div>
    </div>
    <div class="phys-copy">
      <p class="eyebrow"><i></i>Diabetes &amp; General Medicine</p>
      <h2 data-split>Diabetes care with <em class="s">Dr. J. Sakthi Murugan</em>.</h2>
      <p class="lead" data-r="up">Murugan Clinic is both a dental and a diabetic clinic. Dr. J. Sakthi Murugan, MD Physician, runs the diabetic and general medicine side, helping you understand your sugar levels, find the right medicines and keep your health on track for the long term.</p>
      <div class="cred-row" data-stagger aria-label="Qualifications">{creds}</div>
      <div class="phys-check" data-r="up">
        <div class="phys-check-head">
          <span class="pch-ring" aria-hidden="true"><svg viewBox="0 0 44 44"><circle cx="22" cy="22" r="19"/><circle class="pch-p" cx="22" cy="22" r="19"/></svg>{ico('steth')}</span>
          <span><b>How Dr. Sakthi Murugan can help</b><small>Tap a service to see what's included</small></span>
        </div>
        <div class="phys-tabs" role="tablist" aria-label="Physician services">{''.join(tabs)}</div>
        {''.join(panels)}
      </div>
      <div class="hero-ctas" data-r="up" style="margin:1.6rem 0 0">
        <a class="btn btn-navy" href="#book" data-tx="Diabetes / general physician consultation">Book with Dr. Sakthi Murugan {ico('arrow', 'ico arr')}</a>
        <a class="btn btn-line" href="tel:+917904279585">{ico('phone')} Call the clinic</a>
      </div>
    </div>
  </div>
</section>
"""
