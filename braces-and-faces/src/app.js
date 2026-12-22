/* Braces & Faces – interactions. No libraries. */
(function () {
  var WA = document.documentElement.getAttribute('data-wa');
  function wa(msg) { return 'https://wa.me/' + WA + '?text=' + encodeURIComponent(msg); }

  // Reveal on scroll
  var els = document.querySelectorAll('.rv');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    els.forEach(function (el) { io.observe(el); });
  } else { els.forEach(function (el) { el.classList.add('in'); }); }

  // Progress bar fallback (browsers without scroll timelines)
  var bar = document.querySelector('.progress');
  if (bar && !(window.CSS && CSS.supports && CSS.supports('animation-timeline: scroll()'))) {
    var onScroll = function () {
      var h = document.documentElement.scrollHeight - innerHeight;
      bar.style.transform = 'scaleX(' + (h > 0 ? scrollY / h : 0) + ')';
    };
    addEventListener('scroll', onScroll, { passive: true }); onScroll();
  }

  // Smile goal finder (home)
  var goal = document.getElementById('goal');
  if (goal) {
    var D = {
      align: ['Aligners or Braces', 'Invisalign aligners, or metal or ceramic braces. Dr. Gowtham tells you which suits you after a check-up.', 'clear-aligners.html', 'Hi, I want to straighten my teeth. Am I a candidate for clear aligners?'],
      missing: ['Dental Implants', 'Fixed teeth that look, feel and chew like your own. No slipping dentures.', 'dental-implants.html', 'Hi, I have missing teeth and want to know about implants.'],
      makeover: ['Full Mouth Rehabilitation', 'One planned journey that restores bite, comfort and looks together.', 'full-mouth-rehabilitation.html', 'Hi, I need a full mouth treatment plan.'],
      care: ['General & Family Care', 'Check-ups and cleaning. Message us and we will guide you to the right care.', '#visit', 'Hi, I need a dental check-up. When can I come in?']
    };
    var bs = goal.querySelectorAll('[data-goal]');
    var set = function (k) {
      bs.forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.goal === k ? 'true' : 'false'); });
      document.getElementById('rec-title').textContent = D[k][0];
      document.getElementById('rec-text').textContent = D[k][1];
      document.getElementById('rec-page').href = D[k][2];
      document.getElementById('rec-wa').href = wa(D[k][3]);
    };
    bs.forEach(function (b) { b.addEventListener('click', function () { set(b.dataset.goal); }); });
    set('align');
  }

  // Before / after slider
  document.querySelectorAll('[data-ba]').forEach(function (wrap) {
    var r = wrap.querySelector('input'), before = wrap.querySelector('.before'), h = wrap.querySelector('.handle');
    var upd = function () { before.style.clipPath = 'inset(0 ' + (100 - r.value) + '% 0 0)'; h.style.left = r.value + '%'; };
    r.addEventListener('input', upd); upd();
  });

  // Aligner quiz
  var quiz = document.getElementById('quiz');
  if (quiz) {
    var Q = ['Are your teeth crowded, gapped or crooked?', 'Are you 13 years or older?', 'Can you wear trays about 22 hours a day?'];
    var A = [null, null, null];
    var out = function () {
      var t = 'Answer all three', x = 'to see your result.';
      if (A.every(function (a) { return a !== null; })) {
        if (A[0] && A[1] && A[2]) { t = 'Great fit.'; x = 'You sound like a strong aligner candidate. Book a scan to confirm.'; }
        else if (!A[1]) { t = 'Let us check.'; x = 'Teens and kids may need a different plan. Dr. Gowtham will advise.'; }
        else { t = 'Possibly.'; x = 'A short consult will tell you if aligners or braces suit you better.'; }
      }
      document.getElementById('quiz-t').textContent = t;
      document.getElementById('quiz-x').textContent = ' ' + x;
      var yn = function (a) { return a === null ? '-' : (a ? 'Yes' : 'No'); };
      document.getElementById('quiz-wa').href = wa('Hi, I took the aligner check on your website.\n' + Q.map(function (q, i) { return q + ' ' + yn(A[i]); }).join('\n') + '\nCan I book a consultation?');
    };
    quiz.querySelectorAll('[data-q]').forEach(function (b) {
      b.addEventListener('click', function () {
        var i = +b.dataset.q; A[i] = b.dataset.v === '1';
        quiz.querySelectorAll('[data-q="' + i + '"]').forEach(function (o) { o.setAttribute('aria-pressed', o === b ? 'true' : 'false'); });
        out();
      });
    });
    out();
  }

  // Implant planner
  var plan = document.getElementById('planner');
  if (plan) {
    var P = {
      one: ['1 tooth', 'Single implant + crown', 'Replaces one tooth without touching the teeth beside it.'],
      few: ['2–3 teeth', 'Implant bridge', 'Two implants can hold a bridge of three teeth. Fewer implants, lower cost.'],
      many: ['4+ teeth', 'Multiple implants', 'A planned set of implants restores a full side of your bite.'],
      all: ['All teeth / loose denture', 'Full-arch fixed teeth', 'A fixed set of teeth on implants. No more removing teeth at night.']
    };
    var pb = plan.querySelectorAll('[data-plan]');
    var ps = function (k) {
      pb.forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.plan === k ? 'true' : 'false'); });
      document.getElementById('plan-t').textContent = P[k][1];
      document.getElementById('plan-x').textContent = P[k][2];
      document.getElementById('plan-wa').href = wa('Hi, I used the implant planner on your website. Missing: ' + P[k][0] + '. Suggested: ' + P[k][1] + '. Can I book a consultation?');
    };
    pb.forEach(function (b) { b.addEventListener('click', function () { ps(b.dataset.plan); }); });
    ps('one');
  }

  // Full mouth self-check
  var sc = document.getElementById('selfcheck');
  if (sc) {
    var ts = sc.querySelectorAll('.tick');
    var calc = function () {
      var on = [], n = 0;
      ts.forEach(function (t) { if (t.getAttribute('aria-pressed') === 'true') { n++; on.push(t.lastChild.textContent.trim()); } });
      document.getElementById('sc-n').textContent = n;
      document.getElementById('sc-v').textContent = n >= 3 ? 'A full mouth plan is likely the right path. Let Dr. Gowtham map it out.' : n === 0 ? 'Tick anything that applies to you.' : 'A focused treatment may be enough. A consultation will confirm.';
      document.getElementById('sc-wa').href = wa('Hi, I did the full mouth self-check on your website (' + n + '/6): ' + on.join(', ') + '. Can I book a consultation?');
    };
    ts.forEach(function (t) { t.addEventListener('click', function () { t.setAttribute('aria-pressed', t.getAttribute('aria-pressed') === 'true' ? 'false' : 'true'); calc(); }); });
    calc();
  }
})();
