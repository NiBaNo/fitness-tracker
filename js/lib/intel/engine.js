// Motor d'anàlisi muscular. Funcions pures: no toquen DOM, xarxa ni les dades originals.
// Reutilitza la classificació dels exercicis (muscle_group / muscles_secondary) i la lectura de sèries.
import { INTEL_CONFIG } from './config.js';
import { MUSCLE_GROUPS, isUsable, volumeKg } from '../tracking.js';
import { performanceScore } from '../stats.js';

export const GROUPS = Object.keys(MUSCLE_GROUPS);
export const daysBetween = (from, to) => Math.round((Date.parse(to) - Date.parse(from)) / 86400000);
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const median = (a) => { const s = [...a].sort((x, y) => x - y), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };

/** Participació d'un exercici: {grup: pes}. Cada grup apareix una sola vegada (el principal mana). */
export function involvement(ex, cfg = INTEL_CONFIG) {
  const out = {};
  if (!ex) return out;
  for (const m of ex.muscles_secondary ?? []) if (m in MUSCLE_GROUPS) out[m] = cfg.secondaryWeight;
  if (ex.muscle_group in MUSCLE_GROUPS) out[ex.muscle_group] = cfg.primaryWeight;
  return out;
}

/** Sèries efectives (de treball i llegibles) amb la seva participació i un factor d'intensitat relativa. */
export function buildEvents(reads, exercisesById, cfg = INTEL_CONFIG) {
  const work = reads.filter((r) => r.set_kind !== 'warmup' && isUsable(r.read) && exercisesById[r.exercise_id]);
  const sessionsByEx = new Map(); // exercici → Map(sessió → {date, best})
  for (const r of work) {
    const m = sessionsByEx.get(r.exercise_id) ?? sessionsByEx.set(r.exercise_id, new Map()).get(r.exercise_id);
    const s = m.get(r.session_id) ?? { date: r.date, best: null };
    const sc = performanceScore(r.read);
    if (sc != null && (s.best == null || sc > s.best)) s.best = sc;
    m.set(r.session_id, s);
  }
  const reference = new Map(); // exercici|sessió → millor marca de sessions anteriors
  for (const [exId, m] of sessionsByEx) {
    let best = null, n = 0;
    for (const [sid, s] of [...m].sort((a, b) => a[1].date.localeCompare(b[1].date))) {
      if (n >= cfg.intensity.minPriorSessions) reference.set(exId + '|' + sid, best);
      if (s.best != null) { best = best == null ? s.best : Math.max(best, s.best); n++; }
    }
  }
  return work.map((r) => {
    const ref = reference.get(r.exercise_id + '|' + r.session_id), sc = performanceScore(r.read);
    // Assistit té puntuacions negatives: la proporció no té sentit, factor neutre.
    const known = ref > 0 && sc > 0;
    return {
      date: r.date, session_id: r.session_id, exercise_id: r.exercise_id,
      groups: involvement(exercisesById[r.exercise_id], cfg),
      intensity: known ? clamp(1 + (sc / ref - cfg.intensity.pivot), cfg.intensity.min, cfg.intensity.max) : 1,
      intensityKnown: known,
      tonnage: volumeKg(r.read), reps: r.read.reps ?? 0, seconds: r.read.seconds ?? 0,
    };
  });
}

/** Recuperació ESTIMADA d'un grup a partir de la càrrega residual (decaïment exponencial). */
export function estimateRecovery(group, sessionLoads, today, cfg = INTEL_CONFIG) {
  const c = cfg.recovery;
  if (!sessionLoads.length) return { status: 'nodata', pct: null, residual: 0, reference: null, confidence: 'none' };
  const hist = sessionLoads.filter((s) => daysBetween(s.date, today) <= c.referenceDays).map((s) => s.load);
  const enough = hist.length >= c.minReferenceSessions;
  const reference = enough ? median(hist) : c.defaultReference;
  let residual = 0;
  for (const s of sessionLoads) {
    const age = daysBetween(s.date, today);
    if (age < 0 || age > c.lookbackDays) continue;
    const half = c.halfLifeHours[group] * clamp(s.load / reference, ...c.sizeScale);
    residual += s.load * 0.5 ** ((age * 24) / half);
  }
  const pct = Math.round(100 * (1 - Math.min(1, residual / reference)));
  const t = c.thresholds;
  return { status: pct < t.high ? 'high' : pct < t.mid ? 'mid' : pct < t.near ? 'near' : 'clear', pct, residual, reference, confidence: enough ? 'ok' : 'low' };
}

