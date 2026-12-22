// Generador sobre l'historial real del backup local (no és al repositori). Només lectura.
//   jsc -m tests/generator.historic.check.js
import { buildReads } from '../js/lib/history.js';
import { buildEvents, analyzeMuscles } from '../js/lib/intel/engine.js';
import { generateRoutine } from '../js/lib/generator.js';
import { CATALOG, catalogEntry } from '../js/lib/catalog.js';

const dir = 'backups/20261221/';
const J = (f) => JSON.parse(readFile(dir + f));
const rows = (t) => t.rows.map((r) => Object.fromEntries(t.columns.map((c, i) => [c, r[i]])));
const cls = {};
for (const m of readFile('supabase/migrations/20261221000000_ft2_schema.sql').matchAll(/\('([^']+)','(\w+)',(null|'\w+'),'\{([^}]*)\}'\)/g))
  cls[m[1]] = { tracking_type: m[2], muscle_group: m[3] === 'null' ? null : m[3].slice(1, -1), muscles_secondary: m[4] ? m[4].split(',') : [] };
const renamed = { 'Press Cames': 'Prensa de piernas', 'Push de Pecho Máquina': 'Press de pecho en máquina', 'Tríceps Cadira': 'Fondos en silla', 'Tríceps Politja': 'Extensión de tríceps en polea' };
const exercises = rows(J('exercises.json')).map((e) => ({ id: e.id, name: renamed[e.name] ?? e.name, equipment: e.equipment, ...cls[e.name] }));
for (const c of CATALOG) if (!exercises.some((e) => catalogEntry(e)?.name === c.name)) exercises.push({ ...c, id: 'new:' + c.name });
const sessions = rows(J('workout_sessions.json'));
const sets = [];
for (const part of ['workout_sets_part1.json', 'workout_sets_part2.json'])
  for (const [sid, , exs] of J(part).sessions) for (const [eid, ss] of exs) ss.forEach(([, n, weight, reps], i) => sets.push({ session_id: sid, exercise_id: eid, set_number: n ?? i + 1, weight, reps }));
const reads = buildReads(sets, sessions, exercises, rows(J('body_measurements.json')));
const today = sessions.map((s) => s.workout_date).sort().at(-1);
const muscles = analyzeMuscles(buildEvents(reads, Object.fromEntries(exercises.map((e) => [e.id, e]))), today);
const equipment = ['Mancuernas', 'Peso corporal', 'Barra de dominadas', 'Máquina', 'Polea'];
for (const [goal, focus] of [['hypertrophy', 'full'], ['strength', 'upper'], ['maintenance', 'lower'], ['hypertrophy', 'balance']]) {
  const r = generateRoutine({ goal, focus, exercises, reads, muscles, today, equipment });
  print(`\n== ${r.name}`);
  for (const i of r.items) print(`  ${i.name} · ${i.target_sets}×${i.target_duration_seconds ? i.target_duration_seconds + 's' : i.target_reps_min + '-' + i.target_reps_max} ${i.target_weight ? i.target_weight + 'kg' : ''} · ${i.notes}`);
}
