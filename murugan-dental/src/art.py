"""Hand-built SVG line illustrations for the four speciality treatments."""

DEFS = """<defs>
<linearGradient id="{id}g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#7FF3EC"/><stop offset="1" stop-color="#FFFFFF"/></linearGradient>
<linearGradient id="{id}f" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFFFFF" stop-opacity=".22"/><stop offset="1" stop-color="#FFFFFF" stop-opacity=".02"/></linearGradient>
<radialGradient id="{id}r" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#00C2B8" stop-opacity=".45"/><stop offset="1" stop-color="#00C2B8" stop-opacity="0"/></radialGradient>
</defs>"""


def _wrap(uid, body, cls="", label=""):
    return (f'<svg class="{cls}" viewBox="0 0 400 400" role="img" aria-label="{label}" data-draw fill="none" '
            f'stroke-linecap="round" stroke-linejoin="round">{DEFS.format(id=uid)}{body}</svg>')


def implant(uid="im", cls=""):
    threads = "".join(
        f'<path class="dr" d="M{168 + i*2.2} {236 + i*16} L{232 - i*2.2} {244 + i*16}" stroke="url(#{uid}g)" stroke-width="3"/>'
        for i in range(7)
    )
    body = f"""
<circle cx="200" cy="200" r="170" fill="url(#{uid}r)" stroke="none"/>
<path class="dr" d="M60 214 C110 196, 150 206, 200 206 S290 196, 340 214" stroke="#7FF3EC" stroke-opacity=".5" stroke-width="2" stroke-dasharray="4 7"/>
<path d="M150 74c-22 0-36 18-36 40 0 26 12 34 18 52 5 16 10 30 24 30h88c14 0 19-14 24-30 6-18 18-26 18-52 0-22-14-40-36-40-18 0-26 8-50 8s-32-8-50-8z" fill="url(#{uid}f)" stroke="none"/>
<path class="dr" d="M150 74c-22 0-36 18-36 40 0 26 12 34 18 52 5 16 10 30 24 30h88c14 0 19-14 24-30 6-18 18-26 18-52 0-22-14-40-36-40-18 0-26 8-50 8s-32-8-50-8z" stroke="url(#{uid}g)" stroke-width="4"/>
<path class="dr" d="M150 104c14 6 30 9 50 9s36-3 50-9" stroke="#fff" stroke-opacity=".55" stroke-width="2.5"/>
<path class="dr" d="M178 196h44l-4 26h-36z" stroke="url(#{uid}g)" stroke-width="4"/>
<path class="dr" d="M170 226h60l-6 110-24 22-24-22z" stroke="url(#{uid}g)" stroke-width="4"/>
{threads}
<circle cx="322" cy="96" r="5" fill="#7FF3EC" stroke="none"/><path class="dr" d="M322 96 L268 130" stroke="#7FF3EC" stroke-width="1.5" stroke-dasharray="3 5"/>
<circle cx="78" cy="292" r="5" fill="#7FF3EC" stroke="none"/><path class="dr" d="M78 292 L166 276" stroke="#7FF3EC" stroke-width="1.5" stroke-dasharray="3 5"/>
"""
    return _wrap(uid, body, cls, "Illustration of a dental implant with crown, abutment and titanium post")


def aligner(uid="al", cls=""):
    teeth = []
    import math
    for i in range(14):
        a = math.pi * (0.06 + 0.88 * i / 13)
        x = 200 - 128 * math.cos(a)
        y = 300 - 170 * math.sin(a)
        rot = math.degrees(a) - 90
        w = 26 if 3 < i < 10 else 32
        teeth.append(f'<rect class="dr" x="{x - w/2:.1f}" y="{y - 15:.1f}" width="{w}" height="30" rx="11" transform="rotate({rot:.1f} {x:.1f} {y:.1f})" stroke="url(#{uid}g)" stroke-width="3"/>')
    body = f"""
<circle cx="200" cy="200" r="170" fill="url(#{uid}r)" stroke="none"/>
<path d="M54 312 C54 120, 346 120, 346 312" stroke="none" fill="url(#{uid}f)"/>
<path class="dr" d="M46 318 C40 96, 360 96, 354 318" stroke="#fff" stroke-opacity=".7" stroke-width="3"/>
<path class="dr" d="M96 312 C96 168, 304 168, 304 312" stroke="#fff" stroke-opacity=".5" stroke-width="2.5"/>
{''.join(teeth)}
<path class="dr" d="M150 352h100" stroke="#7FF3EC" stroke-width="2" stroke-dasharray="2 8"/>
<text x="200" y="378" text-anchor="middle" fill="#7FF3EC" font-family="Plus Jakarta Sans, sans-serif" font-size="13" font-weight="700" letter-spacing="3" stroke="none">0.75 MM CLEAR TRAY</text>
"""
    return _wrap(uid, body, cls, "Illustration of a clear aligner tray over an arch of teeth")


