(function () {
  'use strict';
  var WA = '917904279585';
  var doc = document.documentElement;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hasG = !!(window.gsap && window.ScrollTrigger);
  var fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  if (hasG && !reduce) doc.classList.add('js-anim');

  /* ---------- Smooth scroll (Lenis) ---------- */
  var lenis = null;
  if (window.Lenis && !reduce) {
    lenis = new window.Lenis({ duration: 1.15, smoothWheel: true, wheelMultiplier: 0.95 });
    if (hasG) {
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
      gsap.ticker.lagSmoothing(0);
    } else {
      (function raf(t) { lenis.raf(t); requestAnimationFrame(raf); })(0);
    }
  }
  function scrollToEl(el) {
    if (lenis) lenis.scrollTo(el, { offset: -90, duration: 1.4 });
    else el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a[href^="#"]');
    if (!a) return;
    var id = a.getAttribute('href');
    if (id.length < 2) return;
    var t = document.querySelector(id);
    if (!t) return;
    e.preventDefault();
    closeMenu();
    if (a.dataset.tx) preselect(a.dataset.tx);
    scrollToEl(t);
  });

  /* ---------- Header ---------- */
  var hdr = document.querySelector('.hdr');
  var heroEl = document.querySelector('.hero, .lp-hero');
  var lastY = 0;
  var bar = document.querySelector('.progress');
  var top = document.querySelector('.totop');
  function onScroll() {
    var y = window.scrollY;
    var hh = heroEl ? heroEl.offsetHeight - 90 : 10;
    hdr.classList.toggle('solid', y > hh);
    if (!document.body.classList.contains('menu-open')) hdr.classList.toggle('hide', y > 500 && y > lastY + 4);
    if (y < lastY - 4 || y < 500) hdr.classList.remove('hide');
    lastY = y;
    var max = doc.scrollHeight - window.innerHeight;
    var p = max > 0 ? y / max : 0;
    if (bar) bar.style.transform = 'scaleX(' + p + ')';
    if (top) {
      top.classList.toggle('show', y > 900);
      top.style.setProperty('--p', 138 - 138 * p);
    }
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  if (top) top.addEventListener('click', function () { if (lenis) lenis.scrollTo(0, { duration: 1.6 }); else window.scrollTo({ top: 0, behavior: 'smooth' }); });

  /* ---------- Mobile menu ---------- */
  var burger = document.querySelector('.burger');
  var mnav = document.querySelector('.mnav');
  function closeMenu() {
    if (!mnav || !mnav.classList.contains('open')) return;
    mnav.classList.remove('open');
    burger.setAttribute('aria-expanded', 'false');
    document.body.classList.remove('menu-open');
    if (lenis) lenis.start();
  }
  if (burger) burger.addEventListener('click', function () {
    var open = !mnav.classList.contains('open');
    mnav.classList.toggle('open', open);
    burger.setAttribute('aria-expanded', String(open));
    document.body.classList.toggle('menu-open', open);
    if (open) { hdr.classList.remove('hide'); if (lenis) lenis.stop(); } else if (lenis) lenis.start();
    if (open) mnav.querySelectorAll('a').forEach(function (a, i) { a.style.transitionDelay = (0.12 + i * 0.04) + 's'; });
  });
  if (mnav) mnav.addEventListener('click', function (e) { if (e.target.closest('a')) closeMenu(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { closeMenu(); document.querySelectorAll('.dd.open').forEach(function (d) { d.classList.remove('open'); }); } });

  /* Dropdown for touch / keyboard */
  document.querySelectorAll('.dd > button').forEach(function (b) {
    b.addEventListener('click', function () {
      var dd = b.parentElement;
      var o = !dd.classList.contains('open');
      dd.classList.toggle('open', o);
      b.setAttribute('aria-expanded', String(o));
    });
  });
  document.addEventListener('click', function (e) {
    document.querySelectorAll('.dd.open').forEach(function (d) { if (!d.contains(e.target)) { d.classList.remove('open'); d.querySelector('button').setAttribute('aria-expanded', 'false'); } });
  });

  /* ---------- Hours: today + open now (IST) ---------- */
  (function () {
    var now = new Date(Date.now() + (new Date().getTimezoneOffset() + 330) * 60000);
    var d = now.getDay();
    var mins = now.getHours() * 60 + now.getMinutes();
    var row = document.querySelector('.hours tr[data-d="' + d + '"]');
    if (row) row.classList.add('today');
    var openM = d === 0 ? 540 : 510;
    var isOpen = mins >= openM && mins < 1320;
    var label;
    if (isOpen) label = 'Open now · until 10 PM';
    else if (mins < openM) label = 'Closed now · opens today at ' + (d === 0 ? '9 AM' : '8:30 AM');
    else label = 'Closed now · opens tomorrow at ' + ((d + 1) % 7 === 0 ? '9 AM' : '8:30 AM');
    document.querySelectorAll('.open-now').forEach(function (el) {
      el.classList.toggle('closed', !isOpen);
      el.querySelector('span').textContent = label;
    });
    var yr = document.getElementById('yr');
    if (yr) yr.textContent = now.getFullYear();
  })();

  /* ---------- FAQ smooth open ---------- */
  document.querySelectorAll('.faq details').forEach(function (det) {
    var sum = det.querySelector('summary');
    var ans = det.querySelector('.ans');
    sum.addEventListener('click', function (e) {
      if (!hasG || reduce) return;
      e.preventDefault();
      if (det.open) {
        gsap.to(ans, { height: 0, opacity: 0, duration: .45, ease: 'power3.inOut', onComplete: function () { det.open = false; gsap.set(ans, { clearProps: 'all' }); } });
      } else {
        det.open = true;
        gsap.fromTo(ans, { height: 0, opacity: 0 }, { height: 'auto', opacity: 1, duration: .55, ease: 'power3.out', onComplete: function () { gsap.set(ans, { clearProps: 'all' }); } });
      }
    });
  });

  /* ---------- Physician safety-check tabs ---------- */
  (function () {
    var box = document.querySelector('.phys-check');
    if (!box) return;
    var tabs = Array.prototype.slice.call(box.querySelectorAll('[role="tab"]'));
    var ring = box.querySelector('.pch-p');
    function fillRing() { if (ring) { ring.style.setProperty('--rp', 119.4); requestAnimationFrame(function () { requestAnimationFrame(function () { ring.style.setProperty('--rp', 0); }); }); } }
    function show(t, focus) {
      tabs.forEach(function (b) {
        var on = b === t;
        b.setAttribute('aria-selected', String(on));
        b.tabIndex = on ? 0 : -1;
        var p = document.getElementById(b.getAttribute('aria-controls'));
        p.hidden = !on;
        if (on && window.gsap && !reduce) {
          gsap.fromTo(p.querySelectorAll('li'), { x: 24, opacity: 0 }, { x: 0, opacity: 1, duration: .55, stagger: .08, ease: 'power3.out' });
          gsap.fromTo(p.querySelectorAll('.pc-ok'), { scale: 0, rotate: -90 }, { scale: 1, rotate: 0, duration: .5, stagger: .08, delay: .25, ease: 'back.out(2)' });
        }
      });
      if (focus) t.focus();
      fillRing();
    }
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { show(t); });
      t.addEventListener('keydown', function (e) {
        var k = e.key, n = null;
        if (k === 'ArrowRight') n = tabs[(i + 1) % tabs.length];
        else if (k === 'ArrowLeft') n = tabs[(i - 1 + tabs.length) % tabs.length];
        else if (k === 'Home') n = tabs[0];
        else if (k === 'End') n = tabs[tabs.length - 1];
        if (n) { e.preventDefault(); show(n, true); }
      });
    });
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (es) { es.forEach(function (en) { if (en.isIntersecting) { fillRing(); io.disconnect(); } }); }, { threshold: .4 });
      io.observe(box);
    } else fillRing();
  })();

  /* ---------- Booking form -> WhatsApp ---------- */
  function preselect(v) {
    var sel = document.getElementById('f-tx');
    if (!sel) return;
    Array.prototype.forEach.call(sel.options, function (o) { if (o.value === v || o.text === v) sel.value = o.value; });
  }
  var form = document.getElementById('book-form');
  if (form) {
    var F = form.elements;
    var dt = F['date'];
    if (dt) {
      var t = new Date();
      dt.min = t.getFullYear() + '-' + String(t.getMonth() + 1).padStart(2, '0') + '-' + String(t.getDate()).padStart(2, '0');
    }
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var name = F['name'].value.trim();
      var phone = F['phone'].value.replace(/[^\d+]/g, '');
      var digits = phone.replace(/\D/g, '');
      var okN = name.length > 1;
      var okP = digits.length >= 10 && digits.length <= 13;
      F['name'].parentElement.classList.toggle('bad', !okN);
      F['phone'].parentElement.classList.toggle('bad', !okP);
      form.querySelector('.err').hidden = okN && okP;
      if (!(okN && okP)) { if (hasG) gsap.fromTo(form, { x: -8 }, { x: 0, duration: .5, ease: 'elastic.out(1, .3)' }); return; }
      var when = F['date'] && F['date'].value ? new Date(F['date'].value + 'T00:00:00').toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' }) : 'Any day';
      var slot = form.querySelector('input[name="slot"]:checked');
      var msg = [
        'Hello Murugan Dental Clinic, I would like to book an appointment.',
        '',
        'Name: ' + name,
        'Mobile: ' + phone,
        'Treatment: ' + F['tx'].value,
        'Preferred day: ' + when,
        'Preferred time: ' + (slot ? slot.value : 'Any time')
      ];
      if (F['src'] && F['src'].value) msg.push('Page: ' + F['src'].value);
      window.open('https://wa.me/' + WA + '?text=' + encodeURIComponent(msg.join('\n')), '_blank', 'noopener');
    });
  }

  /* ---------- Cursor + magnetic ---------- */
  if (fine && !reduce) {
    var cur = document.querySelector('.cursor');
    if (cur) {
      var cx = 0, cy = 0, tx = 0, ty = 0;
      window.addEventListener('mousemove', function (e) { tx = e.clientX; ty = e.clientY; cur.classList.add('on'); });
      document.addEventListener('mouseleave', function () { cur.classList.remove('on'); });
      (function loop() { cx += (tx - cx) * 0.18; cy += (ty - cy) * 0.18; cur.style.transform = 'translate(' + cx + 'px,' + cy + 'px) translate(-50%,-50%)'; requestAnimationFrame(loop); })();
      document.querySelectorAll('a, button, .sig, .tx, summary, label').forEach(function (el) {
        el.addEventListener('mouseenter', function () { cur.classList.add('big'); });
        el.addEventListener('mouseleave', function () { cur.classList.remove('big'); });
      });
    }
    document.querySelectorAll('.btn').forEach(function (b) {
      b.addEventListener('mousemove', function (e) {
        var r = b.getBoundingClientRect();
        b.style.setProperty('--bx', ((e.clientX - r.left - r.width / 2) * 0.18) + 'px');
        b.style.setProperty('--by', ((e.clientY - r.top - r.height / 2) * 0.3) + 'px');
      });
      b.addEventListener('mouseleave', function () { b.style.setProperty('--bx', '0px'); b.style.setProperty('--by', '0px'); });
    });
    document.querySelectorAll('[data-tilt]').forEach(function (c) {
      c.addEventListener('mousemove', function (e) {
        var r = c.getBoundingClientRect();
        var x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
        c.style.transform = 'perspective(1000px) rotateY(' + (x * 6) + 'deg) rotateX(' + (-y * 6) + 'deg)';
      });
      c.addEventListener('mouseleave', function () { c.style.transform = ''; });
    });
  }

  if (!hasG || reduce) {
    document.querySelectorAll('[data-count]').forEach(function (el) { el.textContent = el.dataset.count; });
    return;
  }

  /* ================= GSAP ================= */
  gsap.registerPlugin(ScrollTrigger);
  var ease = 'power4.out';

  /* Hero intro */
  var heroTl = gsap.timeline({ delay: 0.15 });
  heroTl.to('.hero h1 .line > span, .lp-hero h1 .line > span', { y: 0, duration: 1.2, stagger: 0.1, ease: 'power4.out' })
    .from('.hero .eyebrow, .lp-hero .eyebrow, .crumbs', { y: 20, opacity: 0, duration: .8, ease: ease }, 0.05)
    .from('.hero .lead, .lp-hero .lead, .lp-points li', { y: 24, opacity: 0, duration: .9, stagger: .06, ease: ease }, 0.45)
    .from('.hero-ctas > *, .lp-hero .hero-ctas > *', { y: 24, opacity: 0, duration: .8, stagger: .08, ease: ease }, 0.6)
    .from('.hero-proof > *, .lp-trust > *', { y: 16, opacity: 0, duration: .7, stagger: .06, ease: ease }, 0.75)
    .from('.doc-ring', { scale: .6, opacity: 0, duration: 1.6, ease: 'expo.out' }, 0.1)
    .from('.doc-img', { y: 120, opacity: 0, duration: 1.4, ease: 'expo.out' }, 0.25)
    .from('.doc-name', { y: 30, opacity: 0, duration: .9, ease: 'back.out(1.6)' }, 0.95)
    .from('.hero .chip, .lp-art .chip', { scale: .6, opacity: 0, duration: .9, stagger: .12, ease: 'back.out(1.8)' }, 0.9)
    .from('.lp-art svg.main', { scale: .85, opacity: 0, rotate: -6, duration: 1.4, ease: 'expo.out' }, 0.2)
    .from('.hdr .wrap > *', { y: -20, opacity: 0, duration: .8, stagger: .08, ease: ease }, 0);

  /* Floating chips idle motion */
  gsap.utils.toArray('.chip').forEach(function (c, i) {
    gsap.to(c, { y: i % 2 ? 10 : -10, duration: 3 + i * .4, ease: 'sine.inOut', yoyo: true, repeat: -1, delay: 1.5 });
  });

  /* Hero scroll parallax */
  if (heroEl) {
    gsap.to('.doc-img', { yPercent: 8, ease: 'none', scrollTrigger: { trigger: heroEl, start: 'top top', end: 'bottom top', scrub: true } });
    gsap.to('.orb-a', { yPercent: 40, ease: 'none', scrollTrigger: { trigger: heroEl, start: 'top top', end: 'bottom top', scrub: true } });
    gsap.to('.hero-copy, .lp-in > div:first-child', { yPercent: -12, opacity: .3, ease: 'none', scrollTrigger: { trigger: heroEl, start: 'top top', end: 'bottom top', scrub: true } });
    gsap.to('.lp-art', { yPercent: 10, ease: 'none', scrollTrigger: { trigger: heroEl, start: 'top top', end: 'bottom top', scrub: true } });
    if (fine) {
      heroEl.addEventListener('mousemove', function (e) {
        var x = e.clientX / window.innerWidth - 0.5, y = e.clientY / window.innerHeight - 0.5;
        gsap.to('.hero .chip, .lp-art .chip', { x: x * 24, y: y * 18, duration: 1.2, ease: 'power3.out', overwrite: 'auto' });
        gsap.to('.doc-ring, .lp-art .glow', { x: x * -18, y: y * -12, duration: 1.4, ease: 'power3.out' });
      });
    }
  }

  /* Split headings into words */
  document.querySelectorAll('[data-split]').forEach(function (h) {
    var walk = function (node) {
      Array.prototype.slice.call(node.childNodes).forEach(function (n) {
        if (n.nodeType === 3) {
          var frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(function (w) {
            if (!w) return;
            if (/^\s+$/.test(w)) { frag.appendChild(document.createTextNode(w)); return; }
            var o = document.createElement('span'); o.style.cssText = 'display:inline-block;overflow:hidden;vertical-align:top;padding-bottom:.08em;margin-bottom:-.08em';
            var i = document.createElement('span'); i.className = 'w'; i.style.display = 'inline-block'; i.textContent = w;
            o.appendChild(i); frag.appendChild(o);
          });
          n.parentNode.replaceChild(frag, n);
        } else if (n.nodeType === 1) {
          if (n.tagName === 'EM' || n.tagName === 'SPAN') {
            var o2 = document.createElement('span'); o2.style.cssText = 'display:inline-block;overflow:hidden;vertical-align:top;padding-bottom:.08em;margin-bottom:-.08em';
            n.parentNode.insertBefore(o2, n); o2.appendChild(n); n.classList.add('w'); n.style.display = 'inline-block';
          } else walk(n);
        }
      });
    };
    walk(h);
    gsap.from(h.querySelectorAll('.w'), { yPercent: 110, rotate: 3, duration: 1.1, stagger: 0.04, ease: 'power4.out', scrollTrigger: { trigger: h, start: 'top 88%' } });
  });

  /* Generic reveals */
  var variants = {
    up: { y: 50, opacity: 0 },
    left: { x: -60, opacity: 0 },
    right: { x: 60, opacity: 0 },
    scale: { scale: .88, opacity: 0 },
    clip: { clipPath: 'inset(100% 0% 0% 0% round 32px)', opacity: 1 },
    fade: { opacity: 0 }
  };
  gsap.utils.toArray('[data-r]').forEach(function (el) {
    if (el.closest('[data-stagger]')) return;
    var v = variants[el.dataset.r] || variants.up;
    var to = { x: 0, y: 0, scale: 1, opacity: 1, duration: 1.1, ease: ease, delay: parseFloat(el.dataset.d || 0), scrollTrigger: { trigger: el, start: 'top 88%' } };
    if (el.dataset.r === 'clip') { to.clipPath = 'inset(0% 0% 0% 0% round 32px)'; to.duration = 1.4; to.ease = 'expo.out'; }
    gsap.fromTo(el, v, to);
  });
  gsap.utils.toArray('[data-stagger]').forEach(function (g) {
    var kids = g.querySelectorAll('[data-r]');
    var v = variants[kids[0] && kids[0].dataset.r] || variants.up;
    gsap.fromTo(kids, v, { x: 0, y: 0, scale: 1, opacity: 1, duration: 1, ease: ease, stagger: 0.09, scrollTrigger: { trigger: g, start: 'top 85%' } });
  });

  /* Counters */
  gsap.utils.toArray('[data-count]').forEach(function (el) {
    var end = parseFloat(el.dataset.count);
    var dec = (el.dataset.count.split('.')[1] || '').length;
    var o = { v: 0 };
    el.textContent = (0).toFixed(dec);
    gsap.to(o, { v: end, duration: 2.2, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 90%' }, onUpdate: function () { el.textContent = o.v.toFixed(dec); } });
  });

  /* Rating bars */
  gsap.utils.toArray('.bars i').forEach(function (b) { b.style.setProperty('--s', 0); });
  ScrollTrigger.create({ trigger: '.bars', start: 'top 85%', onEnter: function () { gsap.utils.toArray('.bars i').forEach(function (b, i) { setTimeout(function () { b.style.setProperty('--s', 1); }, i * 120); }); } });

  /* Journey path draw */
  gsap.utils.toArray('.journey').forEach(function (j) {
    var p = j.querySelector('svg.path line');
    if (p) gsap.fromTo(p, { attr: { x2: 0 } }, { attr: { x2: 100 }, ease: 'none', scrollTrigger: { trigger: j, start: 'top 75%', end: 'bottom 55%', scrub: 1 } });
    gsap.from(j.querySelectorAll('.dot'), { scale: 0, rotate: -90, duration: .9, stagger: .15, ease: 'back.out(1.7)', scrollTrigger: { trigger: j, start: 'top 80%' } });
  });

  /* Stacked cards shrink */
  var cards = gsap.utils.toArray('.stack-card');
  cards.forEach(function (c, i) {
    if (i === cards.length - 1) return;
    gsap.to(c, { scale: 0.94, opacity: 0.55, ease: 'none', scrollTrigger: { trigger: cards[i + 1], start: 'top 80%', end: 'top 110px', scrub: true } });
  });

  /* Signature cards art parallax */
  gsap.utils.toArray('.sig .art').forEach(function (a) {
    gsap.fromTo(a, { yPercent: 18 }, { yPercent: -6, ease: 'none', scrollTrigger: { trigger: a.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } });
  });

  /* SVG line art draw-in */
  gsap.utils.toArray('svg[data-draw] .dr').forEach(function (p) {
    var len = p.getTotalLength ? p.getTotalLength() : 400;
    gsap.fromTo(p, { strokeDasharray: len, strokeDashoffset: len }, { strokeDashoffset: 0, duration: 2, ease: 'power2.inOut', scrollTrigger: { trigger: p.closest('svg'), start: 'top 85%' } });
  });

  /* Physician visual */
  if (document.querySelector('.phys-visual')) {
    var pv = gsap.timeline({ scrollTrigger: { trigger: '.phys-visual', start: 'top 75%' } });
    pv.from('.phys-orb', { scale: .5, opacity: 0, duration: 1.3, ease: 'expo.out' })
      .from('.phys-img', { yPercent: 12, opacity: 0, duration: 1.2, ease: 'expo.out' }, 0.15)
      .from('.phys-monitor', { x: -40, opacity: 0, duration: .9, ease: 'power4.out' }, 0.5)
      .from('.phys-chip', { scale: .6, opacity: 0, duration: .8, stagger: .12, ease: 'back.out(1.8)' }, 0.65)
      .from('.phys-name', { y: 30, opacity: 0, duration: .8, ease: 'back.out(1.6)' }, 0.8)
      .from('.phys-cross', { scale: 0, rotate: -180, duration: 1, ease: 'back.out(1.7)' }, 0.7);
    gsap.utils.toArray('.phys-chip, .phys-monitor').forEach(function (c, i) { gsap.to(c, { y: i % 2 ? 9 : -9, duration: 3.2 + i * .5, ease: 'sine.inOut', yoyo: true, repeat: -1, delay: 2 }); });
    gsap.to('.phys-orb', { yPercent: -8, ease: 'none', scrollTrigger: { trigger: '.phys', start: 'top bottom', end: 'bottom top', scrub: true } });
    if (fine) {
      var vis = document.querySelector('.phys-visual');
      vis.addEventListener('mousemove', function (e) {
        var r = vis.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
        gsap.to('.phys-chip, .phys-monitor, .phys-cross', { x: x * 22, y: y * 16, duration: 1, ease: 'power3.out', overwrite: 'auto' });
        gsap.to('.phys-orb', { x: x * -14, y: y * -10, duration: 1.2, ease: 'power3.out' });
      });
    }
  }

  /* Big footer word */
  gsap.from('.ftr-big', { yPercent: 40, opacity: 0, duration: 1.4, ease: 'expo.out', scrollTrigger: { trigger: '.ftr-big', start: 'top 98%' } });

  /* Marquee responds to scroll velocity */
  var mq = document.querySelector('.marquee-track');
  if (mq) {
    ScrollTrigger.create({ onUpdate: function (s) { var v = Math.min(Math.abs(s.getVelocity()) / 400, 4); mq.style.animationDuration = Math.max(38 - v * 7, 12) + 's'; } });
  }

  window.addEventListener('load', function () { ScrollTrigger.refresh(); });
})();
