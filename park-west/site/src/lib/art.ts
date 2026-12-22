// All drawings on the site come from two scenes: a front view of the teeth (mouth) and a cutaway of the jaw (jaw).
const INK = "#163E3B";
let n = 0;
const uid = () => "a" + (++n).toString(36);

type Tooth = { k: "c" | "l" | "k" | "p"; x: number; y: number; w: number; h: number; dx: number; dy: number; r: number };

// Rest position plus a crooked offset, multiplied by --p in CSS (1 = before, 0 = after).
// Listed from the midline outwards.
const half: Omit<Tooth, "x">[] = [
  { k: "c", y: 92, w: 72, h: 100, dx: 5, dy: 0, r: 7 },
  { k: "l", y: 97, w: 56, h: 86, dx: -9, dy: 8, r: -15 },
  { k: "k", y: 97, w: 60, h: 92, dx: -7, dy: -13, r: 12 },
  { k: "p", y: 106, w: 54, h: 74, dx: -5, dy: 5, r: -7 },
  { k: "p", y: 117, w: 46, h: 58, dx: -4, dy: -3, r: 5 },
];
const halfL: Omit<Tooth, "x">[] = [
  { k: "c", y: 208, w: 44, h: 58, dx: 3, dy: -6, r: -11 },
  { k: "l", y: 206, w: 47, h: 60, dx: -6, dy: 5, r: 13 },
  { k: "k", y: 202, w: 52, h: 62, dx: -4, dy: -7, r: -9 },
  { k: "p", y: 196, w: 50, h: 52, dx: -3, dy: 3, r: 7 },
  { k: "p", y: 188, w: 44, h: 42, dx: -2, dy: 0, r: -4 },
];
function row(src: Omit<Tooth, "x">[], alt: number): Tooth[] {
  const right: Tooth[] = []; let x = 320;
  for (const t of src) { right.push({ ...t, x: x + t.w / 2 }); x += t.w; }
  const left = right.map((t, i) => ({ ...t, x: 640 - t.x, dx: -t.dx * (i % 2 ? 0.5 : 1.3), dy: t.dy * alt, r: -t.r * (i % 2 ? 1.1 : 0.55) }));
  return [...left.reverse(), ...right];
}
const U = row(half, -0.7), Lw = row(halfL, 0.8);

const shape = (k: string, w: number, h: number, flip = false) => {
  const s = flip ? -1 : 1, y = (v: number) => (v * s).toFixed(1), x = (v: number) => (v * w).toFixed(1);
  if (k === "k") return `M${x(-.33)} 0C${x(-.5)} ${y(h * .14)} ${x(-.53)} ${y(h * .5)} ${x(-.47)} ${y(h * .76)}Q${x(-.4)} ${y(h * .9)} ${x(-.08)} ${y(h * .995)}Q0 ${y(h * 1.02)} ${x(.08)} ${y(h * .995)}Q${x(.4)} ${y(h * .9)} ${x(.47)} ${y(h * .76)}C${x(.53)} ${y(h * .5)} ${x(.5)} ${y(h * .14)} ${x(.33)} 0Q0 ${y(-h * .13)} ${x(-.33)} 0Z`;
  return `M${x(-.35)} 0C${x(-.49)} ${y(h * .12)} ${x(-.52)} ${y(h * .5)} ${x(-.48)} ${y(h * .84)}Q${x(-.46)} ${y(h)} ${x(-.3)} ${y(h)}Q0 ${y(h * 1.015)} ${x(.3)} ${y(h)}Q${x(.46)} ${y(h)} ${x(.48)} ${y(h * .84)}C${x(.52)} ${y(h * .5)} ${x(.49)} ${y(h * .12)} ${x(.35)} 0Q0 ${y(-h * .15)} ${x(-.35)} 0Z`;
};
const OPEN = "M26 146C96 74 226 50 320 62C414 50 544 74 614 146C560 262 436 312 320 312C204 312 80 262 26 146Z";
const LIPS = "M2 144C70 58 212 8 286 20Q306 24 320 34Q334 24 354 20C428 8 570 58 638 144C572 304 440 358 320 358C200 358 68 304 2 144Z";