/** Anàlisi per grup: activitat recent, càrrega acumulada i recuperació estimada (tres coses diferents). */
export function analyzeMuscles(events, today, cfg = INTEL_CONFIG) {
  const past = events.filter((e) => e.date <= today);
  const firstDate = past.reduce((a, e) => (a == null || e.date < a ? e.date : a), null);
  const historyDays = firstDate ? daysBetween(firstDate, today) : 0;
  const out = {};
  for (const g of GROUPS) {
    const mine = past.filter((e) => g in e.groups);
    const st = { group: g, lastDate: null, daysSince: null, sets7: 0, weighted7: 0, sets28: 0, weighted28: 0, previousWeekly: 0, prevWeek: 0, tonnage28: 0, sessions28: 0,
      weeks: Array(8).fill(0), exercises: [], intensityShare: null };
    const sessions = new Map(), exs = new Map(), sess28 = new Set();
    let known = 0, prior4 = 0;
    for (const e of mine) {
      const w = e.groups[g], age = daysBetween(e.date, today);
      if (st.lastDate == null || e.date > st.lastDate) st.lastDate = e.date;
      const s = sessions.get(e.session_id) ?? { date: e.date, load: 0 };
      s.load += w * e.intensity; sessions.set(e.session_id, s);
      if (age < 7) { st.sets7++; st.weighted7 += w; }
      else if (age < 14) st.prevWeek += w;
      if (age >= 7 && age < 35) prior4 += w;
      if (age < 56) st.weeks[7 - Math.floor(age / 7)] += w;
      if (age < 28) {
        st.sets28++; st.weighted28 += w; st.tonnage28 += e.tonnage * w; sess28.add(e.session_id);
        if (e.intensityKnown) known++;
        const x = exs.get(e.exercise_id) ?? { id: e.exercise_id, sets: 0, role: w >= cfg.primaryWeight ? 'primary' : 'secondary', lastDate: e.date };
        x.sets++; if (e.date > x.lastDate) x.lastDate = e.date; exs.set(e.exercise_id, x);
      }
    }
    st.daysSince = st.lastDate ? daysBetween(st.lastDate, today) : null;
    st.sessions28 = sess28.size;
    st.previousWeekly = prior4 / 4;
    st.intensityShare = st.sets28 ? known / st.sets28 : null;
    st.exercises = [...exs.values()].sort((a, b) => (a.role === b.role ? b.sets - a.sets : a.role === 'primary' ? -1 : 1));
    st.recovery = estimateRecovery(g, [...sessions.values()], today, cfg);
    const l = cfg.load;
    let label = 'insufficient', ratio = null;
    if (historyDays >= l.minHistoryDays) {
      if (!st.previousWeekly) label = st.weighted7 ? 'new' : 'none';
      else { ratio = st.weighted7 / st.previousWeekly; label = ratio < l.below ? 'below' : ratio > l.above ? 'above' : 'usual'; }
    }
    st.load = { label, ratio };
    out[g] = st;
  }
  return out;
}

/** Exercicis amb sèries però sense grup muscular assignat (queden fora de l'anàlisi: es diu a la UI). */
export function unclassified(reads, exercisesById) {
  return [...new Set(reads.map((r) => r.exercise_id))].map((id) => exercisesById[id]).filter((e) => e && !e.muscle_group).map((e) => e.name);
}

/** Volum per grup entre dues dates (incloses): sèries, sèries ponderades, dies i exercicis que hi contribueixen. */
export function periodDistribution(events, from, to, cfg = INTEL_CONFIG) {
  const out = Object.fromEntries(GROUPS.map((g) => [g, { group: g, sets: 0, weighted: 0, sessions: new Set(), exercises: new Map() }]));
  const all = new Set();
  for (const e of events) {
    if (e.date < from || e.date > to) continue;
    all.add(e.session_id);
    for (const [g, w] of Object.entries(e.groups)) {
      const s = out[g]; s.sets++; s.weighted += w; s.sessions.add(e.session_id);
      const x = s.exercises.get(e.exercise_id) ?? { id: e.exercise_id, sets: 0, weighted: 0, role: w >= cfg.primaryWeight ? 'primary' : 'secondary' };
      x.sets++; x.weighted += w; s.exercises.set(e.exercise_id, x);
    }
  }
  for (const s of Object.values(out)) {
    s.sessions = s.sessions.size;
    s.exercises = [...s.exercises.values()].sort((a, b) => b.weighted - a.weighted);
  }
  return { groups: out, sessions: all.size };
}

/** Les últimes sessions que han treballat un grup, amb la càrrega comparada amb l'habitual. */
export function groupSessions(events, group, today, limit = 4, cfg = INTEL_CONFIG) {
  const bySession = new Map();
  for (const e of events) {
    if (!(group in e.groups) || e.date > today) continue;
    const w = e.groups[group];
    const s = bySession.get(e.session_id) ?? { session_id: e.session_id, date: e.date, weighted: 0, load: 0, exercises: new Map() };
    s.weighted += w; s.load += w * e.intensity;
    s.exercises.set(e.exercise_id, (s.exercises.get(e.exercise_id) ?? 0) + 1);
    bySession.set(e.session_id, s);
  }
  const all = [...bySession.values()].sort((a, b) => b.date.localeCompare(a.date));
  const ref = all.filter((s) => daysBetween(s.date, today) <= cfg.recovery.referenceDays).map((s) => s.load);
  const usual = ref.length >= cfg.recovery.minReferenceSessions ? median(ref) : null;
  return all.slice(0, limit).map((s) => ({ ...s, exercises: [...s.exercises].map(([id, sets]) => ({ id, sets })),
    relative: usual == null ? null : s.load > usual * cfg.load.above ? 'above' : s.load < usual * cfg.load.below ? 'below' : 'usual' }));
}
