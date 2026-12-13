/* Project detail page, rendered from SITE.projects using ?p=<slug> or /projects/<slug>. */
import './styles/style.css';
import { SITE } from './data';
import type { Project } from './types';
import { byId, esc } from './lib/dom';
import { flipTo, renderFlaps } from './lib/flaps';
import { flyIcon } from './lib/icons';
import { initRail } from './lib/rail';
import { initPage, projectNumber, projectUrl, statusClass, statusLabel } from './lib/site';

initPage();

function getSlug(): string {
  const fromQuery = new URLSearchParams(window.location.search).get('p');
  if (fromQuery) return fromQuery;
  const m = window.location.pathname.match(/\/projects\/([^/?#]+)/);
  return m?.[1] ? decodeURIComponent(m[1]).replace(/\.html$/, '') : '';
}

function renderNotFound(mount: HTMLElement): void {
  document.title = 'Page not found — Christopher Umechukwu';
  mount.innerHTML =
    '<section class="wrap not-found"><span class="eyebrow">Error 404 · Page not found</span>' +
    '<h1 class="h2">This project doesn’t exist.</h1>' +
    `<a class="btn btn-primary" href="/#departures">See all projects ${flyIcon(18)}</a></section>`;
}

function renderProject(mount: HTMLElement, p: Project, next: Project, index: number): void {
  document.title = `${p.name} — Christopher Umechukwu`;
  document.querySelector('meta[name="description"]')?.setAttribute('content', p.summary);

  // Project source code is intentionally never linked or shown.
  const btns = p.live
    ? `<a class="btn btn-primary" href="${esc(p.live)}" target="_blank" rel="noopener">Visit live project ${flyIcon(18)}</a>`
    : `<a class="btn btn-ghost" href="/#contact">${p.status === 'flight' ? 'Ask about early access' : 'Request a demo'}${flyIcon(18)}</a>`;

  const shot = p.shot
    ? `<section class="wrap"><figure class="shot"><div class="shot-bar"><i></i><i></i><i></i><span>${esc(p.shot.url)}</span></div>` +
      `<img src="/${esc(p.shot.src.replace(/^\//, ''))}" alt="Screenshot of ${esc(p.name)}" loading="lazy" width="1440" height="900">` +
      `<figcaption>${esc(p.shot.caption)}</figcaption></figure></section>`
    : '';

  const stages = p.stages
    .map((s, i) => {
      const list = s.list ? `<ul>${s.list.map((li) => `<li>${esc(li)}</li>`).join('')}</ul>` : '';
      return (
        `<li class="stage"><div class="stage-head"><span class="stage-num">0${i + 1}</span>` +
        `<span class="stage-phase">${esc(s.phase)}</span><span class="stage-title">${esc(s.title)}</span></div>` +
        `<div class="stage-body"><p>${esc(s.body)}</p>${list}</div></li>`
      );
    })
    .join('');

  const facts = p.facts
    .map((f) => `<div class="fact"><span class="k">${esc(f.k)}</span><span class="v">${esc(f.v)}</span><span class="d">${esc(f.d)}</span></div>`)
    .join('');

  const [origin, destination] = p.route;

  mount.innerHTML =
    `<section id="flight-top" class="wrap p-hero">` +
    `<div class="p-meta"><span>Project ${projectNumber(index)}</span><span aria-hidden="true">·</span><span>${esc(p.year)}</span><span aria-hidden="true">·</span>` +
    `<span class="stat ${statusClass(p.status)}">${esc(statusLabel(p.status))}</span></div>` +
    `<h1 class="p-title"><span class="flaps lg" id="titleFlaps"></span></h1>` +
    `<p class="p-summary">${esc(p.summary)}</p>` +
    `<div class="ticket">` +
    `<div class="ticket-route"><div><div class="k">THE PROBLEM</div><div class="v">${esc(origin)}</div></div>` +
    `<svg viewBox="0 0 160 40" width="160" height="40" aria-hidden="true"><path class="dash-anim" d="M4 30 Q 80 -6 156 30" fill="none" stroke="var(--dash)" stroke-width="2"/>` +
    `<g transform="translate(80 12)"><path fill="var(--accent)" transform="translate(-11 -11) rotate(90 11 11)" d="M11 1c.7 0 1.2.8 1.2 1.8v4.5l7 3.8v1.8l-7-2.1v4.3l2.1 1.6v1.5L11 17.3l-3.3.9v-1.5l2.1-1.6v-4.3l-7 2.1v-1.8l7-3.8V2.8C9.8 1.8 10.3 1 11 1z"/></g></svg>` +
    `<div style="text-align:right"><div class="k">THE RESULT</div><div class="v">${esc(destination)}</div></div></div>` +
    `<div class="ticket-fields">` +
    `<div><div class="k">ROLE</div><div class="v">${esc(p.role)}</div></div>` +
    `<div><div class="k">TIMELINE</div><div class="v">${esc(p.fields.time)}</div></div>` +
    `<div><div class="k">TEAM</div><div class="v">${esc(p.fields.crew)}</div></div>` +
    `<div><div class="k">TECH STACK</div><div class="v">${esc(p.fields.stack)}</div></div>` +
    `</div></div>` +
    `<div class="btn-row">${btns}</div>` +
    `</section>` +
    shot +
    `<section id="overview" class="wrap section" style="padding-top:112px">` +
    `<div class="section-head"><span class="eyebrow">Case study</span><h2 class="h2">How I built it</h2></div>` +
    `<ol class="stages">${stages}</ol></section>` +
    `<section id="results" class="wrap section" style="padding-top:72px">` +
    `<div class="section-head"><span class="eyebrow">At a glance</span><h2 class="h2">Key facts</h2></div>` +
    `<div class="facts">${facts}</div></section>` +
    `<section id="next" class="wrap section" style="padding-top:72px;padding-bottom:96px">` +
    `<a class="next-card" href="${projectUrl(next.slug)}"><div><div class="k">Next project</div><div class="v">${esc(next.name)}</div></div>` +
    `<span class="next-arrow">${flyIcon(26)}</span></a></section>`;

  const titleFlaps = byId('titleFlaps');
  renderFlaps(titleFlaps, p.name);
  flipTo(titleFlaps, p.name, { start: 4, step: 2 });

  // Hide a screenshot that fails to load instead of showing a broken image.
  const img = mount.querySelector<HTMLImageElement>('.shot img');
  img?.addEventListener('error', () => {
    const section = img.closest('section');
    if (section) section.hidden = true;
  });

  initRail([
    { id: 'flight-top', label: 'Top' },
    { id: 'overview', label: 'How I built it' },
    { id: 'results', label: 'Key facts' },
    { id: 'next', label: 'Next project' },
  ]);
}

const mount = byId('project');
const slug = getSlug();
const idx = SITE.projects.findIndex((p) => p.slug === slug);
const project = SITE.projects[idx];
const next = SITE.projects[(idx + 1) % SITE.projects.length];

if (idx < 0 || !project || !next) renderNotFound(mount);
else renderProject(mount, project, next, idx);