export type MouthOpts = {
  crooked?: number | "var"; shade?: "natural" | "stained" | "bright"; missing?: number[]; chipped?: boolean;
  aligner?: boolean | "var"; braces?: boolean; wire?: boolean; veneer?: number[]; view?: string; label?: string; cls?: string; steps?: boolean; guard?: boolean; denture?: boolean; design?: boolean; crownAt?: number;
};
export function mouth(o: MouthOpts = {}) {
  const id = uid();
  const shades = { natural: ["#EFE6D3", "#FBF8F0", "#EEF4F3"], stained: ["#D3B77F", "#E6D2A6", "#E9DDC2"], bright: ["#F6F1E6", "#FFFFFF", "#F2F8F8"] } as const;
  const sh = shades[o.shade ?? "natural"];
  const p = o.crooked === "var" ? "var(--p,1)" : String(o.crooked ?? 0);
  const tooth = (t: Tooth, i: number, low: boolean) => {
    if (!low && o.missing?.includes(i)) return "";
    const h = t.h, d = shape(t.k, t.w, h, low), y0 = low ? t.y + h : t.y;
    const move = o.crooked ? ` style="transform:translate(calc(${t.dx}px*${p}),calc(${t.dy}px*${p})) rotate(calc(${t.r}deg*${p}));transform-origin:0 ${low ? -h / 2 : h / 2}px"` : "";
    const chip = o.chipped && !low && (i === 4 || i === 5 || i === 3);
    let fill = `url(#${id}${low ? "l" : "u"})`;
    if (o.steps && !low) fill = ["#D9C08C", "#DFC99B", "#E6D4AE", "#EBDDBF", "#F1E7D0", "#F5EFDF", "#F9F5EA", "#FCFAF3", "#FEFDF9", "#FFFFFF"][i];
    const ven = o.veneer?.includes(i) && !low;
    const chipD = i === 4 ? `M${-t.w * .5} ${h * 1.1}L${-t.w * .52} ${h * .8}L${-t.w * .1} ${h * .9}L${t.w * .12} ${h * 1.1}Z` : i === 5 ? `M${t.w * .55} ${h * 1.1}L${t.w * .55} ${h * .76}L${t.w * .2} ${h * .86}L${-t.w * .5} ${h * .93}L${-t.w * .5} ${h * 1.1}Z` : `M${-t.w * .5} ${h * 1.1}L${-t.w * .5} ${h * .9}L${t.w * .5} ${h * .84}L${t.w * .5} ${h * 1.1}Z`;
    return `<g transform="translate(${t.x} ${y0})"><g${move}>
<path d="${d}" fill="${fill}" stroke="#B9A98C" stroke-opacity=".55" stroke-width="1.2"/>
<path d="M${-t.w * .24} ${(low ? -1 : 1) * h * .16}Q${-t.w * .33} ${(low ? -1 : 1) * h * .45} ${-t.w * .27} ${(low ? -1 : 1) * h * .7}" fill="none" stroke="#fff" stroke-opacity=".85" stroke-width="${t.w * .085}" stroke-linecap="round"/>
${chip ? `<path d="${chipD}" fill="#5A2430"/>` : ""}
${ven ? `<path d="${d}" fill="#fff" fill-opacity=".9" stroke="#479B96" stroke-width="2.4" transform="translate(0 ${i % 2 ? 16 : 26})"/>` : ""}
${o.braces ? `<rect x="-11" y="${low ? -h * .55 - 10 : h * .46 - 10}" width="22" height="20" rx="4" fill="#8FB3B1" stroke="${INK}" stroke-width="2"/><path d="M-11 ${low ? -h * .55 : h * .46}H11" stroke="${INK}" stroke-width="2"/>` : ""}
</g></g>`;
  };
  const scallop = "M20 40H620V150C598 150 588 128 566 124C546 132 532 118 520 114C500 124 482 108 466 106C444 114 424 104 412 104C392 112 368 104 356 104Q338 88 320 108Q302 88 284 104C272 104 248 112 228 104C216 104 196 114 174 106C158 108 140 124 120 114C108 118 94 132 74 124C52 128 42 150 20 150Z";
  const tray = (vis: string) => `<path d="M62 122C120 88 240 74 320 76C400 74 520 88 578 122C584 158 566 178 540 186C500 200 460 204 320 208C180 204 140 200 100 186C74 178 56 158 62 122Z" fill="#7FE0D6" fill-opacity=".26" stroke="#2E7A75" stroke-width="2.6" ${vis}/><path d="M92 128C160 98 250 90 320 92C390 90 480 98 548 128" fill="none" stroke="#fff" stroke-opacity=".8" stroke-width="5" stroke-linecap="round" ${vis}/>`;
  return `<svg class="art ${o.cls ?? ""}" viewBox="${o.view ?? "0 0 640 372"}" ${o.label ? `role="img" aria-label="${o.label}"` : 'aria-hidden="true"'} preserveAspectRatio="xMidYMid slice">
<defs><linearGradient id="${id}u" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${sh[0]}"/><stop offset=".45" stop-color="${sh[1]}"/><stop offset="1" stop-color="${sh[2]}"/></linearGradient>
<linearGradient id="${id}l" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="${sh[0]}"/><stop offset=".6" stop-color="${sh[1]}"/></linearGradient>
<linearGradient id="${id}p" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#D59C95"/><stop offset="1" stop-color="#BF7F7B"/></linearGradient>
<linearGradient id="${id}g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#C9727A"/><stop offset="1" stop-color="#E39A9B"/></linearGradient>
<linearGradient id="${id}m" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#DE9395" stop-opacity="0"/><stop offset=".6" stop-color="#DE9395"/></linearGradient><clipPath id="${id}c"><path d="${OPEN}"/></clipPath></defs>
<path d="${LIPS}" fill="url(#${id}p)"/><path d="M60 236C140 330 240 346 320 346C400 346 500 330 580 236C500 316 410 330 320 330C230 330 140 316 60 236Z" fill="#fff" fill-opacity=".16"/>
<g clip-path="url(#${id}c)"><rect width="640" height="372" fill="#4A1E29"/>
<path d="M60 372V250C130 268 190 262 230 268C270 264 300 272 320 268C340 272 370 264 410 268C450 262 510 268 580 250V372Z" fill="#D98A8D"/>
${Lw.map((t, i) => tooth(t, i, true)).join("")}
<path d="${scallop}" fill="url(#${id}g)"/>
${o.missing?.map(i => `<path d="M${U[i].x - U[i].w * .62} 96Q${U[i].x} 128 ${U[i].x + U[i].w * .62} 96V56H${U[i].x - U[i].w * .62}Z" fill="url(#${id}m)"/>`).join("") ?? ""}
${U.map((t, i) => tooth(t, i, false)).join("")}
${o.braces ? `<path d="M70 142C160 134 240 138 320 141C400 138 480 134 570 142" fill="none" stroke="${INK}" stroke-width="3.4"/>` : ""}
${o.aligner ? tray(o.aligner === "var" ? 'class="tray"' : "") : ""}
${o.guard ? tray("") + `<path d="M84 206C160 224 240 230 320 230C400 230 480 224 556 206C556 236 520 256 480 264C420 274 220 274 160 264C120 256 84 236 84 206Z" fill="#7FE0D6" fill-opacity=".3" stroke="#2E7A75" stroke-width="2.6"/>` : ""}
</g>
${o.design ? `<g stroke="#2E7A75" stroke-width="2" fill="none" stroke-dasharray="6 7"><path d="M320 20V352M96 104C190 80 250 76 320 76C390 76 450 80 544 104M96 180C190 206 260 214 320 214C380 214 450 206 544 180"/></g><g fill="#2E7A75"><circle cx="320" cy="76" r="5"/><circle cx="320" cy="214" r="5"/><circle cx="96" cy="104" r="5"/><circle cx="544" cy="104" r="5"/><circle cx="96" cy="180" r="5"/><circle cx="544" cy="180" r="5"/></g>` : ""}
</svg>`;
}