def smile(uid="sm", cls=""):
    widths = [30, 38, 46, 56, 46, 38, 30]
    xs, x = [], 200 - sum(widths) / 2
    for w in widths:
        xs.append(x); x += w
    teeth = "".join(
        f'<path class="dr" d="M{xx+3:.1f} 176 h{w-6} v{36 + (12 if 2 <= i <= 4 else 0)} q0 14 -{(w-6)/2:.1f} 18 q-{(w-6)/2:.1f} -4 -{(w-6)/2:.1f} -18 z" stroke="url(#{uid}g)" stroke-width="3"/>'
        for i, (xx, w) in enumerate(zip(xs, widths))
    )
    grid = "".join(f'<path class="dr" d="M{xx:.1f} 110 V290" stroke="#7FF3EC" stroke-opacity=".45" stroke-width="1.2" stroke-dasharray="3 6"/>' for xx in xs + [x])
    body = f"""
<circle cx="200" cy="200" r="170" fill="url(#{uid}r)" stroke="none"/>
<path class="dr" d="M70 180 C130 150, 270 150, 330 180" stroke="#fff" stroke-opacity=".75" stroke-width="3"/>
<path class="dr" d="M70 180 C110 290, 290 290, 330 180" stroke="#fff" stroke-opacity=".75" stroke-width="3"/>
{grid}
{teeth}
<path class="dr" d="M86 236 C140 262, 260 262, 314 236" stroke="#7FF3EC" stroke-width="2"/>
<path class="dr" d="M200 90 V310" stroke="#fff" stroke-opacity=".35" stroke-width="1.5"/>
<text x="200" y="80" text-anchor="middle" fill="#7FF3EC" font-family="Plus Jakarta Sans, sans-serif" font-size="13" font-weight="700" letter-spacing="3" stroke="none">GOLDEN PROPORTION 1 : 0.618</text>
<text x="200" y="340" text-anchor="middle" fill="#fff" fill-opacity=".6" font-family="Plus Jakarta Sans, sans-serif" font-size="12" font-weight="600" letter-spacing="2" stroke="none">SMILE ARC · MIDLINE · TOOTH RATIO</text>
"""
    return _wrap(uid, body, cls, "Illustration of a digitally designed smile with proportion guides")


def fullmouth(uid="fm", cls=""):
    def row(y, down, n=8):
        out = []
        w = 30
        start = 200 - n * w / 2
        for i in range(n):
            x = start + i * w
            h = 44 if 2 < i < 5 else 36
            if down:
                d = f"M{x+3} {y} h{w-6} v{h-10} q0 10 -{(w-6)/2} 10 q-{(w-6)/2} 0 -{(w-6)/2} -10 z"
            else:
                d = f"M{x+3} {y} h{w-6} v-{h-10} q0 -10 -{(w-6)/2} -10 q-{(w-6)/2} 0 -{(w-6)/2} 10 z"
            out.append(f'<path class="dr" d="{d}" stroke="url(#{uid}g)" stroke-width="3"/>')
        return "".join(out)
    body = f"""
<circle cx="200" cy="200" r="170" fill="url(#{uid}r)" stroke="none"/>
<path class="dr" d="M70 150 C110 120, 290 120, 330 150 L330 190 L70 190 Z" stroke="#fff" stroke-opacity=".55" stroke-width="2.5" fill="url(#{uid}f)"/>
<path class="dr" d="M70 250 L330 250 L330 262 C290 292, 110 292, 70 262 Z" stroke="#fff" stroke-opacity=".55" stroke-width="2.5" fill="url(#{uid}f)"/>
{row(150, True)}
{row(250, False)}
<path class="dr" d="M58 200 H342" stroke="#7FF3EC" stroke-width="2" stroke-dasharray="6 6"/>
<path class="dr" d="M348 160 V240 M340 168 L348 160 L356 168 M340 232 L348 240 L356 232" stroke="#7FF3EC" stroke-width="2"/>
<text x="200" y="330" text-anchor="middle" fill="#7FF3EC" font-family="Plus Jakarta Sans, sans-serif" font-size="13" font-weight="700" letter-spacing="3" stroke="none">BITE · FUNCTION · AESTHETICS</text>
"""
    return _wrap(uid, body, cls, "Illustration of upper and lower arches restored with a balanced bite")


ART = {"implant": implant, "aligner": aligner, "smile": smile, "fullmouth": fullmouth}
