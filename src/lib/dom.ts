/* Small, typed DOM and storage helpers shared by every page. */

export const reduceMotion: boolean =
  typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Get a required element by id, typed. Throws early if the markup is missing it. */
export function byId<T extends HTMLElement = HTMLElement>(id: string): T {
  const el = document.getElementById(id);
  if (!el) throw new Error(`Missing #${id}`);
  return el as T;
}

/** Get a required child element by selector, typed. */
export function q<T extends Element = HTMLElement>(root: ParentNode, selector: string): T {
  const el = root.querySelector<T & Element>(selector);
  if (!el) throw new Error(`Missing ${selector}`);
  return el;
}

/** Escape text before putting it into an HTML string. */
export function esc(value: string | number): string {
  const map: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  return String(value).replace(/[&<>"']/g, (c) => map[c] ?? c);
}

type StorageKind = 'localStorage' | 'sessionStorage';

/** Storage can throw (private mode, blocked cookies), so every access is guarded. */
export function getItem(kind: StorageKind, key: string): string | null {
  try {
    return window[kind].getItem(key);
  } catch {
    return null;
  }
}

export function setItem(kind: StorageKind, key: string, value: string): void {
  try {
    window[kind].setItem(key, value);
  } catch {
    /* ignore */
  }
}

/** Calls onEnter each time el scrolls into view, onLeave when it fully leaves. */
export function whenVisible(
  el: Element | null,
  onEnter: () => void,
  onLeave?: () => void,
  threshold = 0.35,
): void {
  if (!el) return;
  if (!('IntersectionObserver' in window)) {
    onEnter();
    return;
  }
  let inView = false;
  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (e.isIntersecting && !inView) {
          inView = true;
          onEnter();
        } else if (!e.isIntersecting && inView) {
          inView = false;
          onLeave?.();
        }
      }
    },
    { threshold },
  );
  io.observe(el);
}
