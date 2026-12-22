import { involvement, buildEvents, analyzeMuscles, estimateRecovery, unclassified } from '../js/lib/intel/engine.js';
import { routineDistribution } from '../js/lib/intel/routine.js';
import { exerciseTrends, records, recommendations } from '../js/lib/intel/insights.js';
import { buildReads } from '../js/lib/history.js';
import { addDays } from '../js/lib/calendar.js';
import { MUSCLES } from '../js/anatomy/paths.js';
import { MUSCLE_GROUPS } from '../js/lib/tracking.js';

let pass = 0, fail = 0;
const ok = (c, m) => { c ? pass++ : (fail++, print('FALLA: ' + m)); };
const eq = (a, b, m) => ok(JSON.stringify(a) === JSON.stringify(b), m + ' => ' + JSON.stringify(a) + ' !== ' + JSON.stringify(b));

const bench = { id: 'b', name: 'Press', tracking_type: 'external', muscle_group: 'chest', muscles_secondary: ['triceps', 'shoulders'] };
const row = { id: 'r', name: 'Rem', tracking_type: 'external', muscle_group: 'back', muscles_secondary: ['biceps'] };
const none = { id: 'n', name: 'Tennis', tracking_type: 'timed', muscle_group: null, muscles_secondary: [] };
const ex = { b: bench, r: row, n: none };
const today = '2026-12-21';

eq(involvement({ muscle_group: 'chest', muscles_secondary: ['chest', 'triceps', 'triceps'] }), { chest: 1, triceps: 0.5 }, 'sense duplicar grups');
eq(involvement(none), {}, 'sense classificació no aporta res');
eq(Object.keys(MUSCLE_GROUPS).filter((g) => ![...MUSCLES.front, ...MUSCLES.back].some((m) => m.group === g)), [], 'tots els grups són al mapa');
eq([...MUSCLES.front, ...MUSCLES.back].filter((m) => m.group && !(m.group in MUSCLE_GROUPS)).length, 0, 'el mapa no inventa grups');
for (const v of ['front', 'back']) eq(new Set(MUSCLES[v].map((m) => m.id)).size, MUSCLES[v].length, 'ids únics ' + v);

// Rutina
let d = routineDistribution([{ exercise_id: 'b', target_sets: '4' }, { exercise_id: 'r', target_sets: 2 }, { exercise_id: 'n', target_sets: 1 }], ex);
eq([d.totalSets, d.groups.chest.weighted, d.groups.triceps.weighted, d.groups.triceps.primary, d.groups.back.weighted, d.unclassified], [7, 4, 2, 0, 2, ['Tennis']], 'distribució de rutina');
eq(routineDistribution([{ exercise_id: 'b', target_sets: '' }], ex).groups, {}, 'camp de sèries buit');
eq(routineDistribution([{ exercise_id: 'b', target_sets: 8 }], ex).notes.length, 1, 'avís empenta sense tracció');

// Historial sintètic
const sessions = [], sets = [];
const add = (i, ago, exId, weight, n = 3, kind = 'working') => {
  const id = 's' + i; if (!sessions.some((s) => s.id === id)) sessions.push({ id, workout_date: addDays(today, -ago) });
  for (let k = 1; k <= n; k++) sets.push({ session_id: id, exercise_id: exId, set_number: k + (kind === 'warmup' ? 10 : 0), weight, reps: 8, set_kind: kind });
};
[[40, 20], [33, 20], [26, 20], [19, 22], [12, 24], [5, 26], [1, 28]].forEach(([ago, w], i) => add(i, ago, 'b', w));
add(6, 1, 'b', 10, 2, 'warmup');
const reads = buildReads(sets, sessions, Object.values(ex), []);
const events = buildEvents(reads, ex);
eq(events.length, 21, 'escalfament exclòs');
ok(events[0].intensity === 1 && !events[0].intensityKnown, 'intensitat neutra sense historial');
ok(events.at(-1).intensityKnown && events.at(-1).intensity > 1, 'intensitat alta coneguda');
const m = analyzeMuscles(events, today);
eq([m.chest.sets7, m.chest.weighted7, m.triceps.weighted7, m.chest.daysSince], [6, 6, 3, 1], 'activitat recent');
eq([m.back.recovery.status, m.back.recovery.pct, m.back.lastDate], ['nodata', null, null], 'mai entrenat ≠ recuperat');
ok(m.chest.recovery.status === 'high' || m.chest.recovery.status === 'mid', 'pit carregat ahir: ' + m.chest.recovery.pct);
ok(analyzeMuscles(events, addDays(today, 30)).chest.recovery.status === 'clear', 'sense càrrega passat un mes');

// Recuperació: 48 h no vol dir recuperat; una sessió grossa triga més.
const hist = (last) => [{ date: addDays(today, -30), load: 6 }, { date: addDays(today, -23), load: 6 }, { date: addDays(today, -16), load: 6 }, { date: addDays(today, -2), load: last }];
const normal = estimateRecovery('quads', hist(6), today), big = estimateRecovery('quads', hist(12), today);
ok(normal.pct < 90 && big.pct < normal.pct, `48 h: ${normal.pct} / ${big.pct}`);
eq(estimateRecovery('quads', [{ date: today, load: 3 }], today).confidence, 'low', 'poc historial = baixa fiabilitat');

const trends = exerciseTrends(reads, ex, today);
eq([trends.length, trends[0].status], [1, 'progression'], 'tendència a l\'alça');
ok(records(reads, ex).length > 0 && records(reads, ex).every((p) => p.date > sessions[0].workout_date), 'rècords amb referència prèvia');
const tips = recommendations({ muscles: m, trends, sessions, today });
ok(tips.some((t) => t.title.includes('Progressió a Press')), 'consell de millora');
ok(tips.every((t) => t.why && ['observed', 'estimate'].includes(t.kind)), 'cada consell justificat');
const empty = recommendations({ muscles: analyzeMuscles([], today), trends: [], sessions: [], today });
eq([empty.length, empty[0].title], [1, 'No hi ha sessions en els últims 28 dies'], 'sense dades no es conclou res');
eq(unclassified([{ exercise_id: 'n' }], ex), ['Tennis'], 'no classificats');

print(`\n${pass} proves d'intel·ligència OK, ${fail} fallades`);
if (fail) throw new Error('proves fallades');
