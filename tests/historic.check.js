// Comprovació sobre dades reals del backup (local, no al repositori). Ús:
//   jsc -m tests/historic.check.js
import { interpretSet, isUsable, volumeKg } from '../js/lib/tracking.js';
const dir = 'backups/20261221/';
const J = (f) => JSON.parse(readFile(dir + f));
const rows = (t) => t.rows.map((r) => Object.fromEntries(t.columns.map((c, i) => [c, r[i]])));
const migration = readFile('supabase/migrations/20261221000000_ft2_schema.sql');
const types = {};
for (const m of migration.matchAll(/\('([^']+)','(\w+)',(?:null|'\w+'),'\{[^}]*\}'\)/g)) types[m[1]] = m[2];
const exById = Object.fromEntries(rows(J('exercises.json')).map((e) => [e.id, { name: e.name, tracking_type: types[e.name] }]));
const sessions = Object.fromEntries(rows(J('workout_sessions.json')).map((s) => [s.id, s.workout_date]));
const bws = rows(J('body_measurements.json')).filter((m) => m.weight_kg).map((m) => ({ d: String(m.measurement_date), w: Number(m.weight_kg) }));
const bwAt = (d) => bws.reduce((b, m) => (!b || Math.abs(new Date(m.d) - new Date(d)) < Math.abs(new Date(b.d) - new Date(d)) ? m : b), null)?.w ?? null;

const counts = {}, perEx = {};
let vol = 0, total = 0, naive = 0;
for (const part of ['workout_sets_part1.json', 'workout_sets_part2.json'])
  for (const [sid, , exs] of J(part).sessions)
    for (const [eid, ss] of exs)
      for (const [, , weight, reps] of ss) {
        const ex = exById[eid]; const r = interpretSet({ weight, reps }, ex, { bodyWeightKg: bwAt(sessions[sid]) });
        counts[r.level] = (counts[r.level] || 0) + 1; total++;
        const k = ex.name + ' [' + ex.tracking_type + ']'; perEx[k] = perEx[k] || {};
        perEx[k][r.level] = (perEx[k][r.level] || 0) + 1;
        vol += volumeKg(r); naive += weight * reps;
      }
print('Sèries:', total, JSON.stringify(counts));
print('Volum antic (pes x reps de TOTES les sèries):', naive, 'kg');
print('Volum 2.0 (només pes extern interpretable):', vol, 'kg');
for (const k of Object.keys(perEx).sort()) print('  ' + k + ' ' + JSON.stringify(perEx[k]));
