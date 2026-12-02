/* Split-flap (departures board) text: render tiles, then scramble and settle left to right. */
import { reduceMotion } from './dom';

const POOL = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
const BLANK = ' ';
const randChar = (): string => POOL[Math.floor(Math.random() * POOL.length)] ?? 'X';
const show = (ch: string): string => (ch === ' ' ? BLANK : ch);

/** Running flip timers, so a new flip can cancel an unfinished one on the same element. */
const running = new WeakMap<HTMLElement, number>();

export function renderFlaps(container: HTMLElement, text: string): void {
  container.textContent = '';
  container.setAttribute('aria-label', text);
  for (const ch of text.toUpperCase()) {
    const s = document.createElement('span');
    s.className = 'flap';
    s.setAttribute('aria-hidden', 'true');
    s.textContent = show(ch);
    container.appendChild(s);
  }
}

export interface FlipOptions {
  /** Frames before the first tile settles. */
  start?: number;
  /** Frames between tiles settling. */
  step?: number;
  frameMs?: number;
}

/** Animate the tiles to `text`. Returns a function that cancels and shows the final text. */
export function flipTo(container: HTMLElement, text: string, opts: FlipOptions = {}): () => void {
  const { start = 0, step = 2, frameMs = 45 } = opts;
  const chars = [...text.toUpperCase()];

  // Cancel any flip still running here (timers slow down in background tabs and can overlap).
  const prev = running.get(container);
  if (prev !== undefined) {
    clearInterval(prev);
    running.delete(container);
  }
  if (container.children.length !== chars.length) renderFlaps(container, text);
  container.setAttribute('aria-label', text);
  const tiles = container.children;

  const settle = (): void => {
    chars.forEach((ch, i) => {
      const tile = tiles[i];
      if (tile) tile.textContent = show(ch);
    });
  };

  if (reduceMotion) {
    settle();
    return () => {};
  }

  let frame = 0;
  const last = start + chars.length * step;
  const timer = window.setInterval(() => {
    chars.forEach((ch, i) => {
      const tile = tiles[i];
      if (!tile) return;
      if (ch === ' ') tile.textContent = BLANK;
      else if (frame >= start + i * step) tile.textContent = ch;
      else if (frame >= start - 4) tile.textContent = randChar();
      else tile.textContent = BLANK;
    });
    frame++;
    if (frame > last) {
      clearInterval(timer);
      running.delete(container);
    }
  }, frameMs);
  running.set(container, timer);

  return () => {
    clearInterval(timer);
    if (running.get(container) === timer) running.delete(container);
    settle();
  };
}
