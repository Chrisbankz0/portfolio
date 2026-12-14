/* Shapes of the site's content. Everything in data.ts is checked against these. */
import type { LogoKey } from './lib/logos';

export type ProjectStatus = 'flight' | 'landed' | 'boarding';
export type StackKind = 'fe' | 'be' | 'data' | 'web3' | 'tools';
export type Theme = 'light' | 'dark';

export interface Leg {
  when: string;
  where: string;
  now: boolean;
  title: string;
  note: string;
}

export interface StackItem {
  /** Display name. */
  n: string;
  /** Category, used for the suitcase colour. */
  k: StackKind;
  /** Brand logo; leave out for a generic icon. */
  logo?: LogoKey;
}

export interface Stage {
  phase: string;
  title: string;
  body: string;
  list?: string[];
}

export interface Fact {
  k: string;
  v: string;
  d: string;
}

export interface Screenshot {
  type: 'image';
  src: string;
  url: string;
  caption: string;
}

export interface Project {
  slug: string;
  code: string;
  year: string;
  status: ProjectStatus;
  name: string;
  /** Shorter name for the departures board, when the full name is too long. */
  board?: string;
  role: string;
  summary: string;
  route: [origin: string, destination: string];
  fields: { time: string; crew: string; stack: string };
  live: string;
  shot: Screenshot | null;
  stages: Stage[];
  facts: Fact[];
}

export interface Site {
  name: string;
  short: string;
  role: string;
  location: string;
  email: string;
  github: string;
  linkedin: string;
  /** International format, digits only. */
  whatsapp: string;
  whatsappText: string;
  resume: string;
  /** Formspree form ID (the part after /f/). Placeholder falls back to mailto. */
  formspreeId: string;
  cities: string[];
  stats: { years: string; shipped: string };
  legs: Leg[];
  stack: StackItem[];
  projects: Project[];
}
