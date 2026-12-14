/* Brand logos for the tools carousel, from Simple Icons (CC0). Only these are bundled. */
import {
  siClaude,
  siCss,
  siFastapi,
  siFirebase,
  siGit,
  siHtml5,
  siJavascript,
  siLaravel,
  siMysql,
  siNextdotjs,
  siOpenjdk,
  siPhp,
  siPostgresql,
  siPython,
  siReact,
  siSpringboot,
  siStellar,
  siTypescript,
  siVercel,
} from 'simple-icons';

interface BrandIcon {
  path: string;
  hex: string;
}

export const LOGOS = {
  typescript: siTypescript,
  javascript: siJavascript,
  react: siReact,
  nextjs: siNextdotjs,
  html: siHtml5,
  css: siCss,
  java: siOpenjdk,
  springboot: siSpringboot,
  python: siPython,
  fastapi: siFastapi,
  php: siPhp,
  laravel: siLaravel,
  firebase: siFirebase,
  postgres: siPostgresql,
  mysql: siMysql,
  stellar: siStellar,
  vercel: siVercel,
  git: siGit,
  claude: siClaude,
} satisfies Record<string, BrandIcon>;

export type LogoKey = keyof typeof LOGOS;

/** Generic payment-card glyph for tools without a published logo (e.g. Paystack). */
const CARD_PATH =
  'M2 6.5A2.5 2.5 0 0 1 4.5 4h15A2.5 2.5 0 0 1 22 6.5v11a2.5 2.5 0 0 1-2.5 2.5h-15A2.5 2.5 0 0 1 2 17.5v-11ZM4 9v8.5c0 .28.22.5.5.5h15a.5.5 0 0 0 .5-.5V9H4Zm0-2.5V7h16v-.5a.5.5 0 0 0-.5-.5h-15a.5.5 0 0 0-.5.5ZM6 14h5v2H6v-2Z';

/** Relative luminance (0 = black, 1 = white) of a 6-digit hex colour. */
function luminance(hex: string): number {
  const channel = (i: number): number => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * channel(0) + 0.7152 * channel(2) + 0.0722 * channel(4);
}

/**
 * The logo tile for a tool. Dark/medium brand colours sit on a cream tile;
 * very light ones (JavaScript yellow, React cyan) fill the tile so they stay visible.
 */
export function logoTile(key: LogoKey | undefined): string {
  const icon: BrandIcon | undefined = key ? LOGOS[key] : undefined;
  const path = icon?.path ?? CARD_PATH;
  const hex = icon?.hex ?? '4A5A6E';
  const light = luminance(hex) > 0.45;
  const bg = light ? `#${hex}` : '#F6EFE3';
  const fg = light ? '#0D1B2E' : `#${hex}`;
  return (
    `<span class="bag-logo" style="background:${bg}">` +
    `<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path fill="${fg}" d="${path}"/></svg>` +
    `</span>`
  );
}
