// Model de l'entrenament en curs: esborrany, valors per defecte i conversió a files de la BD.
// Sense DOM ni xarxa, per poder-ho provar en local.
import { interpretSet, isUsable } from './tracking.js';
import { SessionTimers } from './timers.js';

export const DRAFT_VERSION = 2;
export const draftKey = (userId) => `fitness-active-workout-v2-${userId}`;

export const emptySet = (kind = 'working') =>
  ({ kind, weight: '', reps: '', seconds: '', added: '', assist: '', rest: '', completed: false });

const fmt = (n) => (n === null || n === undefined ? '' : String(Math.round(n * 100) / 100));

/**
 * Valors per defecte d'una sèrie a partir de l'última sessió on es va fer l'exercici.
 * Només s'hi copien camps fiables (mai un pes antic descartat). No modifica l'historial.
 * @param lastSets files de workout_sets (només de la darrera sessió, ordenades per set_number)
 */
export function prefillSets(exercise, lastSets, targetSets, ctx = {}) {
  const reads = lastSets
    .filter((s) => (s.set_kind ?? 'working') !== 'warmup')
    .map((s) => interpretSet(s, exercise, ctx))
    .filter(isUsable);
  const n = Math.max(targetSets || 3, 1);
  return Array.from({ length: n }, (_, i) => {
    const r = reads[i] ?? reads.at(-1);
    const s = emptySet();
    if (!r) return s;
    if (r.type === 'timed') s.seconds = fmt(r.seconds);
    else {
      s.reps = fmt(r.reps);
      if (r.type === 'external' && r.loadKg) s.weight = fmt(r.loadKg);
      if (r.type === 'bodyweight_added' && r.loadKg) s.added = fmt(r.loadKg);
      if (r.type === 'assisted' && r.loadKg) s.assist = fmt(r.loadKg);
    }
    return s;
  });
}

/** Text curt de l'última sessió per mostrar sota el títol de l'exercici. */
export function describeLast(exercise, lastSets, ctx = {}) {
  const parts = lastSets
    .filter((s) => (s.set_kind ?? 'working') !== 'warmup')
    .map((s) => interpretSet(s, exercise, ctx))
    .filter(isUsable)
    .map((r) => {
      if (r.type === 'timed') return `${r.seconds}s`;
      if (r.type === 'external') return `${fmt(r.loadKg)} kg × ${r.reps}`;
      if (r.type === 'bodyweight_added') return `${r.loadKg ? '+' + fmt(r.loadKg) + ' kg ' : ''}× ${r.reps}`;
      if (r.type === 'assisted') return `−${fmt(r.loadKg)} kg × ${r.reps}`;
      return `${r.reps} reps`;
    });
  return parts.join(' · ');
}

/** Una sèrie està "plena" si té les dades mínimes per a la seva modalitat. */
export function isSetFilled(type, s) {
  const has = (v) => v !== '' && v !== null && Number.isFinite(Number(v));
  if (type === 'timed') return has(s.seconds) && Number(s.seconds) > 0;
  if (!has(s.reps) || Number(s.reps) <= 0) return false;
  if (type === 'external') return has(s.weight) && Number(s.weight) >= 0;
  return true; // pes corporal, llast i assistència: el llast pot ser buit (= 0)
}

const numOrNull = (v) => (v === '' || v === null || v === undefined || !Number.isFinite(Number(v)) ? null : Number(v));

/** Converteix l'esborrany en files de workout_sets (només les sèries completades i plenes). */
export function draftToSetRows(draft, userId, sessionId) {
  const rows = [];
  for (const ex of draft.exercises) {
    let n = 0;
    for (const s of ex.sets) {
      if (!s.completed || !isSetFilled(ex.trackingType, s)) continue;
      n += 1;
      const t = ex.trackingType;
      rows.push({
        user_id: userId, session_id: sessionId, exercise_id: ex.exerciseId, set_number: n,
        weight: t === 'external' ? numOrNull(s.weight) : null,
        reps: t === 'timed' ? null : numOrNull(s.reps),
        duration_seconds: t === 'timed' ? numOrNull(s.seconds) : null,
        added_weight_kg: t === 'bodyweight_added' ? (numOrNull(s.added) ?? 0) : null,
        assistance_kg: t === 'assisted' ? (numOrNull(s.assist) ?? 0) : null,
        tracking_type_snapshot: t,
        set_kind: s.kind === 'warmup' ? 'warmup' : 'working',
        rest_seconds: numOrNull(s.rest),
      });
    }
  }
  return rows;
}

/**
 * Crea un esborrany nou. `lastByExercise`: {exerciseId: [files de la darrera sessió]}.
 * Si hi ha un esborrany antic de la mateixa rutina, el conserva (sessió interrompuda).
 */
export function createDraft({ routine, items, scheduledId, workoutDate, now, lastByExercise = {}, ctx = {} }) {
  return {
    v: DRAFT_VERSION, routineId: routine.id, routineName: routine.name, scheduledId: scheduledId || null,
    workoutDate, startedAt: now, currentIndex: 0, timers: new SessionTimers(() => now).snapshot(),
    exercises: items.map((it) => {
      const ex = it.exercises ?? {};
      const trackingType = ex.tracking_type || 'external';
      const last = lastByExercise[it.exercise_id] ?? [];
      return {
        exerciseId: it.exercise_id, name: ex.name, trackingType,
        restSeconds: it.rest_seconds ?? null, targetRepsMin: it.target_reps_min ?? null,
        targetRepsMax: it.target_reps_max ?? null, targetDuration: it.target_duration_seconds ?? null,
        lastText: describeLast({ tracking_type: trackingType }, last, ctx),
        sets: prefillSets({ tracking_type: trackingType }, last, it.target_sets, ctx),
      };
    }),
  };
}

/** Valida i normalitza un esborrany carregat de localStorage. Retorna null si no és usable. */
export function normalizeDraft(raw) {
  if (!raw || raw.v !== DRAFT_VERSION || !Array.isArray(raw.exercises) || !raw.routineId) return null;
  raw.currentIndex = Math.min(Math.max(Number(raw.currentIndex) || 0, 0), raw.exercises.length - 1);
  for (const ex of raw.exercises) ex.sets = (ex.sets ?? []).map((s) => ({ ...emptySet(), ...s }));
  return raw;
}
