/* Day/night theme: sun/moon button with a circular colour sweep. */
import type { Theme } from '../types';
import { reduceMotion, setItem } from './dom';

const THEME_KEY = 'portfolio-theme';
const BG: Record<Theme, string> = { light: '#EAF3FB', dark: '#0D1B2E' };
const root = document.documentElement;

function currentTheme(): Theme {
  return root.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
}

function applyTheme(theme: Theme): void {
  root.setAttribute('data-theme', theme);
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', BG[theme]);
  document.querySelectorAll<HTMLButtonElement>('.theme-toggle').forEach((btn) => {
    btn.setAttribute('data-mode', theme);
    const label = theme === 'dark' ? 'Switch to day mode' : 'Switch to night mode';
    btn.setAttribute('aria-label', label);
    btn.title = label;
  });
}

export function initTheme(): void {
  applyTheme(currentTheme());
  document.querySelectorAll<HTMLButtonElement>('.theme-toggle').forEach((btn) => {
    btn.addEventListener('click', () => {
      const next: Theme = currentTheme() === 'dark' ? 'light' : 'dark';
      setItem('localStorage', THEME_KEY, next);
      // Spin the icon over right away; the page colours follow with the sweep.
      btn.setAttribute('data-mode', next);
      if (reduceMotion) {
        applyTheme(next);
        return;
      }
      const r = btn.getBoundingClientRect();
      const x = Math.round(r.left + r.width / 2);
      const y = Math.round(r.top + r.height / 2);
      const sweep = document.createElement('div');
      sweep.className = 'sweep';
      sweep.setAttribute('aria-hidden', 'true');
      sweep.style.background = BG[next];
      sweep.style.clipPath = `circle(0px at ${x}px ${y}px)`;
      document.body.appendChild(sweep);
      requestAnimationFrame(() =>
        requestAnimationFrame(() => {
          sweep.style.clipPath = `circle(150vmax at ${x}px ${y}px)`;
        }),
      );
      setTimeout(() => applyTheme(next), 620);
      setTimeout(() => (sweep.style.opacity = '0'), 680);
      setTimeout(() => sweep.remove(), 1080);
    });
  });
}
