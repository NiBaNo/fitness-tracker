// Dades de l'informe: resum global i millors marques per exercici (només dades interpretables).
import { interpretSet, isUsable, volumeKg, estimated1RM } from './tracking.js';

export function buildReport({ sessions, sets, exercises, measurements }) {
  const exById = Object.fromEntries(exercises.map((e) => [e.id, e]));
  const best = {}; let usable = 0, excluded = 0, volume = 0;
  for (const s of sets) {
    const ex = exById[s.exercise_id]; if (!ex) continue;
    const r = interpretSet(s, ex);
    if (!isUsable(r) || s.set_kind === 'warmup') { if (!isUsable(r)) excluded++; continue; }
    usable++; volume += volumeKg(r);
    const b = (best[ex.id] ??= { name: ex.name, type: r.type, sets: 0 }); b.sets++;
    if (r.type === 'external' && r.loadKg) { b.maxKg = Math.max(b.maxKg ?? 0, r.loadKg); b.est1rm = Math.max(b.est1rm ?? 0, estimated1RM(r.loadKg, r.reps) ?? 0); }
    if (r.type === 'bodyweight' || r.type === 'bodyweight_added' || r.type === 'assisted') b.maxReps = Math.max(b.maxReps ?? 0, r.reps ?? 0);
    if (r.type === 'bodyweight_added' && r.loadKg) b.maxAdded = Math.max(b.maxAdded ?? 0, r.loadKg);
    if (r.type === 'timed') b.maxSeconds = Math.max(b.maxSeconds ?? 0, r.seconds ?? 0);
  }
  const dates = sessions.map((s) => s.workout_date).sort();
  const w = measurements.filter((m) => m.weight_kg).sort((a, b) => String(a.measurement_date).localeCompare(String(b.measurement_date)));
  return {
    sessions: sessions.length, from: dates[0] ?? null, to: dates.at(-1) ?? null, usableSets: usable, excludedSets: excluded,
    volumeKg: Math.round(volume), totalSeconds: sessions.reduce((a, s) => a + (s.duration_seconds ?? 0), 0),
    exercises: Object.values(best).sort((a, b) => b.sets - a.sets),
    weight: w.length ? { first: Number(w[0].weight_kg), last: Number(w.at(-1).weight_kg), n: w.length } : null,
  };
}

export function reportHTML(rep, { title = 'Informe de Fitness Tracker', date = new Date() } = {}) {
  const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
  const fmt = (n) => Number(n).toLocaleString('ca-ES', { maximumFractionDigits: 1 });
  const mark = (e) => e.maxKg ? `${fmt(e.maxKg)} kg (1RM est. ${fmt(e.est1rm)} kg)` : e.maxSeconds ? `${e.maxSeconds} s` : e.maxAdded ? `+${fmt(e.maxAdded)} kg · ${e.maxReps} reps` : `${e.maxReps ?? '—'} reps`;
  return `<!doctype html><html lang="ca"><head><meta charset="utf-8"><title>${esc(title)}</title><style>
  body{font:13px/1.5 -apple-system,Helvetica,Arial,sans-serif;color:#111;margin:32px}h1{font-size:24px;margin:0}h2{font-size:15px;margin:26px 0 8px;border-bottom:1px solid #ccc;padding-bottom:4px}
  .kpis{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin-top:16px}.kpi{border:1px solid #ddd;border-radius:8px;padding:10px}.kpi b{display:block;font-size:20px}.kpi span{font-size:10px;color:#666;text-transform:uppercase;letter-spacing:.06em}
  table{width:100%;border-collapse:collapse}th,td{text-align:left;padding:5px 6px;border-bottom:1px solid #eee}th{font-size:10px;text-transform:uppercase;color:#666}
  .note{color:#666;font-size:11px;margin-top:22px}@media print{body{margin:14mm}}</style></head><body>
  <h1>${esc(title)}</h1><div class="note">Generat el ${esc(date.toLocaleDateString('ca-ES'))}${rep.from ? ` · Període ${esc(rep.from)} → ${esc(rep.to)}` : ''}</div>
  <div class="kpis"><div class="kpi"><b>${rep.sessions}</b><span>Sessions</span></div><div class="kpi"><b>${rep.usableSets}</b><span>Sèries útils</span></div>
  <div class="kpi"><b>${fmt(rep.volumeKg)} kg</b><span>Volum (pes extern)</span></div><div class="kpi"><b>${fmt(rep.totalSeconds / 3600)} h</b><span>Temps registrat</span></div></div>
  ${rep.weight ? `<h2>Pes corporal</h2><p>${fmt(rep.weight.first)} kg → ${fmt(rep.weight.last)} kg (${rep.weight.n} mesures)</p>` : ''}
  <h2>Millors marques per exercici</h2><table><tr><th>Exercici</th><th>Sèries</th><th>Millor marca</th></tr>${rep.exercises.map((e) => `<tr><td>${esc(e.name)}</td><td>${e.sets}</td><td>${esc(mark(e))}</td></tr>`).join('')}</table>
  <p class="note">El volum només compta pes extern. En exercicis de pes corporal i temporitzats es mostren repeticions i segons. ${rep.excludedSets} sèries sense dades fiables s'han exclòs; cap valor original es modifica.</p></body></html>`;
}
