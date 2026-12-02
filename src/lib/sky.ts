/* Sky background: navigation chart, drifting clouds (day), stars and moon (night), passing planes. */
import { reduceMotion } from './dom';
import { CLOUD_PATH, PLANE_PATH } from './icons';

const SVGNS = 'http://www.w3.org/2000/svg';

/** A faint pilot's navigation chart: grid, compass rose, dotted routes between airports. */
const CHART_SVG = `
<svg class="sky-chart" viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
  <defs><pattern id="skyGrid" width="120" height="120" patternUnits="userSpaceOnUse">
    <path class="gl" d="M120 0V120M0 120H120" fill="none" stroke-width="1"/>
    <path class="gm" d="M116 120h8M120 116v8" stroke-width="1"/></pattern></defs>
  <rect width="1440" height="900" fill="url(#skyGrid)"/>
  <path class="gm" d="M240 720 Q 620 380 1080 250" stroke-width="1.2" stroke-dasharray="2 7"/>
  <path class="gm" d="M240 720 Q 760 760 1250 600" stroke-width="1.2" stroke-dasharray="2 7"/>
  <path class="gm" d="M240 720 Q 300 360 520 150" stroke-width="1.2" stroke-dasharray="2 7"/>
  <circle class="gdot" cx="240" cy="720" r="4"/><circle class="gdot" cx="1080" cy="250" r="3"/>
  <circle class="gdot" cx="1250" cy="600" r="3"/><circle class="gdot" cx="520" cy="150" r="3"/>
  <text class="gt" x="252" y="740">LOS</text><text class="gt" x="1092" y="246">LHR</text>
  <text class="gt" x="1262" y="596">DXB</text><text class="gt" x="532" y="146">JFK</text>
  <g transform="translate(1270 790)">
    <circle class="gm" r="58" stroke-width="1"/><circle class="gm" r="44" stroke-width="1" stroke-dasharray="1 5"/>
    <path class="gm" d="M0-72V72M-72 0H72" stroke-width="1"/>
    <path class="gdot" d="M0-50 7-7 50 0 7 7 0 50-7 7-50 0-7-7Z" opacity="0.8"/>
    <text class="gt" x="-4" y="-78">N</text><text class="gt" x="78" y="4">E</text>
    <text class="gt" x="-4" y="90">S</text><text class="gt" x="-90" y="4">W</text></g>
</svg>`;

const MOON_SVG = `<svg class="sky-moon" viewBox="0 0 56 56"><circle cx="28" cy="28" r="26" fill="#F6EFE3"/>
<g fill="#D6CCB8"><circle cx="20" cy="22" r="5"/><circle cx="34" cy="34" r="4"/><circle cx="35" cy="17" r="2.5"/><circle cx="18" cy="38" r="2"/></g></svg>`;

/** [top %, width px, seconds per crossing, start offset s, opacity] */
type CloudSpec = [number, number, number, number, number];
const CLOUDS: CloudSpec[] = [
  [8, 220, 140, 20, 0.85],
  [22, 140, 110, 70, 0.7],
  [38, 260, 170, 120, 0.6],
  [55, 160, 125, 40, 0.65],
  [70, 300, 190, 150, 0.55],
  [84, 180, 150, 95, 0.6],
];

function makeCloud([top, width, dur, delay, opacity]: CloudSpec): SVGSVGElement {
  const s = document.createElementNS(SVGNS, 'svg');
  s.setAttribute('class', 'cloud');
  s.setAttribute('viewBox', '0 0 170 64');
  s.setAttribute('width', String(width));
  s.style.top = `${top}%`;
  s.style.animationDuration = `${dur}s`;
  s.style.animationDelay = `${-delay}s`;
  s.style.opacity = String(opacity);
  const p = document.createElementNS(SVGNS, 'path');
  p.setAttribute('d', CLOUD_PATH);
  s.appendChild(p);
  return s;
}

export function initSky(): void {
  if (document.querySelector('.sky')) return;
  const sky = document.createElement('div');
  sky.className = 'sky';
  sky.setAttribute('aria-hidden', 'true');
  sky.innerHTML = CHART_SVG;

  const clouds = document.createElement('div');
  clouds.className = 'clouds';
  CLOUDS.forEach((c) => clouds.appendChild(makeCloud(c)));
  sky.appendChild(clouds);

  // Stars use a fixed seed so the sky looks the same on every visit.
  const stars = document.createElement('div');
  stars.className = 'stars';
  let seed = 7;
  const rnd = (): number => {
    seed = (seed * 9301 + 49297) % 233280;
    return seed / 233280;
  };
  for (let i = 0; i < 90; i++) {
    const st = document.createElement('span');
    st.className = 'star';
    const size = rnd() < 0.15 ? 3 : rnd() < 0.5 ? 2 : 1.5;
    st.style.width = st.style.height = `${size}px`;
    st.style.left = `${(rnd() * 100).toFixed(2)}%`;
    st.style.top = `${(rnd() * 100).toFixed(2)}%`;
    st.style.animationDelay = `${(-rnd() * 4).toFixed(2)}s`;
    st.style.animationDuration = `${(2.4 + rnd() * 3).toFixed(2)}s`;
    stars.appendChild(st);
  }
  stars.insertAdjacentHTML('beforeend', MOON_SVG);
  sky.appendChild(stars);

  document.body.insertBefore(sky, document.body.firstChild);

  if (reduceMotion) return;

  // Passing planes with contrails, every 20–30 s.
  const flyby = (): void => {
    if (document.hidden) return;
    const f = document.createElement('div');
    f.className = 'flyby';
    const dur = 16 + Math.random() * 6;
    f.style.top = `${(8 + Math.random() * 55).toFixed(1)}%`;
    f.style.setProperty('--dur', `${dur.toFixed(1)}s`);
    f.style.setProperty('--dy', `${(-40 + Math.random() * 30).toFixed(0)}px`);
    f.innerHTML = `<span class="trail"></span><svg width="18" height="18" viewBox="0 0 24 24"><path d="${PLANE_PATH}"/></svg>`;
    sky.appendChild(f);
    setTimeout(() => f.remove(), dur * 1000 + 200);
  };
  setTimeout(flyby, 5000);
  const loop = (): void => {
    setTimeout(() => {
      flyby();
      loop();
    }, 20000 + Math.random() * 10000);
  };
  loop();
}