/* ---------- jaw cutaway, 640 x 480 ---------- */
const CROWN = "M-62 -118C-70 -86 -64 -40 -44 -6Q-34 6 -20 2Q0 -6 20 2Q34 6 44 -6C64 -40 70 -86 62 -118C52 -138 34 -136 22 -126Q0 -112 -22 -126C-34 -136 -52 -138 -62 -118Z";
const ROOTS = "M-44 -8C-52 40 -50 100 -36 158Q-30 176 -22 158C-14 116 -14 70 0 48C14 70 14 116 22 158Q30 176 36 158C50 100 52 40 44 -8Q0 10 -44 -8Z";
const PULP = "M-24 -84Q-12 -66 0 -68Q12 -66 24 -84C32 -60 28 -30 24 -8C30 50 32 100 29 146C22 100 16 50 0 26C-16 50 -22 100 -29 146C-32 100 -30 50 -24 -8C-28 -30 -32 -60 -24 -84Z";
const SCREW = "M-23 0H23L20 118Q12 146 0 148Q-12 146 -20 118Z";
export type JawOpts = { mid?: "implant" | "gap" | "rct" | "tooth" | "crown" | "filling" | "gum" | "laser" | "kids" | "wisdom" | "apico" | "story" | "denture"; view?: string; label?: string; cls?: string };
export function jaw(o: JawOpts = {}) {
  const id = uid(), m = o.mid ?? "tooth";
  const real = (x: number, extra = "", pulp = true) => `<g transform="translate(${x} 200)${extra}"><path d="${ROOTS}" fill="#E9D7AE" stroke="#B79F6B" stroke-width="1.6"/>${pulp ? `<path d="${PULP}" fill="#D98A8D" fill-opacity=".75"/>` : ""}<path d="${CROWN}" fill="url(#${id}e)" stroke="#B9A98C" stroke-width="1.6"/>${pulp ? `<path d="M-24 -84Q-12 -66 0 -68Q12 -66 24 -84C32 -60 28 -30 24 -8H-24C-28 -30 -32 -60 -24 -84Z" fill="#D98A8D" fill-opacity=".75"/>` : ""}<path d="M-46 -106C-52 -80 -48 -50 -38 -28" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round"/></g>`;
  const threads = Array.from({ length: 9 }, (_, i) => { const y = 14 + i * 13, w = 24 - i * .75 - (i > 7 ? 3 : 0); return `<path d="M${-w - 5} ${y + 5}L${w + 5} ${y - 3}" stroke="#5C7D7B" stroke-width="5" stroke-linecap="round"/><path d="M${-w - 5} ${y + 3.6}L${w + 5} ${y - 4.4}" stroke="#E7F1F0" stroke-width="1.8" stroke-linecap="round"/>`; }).join("");
  const post = `<g class="i-post"><g transform="translate(320 212)"><path d="${SCREW}" fill="url(#${id}m)"/>${threads}<path d="M-23 0H23V-4Q0 -9 -23 -4Z" fill="#DDEAE9"/></g></g>`;
  const abut = `<g class="i-abut"><g transform="translate(320 212)"><path d="M-19 -2L-13 -52Q0 -58 13 -52L19 -2Q0 4 -19 -2Z" fill="url(#${id}m)" stroke="#5C7D7B" stroke-width="1.4"/><path d="M-22 -4H22" stroke="#5C7D7B" stroke-width="3"/></g></g>`;
  const crown = `<g class="i-crown"><g transform="translate(320 200)"><path d="${CROWN}" fill="url(#${id}e)" stroke="#479B96" stroke-width="2.4"/><path d="M-46 -106C-52 -80 -48 -50 -38 -28" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round"/></g></g>`;
  let mid = "";
  if (m === "implant") mid = post + abut + `<g opacity=".93">${crown}</g>`;
  else if (m === "story") mid = post + abut + crown;
  else if (m === "gap") mid = "";
  else if (m === "rct") mid = real(320, "", false) + `<g transform="translate(320 200)"><path d="${PULP}" fill="#479B96"/><path d="M-26 -122Q0 -108 26 -122L24 -84Q0 -64 -24 -84Z" fill="#CFE3E1" stroke="#2E7A75" stroke-width="1.6"/></g>`;
  else if (m === "crown") mid = `<g transform="translate(320 200)"><path d="${ROOTS}" fill="#E9D7AE" stroke="#B79F6B" stroke-width="1.6"/><path d="M-36 -4L-30 -70Q0 -82 30 -70L36 -4Q0 6 -36 -4Z" fill="#F1E5C8" stroke="#B79F6B" stroke-width="1.6"/></g><g transform="translate(320 134)"><path d="${CROWN}" fill="url(#${id}e)" stroke="#479B96" stroke-width="3"/><path d="M-46 -106C-52 -80 -48 -50 -38 -28" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round"/></g><path d="M320 148v18m-7-7 7 8 7-8" stroke="#2E7A75" stroke-width="3" fill="none"/>`;
  else if (m === "filling") mid = real(320) + `<g transform="translate(320 200)"><path d="M-14 -122Q0 -112 34 -134Q44 -112 36 -92Q18 -78 0 -88Q-16 -98 -14 -122Z" fill="#479B96"/><path d="M-6 -114Q10 -108 28 -122" stroke="#fff" stroke-opacity=".7" stroke-width="4" fill="none" stroke-linecap="round"/></g>`;
  else if (m === "kids") mid = `<g transform="translate(320 200) scale(.8)"><path d="M-44 -8C-60 20 -62 50 -54 84Q-46 92 -40 70Q-30 40 0 34Q30 40 40 70Q46 92 54 84C62 50 60 20 44 -8Q0 10 -44 -8Z" fill="#E9D7AE" stroke="#B79F6B" stroke-width="2"/><path d="${CROWN}" fill="url(#${id}e)" stroke="#B9A98C" stroke-width="2"/></g><g transform="translate(320 372) scale(.72)"><path d="M-80 -120Q0 -170 80 -120Q96 20 0 26Q-96 20 -80 -120Z" fill="#F6E3E0" opacity=".9"/><path d="${CROWN}" fill="#fff" stroke="#479B96" stroke-width="4"/></g>`;
  else if (m === "wisdom") mid = real(320);
  else if (m === "apico") mid = real(320, "", false) + `<g transform="translate(320 200)"><path d="${PULP}" fill="#479B96"/><path d="M-60 138H60V190H-60Z" fill="url(#${id}b)"/><path d="M-52 137H-6M6 137H52" stroke="#2E7A75" stroke-width="4" stroke-linecap="round"/><circle cx="-29" cy="160" r="20" fill="#fff" fill-opacity=".55" stroke="#2E7A75" stroke-width="2" stroke-dasharray="4 5"/><circle cx="29" cy="160" r="20" fill="#fff" fill-opacity=".55" stroke="#2E7A75" stroke-width="2" stroke-dasharray="4 5"/></g>`;
  else if (m === "denture") mid = "";
  else mid = real(320);
  const sideL = m === "denture" ? "" : real(150), sideR = m === "denture" ? "" : m === "wisdom" ? `<g transform="translate(508 262) rotate(-58) scale(.92)"><path d="${ROOTS}" fill="#E9D7AE" stroke="#B79F6B" stroke-width="1.6"/><path d="${CROWN}" fill="url(#${id}e)" stroke="#479B96" stroke-width="3.4"/></g>` : real(490);
  const gumY = m === "gum" ? 224 : 204;
  const gum = `<path d="M0 ${gumY - 14}C40 ${gumY - 22} 70 ${gumY - 26} 96 ${gumY - 14}Q150 ${gumY + 14} 204 ${gumY - 14}Q235 ${gumY - 34} 266 ${gumY - 14}Q320 ${gumY + (m === "gap" || m === "story" || m === "implant" ? 6 : 14)} 374 ${gumY - 14}Q405 ${gumY - 34} 436 ${gumY - 14}Q490 ${gumY + 14} 544 ${gumY - 14}C570 ${gumY - 26} 600 ${gumY - 22} 640 ${gumY - 14}V${gumY + 40}Q480 ${gumY + 32} 320 ${gumY + 42}T0 ${gumY + 40}Z" fill="url(#${id}g)" fill-opacity=".86"/>`;
  const line = `<path d="M96 190Q150 218 204 190Q235 170 266 190Q320 218 374 190Q405 170 436 190Q490 218 544 190" fill="none" stroke="#2E7A75" stroke-width="5" stroke-linecap="round" stroke-dasharray="1 12"/>`;
  const laser = m === "laser" ? line + `<g transform="translate(404 176) rotate(38)"><path d="M-7 -6L-12 -150Q0 -160 12 -150L7 -6Z" fill="#DCEAE8" stroke="${INK}" stroke-width="2.4"/><path d="M-3 -6H3V10H-3Z" fill="#2E7A75"/></g><circle cx="404" cy="184" r="15" fill="#7FE0D6" fill-opacity=".55"/><circle cx="404" cy="184" r="6" fill="#2E7A75"/>` : "";
  const tartar = m === "gum" ? `<g fill="#B08B4A">${[150, 320, 490].map(x => `<path d="M${x - 46} 188Q${x - 30} 210 ${x} 206Q${x + 30} 210 ${x + 46} 188L${x + 42} 200Q${x} 226 ${x - 42} 200Z"/>`).join("")}</g>` + line : "";
  const dent = m === "denture" ? `<path d="M50 170Q320 128 590 170V230Q320 196 50 230Z" fill="#DD8E92" stroke="#B9676E" stroke-width="2"/>${[120, 220, 320, 420, 520].map(x => `<g transform="translate(${x} ${168 - (1 - Math.abs(x - 320) / 270) * 18}) scale(.76)"><path d="${CROWN}" fill="url(#${id}e)" stroke="#B9A98C" stroke-width="2"/></g>`).join("")}<path d="M320 238v20m-8-8 8 9 8-9M150 246v20m-8-8 8 9 8-9M490 246v20m-8-8 8 9 8-9" stroke="#2E7A75" stroke-width="3" fill="none"/>` : "";
  const boneTop = m === "denture" ? 300 : 232;
  const cells = Array.from({ length: 90 }, (_, i) => { const x = (i * 97) % 640, y = boneTop + 28 + ((i * 53) % (480 - boneTop - 30)); return `<ellipse cx="${x}" cy="${y}" rx="${5 + (i * 7) % 8}" ry="${3 + (i * 5) % 5}" transform="rotate(${(i * 37) % 180} ${x} ${y})"/>`; }).join("");
  return `<svg class="art ${o.cls ?? ""}" viewBox="${o.view ?? "0 0 640 480"}" ${o.label ? `role="img" aria-label="${o.label}"` : 'aria-hidden="true"'} preserveAspectRatio="xMidYMid slice">
<defs><linearGradient id="${id}e" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff"/><stop offset=".6" stop-color="#FAF6EC"/><stop offset="1" stop-color="#E8DDC6"/></linearGradient>
<linearGradient id="${id}m" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="#7F9F9D"/><stop offset=".35" stop-color="#EAF3F2"/><stop offset=".6" stop-color="#B5CBC9"/><stop offset="1" stop-color="#6C8D8B"/></linearGradient>
<linearGradient id="${id}b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#EBD9B4"/><stop offset="1" stop-color="#DCC394"/></linearGradient>
<linearGradient id="${id}g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#E8A3A3"/><stop offset="1" stop-color="#CF7E83"/></linearGradient></defs>
<path d="M0 ${boneTop}Q80 ${boneTop - 10} 160 ${boneTop + 2}T320 ${boneTop + 2}T480 ${boneTop + 2}T640 ${boneTop}V480H0Z" fill="url(#${id}b)"/>
<g fill="#C9AC76" fill-opacity=".38">${cells}</g>
${m === "denture" ? `<path d="M0 ${boneTop - 22}Q320 ${boneTop - 50} 640 ${boneTop - 22}V${boneTop + 16}Q320 ${boneTop - 6} 0 ${boneTop + 16}Z" fill="url(#${id}g)"/>` : ""}
${sideL}${sideR}${m === "story" || m === "implant" ? mid + gum : m === "wisdom" ? mid + gum : mid + (m === "denture" ? "" : gum)}
${tartar}${laser}${dent}</svg>`;
}

