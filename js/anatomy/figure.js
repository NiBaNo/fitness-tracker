// Figura anatòmica estàtica (sense interacció), per a resums petits i per a l'informe PDF.
import { MUSCLES, SILHOUETTE } from './paths.js';

const MIRROR = 'matrix(-1 0 0 1 200 0)';

/** fill(grup) → color o null (color base). */
export function staticFigure(view, fill, { cls = '', skin = '#eceef2', base = '#d5d8de', edge = '#fff' } = {}) {
  return `<svg class="body ${cls}" viewBox="14 2 172 418" aria-hidden="true"><g fill="${skin}"><path d="${SILHOUETTE}"/><path d="${SILHOUETTE}" transform="${MIRROR}"/><ellipse cx="100" cy="29" rx="15" ry="20"/></g>${MUSCLES[view].map((m) => {
    const f = (m.group && fill(m.group)) || base;
    return `<path d="${m.d}" fill="${f}" stroke="${edge}" stroke-width=".9"/><path d="${m.d}" fill="${f}" stroke="${edge}" stroke-width=".9" transform="${MIRROR}"/>`;
  }).join('')}</svg>`;
}
