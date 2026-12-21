// Lògica pura de rutines i exercicis (sense DOM ni xarxa).
import { TRACKING_TYPES, MUSCLE_GROUPS } from './tracking.js';

export const MAX_SETS = 20;

export function newItem(exercise) {
  return {
    exercise_id: exercise.id, name: exercise.name, trackingType: exercise.tracking_type || 'external',
    target_sets: 3, target_reps_min: '', target_reps_max: '', target_weight: '', rest_seconds: '',
    target_duration_seconds: '', notes: '',
  };
}

export function itemFromRow(row) {
  const ex = row.exercises ?? {};
  const v = (x) => (x === null || x === undefined ? '' : String(x));
  return {
    exercise_id: row.exercise_id, name: ex.name ?? 'Exercici', trackingType: ex.tracking_type || 'external',
    target_sets: row.target_sets ?? 3, target_reps_min: v(row.target_reps_min), target_reps_max: v(row.target_reps_max),
    target_weight: v(row.target_weight), rest_seconds: v(row.rest_seconds),
    target_duration_seconds: v(row.target_duration_seconds), notes: row.notes ?? '',
  };
}

/** Mou un element amunt (-1) o avall (+1). Retorna una còpia; no muta l'original. */
export function moveItem(items, index, dir) {
  const j = index + dir;
  if (index < 0 || index >= items.length || j < 0 || j >= items.length) return items.slice();
  const out = items.slice();
  [out[index], out[j]] = [out[j], out[index]];
  return out;
}

export const removeItem = (items, index) => items.filter((_, i) => i !== index);

/** Afegeix exercicis que encara no hi són (un exercici només apareix una vegada per rutina). */
export function addExercises(items, exercises) {
  const have = new Set(items.map((i) => i.exercise_id));
  return items.concat(exercises.filter((e) => !have.has(e.id)).map(newItem));
}

const toInt = (v) => (v === '' || v === null || v === undefined ? null : Math.round(Number(v)));
const toNum = (v) => (v === '' || v === null || v === undefined ? null : Number(v));

/** Retorna una llista d'errors en català (buida = vàlid). */
export function validateRoutine(name, items) {
  const errors = [];
  if (!String(name ?? '').trim()) errors.push('Cal un nom per a la rutina.');
  items.forEach((it, i) => {
    const label = `${i + 1}. ${it.name}`;
    const sets = toInt(it.target_sets);
    if (!(sets >= 1 && sets <= MAX_SETS)) errors.push(`${label}: les sèries han d'estar entre 1 i ${MAX_SETS}.`);
    const lo = toInt(it.target_reps_min), hi = toInt(it.target_reps_max);
    if (lo !== null && hi !== null && lo > hi) errors.push(`${label}: el mínim de repeticions supera el màxim.`);
    for (const f of ['target_reps_min', 'target_reps_max', 'target_weight', 'rest_seconds', 'target_duration_seconds']) {
      const n = toNum(it[f]);
      if (n !== null && (!Number.isFinite(n) || n < 0)) errors.push(`${label}: valor no vàlid a ${f}.`);
    }
  });
  return errors;
}

/** Payload per a la funció SQL save_routine (p_items). L'ordre de l'array és l'ordre de la rutina. */
export function itemsToPayload(items) {
  return items.map((it) => ({
    exercise_id: it.exercise_id,
    target_sets: toInt(it.target_sets) ?? 3,
    target_reps_min: it.trackingType === 'timed' ? null : toInt(it.target_reps_min),
    target_reps_max: it.trackingType === 'timed' ? null : toInt(it.target_reps_max),
    target_weight: it.trackingType === 'timed' ? null : toNum(it.target_weight),
    rest_seconds: toInt(it.rest_seconds),
    target_duration_seconds: it.trackingType === 'timed' ? toInt(it.target_duration_seconds) : null,
    notes: String(it.notes ?? '').trim() || null,
  }));
}

/**
 * Una rutina només es pot eliminar de veritat si no té cap sessió ni programació completada.
 * En qualsevol altre cas s'arxiva (la base de dades ho fa complir igualment amb un trigger).
 */
export function routineHasHistory(routineId, sessions, scheduled) {
  return sessions.some((s) => s.routine_id === routineId) ||
    scheduled.some((w) => w.routine_id === routineId && w.status === 'completed');
}

/** Valida i construeix la fila d'un exercici personalitzat. Retorna {errors, row}. */
export function buildExerciseRow(form, userId, existing = []) {
  const errors = [];
  const name = String(form.name ?? '').trim();
  if (!name) errors.push('Cal un nom.');
  else if (existing.some((e) => e.id !== form.id && !e.archived_at && e.name.trim().toLowerCase() === name.toLowerCase()))
    errors.push('Ja tens un exercici amb aquest nom.');
  if (!(form.tracking_type in TRACKING_TYPES)) errors.push('Tria el tipus de registre.');
  if (form.muscle_group && !(form.muscle_group in MUSCLE_GROUPS)) errors.push('Grup muscular no vàlid.');
  const secondary = (form.muscles_secondary ?? []).filter((m) => m in MUSCLE_GROUPS && m !== form.muscle_group);
  const row = {
    user_id: userId, name, tracking_type: form.tracking_type,
    muscle_group: form.muscle_group || null, muscles_secondary: [...new Set(secondary)],
    category: form.category?.trim() || (MUSCLE_GROUPS[form.muscle_group] ?? 'Altres'),
    primary_muscle: MUSCLE_GROUPS[form.muscle_group] ?? '', // text antic, per a la vista antiga
    equipment: form.equipment?.trim() || '', is_system: false,
  };
  return { errors, row };
}
