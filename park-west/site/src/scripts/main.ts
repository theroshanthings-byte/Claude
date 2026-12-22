const $ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => r.querySelector<T>(s);
const $$ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => [...r.querySelectorAll<T>(s)];
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
const root = document.documentElement;

/* header: services panel */
const mega = $("[data-mega]"), mBtn = $<HTMLButtonElement>(".mega-btn");
if (mega && mBtn) {
  let t = 0; const set = (on: boolean) => { mega.classList.toggle("open", on); mBtn.setAttribute("aria-expanded", String(on)); };
  const fine = matchMedia("(hover:hover) and (min-width:1100px)");
  mega.addEventListener("pointerenter", () => { if (fine.matches) { clearTimeout(t); t = window.setTimeout(() => set(true), 90); } });
  mega.addEventListener("pointerleave", () => { if (fine.matches) { clearTimeout(t); t = window.setTimeout(() => set(false), 180); } });
  mBtn.addEventListener("click", () => { clearTimeout(t); set(mBtn.getAttribute("aria-expanded") !== "true"); });
  mega.addEventListener("focusout", e => { if (!mega.contains(e.relatedTarget as Node)) set(false); });
  addEventListener("keydown", e => { if (e.key === "Escape" && mega.classList.contains("open")) { set(false); mBtn.focus(); } });
}
/* drawings kept once in a template, cloned when a service is pointed at */
const arts = $<HTMLTemplateElement>("#arts");
const showArt = (k: string, box: Element | null, txt?: Element | null) => {
  const a = arts?.content.querySelector<HTMLElement>(`[data-k="${k}"]`); if (!a || !box || box.getAttribute("data-k") === k) return;
  box.setAttribute("data-k", k); const c = a.firstElementChild!.cloneNode(true) as Element; box.replaceChildren(c); if (txt) txt.textContent = a.dataset.t!;
};
$$("[data-art]").forEach(a => ["pointerenter", "focus"].forEach(ev => a.addEventListener(ev, () => {
  const inMega = !!a.closest(".mega"); showArt(a.dataset.art!, $(inMega ? "[data-mega-art]" : "[data-list-art]"), $(inMega ? "[data-mega-txt]" : "[data-list-txt]"));
})));

/* mobile menu */
const bg = $<HTMLButtonElement>(".burger"), dr = $("#drawer");
if (bg && dr) {
  const set = (on: boolean) => { dr.hidden = !on; bg.setAttribute("aria-expanded", String(on)); bg.setAttribute("aria-label", on ? "Close menu" : "Open menu"); root.classList.toggle("lock", on); $$("main,.ft").forEach(e => (e as any).inert = on); };
  bg.addEventListener("click", () => set(dr.hidden)); addEventListener("keydown", e => { if (e.key === "Escape" && !dr.hidden) { set(false); bg.focus(); } });
  matchMedia("(min-width:1100px)").addEventListener("change", e => e.matches && set(false));
}

/* reveal once, never hides content without js */
let rv = $$(".rv");
const reveal = () => { rv = rv.filter(e => { const on = e.getBoundingClientRect().top < innerHeight * .92; if (on) e.classList.add("in"); return !on; }); };

/* scroll: progress, header, parallax, implant story, words */
const hd = $("[data-hd]"), par = calm ? [] : $$("[data-par]"), story = $("[data-story]"), words = $$("[data-words]");
words.forEach(w => { w.innerHTML = w.textContent!.trim().split(/\s+/).map(x => `<span>${x}</span>`).join(" "); });
let tick = false;
const clamp = (v: number) => Math.min(1, Math.max(0, v));
const frame = () => {
  tick = false; if (rv.length) reveal(); const y = scrollY, vh = innerHeight, max = root.scrollHeight - vh;
  hd?.classList.toggle("up", y > 24); root.style.setProperty("--sp", String(max > 0 ? y / max : 0));
  for (const e of par) { const r = (e.parentElement as HTMLElement).getBoundingClientRect(); if (r.bottom > -100 && r.top < vh + 100) e.style.setProperty("--py", ((r.top + r.height / 2 - vh / 2) * Number(e.dataset.par)).toFixed(1) + "px"); }
  if (story) {
    const r = story.getBoundingClientRect(), p = clamp(-r.top / (r.height - vh)), q = calm ? 1 : p; story.style.setProperty("--q", q.toFixed(4));
    const i = calm ? -1 : Math.min(4, Math.floor(p * 5.2)); $$("li", story).forEach((l, n) => l.classList.toggle("on", calm || n === i));
  }
  for (const w of words) { const r = w.getBoundingClientRect(), p = calm ? 1 : clamp((vh * .88 - r.top) / (vh * .55)), s = w.children; for (let i = 0; i < s.length; i++) (s[i] as HTMLElement).style.setProperty("--o", String(.28 + .72 * clamp(p * s.length - i))); }
};
const ask = () => { if (!tick) { tick = true; requestAnimationFrame(frame); } };
addEventListener("scroll", ask, { passive: true }); addEventListener("resize", ask); frame();

