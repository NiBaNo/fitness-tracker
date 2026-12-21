// Detecta si l'esquema 2.0 és present a Supabase (les columnes noves existeixen).
// Mentre no ho sigui, els mòduls 2.0 cedeixen el control al codi antic d'app.js.
let cached = null;
export let schemaIsReady = false;

export function checkSchema() {
  cached ??= Promise.all([
    db.from('workout_sets').select('tracking_type_snapshot').limit(1),
    db.from('routines').select('archived_at').limit(1),
    db.from('exercises').select('tracking_type').limit(1),
  ]).then((rs) => {
    schemaIsReady = rs.every((r) => !r.error);
    if (!schemaIsReady) console.info('[FT2] Esquema 2.0 no detectat: es manté el comportament antic.');
    return schemaIsReady;
  }).catch(() => (schemaIsReady = false));
  return cached;
}
