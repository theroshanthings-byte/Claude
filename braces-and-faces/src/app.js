/* Braces & Faces v4 interactions. No libraries. window.BF is written by build.py. */
(function () {
  'use strict';
  var BF = window.BF || {};
  var d = document, body = d.body;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, c) { return (c || d).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || d).querySelectorAll(s)); };
  function wa(msg) { return 'https://wa.me/' + BF.wa + '?text=' + encodeURIComponent(msg); }
  var PAGE_MSG = body.getAttribute('data-msg') || 'Hi, I would like to book a consultation at Braces & Faces.';

  /* ---------- shared chrome ---------- */
  body.insertAdjacentHTML('afterbegin', (BF.icons || '') + (BF.header || ''));
  body.insertAdjacentHTML('beforeend', BF.footer || '');
  $$('[data-wa]').forEach(function (a) { a.href = wa(PAGE_MSG); });
  var here = location.pathname.split('/').pop() || 'index.html';
  $$('.nav>a, .drawer nav a').forEach(function (a) { if (a.getAttribute('href') === here) a.setAttribute('aria-current', 'page'); });
  $$('[data-year]').forEach(function (e) { e.textContent = new Date().getFullYear(); });

  var hdr = $('.hdr'), burger = $('.burger'), drawer = $('#drawer');
  if (burger) burger.addEventListener('click', function () {
    var open = burger.getAttribute('aria-expanded') !== 'true';
    burger.setAttribute('aria-expanded', open);
    drawer.hidden = !open;
    body.style.overflow = open ? 'hidden' : '';
  });
  var mega = $('.has-mega'), megaT = $('.mega-t'), mt;
  if (mega) {
    var setMega = function (o) { mega.classList.toggle('open', o); megaT.setAttribute('aria-expanded', o); };
    mega.addEventListener('mouseenter', function () { clearTimeout(mt); setMega(true); });
    mega.addEventListener('mouseleave', function () { mt = setTimeout(function () { setMega(false); }, 160); });
    mega.addEventListener('focusin', function () { setMega(true); });
    mega.addEventListener('focusout', function (e) { if (!mega.contains(e.relatedTarget)) setMega(false); });
    d.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMega(false); });
  }

  /* ---------- open now (IST) ---------- */
  (function () {
    var now = new Date(), ist = new Date(now.getTime() + (now.getTimezoneOffset() + 330) * 60000);
    var m = ist.getHours() * 60 + ist.getMinutes();
    var o = BF.open.split(':'), c = BF.close.split(':');
    var om = +o[0] * 60 + +o[1], cm = +c[0] * 60 + +c[1];
    var open = m >= om && m < cm;
    var txt = open ? 'Open now · till 8:30 PM' : (m < om ? 'Opens today at 10 AM' : 'Opens tomorrow at 10 AM');
    $$('[data-open]').forEach(function (b) { b.classList.toggle('is-open', open); b.querySelector('span').textContent = txt; });
  })();

  /* ---------- teeth illustration ---------- */
  var TW = [30, 34, 40, 46, 54, 54, 46, 40, 34, 30], TH = [64, 72, 80, 88, 98, 98, 88, 80, 72, 64];
  var OFF = [[4, 10, -9], [-6, -6, 8], [8, 12, -12], [-10, 4, 9], [5, -4, -5], [-7, 8, 11], [10, -8, -9], [-3, 12, 13], [6, -5, -8], [-4, 7, 7]];
  var NS = 'http://www.w3.org/2000/svg';
  function drawTeeth(svg) {
    var st = svg.getAttribute('data-teeth'), crooked = st === 'crooked' || st === 'anim';
    if (st === 'ceramic') svg.classList.add('ceramic');
    var gap = 4, total = TW.reduce(function (a, b) { return a + b; }) + gap * 9, x0 = (520 - total) / 2, x = 0, h = '';
    h += '<defs><linearGradient id="tg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFFFFF"/><stop offset=".6" stop-color="#F7F1E6"/><stop offset="1" stop-color="#E9DCC4"/></linearGradient></defs>';
    var tops = [], xx = 0; for (var j = 0; j < 10; j++) { tops.push([x0 + xx, x0 + xx + TW[j], 70 + Math.pow(Math.abs(j - 4.5), 2) * 1.6 - (TH[j] - 64) * 0.2]); xx += TW[j] + gap; }
    var gum = 'M' + (x0 - 14) + ',' + (tops[0][2] - 30);
    tops.forEach(function (t) { gum += ' L' + ((t[0] + t[1]) / 2) + ',' + (t[2] - 32); });
    gum += ' L' + (tops[9][1] + 14) + ',' + (tops[9][2] - 30) + ' L' + (tops[9][1] + 14) + ',' + (tops[9][2] + 10);
    for (var k = 9; k >= 0; k--) { var t = tops[k]; gum += ' L' + t[1] + ',' + (t[2] + 8) + ' Q' + ((t[0] + t[1]) / 2) + ',' + (t[2] - 6) + ' ' + t[0] + ',' + (t[2] + 8); }
    gum += ' L' + (x0 - 14) + ',' + (tops[0][2] + 10) + ' Z';
    h += '<path class="gum" d="' + gum + '"/>';
    var mids = [];
    for (var i = 0; i < 10; i++) {
      var w = TW[i], th = TH[i], cx = x0 + x + w / 2, y = 70 + Math.pow(Math.abs(i - 4.5), 2) * 1.6 - (th - 64) * 0.2;
      var o = crooked ? OFF[i] : [0, 0, 0];
      h += '<g class="t" data-i="' + i + '" data-cx="' + cx + '" data-cy="' + (y + th / 2) + '" transform="translate(' + o[0] + ' ' + o[1] + ') rotate(' + o[2] + ' ' + cx + ' ' + (y + th / 2) + ')">' +
        '<path d="M' + (cx - w / 2) + ',' + y + ' h' + w + ' v' + (th - 14) + ' q0,14 -' + w / 2 + ',14 q-' + w / 2 + ',0 -' + w / 2 + ',-14 z"/>' +
        '<path class="hl" d="M' + (cx - w / 2 + 6) + ',' + (y + 8) + ' v' + (th * 0.42) + '"/></g>';
      mids.push([cx, y + th * 0.55]);
      x += w + gap;
    }
    if (st === 'metal' || st === 'ceramic') {
      h += '<path class="wire" d="M' + mids.map(function (p) { return p[0] + ',' + p[1]; }).join(' L') + '"/>';
      mids.forEach(function (p) { h += '<rect class="brk" x="' + (p[0] - 8) + '" y="' + (p[1] - 8) + '" width="16" height="16" rx="3"/>'; });
    }
    if (st === 'anim') h += '<rect class="tray" x="' + (x0 - 6) + '" y="66" width="' + (total + 12) + '" height="132" rx="40"/>';
    svg.innerHTML = h;
  }
  $$('svg[data-teeth]').forEach(drawTeeth);
  function setTeeth(svg, k) { // k: 0 crooked → 1 straight
    $$('.t', svg).forEach(function (g) {
      var o = OFF[+g.getAttribute('data-i')], f = 1 - k;
      g.setAttribute('transform', 'translate(' + o[0] * f + ' ' + o[1] * f + ') rotate(' + o[2] * f + ' ' + g.getAttribute('data-cx') + ' ' + g.getAttribute('data-cy') + ')');
    });
  }

  /* ---------- split headings ---------- */
  $$('h1.sh').forEach(function (h) {
    var parts = h.innerHTML.replace(/<em[^>]*>.*?<\/em>/g, function (m) { return m.replace(/ /g, '\u0001'); }).trim().split(/\s+/).map(function (w) { return w.replace(/\u0001/g, ' '); });
    h.innerHTML = parts.map(function (p, i) { return '<span class="split-w"><span style="transition-delay:' + (i * 0.07) + 's">' + p + '</span></span>'; }).join(' ');
    requestAnimationFrame(function () { setTimeout(function () { h.classList.add('in'); }, 120); });
  });

  /* ---------- reveal ---------- */
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    $$('.rv').forEach(function (e) { io.observe(e); });
  } else { $$('.rv').forEach(function (e) { e.classList.add('in'); }); }

  /* ---------- scroll-linked effects ---------- */
  var prog = $('.progress'), par = $$('[data-parallax]'), lines = $$('[data-line]'), scene = $('[data-scene]');
  var sceneTeeth = scene && $('.teeth.live', scene), ring = scene && $('.pr', scene), pct = scene && $('[data-pct]', scene), stages = scene ? $$('.stages li', scene) : [];
  var ticking = false;
  function onScroll() {
    ticking = false;
    var sy = window.scrollY, vh = window.innerHeight, dh = d.documentElement.scrollHeight - vh;
    if (hdr) hdr.classList.toggle('scrolled', sy > 10);
    if (prog) prog.style.transform = 'scaleX(' + (dh > 0 ? sy / dh : 0) + ')';
    if (!reduce) par.forEach(function (el) {
      var r = el.parentNode.getBoundingClientRect();
      if (r.bottom < 0 || r.top > vh) return;
      var k = parseFloat(el.getAttribute('data-parallax')) || 0.1;
      el.style.transform = 'translate3d(0,' + ((r.top + r.height / 2 - vh / 2) * -k).toFixed(1) + 'px,0)';
    });
    lines.forEach(function (ol) {
      var r = ol.getBoundingClientRect(), f = Math.min(1, Math.max(0, (vh * 0.6 - r.top) / r.height));
      ol.querySelector('.line i').style.setProperty('--fill', f);
      $$('.step', ol).forEach(function (s) { s.classList.toggle('lit', s.getBoundingClientRect().top < vh * 0.6); });
    });
    if (scene) {
      var r = scene.getBoundingClientRect(), p = Math.min(1, Math.max(0, -r.top / (r.height - vh)));
      var e = p < 0.1 ? 0 : p > 0.9 ? 1 : (p - 0.1) / 0.8;
      setTeeth(sceneTeeth, e);
      sceneTeeth.style.setProperty('--tray', e > 0.05 && e < 0.98 ? 1 : 0);
      ring.style.strokeDashoffset = 100 - e * 100;
      pct.textContent = Math.round(e * 100) + '%';
      var si = Math.min(3, Math.floor(e * 4 - 0.0001)); if (e === 0) si = 0;
      stages.forEach(function (li, i) { li.classList.toggle('on', i === si); });
    }
  }
  window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  window.addEventListener('resize', onScroll);
  onScroll();

  /* ---------- magnetic buttons + tilt (pointer devices) ---------- */
  if (!reduce && window.matchMedia('(hover: hover)').matches) {
    $$('.mag').forEach(function (b) {
      b.addEventListener('mousemove', function (e) {
        var r = b.getBoundingClientRect();
        b.style.transform = 'translate(' + ((e.clientX - r.left - r.width / 2) * 0.18) + 'px,' + ((e.clientY - r.top - r.height / 2) * 0.28) + 'px)';
      });
      b.addEventListener('mouseleave', function () { b.style.transform = ''; });
    });
    $$('.tilt').forEach(function (c) {
      c.style.transition = 'transform .5s cubic-bezier(.2,.7,.1,1), box-shadow .4s, border-color .4s, opacity .9s';
      c.addEventListener('mousemove', function (e) {
        var r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
        c.style.transform = 'perspective(900px) rotateX(' + (-y * 5) + 'deg) rotateY(' + (x * 6) + 'deg) translateY(-4px)';
      });
      c.addEventListener('mouseleave', function () { c.style.transform = ''; });
    });
  }

  /* ---------- goal finder ---------- */
  var GOALS = {
    align: ['aligner', 'Invisalign or braces', 'Invisalign clear aligners, or metal or ceramic braces. Dr. Gowtham tells you which suits you after a check-up.', 'clear-aligners.html', 'Hi, my teeth are crooked or gappy. I want to know about aligners or braces.'],
    missing: ['implant', 'Dental implants', 'Fixed replacement teeth that look and chew like your own. Planned on an X-ray or scan first.', 'dental-implants.html', 'Hi, I have missing teeth and want to know about dental implants.'],
    makeover: ['crown', 'Full mouth rehabilitation', 'Worn, broken or failing teeth rebuilt in one planned, staged treatment with a written cost.', 'full-mouth-rehabilitation.html', 'Hi, my teeth are worn or broken. Can I book a consultation?'],
    pain: ['root', 'Root canal treatment', 'Pain that lingers often means infection inside the tooth. A root canal can save it.', 'root-canal-treatment.html', 'Hi, I have tooth pain. Can I get an appointment?'],
    bright: ['sun', 'Whitening or smile makeover', 'Professional whitening for stains, or a smile makeover for shape and colour together.', 'teeth-whitening.html', 'Hi, my teeth are yellow or stained. I want to know about whitening.'],
    care: ['drop', 'Cleaning and check-up', 'Scaling, polishing and a full check-up. Recommended every six months.', 'teeth-cleaning.html', 'Hi, I would like to book a cleaning and check-up.']
  };
  var goal = $('[data-goal]');
  if (goal) {
    var rec = goal.closest('.split').querySelector('.rec');
    goal.addEventListener('click', function (e) {
      var b = e.target.closest('.choice'); if (!b) return;
      $$('.choice', goal).forEach(function (x) { x.setAttribute('aria-pressed', x === b); });
      var g = GOALS[b.getAttribute('data-g')];
      rec.classList.add('swap');
      setTimeout(function () {
        $('.rec-ic use', rec).setAttribute('href', '#i-' + g[0]);
        $('[data-rt]', rec).textContent = g[1]; $('[data-rx]', rec).textContent = g[2];
        $('[data-rp]', rec).href = g[3]; $('[data-rw]', rec).href = wa(g[4]);
        rec.classList.remove('swap');
      }, 220);
    });
  }

  /* ---------- implant planner ---------- */
  var PLANS = [['Single implant + crown', 'Replaces one tooth without touching the teeth beside it.', '1 missing tooth'],
    ['Implants or implant bridge', 'Two or three teeth replaced with individual implants or an implant-supported bridge.', '2–3 missing teeth'],
    ['Implant-supported bridge', 'Several teeth replaced on a few implants, so you need fewer implants than teeth.', '4 or more missing teeth'],
    ['Full-arch fixed teeth', 'A full set of fixed teeth on implants, instead of a loose denture.', 'all teeth missing or a loose denture']];
  var planner = $('[data-planner]');
  if (planner) {
    var pr = planner.closest('.split').querySelector('.rec');
    planner.addEventListener('click', function (e) {
      var b = e.target.closest('.choice'); if (!b) return;
      $$('.choice', planner).forEach(function (x) { x.setAttribute('aria-pressed', x === b); });
      var p = PLANS[+b.getAttribute('data-p')];
      pr.classList.add('swap');
      setTimeout(function () {
        $('[data-pt]', pr).textContent = p[0]; $('[data-px]', pr).textContent = p[1];
        $('[data-pw]', pr).href = wa('Hi, I have ' + p[2] + '. I want to know about dental implants.');
        pr.classList.remove('swap');
      }, 220);
    });
  }

  /* ---------- self-check ---------- */
  $$('[data-signs]').forEach(function (box) {
    var prefix = box.getAttribute('data-prefix'), n = $('[data-n]', box), send = $('[data-send]', box), meter = $('.meter', box), all = $$('.tick', box);
    box.addEventListener('click', function (e) {
      var t = e.target.closest('.tick'); if (!t) return;
      t.setAttribute('aria-pressed', t.getAttribute('aria-pressed') !== 'true');
      var on = all.filter(function (x) { return x.getAttribute('aria-pressed') === 'true'; });
      n.textContent = on.length;
      meter.style.setProperty('--m', (on.length / all.length * 100) + '%');
      send.href = wa(prefix + (on.length ? '\n- ' + on.map(function (x) { return x.textContent.trim(); }).join('\n- ') : ''));
    });
  });

  /* ---------- booking builder ---------- */
  $$('[data-booker]').forEach(function (bk) {
    var sel = {}, sum = $('[data-bsum]', bk), link = $('[data-bwa]', bk);
    bk.addEventListener('click', function (e) {
      var p = e.target.closest('.pill'); if (!p) return;
      var k = p.getAttribute('data-k');
      $$('.pill[data-k="' + k + '"]', bk).forEach(function (x) { x.setAttribute('aria-pressed', x === p); });
      sel[k] = p.textContent;
      var parts = [];
      if (sel.t) parts.push(sel.t); if (sel.d) parts.push(sel.d); if (sel.h) parts.push(sel.h);
      sum.textContent = parts.length ? 'Your request: ' + parts.join(' · ') : 'Choose a treatment and a time.';
      var msg = 'Hi, I would like to book an appointment at Braces & Faces.';
      if (sel.t) msg += '\nTreatment: ' + sel.t; if (sel.d) msg += '\nDay: ' + sel.d; if (sel.h) msg += '\nTime: ' + sel.h;
      link.href = wa(msg);
    });
  });

  /* ---------- before / after ---------- */
  $$('[data-ba]').forEach(function (ba) {
    var r = $('.ba-range', ba);
    var set = function (v) { ba.style.setProperty('--x', v + '%'); };
    r.addEventListener('input', function () { set(r.value); });
    set(r.value);
    if ('IntersectionObserver' in window && !reduce) {
      var o = new IntersectionObserver(function (es) {
        if (!es[0].isIntersecting) return; o.disconnect();
        var t0 = null;
        (function step(t) { if (!t0) t0 = t; var k = Math.min(1, (t - t0) / 1600), v = 50 + Math.sin(k * Math.PI * 2) * 30 * (1 - k); set(v); r.value = v; if (k < 1) requestAnimationFrame(step); })(performance.now());
      }, { threshold: 0.5 });
      o.observe(ba);
    }
  });

  /* ---------- whitening shade ---------- */
  $$('[data-shade]').forEach(function (s) {
    var r = $('input', s), svg = $('svg', s);
    var a = [233, 217, 166], b = [252, 251, 246];
    var set = function () { var k = r.value / 100; svg.style.setProperty('--shade', 'rgb(' + a.map(function (c, i) { return Math.round(c + (b[i] - c) * k); }).join(',') + ')'); };
    r.addEventListener('input', set); set();
  });

  /* ---------- tabs ---------- */
  $$('[data-tabs]').forEach(function (t) {
    var tabs = $$('[role=tab]', t), panels = $$('[role=tabpanel]', t);
    t.addEventListener('click', function (e) {
      var b = e.target.closest('[role=tab]'); if (!b) return;
      var i = b.getAttribute('data-tab');
      tabs.forEach(function (x) { x.setAttribute('aria-selected', x === b); });
      panels.forEach(function (p) { p.hidden = p.getAttribute('data-panel') !== i; });
    });
  });

  /* ---------- metal vs ceramic ---------- */
  $$('[data-cmp]').forEach(function (c) {
    var seg = $('.seg', c);
    seg.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      var i = b.getAttribute('data-c');
      $$('button', seg).forEach(function (x) { x.setAttribute('aria-selected', x === b); });
      seg.setAttribute('data-on', i);
      $$('.cmp-l, .cmp-art', c).forEach(function (l) { l.hidden = l.getAttribute('data-c') !== i; });
    });
  });

  /* ---------- myth flips ---------- */
  $$('.flip').forEach(function (f) { f.addEventListener('click', function () { f.setAttribute('aria-pressed', f.getAttribute('aria-pressed') !== 'true'); }); });

  /* ---------- FAQ search ---------- */
  $$('[data-fsearch]').forEach(function (inp) {
    var box = inp.closest('[data-faq]'), qs = $$('.qa', box), empty = $('.fempty', box);
    inp.addEventListener('input', function () {
      var v = inp.value.trim().toLowerCase(), shown = 0;
      qs.forEach(function (q) { var m = !v || q.textContent.toLowerCase().indexOf(v) > -1; q.hidden = !m; if (m) shown++; if (v && m) q.open = true; });
      empty.hidden = shown > 0;
    });
  });
})();
