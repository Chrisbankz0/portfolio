/* Shared SVG paths and small icon snippets. */

export const PLANE_PATH =
  'M12 2c.8 0 1.4.9 1.4 2v5l7.6 4.2v2l-7.6-2.3v4.7l2.3 1.7v1.6L12 20l-3.7 1v-1.6l2.3-1.7v-4.7L3 15.2v-2L10.6 9V4c0-1.1.6-2 1.4-2z';

export const CLOUD_PATH = 'M30 60h110a26 26 0 0 0 0-52 34 34 0 0 0-64-6 28 28 0 0 0-46 22A18 18 0 0 0 30 60z';

/** A small plane that takes off when its button is hovered (see .fly in the CSS). */
export function flyIcon(size: number): string {
  return `<span class="fly" aria-hidden="true"><svg width="${size}" height="${size}" viewBox="0 0 24 24"><path fill="currentColor" d="${PLANE_PATH}"/></svg></span>`;
}
