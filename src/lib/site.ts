/* Things every page shares: links from the site data, status labels, project URLs, page setup. */
import { SITE } from '../data';
import type { ProjectStatus } from '../types';
import { initClock } from './clock';
import { initSky } from './sky';
import { initTheme } from './theme';

export function statusLabel(s: ProjectStatus): string {
  return s === 'flight' ? 'In progress' : s === 'boarding' ? 'Next' : 'Shipped';
}

/** Two-digit project number from its position in the list: 01, 02, … */
export function projectNumber(index: number): string {
  return String(index + 1).padStart(2, '0');
}

export function statusClass(s: ProjectStatus): string {
  return s === 'flight' ? 'stat-flight' : s === 'boarding' ? 'stat-boarding' : 'stat-landed';
}

// Pretty /projects/<slug> URLs on Vercel; query-string fallback for local dev servers.
const isLocal =
  /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname) || location.protocol === 'file:';

export function projectUrl(slug: string): string {
  const s = encodeURIComponent(slug);
  return isLocal ? `/project.html?p=${s}` : `/projects/${s}`;
}

function setAll<T extends Element>(selector: string, fn: (el: T) => void): void {
  document.querySelectorAll<T>(selector).forEach(fn);
}

/** Readable phone number from digits, e.g. 2347061446572 → +234 706 144 6572. */
function formatPhone(digits: string): string {
  const m = digits.match(/^(\d{3})(\d{3})(\d{3})(\d{4})$/);
  return m ? `+${m[1]} ${m[2]} ${m[3]} ${m[4]}` : `+${digits}`;
}

/** Fill name, year and contact links marked with data-site="…" in the HTML. */
function fillLinks(): void {
  setAll<HTMLElement>('[data-site="name"]', (el) => (el.textContent = SITE.name));
  setAll<HTMLElement>('[data-site="year"]', (el) => (el.textContent = String(new Date().getFullYear())));
  setAll<HTMLAnchorElement>('[data-site="email-link"]', (el) => (el.href = `mailto:${SITE.email}`));
  setAll<HTMLElement>('[data-site="email"]', (el) => (el.textContent = SITE.email));
  setAll<HTMLAnchorElement>('[data-site="github"]', (el) => (el.href = SITE.github));
  setAll<HTMLAnchorElement>('[data-site="linkedin"]', (el) => (el.href = SITE.linkedin));
  setAll<HTMLAnchorElement>('[data-site="resume"]', (el) => (el.href = SITE.resume));
  setAll<HTMLAnchorElement>('[data-site="whatsapp"]', (el) => {
    const text = SITE.whatsappText ? `?text=${encodeURIComponent(SITE.whatsappText)}` : '';
    el.href = `https://wa.me/${SITE.whatsapp}${text}`;
    el.setAttribute('aria-label', `WhatsApp ${formatPhone(SITE.whatsapp)}`);
  });
  setAll<HTMLElement>('[data-site="whatsapp-number"]', (el) => (el.textContent = formatPhone(SITE.whatsapp)));
}

/** Run once at the top of every page. */
export function initPage(): void {
  fillLinks();
  initClock();
  initTheme();
  initSky();
}