/* hero follows the pointer a little */
const hero = $("[data-hero]");
if (hero && !calm && matchMedia("(hover:hover)").matches) hero.addEventListener("pointermove", e => { const r = hero.getBoundingClientRect(); hero.style.setProperty("--mx", ((e.clientX - r.left) / r.width - .5).toFixed(3)); hero.style.setProperty("--my", ((e.clientY - r.top) / r.height - .5).toFixed(3)); });

/* before and after */
$$(".ba").forEach(b => {
  const i = $<HTMLInputElement>("input", b)!; let touched = false;
  const put = (v: number) => b.style.setProperty("--x", v + "%"); i.addEventListener("input", () => { touched = true; put(+i.value); });
  if (!calm) new IntersectionObserver((es, o) => { if (!es[0].isIntersecting) return; o.disconnect(); const t0 = performance.now(); const go = (t: number) => { if (touched) return; const k = clamp((t - t0) / 1700), v = 50 + Math.sin(k * Math.PI * 2) * 26 * (1 - k * .4); put(v); i.value = String(v); if (k < 1) requestAnimationFrame(go); else { put(50); i.value = "50"; } }; requestAnimationFrame(go); }, { threshold: .6 }).observe(b);
});
$$("[data-ba-tab]").forEach(t => t.addEventListener("click", () => { const set = t.closest(".ba-set")!; $$("[data-ba-tab]", set).forEach(o => { const on = o === t; o.setAttribute("aria-pressed", String(on)); document.getElementById(o.dataset.baTab!)!.hidden = !on; }); }));

/* aligner stages */
$$("[data-stg]").forEach(s => {
  const i = $<HTMLInputElement>("input", s)!, o = $("[data-stg-o]", s)!; let touched = false;
  const put = (v: number) => { s.style.setProperty("--p", (1 - v / 20).toFixed(3)); o.textContent = v < .5 ? "Start" : v >= 20 ? "Last tray" : `Tray ${Math.round(v)} of 20`; };
  i.addEventListener("input", () => { touched = true; put(+i.value); });
  if (calm) return;
  new IntersectionObserver((es, ob) => { if (!es[0].isIntersecting) return; ob.disconnect(); const t0 = performance.now(); const go = (t: number) => { if (touched) return; const k = clamp((t - t0) / 3200), e = k < .5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2; i.value = String(Math.round(e * 20)); put(e * 20); if (k < 1) requestAnimationFrame(go); }; requestAnimationFrame(go); }, { threshold: .7 }).observe(s);
});

/* symptom finder */
const f = $("[data-fnd]");
if (f) { const tabs = $$("[role=tab]", f), pick = (n: number, focus = false) => tabs.forEach((t, i) => { const on = i === n; t.setAttribute("aria-selected", String(on)); t.tabIndex = on ? 0 : -1; $("#" + t.getAttribute("aria-controls"))!.hidden = !on; if (on && focus) t.focus(); });
  tabs.forEach((t, i) => { t.addEventListener("click", () => { pick(i); if (innerWidth < 800) $(".fnd-a", f)!.scrollIntoView({ behavior: calm ? "auto" : "smooth", block: "nearest" }); }); t.addEventListener("keydown", e => { const d = ({ ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 } as any)[e.key]; if (d) { e.preventDefault(); pick((i + d + tabs.length) % tabs.length, true); } }); }); }

/* services search */
const sq = $<HTMLInputElement>("#svc-q");
if (sq) { const it = $$("[data-svc]"), no = $("#svc-no")!; const go = () => { const q = sq.value.trim().toLowerCase(); let n = 0; it.forEach(e => { const on = !q || q.split(/\s+/).every(w => e.dataset.svc!.includes(w)); e.hidden = !on; if (on) n++; }); $$("[data-grp]").forEach(g => g.hidden = !$$("[data-svc]", g).some(e => !e.hidden)); no.hidden = n > 0; }; sq.addEventListener("input", go); }

/* map loads when asked for */
$$("[data-map]").forEach(b => b.addEventListener("click", () => { const f = document.createElement("iframe"); f.src = b.dataset.map!; f.title = "Map showing Park-West Family Dentistry® in Saibaba Colony"; f.referrerPolicy = "no-referrer-when-downgrade"; b.parentElement!.replaceChildren(f); }));
