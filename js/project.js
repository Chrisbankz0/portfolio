/* Project detail page, rendered from SITE.projects using ?p=<slug> or /projects/<slug>. */
(function () {
  'use strict';
  var S = window.SITE;
  var P = window.Portfolio;
  var esc = P.esc;

  P.fillCommon();
  P.initTheme();
  P.initSky();

  function getSlug() {
    var q = new URLSearchParams(window.location.search).get('p');
    if (q) return q;
    var m = window.location.pathname.match(/\/projects\/([^\/?#]+)/);
    return m ? decodeURIComponent(m[1]).replace(/\.html$/, '') : '';
  }

  var slug = getSlug();
  var idx = S.projects.findIndex(function (p) { return p.slug === slug; });
  var mount = document.getElementById('project');

  if (idx < 0) {
    document.title = 'Flight not found — Christopher Umechukwu';
    mount.innerHTML =
      '<section class="wrap not-found"><span class="eyebrow">Error 404 · Lost in the clouds</span>' +
      '<h1 class="h2">This flight isn’t on the board.</h1>' +
      '<a class="btn btn-primary" href="/#departures">Back to departures</a></section>';
    return;
  }

  var p = S.projects[idx];
  var next = S.projects[(idx + 1) % S.projects.length];
  document.title = p.name + ' — Christopher Umechukwu';
  var desc = document.querySelector('meta[name="description"]');
  if (desc) desc.setAttribute('content', p.summary);

  var arrow = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17 17 7M8 7h9v9"/></svg>';
  var codeIcon = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m16 18 6-6-6-6M8 6l-6 6 6 6"/></svg>';
  var btns = '';
  if (p.live) btns += '<a class="btn btn-primary" href="' + esc(p.live) + '" target="_blank" rel="noopener">Visit live project ' + arrow + '</a>';
  if (p.repo) btns += '<a class="btn btn-ghost" href="' + esc(p.repo) + '" target="_blank" rel="noopener">' + codeIcon + ' View the code</a>';
  if (!p.live && !p.repo) btns += '<span class="mono" style="font-size:13px;letter-spacing:.12em;color:var(--muted)">' + (p.status === 'flight' ? 'IN DEVELOPMENT · LINK COMING SOON' : 'PRIVATE REPOSITORY · DEMO ON REQUEST') + '</span>';

  var shot = '';
  if (!p.shot) {
    shot = '';
  } else if (p.shot.type === 'image') {
    shot = '<figure class="shot"><div class="shot-bar"><i></i><i></i><i></i><span>' + esc(p.shot.url) + '</span></div>' +
      '<img src="/' + esc(p.shot.src.replace(/^\//, '')) + '" alt="Screenshot of ' + esc(p.name) + '" loading="lazy" width="1440" height="900">' +
      '<figcaption>' + esc(p.shot.caption) + '</figcaption></figure>';
  } else {
    // code is authored in data.js (trusted, pre-escaped markup)
    shot = '<figure class="shot"><div class="shot-bar"><i></i><i></i><i></i><span>' + esc(p.shot.url) + '</span></div>' +
      '<pre class="shot-code"><code>' + p.shot.code + '</code></pre>' +
      '<figcaption>' + esc(p.shot.caption) + '</figcaption></figure>';
  }

  var stages = p.stages.map(function (s, i) {
    var list = s.list ? '<ul>' + s.list.map(function (li) { return '<li>' + esc(li) + '</li>'; }).join('') + '</ul>' : '';
    return '<li class="stage"><div class="stage-head"><span class="stage-num">0' + (i + 1) + '</span>' +
      '<span class="stage-phase">' + esc(s.phase) + '</span><span class="stage-title">' + esc(s.title) + '</span></div>' +
      '<div class="stage-body"><p>' + esc(s.body) + '</p>' + list + '</div></li>';
  }).join('');

  var facts = p.facts.map(function (f) {
    return '<div class="fact"><span class="k">' + esc(f.k) + '</span><span class="v">' + esc(f.v) + '</span><span class="d">' + esc(f.d) + '</span></div>';
  }).join('');

  mount.innerHTML =
    '<section id="flight-top" class="wrap p-hero">' +
      '<div class="p-meta"><span>Flight ' + esc(p.code) + '</span><span aria-hidden="true">·</span><span>' + esc(p.year) + '</span><span aria-hidden="true">·</span>' +
      '<span class="stat ' + P.statusClass(p.status) + '">' + esc(P.statusLabel(p.status)) + '</span></div>' +
      '<h1 class="p-title"><span class="flaps lg" id="titleFlaps"></span></h1>' +
      '<p class="p-summary">' + esc(p.summary) + '</p>' +
      '<div class="ticket">' +
        '<div class="ticket-route"><div><div class="k">ORIGIN</div><div class="v">' + esc(p.route[0]) + '</div></div>' +
          '<svg viewBox="0 0 160 40" width="160" height="40" aria-hidden="true"><path class="dash-anim" d="M4 30 Q 80 -6 156 30" fill="none" stroke="var(--dash)" stroke-width="2"/>' +
          '<g transform="translate(80 12)"><path fill="var(--accent)" transform="translate(-11 -11) rotate(90 11 11)" d="M11 1c.7 0 1.2.8 1.2 1.8v4.5l7 3.8v1.8l-7-2.1v4.3l2.1 1.6v1.5L11 17.3l-3.3.9v-1.5l2.1-1.6v-4.3l-7 2.1v-1.8l7-3.8V2.8C9.8 1.8 10.3 1 11 1z"/></g></svg>' +
          '<div style="text-align:right"><div class="k">DESTINATION</div><div class="v">' + esc(p.route[1]) + '</div></div></div>' +
        '<div class="ticket-fields">' +
          '<div><div class="k">CREW ROLE</div><div class="v">' + esc(p.role) + '</div></div>' +
          '<div><div class="k">FLIGHT TIME</div><div class="v">' + esc(p.fields.time) + '</div></div>' +
          '<div><div class="k">CREW</div><div class="v">' + esc(p.fields.crew) + '</div></div>' +
          '<div><div class="k">AIRCRAFT</div><div class="v">' + esc(p.fields.stack) + '</div></div>' +
        '</div>' +
      '</div>' +
      '<div class="btn-row">' + btns + '</div>' +
    '</section>' +
    (shot ? '<section class="wrap">' + shot + '</section>' : '') +
    '<section id="overview" class="wrap section" style="padding-top:112px">' +
      '<div class="section-head"><span class="eyebrow">Case study</span><h2 class="h2">Flight plan</h2></div>' +
      '<ol class="stages">' + stages + '</ol>' +
    '</section>' +
    '<section id="results" class="wrap section" style="padding-top:72px">' +
      '<div class="section-head"><span class="eyebrow">At a glance</span><h2 class="h2">Flight data</h2></div>' +
      '<div class="facts">' + facts + '</div>' +
    '</section>' +
    '<section id="next" class="wrap section" style="padding-top:72px;padding-bottom:96px">' +
      '<a class="next-card" href="' + P.projectUrl(next.slug) + '"><div><div class="k">Next departure · ' + esc(next.code) + '</div><div class="v">' + esc(next.name) + '</div></div>' +
      '<span class="next-arrow"><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></span></a>' +
    '</section>';

  var titleFlaps = document.getElementById('titleFlaps');
  P.renderFlaps(titleFlaps, p.name);
  P.flipTo(titleFlaps, p.name, { start: 4, step: 2 });

  // Hide a screenshot that failed to load instead of showing a broken image
  var img = mount.querySelector('.shot img');
  if (img) img.addEventListener('error', function () { img.closest('section').hidden = true; });

  P.initRail([
    { id: 'flight-top', label: 'Takeoff' },
    { id: 'overview', label: 'Flight plan' },
    { id: 'results', label: 'Flight data' },
    { id: 'next', label: 'Next departure' }
  ]);
})();
