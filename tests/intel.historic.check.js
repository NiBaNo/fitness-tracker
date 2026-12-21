// El motor d'intel·ligència sobre l'historial real del backup local (no és al repositori). Només lectura.
//   jsc -m tests/intel.historic.check.js
import { buildReads } from '../js/lib/history.js';
import { buildEvents, analyzeMuscles } from '../js/lib/intel/engine.js';
import { exerciseTrends, records, recommendations } from '../js/lib/intel/insights.js';
import { routineDistribution } from '../js/lib/intel/routine.js';

const dir = 'backups/20261221/';
const J = (f) => JSON.parse(readFile(dir + f));
const rows = (t) => t.rows.map((r) => Object.fromEntries(t.columns.map((c, i) => [c, r[i]])));
const cls = {};
for (const m of readFile('supabase/migrations/20261221000000_ft2_schema.sql').matchAll(/\('([^']+)','(\w+)',(null|'\w+'),'\{([^}]*)\}'\)/g))
  cls[m[1]] = { tracking_type: m[2], muscle_group: m[3] === 'null' ? null : m[3].slice(1, -1), muscles_secondary: m[4] ? m[4].split(',') : [] };
const exercises = rows(J('exercises.json')).map((e) => ({ id: e.id, name: e.name, ...cls[e.name] }));
const exById = Object.fromEntries(exercises.map((e) => [e.id, e]));
const sessions = rows(J('workout_sessions.json'));
const sets = [];
for (const part of ['workout_sets_part1.json', 'workout_sets_part2.json'])
  for (const [sid, , exs] of J(part).sessions) for (const [eid, ss] of exs) ss.forEach(([, n, weight, reps], i) => sets.push({ session_id: sid, exercise_id: eid, set_number: n ?? i + 1, weight, reps }));
const reads = buildReads(sets, sessions, exercises, rows(J('body_measurements.json')));
const today = sessions.map((s) => s.workout_date).sort().at(-1);
const events = buildEvents(reads, exById);
const muscles = analyzeMuscles(events, today);
print(`Sèries efectives ${events.length}, amb intensitat coneguda ${events.filter((e) => e.intensityKnown).length}, data de referència ${today}`);
for (const m of Object.values(muscles))
  print(`${m.group.padEnd(11)} últim ${m.lastDate ?? '—'}  7d ${m.weighted7}  28d ${m.weighted28}  prev/set ${m.previousWeekly.toFixed(1)}  càrrega ${m.load.label}  rec ${m.recovery.pct} ${m.recovery.status}`);
const trends = exerciseTrends(reads, exById, today);
print('Tendències: ' + trends.map((t) => `${t.name}=${t.status}`).join('; '));
print('Rècords: ' + records(reads, exById).length);
for (const t of recommendations({ muscles, trends, sessions, today })) print(`- [${t.kind}] ${t.title} — ${t.why}`);

// Informe complet amb l'historial real (s'escriu per sortida per poder-lo revisar).
import { reportHTML } from '../js/lib/report.js';
const html = reportHTML({ profile: rows(J('profiles.json'))[0], sessions, sets, exercises, routines: rows(J('routines.json')), routineExercises: rows(J('routine_exercises.json')),
  measurements: rows(J('body_measurements.json')), scheduled: rows(J('scheduled_workouts.json')), recurrences: rows(J('workout_recurrences.json')) }, { today });
print(`Informe: ${Math.round(html.length / 1024)} KB · valors trencats: ${(html.match(/NaN|undefined|Infinity|\[object/g) || []).length}`);
if (typeof arguments !== 'undefined' && arguments[0] === 'html') print('<<<HTML\n' + html);
