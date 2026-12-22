from parts import ico

PHYS_IMG = "https://static.wixstatic.com/media/070915_254cc458d3c14530bc090b870eb4ba85~mv2.png"

CREDS = ["MD Physician (UKR)", "CPCDM", "PGDOM", "PGDCC", "CPE"]

CHECKS = {
    "implants": ("Dental Implants", "implant", [
        ("heart", "Blood pressure & heart health", "Checked before surgery so the procedure is planned safely."),
        ("layers", "Current medicines reviewed", "Including blood thinners, which may need guidance before surgery."),
        ("shield", "Healing readiness", "General health that affects how well bone and gums heal."),
        ("check", "Fitness clearance", "A clear go-ahead shared with Dr. Hemalathaa's dental team."),
    ]),
    "extraction": ("Tooth Extraction", "extract", [
        ("heart", "BP checked on the day", "Extractions are timed for when your readings are stable."),
        ("layers", "Bleeding risk reviewed", "Medicines that affect clotting are discussed in advance."),
        ("alert", "Allergy history", "Anaesthetic and antibiotic choices are made with your history in mind."),
        ("check", "Clear after-care", "Medicine advice that fits your existing prescriptions."),
    ]),
    "fullmouth": ("Full Mouth Rehab", "fullmouth", [
        ("users", "Complete health history", "A full medical review before a long, multi-stage treatment."),
        ("heart", "Heart & BP monitoring", "Longer procedures are planned around your stamina and comfort."),
        ("layers", "Medicines coordinated", "One team aligning dental and medical prescriptions."),
        ("calendar", "Staged for your health", "Treatment phases paced to what your body handles best."),
    ]),
    "routine": ("Root Canal & Routine Care", "root", [
        ("eye", "Medical history on file", "Your conditions and medicines noted once, used at every visit."),
        ("heart", "Questions answered in-house", "Health concerns about treatment answered by a physician on site."),
        ("shield", "Safer prescriptions", "Painkillers and antibiotics chosen to suit your health."),
        ("check", "Peace of mind", "Especially for elderly patients and those on regular medicines."),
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
                    f'{ico("implant" if ic == "implant" else ("extract" if ic == "extract" else ("layers" if ic == "fullmouth" else "root")))}<span>{label}</span></button>')
        lis = "".join(f'<li><span class="pc-ic">{ico(a)}</span><span><b>{b}</b><small>{c}</small></span><span class="pc-ok">{ico("check")}</span></li>' for a, b, c in items)
        panels.append(f'<div class="phys-panel" role="tabpanel" id="pp-{k}" aria-labelledby="pt-{k}"{"" if i == 0 else " hidden"}><ul>{lis}</ul></div>')

    return f"""
<section class="sec phys" id="physician">
  <div class="phys-bg" aria-hidden="true"></div>
  <div class="wrap phys-grid">
    <div class="phys-visual" data-r="scale">
      <div class="phys-orb" aria-hidden="true"></div>
      <div class="phys-rings" aria-hidden="true"><span></span><span></span><span></span></div>
      <svg class="phys-cross" viewBox="0 0 60 60" aria-hidden="true"><path d="M22 6h16v16h16v16H38v16H22V38H6V22h16z"/></svg>
      <img class="phys-img" src="{PHYS_IMG}/v1/fit/w_900,h_1020,q_90,enc_auto/dr-sakthi-murugan.png" alt="Dr. J. Sakthi Murugan, physician at Murugan Clinic, Tiruppur" width="800" height="902" loading="lazy">
      <div class="phys-monitor" aria-hidden="true">
        <div class="pm-top"><span class="pm-dot"></span>Heart rhythm<b>Monitored</b></div>
        {ecg_svg()}
      </div>
      <div class="phys-chip pc-1">{ico('heart')}<span>Blood pressure<small>Checked before procedures</small></span></div>
      <div class="phys-chip pc-2">{ico('layers')}<span>Medicines<small>Reviewed with you</small></span></div>
      <div class="phys-name"><b>Dr. J. Sakthi Murugan</b><small>MD Physician · Murugan Clinic</small></div>
    </div>
    <div class="phys-copy">
      <p class="eyebrow"><i></i>Medical safety for your dental care</p>
      <h2 data-split>A physician <em class="s">on your side</em>, before every major procedure.</h2>
      <p class="lead" data-r="up">Dr. J. Sakthi Murugan is the physician at Murugan Clinic. If you have BP, a heart condition or take regular medicines, he reviews your health so implants, extractions and longer treatments are planned safely, all in the same building as your dentist.</p>
      <div class="cred-row" data-stagger aria-label="Qualifications">{creds}</div>
      <div class="phys-check" data-r="up">
        <div class="phys-check-head">
          <span class="pch-ring" aria-hidden="true"><svg viewBox="0 0 44 44"><circle cx="22" cy="22" r="19"/><circle class="pch-p" cx="22" cy="22" r="19"/></svg>{ico('shield')}</span>
          <span><b>Pre-treatment safety check</b><small>Pick a treatment to see what's reviewed</small></span>
        </div>
        <div class="phys-tabs" role="tablist" aria-label="Treatments">{''.join(tabs)}</div>
        {''.join(panels)}
      </div>
      <div class="hero-ctas" data-r="up" style="margin:1.6rem 0 0">
        <a class="btn btn-navy" href="#book">Book a check-up {ico('arrow', 'ico arr')}</a>
        <a class="btn btn-line" href="tel:+917904279585">{ico('phone')} Ask about medical fitness</a>
      </div>
    </div>
  </div>
</section>
"""
