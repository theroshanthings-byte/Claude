(function () {
  var WA = '917904279585';

  // Sticky header shadow
  var header = document.querySelector('.header');
  function onScroll() { header.classList.toggle('is-scrolled', window.scrollY > 10); }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Mobile menu
  var burger = document.getElementById('burger');
  var nav = document.getElementById('nav');
  function setMenu(open) {
    nav.classList.toggle('is-open', open);
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    document.body.style.overflow = open ? 'hidden' : '';
  }
  burger.addEventListener('click', function () { setMenu(!nav.classList.contains('is-open')); });
  nav.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });

  // Reveal on scroll
  var items = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    items.forEach(function (el) { io.observe(el); });
  } else {
    items.forEach(function (el) { el.classList.add('is-in'); });
  }

  // Highlight today's hours
  var today = new Date().getDay();
  var row = document.querySelector('.hours tr[data-day="' + today + '"]');
  if (row) row.classList.add('is-today');

  // Year
  var yr = document.getElementById('yr');
  if (yr) yr.textContent = new Date().getFullYear();

  // Prefill service from CTA buttons
  var serviceSel = document.getElementById('f-service');
  document.querySelectorAll('[data-service]').forEach(function (a) {
    a.addEventListener('click', function () {
      var v = a.getAttribute('data-service');
      Array.prototype.forEach.call(serviceSel.options, function (o) { if (o.text === v) serviceSel.value = o.value; });
    });
  });

  // Min date = today
  var dateIn = document.getElementById('f-date');
  if (dateIn) {
    var d = new Date();
    dateIn.min = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }

  // Booking form -> WhatsApp
  var form = document.getElementById('bookForm');
  var F = form.elements;
  var err = document.getElementById('formErr');
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var name = F['name'].value.trim();
    var phone = F['phone'].value.replace(/[^\d+]/g, '');
    var digits = phone.replace(/\D/g, '');
    var ok = name.length > 1 && digits.length >= 10 && digits.length <= 13;
    F['name'].classList.toggle('is-invalid', name.length < 2);
    F['phone'].classList.toggle('is-invalid', !(digits.length >= 10 && digits.length <= 13));
    err.hidden = ok;
    if (!ok) return;

    var dateTxt = F['date'].value
      ? new Date(F['date'].value + 'T00:00:00').toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })
      : 'Any day';
    var lines = [
      'Hello Murugan Clinic, I would like to book an appointment.',
      '',
      'Name: ' + name,
      'Mobile: ' + phone,
      'Need help with: ' + F['service'].value,
      'Preferred date: ' + dateTxt,
      'Preferred time: ' + F['time'].value
    ];
    if (F['diabetic'].checked) lines.push('Note: I have diabetes.');
    window.open('https://wa.me/' + WA + '?text=' + encodeURIComponent(lines.join('\n')), '_blank', 'noopener');
  });
})();
