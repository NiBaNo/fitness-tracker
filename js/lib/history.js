// Historial: sèries interpretades, períodes, sèries per exercici i resum de pes corporal.
import { interpretSet, isUsable, volumeKg } from './tracking.js';
import { performanceScore, detectPRs, stagnation } from './stats.js';
import { addDays } from './calendar.js';
import { classifyTrend } from './intel/trend.js';

export function periodStart(period, today) {
  return { '4w': addDays(today, -28), '12w': addDays(today, -84), '6m': addDays(today, -182), '1y': addDays(today, -365), all: '0000-00-00' }[period] ?? '0000-00-00';
}

/** Pes corporal mesurat més proper a una data (per interpretar sèries antigues). */
export function bodyWeightAt(date, measurements) {
  let best = null, bd = Infinity;
  const t = new Date(date).getTime();
  for (const m of measurements) {
    if (m.weight_kg == null) continue;
    const d = Math.abs(new Date(m.measurement_date).getTime() - t);
    if (d < bd) { bd = d; best = Number(m.weight_kg); }
  }
  return best;
}

/** Llegeix totes les sèries: [{exercise_id, session_id, date, set_number, set_kind, read}] ordenades per data. */
export function buildReads(sets, sessions, exercises, measurements) {
  const sById = Object.fromEntries(sessions.map((s) => [s.id, s]));
  const eById = Object.fromEntries(exercises.map((e) => [e.id, e]));
  const bwCache = {};
  return sets.filter((s) => sById[s.session_id] && eById[s.exercise_id]).map((s) => {
    const date = sById[s.session_id].workout_date;
    const bw = (bwCache[date] ??= bodyWeightAt(date, measurements));
    return { exercise_id: s.exercise_id, session_id: s.session_id, date, set_number: s.set_number, set_kind: s.set_kind ?? 'working',
      read: interpretSet(s, eById[s.exercise_id], { bodyWeightKg: bw }) };
  }).sort((a, b) => a.date.localeCompare(b.date) || a.set_number - b.set_number);
}

/** Dades d'un exercici: sessions (millor puntuació), PRs, totals i estancament. */
export function exerciseReport(items, exerciseId, from = '0000-00-00') {
  const all = items.filter((i) => i.exercise_id === exerciseId);
  const prEvents = detectPRs(all);
  const prDates = new Set(prEvents.map((e) => all[e.index].date));
  const inRange = all.filter((i) => i.date >= from && isUsable(i.read) && i.set_kind !== 'warmup');
  const bySession = new Map();
  for (const i of inRange) {
    const sc = performanceScore(i.read); if (sc == null) continue;
    const s = bySession.get(i.session_id) ?? { session_id: i.session_id, date: i.date, score: -Infinity, sets: 0, reps: 0, seconds: 0, volumeKg: 0, topLabel: '' };
    s.sets++; s.reps += i.read.reps ?? 0; s.seconds += i.read.seconds ?? 0; s.volumeKg += volumeKg(i.read);
    if (sc > s.score) { s.score = sc; s.topLabel = labelOf(i.read); }
    bySession.set(i.session_id, s);
  }
  const sessions = [...bySession.values()].sort((a, b) => a.date.localeCompare(b.date));
  // L'estancament es valora sobre tot l'historial de l'exercici, no només el període visible.
  const allBest = new Map();
  for (const i of all.filter((x) => isUsable(x.read) && x.set_kind !== 'warmup')) {
    const sc = performanceScore(i.read); if (sc == null) continue;
    const s = allBest.get(i.session_id) ?? { date: i.date, score: -Infinity }; if (sc > s.score) { s.score = sc; s.label = labelOf(i.read); } allBest.set(i.session_id, s);
  }
  return {
    sessions, prs: prEvents.map((e) => ({ date: all[e.index].date, kind: e.kind, value: e.value })).filter((p) => p.date >= from),
    hasPRInRange: [...prDates].some((d) => d >= from),
    stagnation: stagnation([...allBest.values()].sort((a, b) => a.date.localeCompare(b.date))),
    trend: classifyTrend([...allBest.values()].sort((a, b) => a.date.localeCompare(b.date))),
    excluded: all.filter((i) => i.date >= from && !isUsable(i.read)).length,
    totals: sessions.reduce((a, s) => ({ sets: a.sets + s.sets, reps: a.reps + s.reps, seconds: a.seconds + s.seconds, volumeKg: a.volumeKg + s.volumeKg }), { sets: 0, reps: 0, seconds: 0, volumeKg: 0 }),
  };
}

export function labelOf(r) {
  const n = (x) => Math.round(x * 100) / 100;
  if (r.type === 'timed') return `${r.seconds} s`;
  if (r.type === 'external') return `${n(r.loadKg)} kg × ${r.reps}`;
  if (r.type === 'bodyweight_added') return `${r.loadKg ? '+' + n(r.loadKg) + ' kg ' : ''}× ${r.reps}`;
  if (r.type === 'assisted') return `−${n(r.loadKg ?? 0)} kg × ${r.reps}`;
  return `${r.reps} reps`;
}

export const PR_LABELS = { max_weight: 'Pes màxim', est_1rm: '1RM estimat', set_volume: 'Volum de sèrie', max_reps: 'Repeticions', max_added_weight: 'Llast màxim', min_assistance: 'Menys assistència', max_seconds: 'Temps màxim' };

/** Mitjanes de pes corporal: setmana, mes i total. */
export function weightAverages(measurements, today) {
  const w = measurements.filter((m) => m.weight_kg != null).map((m) => ({ d: m.measurement_date, v: Number(m.weight_kg) }));
  const avg = (a) => (a.length ? a.reduce((s, x) => s + x.v, 0) / a.length : null);
  const since = (n) => w.filter((x) => x.d >= addDays(today, -n) && x.d <= today);
  return { last7: avg(since(7)), last30: avg(since(30)), all: avg(w), n: w.length };
}
