/* Shared behaviour: theme switch + sweep, scroll rail, helpers. */
(function () {
  'use strict';

  var root = document.documentElement;
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var THEME_KEY = 'portfolio-theme';
  var BG = { light: '#EAF3FB', dark: '#0D1B2E' };

  function store(kind) {
    try { return window[kind]; } catch (e) { return null; }
  }
  function getItem(kind, key) {
    var s = store(kind); if (!s) return null;
    try { return s.getItem(key); } catch (e) { return null; }
  }
  function setItem(kind, key, val) {
    var s = store(kind); if (!s) return;
    try { s.setItem(key, val); } catch (e) { /* ignore */ }
  }

  /* ---------- Theme ---------- */
  function currentTheme() { return root.getAttribute('data-theme') === 'dark' ? 'dark' : 'light'; }

  function applyTheme(theme) {
    root.setAttribute('data-theme', theme);
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', BG[theme]);
    document.querySelectorAll('.theme-toggle').forEach(function (btn) {
      btn.setAttribute('data-mode', theme);
      var label = theme === 'dark' ? 'Switch to day mode' : 'Switch to night mode';
      btn.setAttribute('aria-label', label);
      btn.title = label;
    });
  }

  function initTheme() {
    applyTheme(currentTheme());
    document.querySelectorAll('.theme-toggle').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var next = currentTheme() === 'dark' ? 'light' : 'dark';
        setItem('localStorage', THEME_KEY, next);
        // spin the icon over right away; the page colours follow with the sweep
        btn.setAttribute('data-mode', next);
        if (reduceMotion) { applyTheme(next); return; }
        var r = btn.getBoundingClientRect();
        var x = Math.round(r.left + r.width / 2);
        var y = Math.round(r.top + r.height / 2);
        var sweep = document.createElement('div');
        sweep.className = 'sweep';
        sweep.setAttribute('aria-hidden', 'true');
        sweep.style.background = BG[next];
        sweep.style.clipPath = 'circle(0px at ' + x + 'px ' + y + 'px)';
        document.body.appendChild(sweep);
        requestAnimationFrame(function () {
          requestAnimationFrame(function () {
            sweep.style.clipPath = 'circle(150vmax at ' + x + 'px ' + y + 'px)';
          });
        });
        setTimeout(function () { applyTheme(next); }, 620);
        setTimeout(function () { sweep.style.opacity = '0'; }, 680);
        setTimeout(function () { sweep.remove(); }, 1080);
      });
    });
  }

  /* ---------- Scroll rail ---------- */
  function initRail(stops) {
    var rail = document.querySelector('.rail');
    if (!rail) return;
    var fill = rail.querySelector('.rail-fill');
    var plane = rail.querySelector('.rail-plane');
    var stopEls = [];
    stops.forEach(function (s) {
      var target = document.getElementById(s.id);
      if (!target) return;
      var a = document.createElement('a');
      a.className = 'rail-stop';
      a.href = '#' + s.id;
      a.title = s.label;
      a.setAttribute('aria-label', 'Jump to ' + s.label);
      a.appendChild(document.createElement('span'));
      rail.insertBefore(a, plane);
      stopEls.push({ el: a, target: target, at: 0 });
    });
    var lastY = window.scrollY;
    var ticking = false;

    function measure() {
      ticking = false;
      var y = window.scrollY;
      var max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      var p = Math.min(1, Math.max(0, y / max));
      fill.style.height = (p * 100).toFixed(2) + '%';
      plane.style.top = (p * 100).toFixed(2) + '%';
      if (y > lastY) plane.classList.remove('up');
      else if (y < lastY) plane.classList.add('up');
      lastY = y;
      stopEls.forEach(function (s) {
        s.at = Math.min(1, Math.max(0, (s.target.getBoundingClientRect().top + y) / max));
        s.el.style.top = (s.at * 100).toFixed(2) + '%';
        s.el.classList.toggle('passed', p + 0.002 >= s.at);
      });
    }
    function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(measure); } }
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    window.addEventListener('load', measure);
    measure();
    return measure;
  }

  /* ---------- Sky background ---------- */
  var SVGNS = 'http://www.w3.org/2000/svg';
  var PLANE_PATH = 'M12 2c.8 0 1.4.9 1.4 2v5l7.6 4.2v2l-7.6-2.3v4.7l2.3 1.7v1.6L12 20l-3.7 1v-1.6l2.3-1.7v-4.7L3 15.2v-2L10.6 9V4c0-1.1.6-2 1.4-2z';
  var CLOUD_PATH = 'M30 60h110a26 26 0 0 0 0-52 34 34 0 0 0-64-6 28 28 0 0 0-46 22A18 18 0 0 0 30 60z';

  function chartSvg() {
    // A faint pilot's navigation chart: grid, compass rose, dotted routes between airports.
    return '' +
      '<svg class="sky-chart" viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' +
      '<defs><pattern id="skyGrid" width="120" height="120" patternUnits="userSpaceOnUse">' +
      '<path class="gl" d="M120 0V120M0 120H120" fill="none" stroke-width="1"/>' +
      '<path class="gm" d="M116 120h8M120 116v8" stroke-width="1"/></pattern></defs>' +
      '<rect width="1440" height="900" fill="url(#skyGrid)"/>' +
      // routes
      '<path class="gm" d="M240 720 Q 620 380 1080 250" stroke-width="1.2" stroke-dasharray="2 7"/>' +
      '<path class="gm" d="M240 720 Q 760 760 1250 600" stroke-width="1.2" stroke-dasharray="2 7"/>' +
      '<path class="gm" d="M240 720 Q 300 360 520 150" stroke-width="1.2" stroke-dasharray="2 7"/>' +
      '<circle class="gdot" cx="240" cy="720" r="4"/><circle class="gdot" cx="1080" cy="250" r="3"/>' +
      '<circle class="gdot" cx="1250" cy="600" r="3"/><circle class="gdot" cx="520" cy="150" r="3"/>' +
      '<text class="gt" x="252" y="740">LOS</text><text class="gt" x="1092" y="246">LHR</text>' +
      '<text class="gt" x="1262" y="596">DXB</text><text class="gt" x="532" y="146">JFK</text>' +
      // compass rose
      '<g transform="translate(1270 790)">' +
      '<circle class="gm" r="58" stroke-width="1"/><circle class="gm" r="44" stroke-width="1" stroke-dasharray="1 5"/>' +
      '<path class="gm" d="M0-72V72M-72 0H72" stroke-width="1"/>' +
      '<path class="gdot" d="M0-50 7-7 50 0 7 7 0 50-7 7-50 0-7-7Z" opacity="0.8"/>' +
      '<text class="gt" x="-4" y="-78">N</text><text class="gt" x="78" y="4">E</text>' +
      '<text class="gt" x="-4" y="90">S</text><text class="gt" x="-90" y="4">W</text></g>' +
      '</svg>';
  }

  function makeCloud(top, width, dur, delay, opacity) {
    var s = document.createElementNS(SVGNS, 'svg');
    s.setAttribute('class', 'cloud');
    s.setAttribute('viewBox', '0 0 170 64');
    s.setAttribute('width', width);
    s.style.top = top + '%';
    s.style.animationDuration = dur + 's';
    s.style.animationDelay = (-delay) + 's';
    if (opacity) s.style.opacity = opacity;
    var p = document.createElementNS(SVGNS, 'path');
    p.setAttribute('d', CLOUD_PATH);
    s.appendChild(p);
    return s;
  }

  function initSky() {
    if (document.querySelector('.sky')) return;
    var sky = document.createElement('div');
    sky.className = 'sky';
    sky.setAttribute('aria-hidden', 'true');
    sky.innerHTML = chartSvg();

    // Day: drifting clouds (top %, width px, seconds per crossing, start offset, opacity)
    var clouds = document.createElement('div');
    clouds.className = 'clouds';
    [[8, 220, 140, 20, 0.85], [22, 140, 110, 70, 0.7], [38, 260, 170, 120, 0.6],
     [55, 160, 125, 40, 0.65], [70, 300, 190, 150, 0.55], [84, 180, 150, 95, 0.6]]
      .forEach(function (c) { clouds.appendChild(makeCloud(c[0], c[1], c[2], c[3], c[4])); });
    sky.appendChild(clouds);

    // Night: twinkling stars and a moon (fixed seed so the layout is stable)
    var stars = document.createElement('div');
    stars.className = 'stars';
    var seed = 7;
    function rnd() { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; }
    for (var i = 0; i < 90; i++) {
      var st = document.createElement('span');
      st.className = 'star';
      var size = rnd() < 0.15 ? 3 : rnd() < 0.5 ? 2 : 1.5;
      st.style.width = st.style.height = size + 'px';
      st.style.left = (rnd() * 100).toFixed(2) + '%';
      st.style.top = (rnd() * 100).toFixed(2) + '%';
      st.style.animationDelay = (-rnd() * 4).toFixed(2) + 's';
      st.style.animationDuration = (2.4 + rnd() * 3).toFixed(2) + 's';
      stars.appendChild(st);
    }
    stars.insertAdjacentHTML('beforeend',
      '<svg class="sky-moon" viewBox="0 0 56 56"><circle cx="28" cy="28" r="26" fill="#F6EFE3"/>' +
      '<g fill="#D6CCB8"><circle cx="20" cy="22" r="5"/><circle cx="34" cy="34" r="4"/><circle cx="35" cy="17" r="2.5"/><circle cx="18" cy="38" r="2"/></g></svg>');
    sky.appendChild(stars);

    document.body.insertBefore(sky, document.body.firstChild);

    // Passing planes with contrails, every 20–30 s
    if (reduceMotion) return;
    function flyby() {
      if (document.hidden) return;
      var f = document.createElement('div');
      f.className = 'flyby';
      var dur = 16 + Math.random() * 6;
      f.style.top = (8 + Math.random() * 55).toFixed(1) + '%';
      f.style.setProperty('--dur', dur.toFixed(1) + 's');
      f.style.setProperty('--dy', (-40 + Math.random() * 30).toFixed(0) + 'px');
      f.innerHTML = '<span class="trail"></span><svg width="18" height="18" viewBox="0 0 24 24"><path d="' + PLANE_PATH + '"/></svg>';
      sky.appendChild(f);
      setTimeout(function () { f.remove(); }, dur * 1000 + 200);
    }
    setTimeout(flyby, 5000);
    (function loop() { setTimeout(function () { flyby(); loop(); }, 20000 + Math.random() * 10000); })();
  }

  /* ---------- Lagos clock ---------- */
  // Airports the clock rotates through. tz: IANA zone; abbr: fixed label, or a locale to
  // ask Intl for the current abbreviation (handles summer/winter time).
  var AIRPORTS = [
    { code: 'LOS', city: 'Lagos', tz: 'Africa/Lagos', abbr: 'WAT' },
    { code: 'JFK', city: 'New York', tz: 'America/New_York', locale: 'en-US' },
    { code: 'LHR', city: 'London', tz: 'Europe/London', locale: 'en-GB' },
    { code: 'HND', city: 'Tokyo', tz: 'Asia/Tokyo', abbr: 'JST' },
    { code: 'CDG', city: 'Paris', tz: 'Europe/Paris', locale: 'en-GB' },
    { code: 'DXB', city: 'Dubai', tz: 'Asia/Dubai', abbr: 'GST' },
    { code: 'YYZ', city: 'Toronto', tz: 'America/Toronto', locale: 'en-US' }
  ];

  function timeIn(ap, now) {
    var h = '--', m = '--', abbr = ap.abbr || '';
    try {
      var parts = new Intl.DateTimeFormat('en-GB', { timeZone: ap.tz, hour: '2-digit', minute: '2-digit', hour12: false }).formatToParts(now);
      parts.forEach(function (p) { if (p.type === 'hour') h = p.value; if (p.type === 'minute') m = p.value; });
      if (!abbr && ap.locale) {
        var tzp = new Intl.DateTimeFormat(ap.locale, { timeZone: ap.tz, timeZoneName: 'short' }).formatToParts(now)
          .filter(function (p) { return p.type === 'timeZoneName'; })[0];
        abbr = tzp ? tzp.value : '';
      }
    } catch (e) { /* very old browser: leave dashes */ }
    if (h === '24') h = '00';
    return { h: h, m: m, abbr: abbr };
  }

  function initClock() {
    var clocks = document.querySelectorAll('.clock');
    if (!clocks.length) return;
    var idx = 0;
    function render(animate) {
      var ap = AIRPORTS[idx];
      var t = timeIn(ap, new Date());
      clocks.forEach(function (c) {
        var apply = function () {
          c.querySelector('.clock-code').textContent = ap.code;
          c.querySelector('.clock-h').textContent = t.h;
          c.querySelector('.clock-m').textContent = t.m;
          c.querySelector('.clock-tz').textContent = t.abbr;
          c.title = 'Local time in ' + ap.city;
          c.setAttribute('aria-label', 'Local time in ' + ap.city + ': ' + t.h + ':' + t.m);
        };
        if (!animate || reduceMotion) { apply(); return; }
        c.classList.add('clock-out');
        setTimeout(function () { apply(); c.classList.remove('clock-out'); c.classList.add('clock-in'); }, 220);
        setTimeout(function () { c.classList.remove('clock-in'); }, 520);
      });
    }
    render(false);
    setInterval(function () {
      if (document.hidden) { render(false); return; }
      idx = (idx + 1) % AIRPORTS.length;
      render(true);
    }, 10000);
  }

  /* ---------- Helpers ---------- */
  var POOL = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  function randChar() { return POOL[Math.floor(Math.random() * POOL.length)]; }

  function renderFlaps(container, text) {
    container.textContent = '';
    container.setAttribute('aria-label', text);
    text.toUpperCase().split('').forEach(function (ch) {
      var s = document.createElement('span');
      s.className = 'flap';
      s.setAttribute('aria-hidden', 'true');
      s.textContent = ch === ' ' ? ' ' : ch;
      container.appendChild(s);
    });
  }

  /* Scramble tiles then settle left to right. Returns a cancel fn. */
  function flipTo(container, text, opts) {
    opts = opts || {};
    var start = opts.start || 0;      // frames before the first tile settles
    var step = opts.step || 2;        // frames between tiles
    var frameMs = opts.frameMs || 45;
    var chars = text.toUpperCase().split('');
    // Cancel any flip still running on this container (timers slow down in background tabs)
    if (container._flipTimer) { clearInterval(container._flipTimer); container._flipTimer = null; }
    if (container.children.length !== chars.length) renderFlaps(container, text);
    container.setAttribute('aria-label', text);
    var tiles = container.children;
    if (reduceMotion) {
      chars.forEach(function (ch, i) { tiles[i].textContent = ch === ' ' ? ' ' : ch; });
      return function () {};
    }
    var frame = 0;
    var last = start + chars.length * step;
    var timer = setInterval(function () {
      chars.forEach(function (ch, i) {
        if (!tiles[i]) return;
        if (ch === ' ') { tiles[i].textContent = ' '; return; }
        if (frame >= start + i * step) tiles[i].textContent = ch;
        else if (frame >= start - 4) tiles[i].textContent = randChar();
        else tiles[i].textContent = ' ';
      });
      frame++;
      if (frame > last) { clearInterval(timer); container._flipTimer = null; }
    }, frameMs);
    container._flipTimer = timer;
    return function () {
      clearInterval(timer);
      if (container._flipTimer === timer) container._flipTimer = null;
      chars.forEach(function (ch, i) { if (tiles[i]) tiles[i].textContent = ch === ' ' ? ' ' : ch; });
    };
  }

  /* Calls onEnter each time el scrolls into view, onLeave when it fully leaves. */
  function whenVisible(el, onEnter, onLeave, threshold) {
    if (!el) return;
    if (!('IntersectionObserver' in window)) { onEnter(); return; }
    var inView = false;
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting && !inView) { inView = true; onEnter(); }
        else if (!e.isIntersecting && inView) { inView = false; if (onLeave) onLeave(); }
      });
    }, { threshold: threshold == null ? 0.35 : threshold });
    io.observe(el);
  }

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function flyIcon(size) {
    return '<span class="fly" aria-hidden="true"><svg width="' + size + '" height="' + size + '" viewBox="0 0 24 24"><path fill="currentColor" d="' + PLANE_PATH + '"/></svg></span>';
  }

  function statusLabel(s) { return s === 'flight' ? 'In flight' : s === 'boarding' ? 'Boarding' : 'Landed'; }
  function statusClass(s) { return s === 'flight' ? 'stat-flight' : s === 'boarding' ? 'stat-boarding' : 'stat-landed'; }
  // Pretty /projects/<slug> URLs on Vercel; query-string fallback for local servers.
  var isLocal = /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname) || location.protocol === 'file:';
  function projectUrl(slug) {
    return isLocal ? '/project.html?p=' + encodeURIComponent(slug) : '/projects/' + encodeURIComponent(slug);
  }

  function fillCommon() {
    var S = window.SITE;
    initClock();
    document.querySelectorAll('[data-site="name"]').forEach(function (el) { el.textContent = S.name; });
    document.querySelectorAll('[data-site="year"]').forEach(function (el) { el.textContent = new Date().getFullYear(); });
    document.querySelectorAll('[data-site="email-link"]').forEach(function (el) { el.href = 'mailto:' + S.email; });
    document.querySelectorAll('[data-site="email"]').forEach(function (el) { el.textContent = S.email; });
    document.querySelectorAll('[data-site="github"]').forEach(function (el) { el.href = S.github; });
    document.querySelectorAll('[data-site="linkedin"]').forEach(function (el) { el.href = S.linkedin; });
    document.querySelectorAll('[data-site="whatsapp"]').forEach(function (el) {
      el.href = 'https://wa.me/' + S.whatsapp + (S.whatsappText ? '?text=' + encodeURIComponent(S.whatsappText) : '');
    });
    document.querySelectorAll('[data-site="resume"]').forEach(function (el) { el.href = S.resume; });
  }

  window.Portfolio = {
    reduceMotion: reduceMotion,
    getItem: getItem, setItem: setItem,
    initTheme: initTheme, initRail: initRail, initSky: initSky,
    renderFlaps: renderFlaps, flipTo: flipTo, whenVisible: whenVisible,
    esc: esc, flyIcon: flyIcon, statusLabel: statusLabel, statusClass: statusClass, projectUrl: projectUrl,
    fillCommon: fillCommon
  };
})();
