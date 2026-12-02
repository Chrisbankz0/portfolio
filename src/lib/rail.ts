/* Scroll rail: a plane on the right edge that follows your scroll, with section stops. */

export interface RailStop {
  id: string;
  label: string;
}

/** Sets up the rail and returns a function that re-measures it (or null if there is no rail). */
export function initRail(stops: RailStop[]): (() => void) | null {
  const rail = document.querySelector<HTMLElement>('.rail');
  if (!rail) return null;
  const fill = rail.querySelector<HTMLElement>('.rail-fill');
  const plane = rail.querySelector<HTMLElement>('.rail-plane');
  if (!fill || !plane) return null;

  const stopEls: { el: HTMLAnchorElement; target: HTMLElement }[] = [];
  for (const s of stops) {
    const target = document.getElementById(s.id);
    if (!target) continue;
    const a = document.createElement('a');
    a.className = 'rail-stop';
    a.href = `#${s.id}`;
    a.title = s.label;
    a.setAttribute('aria-label', `Jump to ${s.label}`);
    a.appendChild(document.createElement('span'));
    rail.insertBefore(a, plane);
    stopEls.push({ el: a, target });
  }

  let lastY = window.scrollY;
  let ticking = false;

  const measure = (): void => {
    ticking = false;
    const y = window.scrollY;
    const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const p = Math.min(1, Math.max(0, y / max));
    fill.style.height = `${(p * 100).toFixed(2)}%`;
    plane.style.top = `${(p * 100).toFixed(2)}%`;
    if (y > lastY) plane.classList.remove('up');
    else if (y < lastY) plane.classList.add('up');
    lastY = y;
    for (const s of stopEls) {
      const at = Math.min(1, Math.max(0, (s.target.getBoundingClientRect().top + y) / max));
      s.el.style.top = `${(at * 100).toFixed(2)}%`;
      s.el.classList.toggle('passed', p + 0.002 >= at);
    }
  };

  const onScroll = (): void => {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(measure);
    }
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  window.addEventListener('load', measure);
  measure();
  return measure;
}
