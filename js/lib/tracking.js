// Modalitats de registre i interpretació de sèries (noves i històriques).
// Cap funció modifica les dades originals: només n'extreu una lectura interpretada.

export const TRACKING_TYPES = {
  external:         { label: 'Pes extern',               usesReps: true,  usesLoad: true  },
  bodyweight:       { label: 'Pes corporal',             usesReps: true,  usesLoad: false },
  bodyweight_added: { label: 'Pes corporal + llast',     usesReps: true,  usesLoad: true  },
  assisted:         { label: 'Assistit',                 usesReps: true,  usesLoad: true  },
  timed:            { label: 'Temps / isomètric',        usesReps: false, usesLoad: false },
};

export const MUSCLE_GROUPS = {
  chest: 'Pit', back: 'Esquena', shoulders: 'Espatlles', biceps: 'Bíceps', triceps: 'Tríceps',
  forearms: 'Avantbraç', quads: 'Quàdriceps', hamstrings: 'Isquiotibials', glutes: 'Glutis',
  calves: 'Bessons', abs: 'Abdomen',
};

// Tolerància (kg) per considerar que un pes antic és "el pes corporal" de l'usuari.
export const BODYWEIGHT_TOLERANCE_KG = 3;

const num = (v) => (v === null || v === undefined || v === '' ? null : Number(v));

/**
 * Interpreta una sèrie. Retorna:
 *  type     modalitat aplicada
 *  level    'ok' | 'reps_only' | 'ambiguous' | 'empty'
 *  reps     repeticions utilitzables (o null)
 *  seconds  durada utilitzable en segons (o null)
 *  loadKg   càrrega externa/afegida/assistència utilitzable (o null)
 *  note     motiu de la classificació (per mostrar a la UI)
 *
 * @param set  {weight, reps, duration_seconds, added_weight_kg, assistance_kg, tracking_type_snapshot}
 * @param ex   {tracking_type}
 * @param ctx  {bodyWeightKg}  pes corporal proper a la data (opcional; millora la lectura antiga)
 */
export function interpretSet(set, ex, ctx = {}) {
  const weight = num(set.weight) ?? 0;
  const reps = num(set.reps) ?? 0;
  const dur = num(set.duration_seconds);
  const snap = set.tracking_type_snapshot || null;
  const type = snap || ex?.tracking_type || 'external';
  const out = { type, level: 'ok', reps: null, seconds: null, loadKg: null, note: '' };

  // --- Sèries 2.0: tenen snapshot, són fiables per construcció ---------------------
  if (snap) {
    if (type === 'timed') {
      out.seconds = dur ?? 0;
      if (!out.seconds) out.level = 'empty';
      return out;
    }
    out.reps = reps;
    if (!reps) { out.level = 'empty'; return out; }
    if (type === 'external') out.loadKg = weight;
    else if (type === 'bodyweight_added') out.loadKg = num(set.added_weight_kg) ?? 0;
    else if (type === 'assisted') out.loadKg = num(set.assistance_kg) ?? 0;
    return out;
  }

  // --- Sèries històriques (sense snapshot) ----------------------------------------
  const bw = num(ctx.bodyWeightKg);
  const nearBodyWeight = bw !== null && Math.abs(weight - bw) <= BODYWEIGHT_TOLERANCE_KG;

  if (type === 'timed') {
    // Els segons es guardaven a `reps`.
    const secs = dur ?? reps;
    if (!secs) { out.level = 'empty'; return out; }
    out.seconds = secs;
    if (weight === 0 || nearBodyWeight) { out.note = ''; }
    else { out.level = 'reps_only'; out.note = 'Pes antic sense explicació: es conserva però no es fa servir.'; }
    return out;
  }

  if (!reps) { out.level = 'empty'; return out; }
  out.reps = reps;

  if (type === 'bodyweight') {
    if (weight === 0 || nearBodyWeight) return out;
    out.level = 'reps_only';
    out.note = 'Pes antic sense explicació: es conserva però no es fa servir.';
    return out;
  }

  if (type === 'bodyweight_added' || type === 'assisted') {
    if (weight === 0) { out.loadKg = 0; return out; }
    if (nearBodyWeight) { out.level = 'reps_only'; out.note = 'El pes antic coincideix amb el pes corporal.'; return out; }
    out.loadKg = weight;
    out.note = type === 'assisted' ? 'Pes antic interpretat com a assistència.' : 'Pes antic interpretat com a llast afegit.';
    return out;
  }

  // external
  if (weight > 0) { out.loadKg = weight; return out; }
  out.level = 'ambiguous';
  out.note = 'Repeticions sense pes: potser no es va registrar.';
  return out;
}

/** Una sèrie s'inclou a les estadístiques si es pot llegir amb prou seguretat. */
export const isUsable = (r) => r.level === 'ok' || r.level === 'reps_only';

/** Volum en kg: només per a pes extern (mai per a pes corporal ni temporitzats). */
export function volumeKg(r) {
  return r.type === 'external' && r.level === 'ok' && r.reps && r.loadKg ? r.reps * r.loadKg : 0;
}

/** 1RM estimat (Epley). Només té sentit per a pes extern amb ≤ 12 repeticions. */
export function estimated1RM(loadKg, reps) {
  if (!loadKg || !reps || reps > 12) return null;
  return reps === 1 ? loadKg : loadKg * (1 + reps / 30);
}
