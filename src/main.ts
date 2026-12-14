/* Main page: intro, departures board, logbook, baggage carousel, animations, contact form. */
import './styles/style.css';
import { SITE } from './data';
import type { ProjectStatus } from './types';
import { logoTile } from './lib/logos';
import { byId, esc, q, reduceMotion, setItem, whenVisible } from './lib/dom';
import { flipTo, renderFlaps } from './lib/flaps';
import { initRail } from './lib/rail';
import { initPage, projectNumber, projectUrl, statusClass, statusLabel } from './lib/site';

initPage();
const root = document.documentElement;

/* ---------- Content from data ---------- */
byId('statYears').textContent = SITE.stats.years;
byId('statShipped').textContent = SITE.stats.shipped;

// Departures board
interface BoardItem {
  text: string;
  code: string;
  year: string;
  role: string;
  status: ProjectStatus;
  href: string;
}
interface BoardRow {
  flaps: HTMLElement;
  text: string;
  statEl: HTMLElement;
  status: string;
}

const boardItems: BoardItem[] = SITE.projects.map((p, i) => ({
  text: p.board ?? p.name,
  code: projectNumber(i),
  year: p.year,
  role: p.role,
  status: p.status,
  href: projectUrl(p.slug),
}));
boardItems.push({
  text: 'Your project here',
  code: projectNumber(SITE.projects.length),
  year: '2027',
  role: 'Let’s talk',
  status: 'boarding',
  href: '#contact',
});

const rowsEl = byId('boardRows');
const boardRows: BoardRow[] = boardItems.map((it) => {
  const a = document.createElement('a');
  a.className = 'board-row';
  a.href = it.href;
  a.innerHTML =
    `<span class="yr">${esc(it.year)}</span>` +
    `<span class="code">${esc(it.code)}</span>` +
    `<span class="flaps"></span>` +
    `<span class="role">${esc(it.role)}</span>` +
    `<span class="stat ${statusClass(it.status)}">${esc(statusLabel(it.status).toUpperCase())}</span>`;
  rowsEl.appendChild(a);
  const flaps = q(a, '.flaps');
  renderFlaps(flaps, it.text);
  a.setAttribute('aria-label', `${it.text}, ${it.year}, ${it.role}, ${statusLabel(it.status)}`);
  return { flaps, text: it.text, statEl: q(a, '.stat'), status: statusLabel(it.status).toUpperCase() };
});

// Logbook
const legsEl = byId('legs');
for (const l of SITE.legs) {
  const li = document.createElement('li');
  li.className = 'leg';
  li.innerHTML =
    `<div class="leg-rail"><span class="leg-dot${l.now ? ' now' : ''}"></span><span class="leg-line"></span></div>` +
    `<div class="leg-body"><span class="leg-when">${esc(l.when)} · ${esc(l.where)}</span>` +
    `<span class="leg-title">${esc(l.title)}</span>` +
    `<span class="leg-note">${esc(l.note)}</span></div>`;
  legsEl.appendChild(li);
}

// Tools carousel: one real list plus a hidden copy so the loop is seamless
const track = byId('beltTrack');
const addBags = (hidden: boolean): void => {
  for (const t of SITE.stack) {
    const li = document.createElement('li');
    li.className = `bag bag-${t.k}`;
    if (hidden) {
      li.setAttribute('aria-hidden', 'true');
      li.classList.add('bag-copy');
    }
    li.innerHTML = `${logoTile(t.logo)}<span class="bag-name">${esc(t.n)}</span>`;
    track.appendChild(li);
  }
};
addBags(false);
addBags(true);

/* ---------- Animations ---------- */
let introActive = root.classList.contains('show-intro');
let pending: Record<string, () => void> = {};

/** Run now, or after the intro if it is still playing. */
const whenReady = (key: string, fn: () => void): void => {
  if (introActive) pending[key] = fn;
  else fn();
};

// Boarding pass
const pass = byId('pass');
whenVisible(
  pass,
  () => whenReady('pass', () => pass.classList.add('is-on')),
  () => pass.classList.remove('is-on'),
  0.35,
);

