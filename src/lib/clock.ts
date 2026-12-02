/* Header clock that rotates through world airports every 10 seconds. */
import { reduceMotion } from './dom';

interface Airport {
  code: string;
  city: string;
  tz: string;
  /** Fixed abbreviation for zones without summer time. */
  abbr?: string;
  /** Otherwise, the locale to ask Intl for the current abbreviation (handles summer/winter time). */
  locale?: string;
}

const AIRPORTS: Airport[] = [
  { code: 'LOS', city: 'Lagos', tz: 'Africa/Lagos', abbr: 'WAT' },
  { code: 'JFK', city: 'New York', tz: 'America/New_York', locale: 'en-US' },
  { code: 'LHR', city: 'London', tz: 'Europe/London', locale: 'en-GB' },
  { code: 'HND', city: 'Tokyo', tz: 'Asia/Tokyo', abbr: 'JST' },
  { code: 'CDG', city: 'Paris', tz: 'Europe/Paris', locale: 'en-GB' },
  { code: 'DXB', city: 'Dubai', tz: 'Asia/Dubai', abbr: 'GST' },
  { code: 'YYZ', city: 'Toronto', tz: 'America/Toronto', locale: 'en-US' },
];

interface LocalTime {
  h: string;
  m: string;
  abbr: string;
}

function timeIn(ap: Airport, now: Date): LocalTime {
  let h = '--';
  let m = '--';
  let abbr = ap.abbr ?? '';
  try {
    const parts = new Intl.DateTimeFormat('en-GB', {
      timeZone: ap.tz,
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).formatToParts(now);
    for (const p of parts) {
      if (p.type === 'hour') h = p.value;
      if (p.type === 'minute') m = p.value;
    }
    if (!abbr && ap.locale) {
      const tzName = new Intl.DateTimeFormat(ap.locale, { timeZone: ap.tz, timeZoneName: 'short' })
        .formatToParts(now)
        .find((p) => p.type === 'timeZoneName');
      abbr = tzName?.value ?? '';
    }
  } catch {
    /* very old browser: leave dashes */
  }
  if (h === '24') h = '00';
  return { h, m, abbr };
}

function setText(root: Element, selector: string, text: string): void {
  const el = root.querySelector(selector);
  if (el) el.textContent = text;
}

export function initClock(): void {
  const clocks = document.querySelectorAll<HTMLElement>('.clock');
  if (!clocks.length) return;
  let idx = 0;

  const render = (animate: boolean): void => {
    const ap = AIRPORTS[idx];
    if (!ap) return;
    const t = timeIn(ap, new Date());
    clocks.forEach((c) => {
      const apply = (): void => {
        setText(c, '.clock-code', ap.code);
        setText(c, '.clock-h', t.h);
        setText(c, '.clock-m', t.m);
        setText(c, '.clock-tz', t.abbr);
        c.title = `Local time in ${ap.city}`;
        c.setAttribute('aria-label', `Local time in ${ap.city}: ${t.h}:${t.m}`);
      };
      if (!animate || reduceMotion) {
        apply();
        return;
      }
      c.classList.add('clock-out');
      setTimeout(() => {
        apply();
        c.classList.remove('clock-out');
        c.classList.add('clock-in');
      }, 220);
      setTimeout(() => c.classList.remove('clock-in'), 520);
    });
  };

  render(false);
  setInterval(() => {
    if (document.hidden) {
      render(false);
      return;
    }
    idx = (idx + 1) % AIRPORTS.length;
    render(true);
  }, 10000);
}
