// Supabase fals per a proves visuals locals (cap xarxa, cap dada real). Només s'usa des de tests/harness/app.html.
(() => {
  const uid = 'u1', today = new Date(), iso = (d) => d.toISOString().slice(0, 10);
  const ago = (n) => { const d = new Date(today); d.setDate(d.getDate() - n); return iso(d); };
  const ex = [
    { id: 'e1', name: 'Press banca amb manuelles', tracking_type: 'external', is_system: true, primary_muscle: 'chest', muscle_group: 'chest', muscles_secondary: ['triceps','shoulders'] },
    { id: 'e2', name: 'Dominades', tracking_type: 'bodyweight', is_system: true, primary_muscle: 'back', muscle_group: 'back', muscles_secondary: ['biceps'] },
    { id: 'e3', name: 'Fons amb llast', tracking_type: 'bodyweight_added', is_system: true, primary_muscle: 'triceps', muscle_group: 'triceps', muscles_secondary: ['chest','shoulders'] },
    { id: 'e4', name: 'Dominades assistides', tracking_type: 'assisted', is_system: true, primary_muscle: 'back', muscle_group: 'back', muscles_secondary: ['biceps'] },
    { id: 'e5', name: 'Planxa isomètrica', tracking_type: 'timed', is_system: true, primary_muscle: 'core', muscle_group: 'abs', muscles_secondary: ['shoulders'] },
  ];
  ex.push({ id: 'e6', name: 'Sentadeta amb manuella', tracking_type: 'external', is_system: true, muscle_group: 'quads', muscles_secondary: ['glutes'] });
  ex[0].equipment = 'Mancuernas'; ex[5].equipment = 'Mancuernas';
  [['Press militar con mancuernas', 'shoulders', ['triceps'], 'Mancuernas'], ['Curl de bíceps con mancuernas', 'biceps', [], 'Mancuernas'], ['Peso muerto rumano con mancuernas', 'hamstrings', ['glutes'], 'Mancuernas'], ['Crunch abdominal', 'abs', [], 'Peso corporal'], ['Extensión de tríceps sobre la cabeza', 'triceps', [], 'Mancuernas']]
    .forEach(([name, muscle_group, muscles_secondary, equipment], i) => ex.push({ id: 'c' + i, name, muscle_group, muscles_secondary, equipment, is_system: true, tracking_type: muscle_group === 'abs' ? 'bodyweight' : 'external' }));
  const routines = [
    { id: 'r1', user_id: uid, name: 'Empenta A', description: 'Pit, espatlla i tríceps', color: '#b7f36b', created_at: ago(40) },
    { id: 'r2', user_id: uid, name: 'Tracció B', description: 'Esquena i bíceps', color: '#6ea8ff', created_at: ago(39) },
  ];
  const sessions = [0, 2, 4, 7, 9, 11, 14].map((n, i) => ({ id: 's' + i, user_id: uid, routine_id: i % 2 ? 'r2' : 'r1', routine_name_snapshot: i % 2 ? 'Tracció B' : 'Empenta A', workout_date: ago(n), duration_seconds: 3000 + i * 240 }));
  const sets = [];
  sessions.forEach((s, i) => ex.slice(0, 2).forEach((e) => [1, 2, 3].forEach((k) => sets.push({ id: s.id + e.id + k, user_id: uid, session_id: s.id, exercise_id: e.id, set_number: k, weight: e.id === 'e1' ? 40 + i : null, reps: 8 + k, tracking_type_snapshot: e.tracking_type, set_kind: 'working', created_at: s.workout_date + 'T10:00:00Z' }))));
  sessions.forEach((s) => [1, 2, 3].forEach((k) => sets.push({ id: s.id + 'c' + k, user_id: uid, session_id: s.id, exercise_id: 'c0', set_number: k, weight: 12, reps: 10, tracking_type_snapshot: 'external', set_kind: 'working' })));
  [2, 9, 16].forEach((n) => { const s = sessions.find((x) => x.workout_date === ago(n)); if (s) [1, 2, 3, 4].forEach((k) => sets.push({ id: s.id + 'q' + k, user_id: uid, session_id: s.id, exercise_id: 'e6', set_number: k, weight: 30, reps: 10, tracking_type_snapshot: 'external', set_kind: 'working', created_at: s.workout_date + 'T10:30:00Z' })); });
  const meas = Array.from({ length: 14 }, (_, i) => ({ id: 'm' + i, user_id: uid, measurement_date: ago(60 - i * 4), weight_kg: 82 - i * 0.3, waist_cm: 84 - i * .2 }));
  const re = [
    { id: 'x0', routine_id: 'r2', exercise_id: 'e2', exercise_order: 0, target_sets: 3, exercises: ex[1] },
    { id: 'x1', routine_id: 'r1', exercise_id: 'e1', exercise_order: 0, target_sets: 3, target_reps_min: 6, target_reps_max: 10, rest_seconds: 90, exercises: ex[0] },
    { id: 'x2', routine_id: 'r1', exercise_id: 'e2', exercise_order: 1, target_sets: 4, target_reps_min: 5, target_reps_max: 8, rest_seconds: 120, exercises: ex[1] },
    { id: 'x3', routine_id: 'r1', exercise_id: 'e3', exercise_order: 2, target_sets: 3, target_reps_min: 6, target_reps_max: 10, rest_seconds: 90, exercises: ex[2] },
    { id: 'x4', routine_id: 'r1', exercise_id: 'e4', exercise_order: 3, target_sets: 3, target_reps_min: 6, target_reps_max: 10, rest_seconds: 90, exercises: ex[3] },
    { id: 'x6', routine_id: 'r1', exercise_id: 'c0', exercise_order: 5, target_sets: 3, target_reps_min: 8, target_reps_max: 12, rest_seconds: 90, exercises: ex[6] },
    { id: 'x5', routine_id: 'r1', exercise_id: 'e5', exercise_order: 4, target_sets: 3, target_duration_seconds: 45, rest_seconds: 60, exercises: ex[4] },
  ];
  const sched = [{ id: 'sc1', user_id: uid, routine_id: 'r1', workout_date: iso(today), status: 'scheduled', routines: { name: 'Empenta A', color: '#b7f36b' } }, { id: 'sc2', user_id: uid, routine_id: 'r2', workout_date: ago(-2), status: 'scheduled', routines: { name: 'Tracció B', color: '#6ea8ff' } }];
  if (new URLSearchParams(location.search).get('long')) {
    routines[0].name = 'Entrenament complet de tren superior i inferior amb core avançat';
    routines[0].description = 'Descripció molt llarga '.repeat(8);
    ex[0].name = 'Press de banca inclinat amb manuelles i agafada neutra alternada'; ex[1].name = new URLSearchParams(location.search).get('long') === '2' ? 'Dominades supinades amb pes addicional i agafada ampla' : 'Dominades_supinades_amb_pes_addicional_sense_espais_al_nom';
    sessions.forEach((s) => { s.routine_name_snapshot = routines[0].name + ' ' + s.id; });
    meas.forEach((m, i) => { m.weight_kg = 123.456 + i; });
  }
  const data = { profiles: { id: uid, name: 'Nil', height_cm: 180 }, routines, exercises: ex, routine_exercises: re, scheduled_workouts: sched, body_measurements: meas, workout_sessions: sessions, workout_recurrences: [], workout_sets: sets };
  const builder = (table) => {
    let single = false;
    const p = new Proxy(function () {}, {
      get(_, k) {
        if (k === 'then') return (res) => res({ data: single ? (Array.isArray(data[table]) ? data[table][0] : data[table]) : data[table], error: null });
        if (k === 'maybeSingle' || k === 'single') return () => { single = true; return p; };
        return () => p;
      },
    });
    return p;
  };
  window.supabase = { createClient: () => ({
    auth: { getSession: async () => ({ data: { session: { user: { id: uid, email: 'test@example.com' } } } }), onAuthStateChange: (cb) => { window.__auth = () => cb('SIGNED_IN', { user: { id: uid, email: 'test@example.com' } }); }, signOut: async () => {}, signInWithPassword: async () => ({}) },
    from: builder, rpc: async () => ({ data: null, error: null }),
  }) };
  window.__errors = [];
  window.addEventListener('error', (e) => window.__errors.push(e.message));
  window.addEventListener('unhandledrejection', (e) => window.__errors.push('promise: ' + (e.reason?.message || e.reason)));
})();