// Boarding pass back: quick facts, from the site data
byId('passRole').textContent = SITE.role;
const facts: [string, string][] = [
  ['Based', SITE.location],
  ['Status', 'Open to work'],
  ['Now', SITE.legs[0]?.title ?? ''],
  ['Track', `${SITE.stats.years} · ${SITE.stats.shipped} projects shipped`],
];
byId('passFacts').innerHTML = facts
  .filter(([, v]) => v)
  .map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`)
  .join('');

// Flip the pass: click or Enter/Space on the front; click anywhere on the back
// (except its buttons) to turn it over again. A visually hidden button does the same for keyboards.
// The hidden face is made inert so keyboard users only reach the visible side.
const passFront = byId('passFront');
const passBack = byId('passBack');
const setFlipped = (flipped: boolean): void => {
  pass.classList.toggle('flipped', flipped);
  passFront.inert = flipped;
  passBack.inert = !flipped;
  passFront.setAttribute('aria-hidden', String(flipped));
  passBack.setAttribute('aria-hidden', String(!flipped));
  (flipped ? byId('passFlipBack') : passFront).focus({ preventScroll: true });
};
passFront.addEventListener('click', () => setFlipped(true));
passFront.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' || e.key === ' ') {
    e.preventDefault();
    setFlipped(true);
  }
});
byId('passFlipBack').addEventListener('click', () => setFlipped(false));
passBack.addEventListener('click', (e) => {
  if (!(e.target as Element).closest('a, button')) setFlipped(false);
});

// Route plane
const trail = byId('routeTrail') as unknown as SVGPathElement;
const routePlane = byId('routePlane') as unknown as SVGGElement;
let routeRaf: number | null = null;

const setRoute = (p: number): void => {
  const len = trail.getTotalLength();
  const at = Math.min(len * p, len - 0.5);
  const a = trail.getPointAtLength(Math.max(at - 0.5, 0));
  const b = trail.getPointAtLength(at + 0.5);
  const pt = trail.getPointAtLength(len * p);
  const ang = (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI;
  routePlane.setAttribute('transform', `translate(${pt.x.toFixed(1)} ${pt.y.toFixed(1)}) rotate(${ang.toFixed(1)})`);
  trail.setAttribute('stroke-dashoffset', String(Math.round(1000 * (1 - p))));
};

const flyRoute = (): void => {
  if (routeRaf !== null) cancelAnimationFrame(routeRaf);
  if (reduceMotion) {
    setRoute(1);
    return;
  }
  const t0 = performance.now();
  const dur = 2600;
  const ease = (t: number): number => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const step = (now: number): void => {
    const t = Math.min((now - t0) / dur, 1);
    setRoute(ease(t));
    routeRaf = t < 1 ? requestAnimationFrame(step) : null;
  };
  step(t0);
};

setRoute(0);
whenVisible(
  document.getElementById('route'),
  () => whenReady('route', flyRoute),
  () => {
    if (routeRaf !== null) cancelAnimationFrame(routeRaf);
    setRoute(0);
  },
  0.35,
);

// Departures flip-board
let boardCancels: (() => void)[] = [];
const flipBoard = (): void => {
  boardCancels.forEach((c) => c());
  boardCancels = boardRows.map((r, row) => {
    const start = 6 + row * 6;
    const cancelFlip = flipTo(r.flaps, r.text, { start, step: 2 });
    const statStart = start + r.text.length * 2 + 4;
    r.statEl.textContent = ' ';
    const t = setTimeout(() => (r.statEl.textContent = r.status), reduceMotion ? 0 : statStart * 45);
    return () => {
      cancelFlip();
      clearTimeout(t);
      r.statEl.textContent = r.status;
    };
  });
};
whenVisible(document.getElementById('board'), flipBoard, undefined, 0.25);

// Cycling cities
const cityEl = byId('cityFlaps');
let cityIdx = 0;
renderFlaps(cityEl, SITE.cities[0] ?? '');
setInterval(() => {
  if (document.hidden) return; // don't pile up flips in a background tab
  cityIdx = (cityIdx + 1) % SITE.cities.length;
  flipTo(cityEl, SITE.cities[cityIdx] ?? '', { start: 4, step: 2 });
}, 3200);

// Scroll rail
const measureRail = initRail([
  { id: 'top', label: 'Top' },
  { id: 'departures', label: 'Projects' },
  { id: 'logbook', label: 'Experience' },
  { id: 'instruments', label: 'Skills' },
  { id: 'contact', label: 'Contact' },
]);

/* ---------- Intro: boarding + takeoff ---------- */
const intro = byId('intro');
const introTimers: number[] = [];
let introRaf: number | null = null;

const finishIntro = (): void => {
  if (!introActive) return;
  introActive = false;
  if (introRaf !== null) cancelAnimationFrame(introRaf);
  introTimers.forEach((t) => clearTimeout(t));
  setItem('sessionStorage', 'portfolio-intro-seen', '1');
  root.classList.remove('intro-lock', 'show-intro');
  intro.hidden = true;
  Object.values(pending).forEach((fn) => fn());
  pending = {};
  measureRail?.();
};

if (introActive) {
  const fill = byId('runwayFill');
  const plane = byId('runwayPlane');
  const statusEl = byId('introStatus');
  const pctEl = byId('introPct');
  byId('introSkip').addEventListener('click', finishIntro);
  const t0 = performance.now();
  const dur = 2200;
  const ease = (t: number): number => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
  const step = (now: number): void => {
    const t = Math.min((now - t0) / dur, 1);
    const p = ease(t);
    const pct = Math.round(p * 100);
    fill.style.width = `${pct}%`;
    plane.style.left = `calc(${pct}% - 20px)`;
    pctEl.textContent = `${pct}%`;
    statusEl.textContent = p < 0.35 ? 'NOW BOARDING' : p < 0.7 ? 'TAXIING TO RUNWAY' : 'CLEARED FOR TAKEOFF';
    if (t < 1) {
      introRaf = requestAnimationFrame(step);
      return;
    }
    statusEl.textContent = 'WHEELS UP';
    plane.classList.add('takeoff');
    introTimers.push(window.setTimeout(() => intro.classList.add('lift'), 750));
    introTimers.push(window.setTimeout(finishIntro, 1700));
  };
  step(t0);
}

/* ---------- Contact form (Formspree, with a mailto fallback) ---------- */
const form = byId<HTMLFormElement>('contactForm');
const statusMsg = byId('formStatus');

const fail = (msg: string): void => {
  statusMsg.textContent = msg;
  statusMsg.classList.add('err');
};

form.addEventListener('submit', (e) => {
  e.preventDefault();
  statusMsg.className = 'form-status';
  const data = new FormData(form);
  const field = (k: string): string => String(data.get(k) ?? '').trim();
  const name = field('name');
  const email = field('email');
  const message = field('message');

  if (!name || !email || !message) return fail('Please fill in all three fields.');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return fail('That email address doesn’t look right.');

  if (!SITE.formspreeId || SITE.formspreeId === 'YOUR_FORM_ID') {
    // Until Formspree is set up: open the visitor's email app instead.
    const subject = encodeURIComponent(`Portfolio enquiry from ${name}`);
    const body = encodeURIComponent(`${message}\n\n— ${name} (${email})`);
    window.location.href = `mailto:${SITE.email}?subject=${subject}&body=${body}`;
    statusMsg.textContent = 'Opening your email app…';
    return;
  }

  const btn = q<HTMLButtonElement>(form, 'button[type="submit"]');
  btn.disabled = true;
  statusMsg.textContent = 'Sending…';
  fetch(`https://formspree.io/f/${encodeURIComponent(SITE.formspreeId)}`, {
    method: 'POST',
    body: data,
    headers: { Accept: 'application/json' },
  })
    .then((res) => {
      if (!res.ok) throw new Error(`Formspree responded ${res.status}`);
      form.reset();
      statusMsg.textContent = 'Thanks! Your message has been sent.';
      statusMsg.classList.add('ok');
    })
    .catch(() => fail(`Something went wrong. Email me directly at ${SITE.email}.`))
    .finally(() => {
      btn.disabled = false;
    });
});
