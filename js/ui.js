// Utilitats de presentació compartides pels mòduls 2.0 (gràfics SVG lleugers, formats).
export const esc2 = (v = '') => String(v).replace(/[&<>"']/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
export const nf = (n, d = 1) => (n == null || !Number.isFinite(Number(n)) ? '—' : Number(n).toLocaleString('ca-ES', { maximumFractionDigits: d }));
export const fmtDay = (iso, opts = { day: 'numeric', month: 'short' }) => new Date(iso + 'T12:00').toLocaleDateString('ca-ES', opts);
export const fmtDuration = (s) => (s == null ? '—' : s >= 3600 ? `${Math.floor(s / 3600)} h ${Math.round((s % 3600) / 60)} min` : `${Math.round(s / 60)} min`);
export const sessionName = (s, routines) => s.routine_name_snapshot || routines.find((r) => r.id === s.routine_id)?.name || 'Entrenament lliure';

/** Gràfic de línia. points: [{label, value}]. Retorna HTML (SVG + eixos). */
export function lineChart(points, { unit = '', height = 150 } = {}) {
  if (!points.length) return '<div class="empty">Encara no hi ha dades per a aquest període.</div>';
  const vals = points.map((p) => p.value), min = Math.min(...vals), max = Math.max(...vals), range = max - min || 1;
  const X = (i) => (points.length === 1 ? 50 : 4 + (i / (points.length - 1)) * 92);
  const Y = (v) => 88 - ((v - min) / range) * 70;
  const path = points.map((p, i) => `${X(i)},${Y(p.value)}`).join(' ');
  const dots = points.map((p, i) => `<circle cx="${X(i)}" cy="${Y(p.value)}" r="1.9" fill="var(--accent)"><title>${esc2(p.label)}: ${nf(p.value, 2)} ${unit}</title></circle>`).join('');
  return `<div class="line-chart"><svg viewBox="0 0 100 100" preserveAspectRatio="none" style="height:${height}px" role="img" aria-label="Evolució"><polyline points="${path}" fill="none" stroke="var(--accent)" stroke-width="2" vector-effect="non-scaling-stroke"/>${dots}</svg>
    <div class="chart-axis"><span>${esc2(points[0].label)}</span><span>mín ${nf(min, 1)} · màx ${nf(max, 1)} ${unit}</span><span>${esc2(points.at(-1).label)}</span></div></div>`;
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
