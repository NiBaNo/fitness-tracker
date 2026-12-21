// Utilitats de presentació compartides pels mòduls 2.0 (gràfics SVG lleugers, formats).
export const esc2 = (v = '') => String(v).replace(/[&<>"']/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
export const nf = (n, d = 1) => (n == null || !Number.isFinite(Number(n)) ? '—' : Number(n).toLocaleString('ca-ES', { maximumFractionDigits: d }));
export const fmtDay = (iso, opts = { day: 'numeric', month: 'short' }) => new Date(iso + 'T12:00').toLocaleDateString('ca-ES', opts);
export const fmtDuration = (s) => (s == null ? '—' : s >= 3600 ? `${Math.floor(s / 3600)} h ${Math.round((s % 3600) / 60)} min` : `${Math.round(s / 60)} min`);
export const sessionName = (s, routines) => s.routine_name_snapshot || routines.find((r) => r.id === s.routine_id)?.name || 'Entrenament lliure';

let chartSeq = 0;
/** Corba suau (Catmull-Rom → Bézier amb tensions limitades) per a punts [x,y] en coordenades 0..100. */
function smoothPath(pts) {
  if (pts.length < 2) return '';
  let d = `M${pts[0][0]},${pts[0][1]}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] ?? pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] ?? p2, k = 0.18;
    const c1y = Math.min(Math.max(p1[1] + (p2[1] - p0[1]) * k, Math.min(p1[1], p2[1])), Math.max(p1[1], p2[1]));
    const c2y = Math.min(Math.max(p2[1] - (p3[1] - p1[1]) * k, Math.min(p1[1], p2[1])), Math.max(p1[1], p2[1]));
    d += ` C${p1[0] + (p2[0] - p0[0]) * k},${c1y} ${p2[0] - (p3[0] - p1[0]) * k},${c2y} ${p2[0]},${p2[1]}`;
  }
  return d;
}

/** Gràfic de línia suau amb àrea degradada i tooltip (veure bindCharts). points: [{label, value}]. Retorna HTML. */
export function lineChart(points, { unit = '', height = 150 } = {}) {
  if (!points.length) return '<div class="empty">Encara no hi ha dades per a aquest període.</div>';
  const vals = points.map((p) => p.value), min = Math.min(...vals), max = Math.max(...vals), range = max - min || 1;
  const X = (i) => (points.length === 1 ? 50 : 3 + (i / (points.length - 1)) * 94);
  const Y = (v) => 86 - ((v - min) / range) * 68;
  const xy = points.map((p, i) => [X(i), Y(p.value)]);
  const line = points.length === 1 ? `M3,${xy[0][1]} L97,${xy[0][1]}` : smoothPath(xy);
  const area = `${line} L${xy.at(-1)[0]},100 L${xy[0][0]},100 Z`;
  const id = `lg${++chartSeq}`;
  const data = esc2(JSON.stringify(xy.map((c, i) => [c[0], c[1], points[i].label, `${nf(points[i].value, 2)}${unit ? ' ' + unit : ''}`])));
  return `<div class="line-chart" data-pts="${data}"><svg viewBox="0 0 100 100" preserveAspectRatio="none" style="height:${height}px" role="img" aria-label="Evolució">
      <defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b7f36b" stop-opacity=".32"/><stop offset="1" stop-color="#b7f36b" stop-opacity="0"/></linearGradient></defs>
      <line class="lc-grid" x1="0" x2="100" y1="18" y2="18"/><line class="lc-grid" x1="0" x2="100" y1="52" y2="52"/><line class="lc-grid" x1="0" x2="100" y1="86" y2="86"/>
      <path class="lc-area" d="${area}" fill="url(#${id})"/>
      <path class="lc-line" d="${line}" fill="none" stroke="#b7f36b" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke"/></svg>
    <i class="lc-dot"></i><div class="lc-tip"><b></b><span></span></div>
    <div class="chart-axis"><span>${esc2(points[0].label)}</span><span>mín ${nf(min, 1)} · màx ${nf(max, 1)} ${unit}</span><span>${esc2(points.at(-1).label)}</span></div></div>`;
}

// Tooltip dels gràfics: un sol gestor delegat (ratolí i tàctil).
function chartMove(e) {
  const box = e.target.closest?.('.line-chart'); if (!box) return;
  const svg = box.querySelector('svg'), r = svg.getBoundingClientRect(), pts = JSON.parse(box.dataset.pts);
  const fx = ((e.clientX - r.left) / r.width) * 100;
  const p = pts.reduce((a, c) => (Math.abs(c[0] - fx) < Math.abs(a[0] - fx) ? c : a));
  const dot = box.querySelector('.lc-dot'), tip = box.querySelector('.lc-tip');
  const left = (p[0] / 100) * r.width, top = (p[1] / 100) * r.height;
  dot.style.left = tip.style.left = Math.min(Math.max(left, 50), r.width - 50) + 'px'; dot.style.left = left + 'px';
  dot.style.top = top + 'px'; tip.style.top = top - 12 + 'px';
  tip.firstChild.textContent = p[3]; tip.lastChild.textContent = p[2];
  box.classList.add('hot');
}
if (!window.__chartsBound) {
  window.__chartsBound = true;
  document.addEventListener('pointermove', chartMove);
  document.addEventListener('pointerdown', chartMove);
  document.addEventListener('pointerleave', () => document.querySelectorAll('.line-chart.hot').forEach((c) => c.classList.remove('hot')), true);
  document.addEventListener('pointerup', (e) => { if (e.pointerType === 'touch') setTimeout(() => document.querySelectorAll('.line-chart.hot').forEach((c) => c.classList.remove('hot')), 1200); });
}

/** Columnes verticals compactes. items: [{label, value, hot?}] */
export function colChart(items, { unit = '', height = 120 } = {}) {
  const max = Math.max(...items.map((i) => i.value), 0) || 1;
  return `<div class="col-chart" style="height:${height}px">${items.map((i) => `<div class="col-item ${i.hot ? 'hot' : ''}" title="${esc2(i.label)}: ${nf(i.value, 0)} ${unit}"><span class="col-val">${i.value ? nf(i.value / (max > 9999 ? 1000 : 1), max > 9999 ? 1 : 0) : ''}</span><i style="height:${Math.max(4, (i.value / max) * 100)}%"></i><em>${esc2(i.label)}</em></div>`).join('')}</div>`;
}

/** Menú contextual (⋯). items: [[atributs-data, text, danger?]] → HTML; activar amb bindCtxMenus(). */
export function ctxMenu(items) {
  return `<div class="ctx-wrap"><button type="button" class="small-btn ctx-btn" data-ctx aria-haspopup="menu" aria-expanded="false" aria-label="Més accions"><svg class="ic"><use href="#i-more"/></svg></button>
    <div class="ctx-menu" role="menu" hidden>${items.map(([attrs, text, danger]) => `<button type="button" role="menuitem" class="${danger ? 'danger' : ''}" ${attrs}>${text}</button>`).join('')}</div></div>`;
}
export function bindCtxMenus(root) {
  const closeAll = () => root.querySelectorAll('.ctx-menu').forEach((m) => { m.hidden = true; m.previousElementSibling?.setAttribute('aria-expanded', 'false'); });
  root.querySelectorAll('[data-ctx]').forEach((b) => b.addEventListener('click', (e) => {
    e.stopPropagation(); const m = b.nextElementSibling, open = m.hidden; closeAll(); m.hidden = !open; b.setAttribute('aria-expanded', String(open));
    m.classList.remove('up'); if (open && m.getBoundingClientRect().bottom > window.innerHeight - 84) m.classList.add('up'); // sense espai a sota (barra inferior): s'obre cap amunt
  }));
  root.querySelectorAll('.ctx-menu button').forEach((b) => b.addEventListener('click', closeAll));
  document.addEventListener('click', closeAll, { once: true });
}

/** Barres horitzontals. rows: [{label, value, note?}] */
export function barRows(rows, { unit = '' } = {}) {
  const max = Math.max(...rows.map((r) => r.value), 0) || 1;
  return `<div class="bar-rows">${rows.map((r) => `<div class="bar-row"><span class="bar-label">${esc2(r.label)}</span><div class="bar-track"><i style="width:${Math.max(2, (r.value / max) * 100)}%"></i></div><span class="bar-value">${nf(r.value, 1)}${unit ? ' ' + unit : ''}${r.note ? `<small>${esc2(r.note)}</small>` : ''}</span></div>`).join('')}</div>`;
}

export function segmented(id, options, current) {
  return `<div class="seg" id="${id}">${options.map(([v, l]) => `<button type="button" data-v="${v}" class="${v === current ? 'active' : ''}">${l}</button>`).join('')}</div>`;
}
export function bindSegmented(id, onChange) {
  document.querySelectorAll(`#${id} button`).forEach((b) => b.addEventListener('click', () => onChange(b.dataset.v)));
}

export const PERIODS = [['4w', '4 set.'], ['12w', '12 set.'], ['6m', '6 mesos'], ['1y', '1 any'], ['all', 'Tot']];
