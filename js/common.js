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
    document.querySelectorAll('.flip-switch').forEach(function (btn) {
      btn.setAttribute('aria-checked', theme === 'dark' ? 'true' : 'false');
      btn.title = theme === 'dark' ? 'Switch to day mode' : 'Switch to night mode';
    });
  }

  function initTheme() {
    applyTheme(currentTheme());
    document.querySelectorAll('.flip-switch').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var next = currentTheme() === 'dark' ? 'light' : 'dark';
        setItem('localStorage', THEME_KEY, next);
        // flip the lever right away
        btn.setAttribute('aria-checked', next === 'dark' ? 'true' : 'false');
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
        if (ch === ' ') { tiles[i].textContent = ' '; return; }
        if (frame >= start + i * step) tiles[i].textContent = ch;
        else if (frame >= start - 4) tiles[i].textContent = randChar();
        else tiles[i].textContent = ' ';
      });
      frame++;
      if (frame > last) clearInterval(timer);
    }, frameMs);
    return function () { clearInterval(timer); chars.forEach(function (ch, i) { tiles[i].textContent = ch === ' ' ? ' ' : ch; }); };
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

  function statusLabel(s) { return s === 'flight' ? 'In flight' : s === 'boarding' ? 'Boarding' : 'Landed'; }
  function statusClass(s) { return s === 'flight' ? 'stat-flight' : s === 'boarding' ? 'stat-boarding' : 'stat-landed'; }
  // Pretty /projects/<slug> URLs on Vercel; query-string fallback for local servers.
  var isLocal = /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname) || location.protocol === 'file:';
  function projectUrl(slug) {
    return isLocal ? '/project.html?p=' + encodeURIComponent(slug) : '/projects/' + encodeURIComponent(slug);
  }

  function fillCommon() {
    var S = window.SITE;
    document.querySelectorAll('[data-site="name"]').forEach(function (el) { el.textContent = S.name; });
    document.querySelectorAll('[data-site="year"]').forEach(function (el) { el.textContent = new Date().getFullYear(); });
    document.querySelectorAll('[data-site="email-link"]').forEach(function (el) { el.href = 'mailto:' + S.email; });
    document.querySelectorAll('[data-site="email"]').forEach(function (el) { el.textContent = S.email; });
    document.querySelectorAll('[data-site="github"]').forEach(function (el) { el.href = S.github; });
    document.querySelectorAll('[data-site="linkedin"]').forEach(function (el) { el.href = S.linkedin; });
    document.querySelectorAll('[data-site="resume"]').forEach(function (el) { el.href = S.resume; });
  }

  window.Portfolio = {
    reduceMotion: reduceMotion,
    getItem: getItem, setItem: setItem,
    initTheme: initTheme, initRail: initRail,
    renderFlaps: renderFlaps, flipTo: flipTo, whenVisible: whenVisible,
    esc: esc, statusLabel: statusLabel, statusClass: statusClass, projectUrl: projectUrl,
    fillCommon: fillCommon
  };
})();
