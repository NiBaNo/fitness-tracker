// Estadístiques: rècords, estancament i distribució muscular.
import { interpretSet, isUsable, volumeKg, estimated1RM } from './tracking.js';

// Pes de cada grup muscular: el principal compta 1,0 i cada secundari 0,5 (vegeu docs/METODOLOGIA.md).
export const PRIMARY_WEIGHT = 1.0;
export const SECONDARY_WEIGHT = 0.5;

/** Mètrica "de rendiment" d'una sèrie segons la modalitat; com més gran, millor. */
export function performanceScore(r) {
  switch (r.type) {
    // Tendència: Epley sense límit de repeticions (el rècord d'1RM sí que el té, vegeu detectPRs).
    case 'external': return r.loadKg && r.reps ? r.loadKg * (1 + r.reps / 30) : null;
    case 'bodyweight': return r.reps ?? null;
    case 'bodyweight_added': return r.loadKg ? r.loadKg + r.reps / 100 : (r.reps ?? null);
    case 'assisted': return r.reps ? -(r.loadKg ?? 0) + r.reps / 100 : null; // menys ajuda = millor
    case 'timed': return r.seconds ?? null;
    default: return null;
  }
}

/**
 * Detecta rècords per modalitat sobre sèries ordenades cronològicament.
 * Retorna una llista d'esdeveniments {index, kind, value}. Només sèries útils i de treball.
 * Un rècord només es compta si hi ha referència prèvia (la primera sèrie no és rècord).
 */
export function detectPRs(items) {
  const best = {};
  const events = [];
  items.forEach((it, index) => {
    const r = it.read;
    if (!isUsable(r) || it.set_kind === 'warmup') return;
    const cand = [];
    if (r.type === 'external') {
      if (r.loadKg) cand.push(['max_weight', r.loadKg]);
      const rm = estimated1RM(r.loadKg, r.reps); if (rm) cand.push(['est_1rm', rm]);
      const v = volumeKg(r); if (v) cand.push(['set_volume', v]);
    } else if (r.type === 'timed') {
      if (r.seconds) cand.push(['max_seconds', r.seconds]);
    } else {
      if (r.reps) cand.push(['max_reps', r.reps]);
      if (r.type === 'bodyweight_added' && r.loadKg) cand.push(['max_added_weight', r.loadKg]);
      if (r.type === 'assisted') cand.push(['min_assistance', -(r.loadKg ?? 0)]);
    }
    for (const [kind, value] of cand) {
      if (best[kind] !== undefined && value > best[kind] + 1e-9) events.push({ index, kind, value });
      if (best[kind] === undefined || value > best[kind]) best[kind] = value;
    }
  });
  return events;
}

/**
 * Estancament prudent. Per sessions (millor sèrie de cada una), cronològiques.
 * Només es parla d'estancament amb ≥ 5 sessions, ≥ 3 setmanes de marge i cap millora
 * a les últimes 4 sessions respecte al millor anterior. En cas contrari, no es conclou res.
 */
export function stagnation(sessionBests) {
  const n = sessionBests.length;
  if (n < 5) return { status: 'insufficient', message: 'Encara no hi ha prou sessions per valorar la tendència.' };
  const recent = sessionBests.slice(-4);
  const prior = sessionBests.slice(0, -4);
  const spanDays = (new Date(recent.at(-1).date) - new Date(recent[0].date)) / 86400000;
  if (spanDays < 21) return { status: 'insufficient', message: 'Les últimes sessions són massa properes per valorar la tendència.' };
  const priorBest = Math.max(...prior.map((s) => s.score));
  const recentBest = Math.max(...recent.map((s) => s.score));
  if (recentBest > priorBest + 1e-9) return { status: 'progressing', message: 'Estàs millorant: has superat el teu millor anterior.' };
  const first = recent[0].score, last = recent.at(-1).score;
  if (last < first - 1e-9) return { status: 'declining', message: 'Rendiment una mica per sota; pot ser fatiga o variació normal.' };
  return { status: 'stable', message: 'Sense millores en les últimes 4 sessions. Pot ser estabilitat; considera variar càrrega, repeticions o descans.' };
}

/** Distribució per grup muscular: sèries ponderades (principal 1,0, secundari 0,5). */
export function muscleDistribution(items, exercisesById) {
  const acc = {};
  for (const it of items) {
    if (!isUsable(it.read) || it.set_kind === 'warmup') continue;
    const ex = exercisesById[it.exercise_id];
    if (!ex) continue;
    if (ex.muscle_group) acc[ex.muscle_group] = (acc[ex.muscle_group] ?? 0) + PRIMARY_WEIGHT;
    for (const m of ex.muscles_secondary ?? []) acc[m] = (acc[m] ?? 0) + SECONDARY_WEIGHT;
  }
  return acc;
}

/** Resum d'un exercici en una sessió. */
export function summarizeSession(readSets) {
  const used = readSets.filter((r) => isUsable(r.read) && r.set_kind !== 'warmup');
  return {
    sets: used.length,
    reps: used.reduce((a, r) => a + (r.read.reps ?? 0), 0),
    seconds: used.reduce((a, r) => a + (r.read.seconds ?? 0), 0),
    volumeKg: used.reduce((a, r) => a + volumeKg(r.read), 0),
    excluded: readSets.length - used.length,
  };
}

export { interpretSet };