const Z = "110 40 420 256", J = "90 40 460 345";
export const ART: Record<string, (big?: boolean) => string> = {
  implant: b => jaw({ mid: "implant", view: b ? undefined : J }),
  rct: b => jaw({ mid: "rct", view: b ? undefined : J }),
  apico: b => jaw({ mid: "apico", view: b ? undefined : "90 95 460 345" }),
  filling: b => jaw({ mid: "filling", view: b ? undefined : J }),
  crown: b => jaw({ mid: "crown", view: b ? "0 -30 640 480" : "90 -15 460 345" }),
  wisdom: b => jaw({ mid: "wisdom", view: b ? undefined : "180 40 460 345" }),
  gum: b => jaw({ mid: "gum", view: b ? undefined : J }),
  laser: b => jaw({ mid: "laser", view: b ? undefined : J }),
  kids: b => jaw({ mid: "kids", view: b ? undefined : "90 60 460 345" }),
  denture: b => jaw({ mid: "denture", view: b ? "0 0 640 420" : "90 20 460 345" }),
  align: b => mouth({ aligner: true, view: b ? undefined : Z }),
  braces: b => mouth({ braces: true, view: b ? undefined : Z }),
  white: b => mouth({ steps: true, view: b ? undefined : Z }),
  veneer: b => mouth({ veneer: [3, 4, 5, 6], view: b ? undefined : Z }),
  design: b => mouth({ design: true, view: b ? undefined : Z }),
  rehab: b => mouth({ missing: [2, 6], chipped: true, design: true, view: b ? undefined : Z }),
  snore: b => mouth({ guard: true, view: b ? undefined : Z }),
};
