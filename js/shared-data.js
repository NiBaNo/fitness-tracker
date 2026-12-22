// Dades derivades que comparteixen Inici, Intel·ligència i el generador.
import { buildReads } from './lib/history.js';
import { buildEvents, analyzeMuscles } from './lib/intel/engine.js';

export function analyse() {
  const today = todayISO();
  const exById = Object.fromEntries(state.exercises.map((e) => [e.id, e]));
  const reads = buildReads(state.workoutSets, state.sessions, state.exercises, state.measurements);
  const events = buildEvents(reads, exById);
  return { today, exById, reads, events, muscles: analyzeMuscles(events, today) };
}

// Exercicis de les rutines actives: es llegeixen una vegada per càrrega de dades.
let forRoutines = null, pending = null;
export function loadRoutineItems() {
  if (!state.user) return Promise.resolve([]);
  if (forRoutines === state.routines) return pending;
  const ids = state.routines.filter((r) => !r.archived_at).map((r) => r.id);
  forRoutines = state.routines;
  pending = !ids.length ? Promise.resolve((state.routineExercisesCache = []))
    : db.from('routine_exercises').select('routine_id,exercise_id').in('routine_id', ids).then(({ data, error }) => {
      if (error) { forRoutines = null; return state.routineExercisesCache ?? []; }
      return (state.routineExercisesCache = data ?? []);
    });
  return pending;
}
