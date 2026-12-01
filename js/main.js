/* Main page: intro, departures board, logbook, gauges, animations, contact form. */
(function () {
  'use strict';
  var S = window.SITE;
  var P = window.Portfolio;
  var root = document.documentElement;

  P.fillCommon();
  P.initTheme();
  P.initSky();

  /* ---------- Build content from data ---------- */
  document.getElementById('statYears').textContent = S.stats.years;
  document.getElementById('statShipped').textContent = S.stats.shipped;

  // Departures board
  var rowsEl = document.getElementById('boardRows');
  var boardItems = S.projects.map(function (p) {
    return { text: p.board || p.name, code: p.code, year: p.year, role: p.role, status: p.status, href: P.projectUrl(p.slug) };
  });
  boardItems.push({ text: 'Your project here', code: 'CU-???', year: '2027', role: 'Let’s talk', status: 'boarding', href: '#contact' });
  var boardRows = boardItems.map(function (it) {
    var a = document.createElement('a');
    a.className = 'board-row';
    a.href = it.href;
    a.innerHTML =
      '<span class="yr">' + P.esc(it.year) + '</span>' +
      '<span class="code">' + P.esc(it.code) + '</span>' +
      '<span class="flaps"></span>' +
      '<span class="role">' + P.esc(it.role) + '</span>' +
      '<span class="stat ' + P.statusClass(it.status) + '">' + P.esc(P.statusLabel(it.status).toUpperCase()) + '</span>';
    rowsEl.appendChild(a);
    var flaps = a.querySelector('.flaps');
    P.renderFlaps(flaps, it.text);
    a.setAttribute('aria-label', it.text + ', ' + it.year + ', ' + it.role + ', ' + P.statusLabel(it.status));
    return { flaps: flaps, text: it.text, statEl: a.querySelector('.stat'), status: P.statusLabel(it.status).toUpperCase() };
  });

  // Logbook
  var legsEl = document.getElementById('legs');
  S.legs.forEach(function (l) {
    var li = document.createElement('li');
    li.className = 'leg';
    li.innerHTML =
      '<div class="leg-rail"><span class="leg-dot' + (l.now ? ' now' : '') + '"></span><span class="leg-line"></span></div>' +
      '<div class="leg-body"><span class="leg-when">' + P.esc(l.when) + ' · ' + P.esc(l.where) + '</span>' +
      '<span class="leg-title">' + P.esc(l.title) + '</span>' +
      '<span class="leg-note">' + P.esc(l.note) + '</span></div>';
    legsEl.appendChild(li);
  });

  // Gauges
  var ARC = 273;
  var gaugesEl = document.getElementById('gauges');
  var gauges = S.skills.map(function (g) {
    var d = document.createElement('div');
    d.className = 'gauge';
    d.innerHTML =
      '<svg width="160" height="160" viewBox="0 0 160 160" role="img" aria-label="' + P.esc(g.name) + ': ' + g.pct + ' percent">' +
      '<circle class="ring" cx="80" cy="80" r="70" fill="none" stroke-width="2"/>' +
      '<circle class="track" cx="80" cy="80" r="58" fill="none" stroke-width="10" stroke-dasharray="273 365" transform="rotate(135 80 80)"/>' +
      '<circle class="arc" cx="80" cy="80" r="58" fill="none" stroke-width="10" stroke-linecap="round" transform="rotate(135 80 80)"/>' +
      '<g class="needle"><path d="M80 80 L80 34" stroke-width="3" stroke-linecap="round"/></g>' +
      '<circle class="hub" cx="80" cy="80" r="7"/>' +
      '<text class="pct" x="80" y="132" text-anchor="middle">' + g.pct + '%</text>' +
      '</svg>' +
      '<div class="gauge-name">' + P.esc(g.name) + '</div>' +
      '<div class="gauge-tools">' + P.esc(g.tools) + '</div>';
    gaugesEl.appendChild(d);
    return { el: d, pct: g.pct };
  });

  // Baggage carousel: one real list plus a hidden copy so the loop is seamless
  var KIND_LABEL = { fe: 'FRONT', be: 'BACK', data: 'DATA', web3: 'WEB3', tools: 'TOOLS' };
  var track = document.getElementById('beltTrack');
  function addBags(hidden) {
    S.stack.forEach(function (t) {
      var li = document.createElement('li');
      li.className = 'bag bag-' + t.k;
      if (hidden) { li.setAttribute('aria-hidden', 'true'); li.classList.add('bag-copy'); }
      li.innerHTML = '<span class="bag-tag">' + KIND_LABEL[t.k] + '</span><span class="bag-name">' + P.esc(t.n) + '</span>';
      track.appendChild(li);
    });
  }
  addBags(false);
  addBags(true);

  /* ---------- Animations ---------- */
  var introActive = root.classList.contains('show-intro');
  var pending = {};

  function whenReady(key, fn) {
    if (introActive) { pending[key] = fn; return; }
    fn();
  }

  // Boarding pass
  var pass = document.getElementById('pass');
  P.whenVisible(pass, function () { whenReady('pass', function () { pass.classList.add('is-on'); }); },
    function () { pass.classList.remove('is-on'); }, 0.35);

  // Route plane
  var trail = document.getElementById('routeTrail');
  var routePlane = document.getElementById('routePlane');
  var routeRaf = null;
  function setRoute(p) {
    var len = trail.getTotalLength();
    var at = Math.min(len * p, len - 0.5);
    var a = trail.getPointAtLength(Math.max(at - 0.5, 0));
    var b = trail.getPointAtLength(at + 0.5);
    var pt = trail.getPointAtLength(len * p);
    var ang = Math.atan2(b.y - a.y, b.x - a.x) * 180 / Math.PI;
    routePlane.setAttribute('transform', 'translate(' + pt.x.toFixed(1) + ' ' + pt.y.toFixed(1) + ') rotate(' + ang.toFixed(1) + ')');
    trail.setAttribute('stroke-dashoffset', Math.round(1000 * (1 - p)));
  }
  function flyRoute() {
    if (routeRaf) cancelAnimationFrame(routeRaf);
    if (P.reduceMotion) { setRoute(1); return; }
    var t0 = performance.now();
    var dur = 2600;
    var ease = function (t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
    (function step(now) {
      var t = Math.min((now - t0) / dur, 1);
      setRoute(ease(t));
      if (t < 1) routeRaf = requestAnimationFrame(step); else routeRaf = null;
    })(t0);
  }
  setRoute(0);
  P.whenVisible(document.getElementById('route'), function () { whenReady('route', flyRoute); },
    function () { if (routeRaf) cancelAnimationFrame(routeRaf); setRoute(0); }, 0.35);

  // Departures flip-board
  var boardCancels = [];
  function flipBoard() {
    boardCancels.forEach(function (c) { c(); });
    boardCancels = boardRows.map(function (r, row) {
      var start = 6 + row * 6;
      var c1 = P.flipTo(r.flaps, r.text, { start: start, step: 2 });
      var statStart = start + r.text.length * 2 + 4;
      r.statEl.textContent = ' ';
      var t = setTimeout(function () { r.statEl.textContent = r.status; }, P.reduceMotion ? 0 : statStart * 45);
      return function () { c1(); clearTimeout(t); r.statEl.textContent = r.status; };
    });
  }
  P.whenVisible(document.getElementById('board'), flipBoard, null, 0.25);

  // Gauges
  function setGauges(on) {
    gauges.forEach(function (g, i) {
      var arc = g.el.querySelector('.arc');
      var needle = g.el.querySelector('.needle');
      var delay = on ? (i * 0.15).toFixed(2) + 's' : '0s';
      arc.style.transitionDelay = delay;
      needle.style.transitionDelay = delay;
      arc.style.strokeDasharray = on ? Math.round(ARC * g.pct / 100) + ' 365' : '0 365';
      needle.style.transform = 'rotate(' + (on ? Math.round(-135 + 270 * g.pct / 100) : -135) + 'deg)';
    });
  }
  if (P.reduceMotion) setGauges(true);
  else P.whenVisible(gaugesEl, function () { setGauges(true); }, function () { setGauges(false); }, 0.35);

  // Cycling cities
  var cityEl = document.getElementById('cityFlaps');
  var cityIdx = 0;
  P.renderFlaps(cityEl, S.cities[0]);
  setInterval(function () {
    if (document.hidden) return; // don't pile up flips in a background tab
    cityIdx = (cityIdx + 1) % S.cities.length;
    P.flipTo(cityEl, S.cities[cityIdx], { start: 4, step: 2 });
  }, 3200);

  // Scroll rail
  var measureRail = P.initRail([
    { id: 'top', label: 'Takeoff' },
    { id: 'departures', label: 'Departures' },
    { id: 'logbook', label: 'Logbook' },
    { id: 'instruments', label: 'Instruments' },
    { id: 'contact', label: 'Contact' }
  ]);

  /* ---------- Intro ---------- */
  var intro = document.getElementById('intro');
  var introTimers = [];
  var introRaf = null;

  function finishIntro() {
    if (!introActive) return;
    introActive = false;
    if (introRaf) cancelAnimationFrame(introRaf);
    introTimers.forEach(clearTimeout);
    P.setItem('sessionStorage', 'portfolio-intro-seen', '1');
    root.classList.remove('intro-lock', 'show-intro');
    intro.hidden = true;
    Object.keys(pending).forEach(function (k) { pending[k](); });
    pending = {};
    if (measureRail) measureRail();
  }

  if (introActive) {
    var fill = document.getElementById('runwayFill');
    var plane = document.getElementById('runwayPlane');
    var statusEl = document.getElementById('introStatus');
    var pctEl = document.getElementById('introPct');
    document.getElementById('introSkip').addEventListener('click', finishIntro);
    var t0 = performance.now();
    var dur = 2200;
    var ease = function (t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; };
    (function step(now) {
      var t = Math.min((now - t0) / dur, 1);
      var p = ease(t);
      var pct = Math.round(p * 100);
      fill.style.width = pct + '%';
      plane.style.left = 'calc(' + pct + '% - 20px)';
      pctEl.textContent = pct + '%';
      statusEl.textContent = p < 0.35 ? 'NOW BOARDING' : p < 0.7 ? 'TAXIING TO RUNWAY' : 'CLEARED FOR TAKEOFF';
      if (t < 1) { introRaf = requestAnimationFrame(step); return; }
      statusEl.textContent = 'WHEELS UP';
      plane.classList.add('takeoff');
      introTimers.push(setTimeout(function () { intro.classList.add('lift'); }, 750));
      introTimers.push(setTimeout(finishIntro, 1700));
    })(t0);
  }

  /* ---------- Contact form (Formspree) ---------- */
  var form = document.getElementById('contactForm');
  var statusMsg = document.getElementById('formStatus');
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    statusMsg.className = 'form-status';
    var data = new FormData(form);
    var name = (data.get('name') || '').trim();
    var email = (data.get('email') || '').trim();
    var message = (data.get('message') || '').trim();
    if (!name || !email || !message) {
      statusMsg.textContent = 'Please fill in all three fields.';
      statusMsg.classList.add('err');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      statusMsg.textContent = 'That email address doesn’t look right.';
      statusMsg.classList.add('err');
      return;
    }
    if (!S.formspreeId || S.formspreeId === 'YOUR_FORM_ID') {
      // Fallback until Formspree is set up: open the visitor's email app.
      var body = encodeURIComponent(message + '\n\n— ' + name + ' (' + email + ')');
      window.location.href = 'mailto:' + S.email + '?subject=' + encodeURIComponent('Portfolio enquiry from ' + name) + '&body=' + body;
      statusMsg.textContent = 'Opening your email app…';
      return;
    }
    var btn = form.querySelector('button[type="submit"]');
    btn.disabled = true;
    statusMsg.textContent = 'Transmitting…';
    fetch('https://formspree.io/f/' + encodeURIComponent(S.formspreeId), {
      method: 'POST', body: data, headers: { Accept: 'application/json' }
    }).then(function (res) {
      if (!res.ok) throw new Error('bad status');
      form.reset();
      statusMsg.textContent = 'Message received. Cleared for landing in your inbox.';
      statusMsg.classList.add('ok');
    }).catch(function () {
      statusMsg.textContent = 'Something went wrong. Email me directly at ' + S.email + '.';
      statusMsg.classList.add('err');
    }).then(function () { btn.disabled = false; });
  });
})();
