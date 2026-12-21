import { interpretSet, volumeKg, estimated1RM } from '../js/lib/tracking.js';
import { detectPRs, stagnation, muscleDistribution, summarizeSession, performanceScore } from '../js/lib/stats.js';
import { prefillSets, describeLast, isSetFilled, draftToSetRows, createDraft, normalizeDraft } from '../js/lib/workout.js';
import { newItem, itemFromRow, moveItem, removeItem, addExercises, validateRoutine, itemsToPayload, routineHasHistory, buildExerciseRow } from '../js/lib/routines.js';
import { csvCell, toCSV, crc32, utf8, zipStore, buildExportFiles } from '../js/lib/export.js';
import { reportHTML } from '../js/lib/report.js';
import { entriesForDate, cancelOps, moveOps, editOps, endRecurrencePatch, streak, addDays } from '../js/lib/calendar.js';
import { buildReads, exerciseReport, periodStart, weightAverages, bodyWeightAt } from '../js/lib/history.js';
import { Stopwatch, SessionTimers, formatClock } from '../js/lib/timers.js';

let pass = 0, fail = 0;
const eq = (a, b, m) => { const ok = JSON.stringify(a) === JSON.stringify(b); ok ? pass++ : (fail++, print('FALLA: ' + m + ' => ' + JSON.stringify(a) + ' !== ' + JSON.stringify(b))); };
const near = (a, b, m) => eq(Math.abs(a - b) < 1e-6, true, m + ' (' + a + ' vs ' + b + ')');

// --- Classificació històrica -------------------------------------------------
const ext = { tracking_type: 'external' }, bw = { tracking_type: 'bodyweight' }, tm = { tracking_type: 'timed' };
const add = { tracking_type: 'bodyweight_added' };
let r = interpretSet({ weight: 12, reps: 10 }, ext);
eq([r.level, r.loadKg, r.reps], ['ok', 12, 10], 'extern ok');
eq(volumeKg(r), 120, 'volum extern');
eq(interpretSet({ weight: 0, reps: 0 }, ext).level, 'empty', '0x0 buida');
eq(interpretSet({ weight: 0, reps: 12 }, ext).level, 'ambiguous', 'extern sense pes ambigu');
r = interpretSet({ weight: 72, reps: 5 }, bw, { bodyWeightKg: 71.5 });
eq([r.level, r.reps], ['ok', 5], 'pes corporal = pes antic ok');
eq(volumeKg(r), 0, 'cap volum kg amb pes corporal');
r = interpretSet({ weight: 35, reps: 12 }, bw, { bodyWeightKg: 72 });
eq([r.level, r.reps, r.loadKg], ['reps_only', 12, null], 'pes inexplicable descartat, reps conservades');
r = interpretSet({ weight: 41, reps: 4 }, bw);
eq(r.level, 'reps_only', 'sense pes corporal de context, reps_only');
r = interpretSet({ weight: 72, reps: 30 }, tm, { bodyWeightKg: 72 });
eq([r.level, r.seconds, r.reps], ['ok', 30, null], 'temporitzat: reps = segons');
eq(interpretSet({ weight: 0, reps: 0 }, tm).level, 'empty', 'temporitzat buit');
r = interpretSet({ weight: 16, reps: 20 }, add, { bodyWeightKg: 72 });
eq([r.level, r.loadKg], ['ok', 16], 'llast històric interpretat');
r = interpretSet({ weight: 72, reps: 20 }, add, { bodyWeightKg: 72 });
eq([r.level, r.loadKg], ['reps_only', null], 'llast = pes corporal: es descarta');

// --- Sèries 2.0 amb snapshot --------------------------------------------------
r = interpretSet({ tracking_type_snapshot: 'timed', duration_seconds: 45, weight: 0, reps: 0 }, ext);
eq([r.type, r.seconds, r.level], ['timed', 45, 'ok'], 'snapshot guanya sobre exercici');
r = interpretSet({ tracking_type_snapshot: 'bodyweight_added', reps: 8, added_weight_kg: 10, weight: 0 }, bw);
eq([r.loadKg, r.reps], [10, 8], 'llast afegit 2.0');
r = interpretSet({ tracking_type_snapshot: 'assisted', reps: 6, assistance_kg: 20, weight: 0 }, bw);
eq([r.type, r.loadKg], ['assisted', 20], 'assistència 2.0');

// --- 1RM ----------------------------------------------------------------------
near(estimated1RM(100, 10), 133.3333333, '1RM Epley');
eq(estimated1RM(100, 15), null, '1RM no fiable >12 reps');

// --- Rècords per modalitat ----------------------------------------------------
const mk = (type, o) => ({ read: { type, level: 'ok', reps: null, seconds: null, loadKg: null, ...o }, set_kind: 'working' });
let ev = detectPRs([mk('external', { loadKg: 10, reps: 10 }), mk('external', { loadKg: 10, reps: 10 }), mk('external', { loadKg: 12, reps: 8 })]);
eq(ev.some((e) => e.kind === 'max_weight' && e.index === 2), true, 'PR pes màxim');
eq(ev.some((e) => e.index === 0), false, 'la primera sèrie no és rècord');
ev = detectPRs([mk('timed', { seconds: 30 }), mk('timed', { seconds: 45 })]);
eq(ev.map((e) => e.kind), ['max_seconds'], 'PR temps');
ev = detectPRs([mk('bodyweight', { reps: 5 }), mk('bodyweight', { reps: 5 }), mk('bodyweight', { reps: 6 })]);
eq(ev.map((e) => e.index), [2], 'PR repeticions pes corporal');
ev = detectPRs([mk('assisted', { loadKg: 30, reps: 8 }), mk('assisted', { loadKg: 25, reps: 8 })]);
eq(ev.some((e) => e.kind === 'min_assistance'), true, 'PR menys assistència');
const wu = mk('external', { loadKg: 50, reps: 5 }); wu.set_kind = 'warmup';
ev = detectPRs([mk('external', { loadKg: 10, reps: 10 }), wu]);
eq(ev.length, 0, 'l\'escalfament no compta com a rècord');
const amb = { read: { type: 'external', level: 'ambiguous', reps: 10, loadKg: null }, set_kind: 'working' };
eq(detectPRs([mk('external', { loadKg: 10, reps: 10 }), amb]).length, 0, 'ambigües excloses');

// --- Estancament prudent ------------------------------------------------------
const sb = (d, score) => ({ date: d, score });
eq(stagnation([sb('2026-01-01', 10), sb('2026-01-08', 10)]).status, 'insufficient', 'poques sessions');
eq(stagnation([sb('2026-01-01', 10), sb('2026-01-02', 10), sb('2026-01-03', 10), sb('2026-01-04', 10), sb('2026-01-05', 10)]).status, 'insufficient', 'sessions massa juntes');
eq(stagnation([sb('2026-01-01', 10), sb('2026-01-08', 10), sb('2026-01-15', 10), sb('2026-01-22', 10), sb('2026-02-01', 10)]).status, 'stable', 'estable');
eq(stagnation([sb('2026-01-01', 10), sb('2026-01-08', 10), sb('2026-01-15', 10), sb('2026-01-22', 11), sb('2026-02-01', 10)]).status, 'progressing', 'progressa');

// --- Distribució muscular -----------------------------------------------------
const exs = { a: { muscle_group: 'chest', muscles_secondary: ['triceps', 'shoulders'] }, b: { muscle_group: 'triceps', muscles_secondary: [] } };
const dist = muscleDistribution([
  { exercise_id: 'a', read: { level: 'ok' }, set_kind: 'working' },
  { exercise_id: 'a', read: { level: 'ok' }, set_kind: 'working' },
  { exercise_id: 'a', read: { level: 'ok' }, set_kind: 'warmup' },
  { exercise_id: 'b', read: { level: 'ok' }, set_kind: 'working' },
  { exercise_id: 'b', read: { level: 'empty' }, set_kind: 'working' },
], exs);
eq(dist, { chest: 2, triceps: 2, shoulders: 1 }, 'principal 1,0 i secundari 0,5; sense escalfament ni buides');

// --- Resum de sessió ----------------------------------------------------------
const s = summarizeSession([{ read: interpretSet({ weight: 10, reps: 10 }, ext), set_kind: 'working' }, { read: interpretSet({ weight: 0, reps: 0 }, ext), set_kind: 'working' }]);
eq([s.sets, s.reps, s.volumeKg, s.excluded], [1, 10, 100, 1], 'resum de sessió');

// --- Temporitzadors -----------------------------------------------------------
let t = 0; const clock = () => t;
const sw = new Stopwatch(clock);
sw.start(); t = 5000; eq(sw.seconds, 5, 'cronòmetre corre');
sw.pause(); t = 20000; eq(sw.seconds, 5, 'en pausa no avança');
sw.resume(); t = 23000; eq(sw.seconds, 8, 'reprèn');
eq(sw.stop(), 8, 'stop retorna segons registrats');
sw.reset(); eq([sw.seconds, sw.running], [0, false], 'reset');
const st = new SessionTimers(clock); t = 0; st.total.start(); st.exercise.start(); t = 4000;
const snap = JSON.parse(JSON.stringify(st.snapshot())); t = 9000;
const st2 = new SessionTimers(clock).restore(snap);
eq(st2.total.seconds, 9, 'restaura una sessió interrompuda i continua comptant');
eq(formatClock(65), '01:05', 'format mm:ss'); eq(formatClock(3725), '1:02:05', 'format h:mm:ss');

// --- Entrenament: valors per defecte i conversió a files ------------------------
const last = [{ weight: 10, reps: 12, set_kind: 'working' }, { weight: 10, reps: 10 }, { weight: 0, reps: 0 }];
let pf = prefillSets(ext, last, 4);
eq(pf.map((x) => [x.weight, x.reps]), [['10', '12'], ['10', '10'], ['10', '10'], ['10', '10']], 'prefill: usa l\'última sèrie vàlida quan en falten');
eq(prefillSets(bw, [{ weight: 35, reps: 12 }], 1)[0], { kind: 'working', weight: '', reps: '12', seconds: '', added: '', assist: '', rest: '', completed: false }, 'prefill: no copia el pes antic descartat');
eq(prefillSets(tm, [{ weight: 0, reps: 45 }], 1)[0].seconds, '45', 'prefill temporitzat');
eq(prefillSets(ext, [], 3).every((x) => x.weight === '' && x.reps === ''), true, 'prefill sense historial buit');
eq(prefillSets(ext, [{ weight: 50, reps: 5, set_kind: 'warmup' }, { weight: 20, reps: 8 }], 1)[0].weight, '20', 'prefill ignora l\'escalfament');
eq(describeLast(ext, [{ weight: 10, reps: 12 }, { weight: 12, reps: 8 }]), '10 kg × 12 · 12 kg × 8', 'text última sessió');
eq(isSetFilled('external', { weight: '10', reps: '5' }), true, 'sèrie plena extern');
eq(isSetFilled('external', { weight: '', reps: '5' }), false, 'extern sense pes no és plena');
eq(isSetFilled('bodyweight', { reps: '8' }), true, 'pes corporal només reps');
eq(isSetFilled('timed', { seconds: '0' }), false, 'temps 0 no és ple');
const item = (id, type, o = {}) => ({ exercise_id: id, target_sets: 2, exercises: { name: id, tracking_type: type }, ...o });
const draft = createDraft({ routine: { id: 'r1', name: 'Pit' }, items: [item('e1', 'external'), item('e2', 'timed'), item('e3', 'bodyweight_added'), item('e4', 'assisted')], workoutDate: '2026-12-21', now: 1000, lastByExercise: { e1: [{ weight: 20, reps: 10 }] } });
eq([draft.exercises[0].sets[0].weight, draft.exercises[0].lastText], ['20', '20 kg × 10'], 'esborrany prefilla per exercici');
const d = draft.exercises;
d[0].sets[0] = { ...d[0].sets[0], weight: '22', reps: '8', completed: true, rest: '75' };
d[0].sets[1] = { ...d[0].sets[1], completed: false };
d[1].sets[0] = { ...d[1].sets[0], seconds: '40', completed: true };
d[2].sets[0] = { ...d[2].sets[0], reps: '6', added: '10', completed: true };
d[2].sets[1] = { ...d[2].sets[1], reps: '5', completed: true, kind: 'warmup' };
d[3].sets[0] = { ...d[3].sets[0], reps: '5', assist: '20', completed: true };
const rows = draftToSetRows(draft, 'u1', 's1');
eq(rows.length, 5, 'només sèries completades i plenes');
eq([rows[0].weight, rows[0].reps, rows[0].tracking_type_snapshot, rows[0].rest_seconds, rows[0].set_number], [22, 8, 'external', 75, 1], 'fila extern');
eq([rows[1].duration_seconds, rows[1].reps, rows[1].weight], [40, null, null], 'fila temporitzada: només durada');
eq([rows[2].added_weight_kg, rows[2].weight, rows[2].set_kind], [10, null, 'working'], 'fila llast afegit');
eq(rows[3].set_kind, 'warmup', 'escalfament marcat');
eq([rows[4].assistance_kg, rows[4].tracking_type_snapshot], [20, 'assisted'], 'fila assistida');
eq(rows.every((r) => r.user_id === 'u1' && r.session_id === 's1'), true, 'user i sessió');
// Les files escrites es llegeixen igual que es van registrar (viatge d'anada i tornada)
eq(interpretSet(rows[1], tm).seconds, 40, 'ronda: temps');
eq(interpretSet(rows[0], ext).loadKg, 22, 'ronda: pes');
eq(normalizeDraft(JSON.parse(JSON.stringify(draft))).exercises.length, 4, 'esborrany recuperable');
eq(normalizeDraft({ v: 1 }), null, 'esborrany antic descartat');

// --- Rutines i exercicis -------------------------------------------------------
const A = newItem({ id: 'a', name: 'A', tracking_type: 'external' }), B = newItem({ id: 'b', name: 'B', tracking_type: 'timed' }), C = newItem({ id: 'c', name: 'C' });
const L = [A, B, C];
eq(moveItem(L, 1, -1).map((x) => x.exercise_id), ['b', 'a', 'c'], 'moure amunt');
eq(moveItem(L, 2, 1).map((x) => x.exercise_id), ['a', 'b', 'c'], 'moure avall a l\'últim no fa res');
eq(moveItem(L, 0, -1).map((x) => x.exercise_id), ['a', 'b', 'c'], 'moure amunt al primer no fa res');
eq(L.map((x) => x.exercise_id), ['a', 'b', 'c'], 'moure no muta l\'original');
eq(removeItem(L, 1).map((x) => x.exercise_id), ['a', 'c'], 'treure exercici');
eq(addExercises(L, [{ id: 'a', name: 'A' }, { id: 'd', name: 'D' }]).map((x) => x.exercise_id), ['a', 'b', 'c', 'd'], 'afegir sense duplicar');
eq(validateRoutine('', L).length, 1, 'nom obligatori');
eq(validateRoutine('Ok', L), [], 'rutina vàlida');
const bad = [{ ...A, target_reps_min: '12', target_reps_max: '8' }, { ...B, target_sets: '0' }];
eq(validateRoutine('Ok', bad).length, 2, 'rang de reps i sèries invàlids');
const pl = itemsToPayload([{ ...A, target_reps_min: '8', target_reps_max: '12', target_weight: '20.5', rest_seconds: '90' }, { ...B, target_duration_seconds: '45', target_reps_min: '9' }]);
eq([pl[0].target_reps_min, pl[0].target_weight, pl[0].rest_seconds, pl[0].target_duration_seconds], [8, 20.5, 90, null], 'payload extern');
eq([pl[1].target_duration_seconds, pl[1].target_reps_min, pl[1].target_weight], [45, null, null], 'payload temporitzat: durada, sense reps');
eq(itemFromRow({ exercise_id: 'x', exercises: { name: 'X', tracking_type: 'timed' }, target_sets: 4, target_reps_min: null }).trackingType, 'timed', 'itemFromRow');
eq(routineHasHistory('r1', [{ routine_id: 'r1' }], []), true, 'rutina amb sessions té historial');
eq(routineHasHistory('r1', [], [{ routine_id: 'r1', status: 'completed' }]), true, 'rutina amb programació completada té historial');
eq(routineHasHistory('r1', [], [{ routine_id: 'r1', status: 'scheduled' }, { routine_id: 'r1', status: 'cancelled' }]), false, 'programacions no completades no bloquegen');
let ex1 = buildExerciseRow({ name: ' Remo ', tracking_type: 'external', muscle_group: 'back', muscles_secondary: ['biceps', 'back', 'xx'] }, 'u1', []);
eq(ex1.errors, [], 'exercici vàlid');
eq([ex1.row.name, ex1.row.muscles_secondary, ex1.row.primary_muscle, ex1.row.is_system], ['Remo', ['biceps'], 'Esquena', false], 'fila exercici: secundaris nets i text antic');
eq(buildExerciseRow({ name: 'remo', tracking_type: 'external' }, 'u1', [{ id: 'z', name: 'Remo' }]).errors.length, 1, 'nom duplicat (sense distingir majúscules)');
eq(buildExerciseRow({ name: 'remo', tracking_type: 'external' }, 'u1', [{ id: 'z', name: 'Remo', archived_at: '2026-01-01' }]).errors, [], 'un arxivat no bloqueja el nom');
eq(buildExerciseRow({ id: 'z', name: 'Remo', tracking_type: 'external' }, 'u1', [{ id: 'z', name: 'Remo' }]).errors, [], 'editar-se a si mateix és vàlid');
eq(buildExerciseRow({ name: 'X', tracking_type: 'raro' }, 'u1', []).errors.length, 1, 'tipus invàlid');

// --- Exportació ---------------------------------------------------------------
eq(csvCell('a,b'), '"a,b"', 'csv: coma entre cometes');
eq(csvCell('di"s'), '"di""s"', 'csv: cometes escapades');
eq(csvCell('=SUM(A1)'), "'=SUM(A1)", 'csv: sense injecció de fórmules');
eq(csvCell(-3.5), '-3.5', 'csv: negatius numèrics intactes');
eq(csvCell(null), '', 'csv: null buit');
eq(crc32(utf8('123456789')), 0xcbf43926, 'CRC32 estàndard');
eq(toCSV(['a', 'b'], [{ a: 1, b: 'x,y' }]), '\ufeffa,b\r\n1,"x,y"\r\n', 'toCSV amb BOM');
const files = buildExportFiles({
  sessions: [{ id: 's1', workout_date: '2026-12-01', routine_id: 'r1', routine_name_snapshot: null, duration_seconds: 3000 }],
  sets: [{ session_id: 's1', exercise_id: 'e1', set_number: 1, weight: 72, reps: 5 }, { session_id: 's1', exercise_id: 'e1', set_number: 2, weight: 0, reps: 0 }],
  exercises: [{ id: 'e1', name: 'Dominades, neutres', tracking_type: 'bodyweight', muscles_secondary: ['biceps'] }],
  routines: [{ id: 'r1', name: 'Esquena' }], measurements: [], scheduled: [],
}, new Date('2026-12-21T10:00:00'));
eq(files.map((f) => f.name), ['sessions.csv', 'series.csv', 'exercicis.csv', 'pes_corporal.csv', 'programacions.csv', 'LLEGEIX-ME.txt'], 'fitxers de l\'exportació');
eq(files[0].content.includes('Esquena'), true, 'nom de rutina recuperat si no hi ha snapshot');
eq(files[1].content.includes('72,5'), true, 'sèrie original conservada');
eq(files[1].content.includes('"Dominades, neutres"'), true, 'nom amb coma escapat');
const zip = zipStore(files, new Date('2026-12-21T10:00:00'));
eq([zip[0], zip[1], zip[2], zip[3]], [0x50, 0x4b, 3, 4], 'capçalera ZIP');

// --- Informe -----------------------------------------------------------------
const html = reportHTML({
  profile: { name: 'Prova <i>', height_cm: 180 },
  sessions: [{ id: 's1', workout_date: '2026-12-01', duration_seconds: 3600 }, { id: 's2', workout_date: '2026-12-08', duration_seconds: 1800 }],
  sets: [{ session_id: 's1', exercise_id: 'e1', set_number: 1, weight: 20, reps: 10 }, { session_id: 's2', exercise_id: 'e1', set_number: 1, weight: 25, reps: 8 }, { session_id: 's1', exercise_id: 'e2', set_number: 1, weight: 72, reps: 6 }, { session_id: 's1', exercise_id: 'e2', set_number: 2, weight: 0, reps: 0 }, { session_id: 's2', exercise_id: 'e3', set_number: 1, weight: 0, reps: 45 }],
  exercises: [{ id: 'e1', name: 'Curl', tracking_type: 'external', muscle_group: 'biceps' }, { id: 'e2', name: 'Dominades <b>', tracking_type: 'bodyweight', muscle_group: 'back', muscles_secondary: ['biceps'] }, { id: 'e3', name: 'Plancha', tracking_type: 'timed', muscle_group: 'abs' }],
  routines: [{ id: 'r1', name: 'Braços' }], routineExercises: [{ routine_id: 'r1', exercise_id: 'e1', exercise_order: 0, target_sets: 3, target_reps_min: 8, target_reps_max: 12 }],
  measurements: [{ measurement_date: '2026-11-01', weight_kg: 72, waist_cm: 80 }, { measurement_date: '2026-12-01', weight_kg: 71, waist_cm: 79 }],
}, { today: '2026-12-10' });
eq(html.includes('Dominades &lt;b&gt;') && html.includes('Prova &lt;i&gt;') && !html.includes('Dominades <b>'), true, 'informe: HTML escapat');
eq(['id="obs"', 'id="body"', 'id="freq"', 'id="map"', 'id="muscles"', 'id="progress"', 'id="prs"', 'id="routines"', 'id="log"', 'id="method"'].filter((x) => !html.includes(x)), [], 'informe: totes les seccions');
eq(/NaN|undefined|Infinity|\[object/.test(html), false, 'informe: cap valor trencat');
eq(html.includes('<b>400</b>') || html.includes('400 kg'), true, 'informe: volum extern');
eq(/NaN|undefined|Infinity/.test(reportHTML({}, { today: '2026-12-10' })), false, 'informe: sense dades');

// --- Calendari ----------------------------------------------------------------
const rec = { id: 'R1', routine_id: 'r1', weekdays: [1, 3], start_date: '2026-12-01', end_date: null, notes: null };
// 2026-12-07 és dilluns
eq(entriesForDate('2026-12-07', [], [rec]).length, 1, 'recurrència genera ocurrència virtual');
eq(entriesForDate('2026-12-08', [], [rec]).length, 0, 'dimarts sense ocurrència');
eq(entriesForDate('2026-11-30', [], [rec]).length, 0, 'abans de l\'inici no hi ha ocurrència');
const two = [{ id: 'a', workout_date: '2026-12-07', routine_id: 'x', status: 'scheduled', start_time: '18:00' }, { id: 'b', workout_date: '2026-12-07', routine_id: 'y', status: 'scheduled', start_time: '08:00' }];
eq(entriesForDate('2026-12-07', two, []).map((e) => e.id), ['b', 'a'], 'diverses sessions el mateix dia, ordenades per hora');
eq(entriesForDate('2026-12-07', [{ id: 'c', workout_date: '2026-12-07', recurrence_id: 'R1', routine_id: 'r1', status: 'cancelled' }], [rec]).length, 0, 'ocurrència cancel·lada no reapareix');
eq(entriesForDate('2026-12-07', [{ id: 'c', workout_date: '2026-12-07', recurrence_id: 'R1', routine_id: 'r1', status: 'scheduled' }], [rec]).length, 1, 'ocurrència materialitzada no es duplica');
const v = entriesForDate('2026-12-07', [], [rec])[0];
eq(cancelOps('u', v).ops[0].row.status, 'cancelled', 'cancel·lar virtual = fila cancel·lada');
eq(cancelOps('u', { id: 'a', status: 'scheduled', recurrence_id: null }).ops[0].op, 'delete', 'cancel·lar puntual = esborrar');
eq(cancelOps('u', { id: 'a', status: 'completed' }).error !== undefined, true, 'una completada no es cancel·la');
let mv = moveOps('u', v, '2026-12-09');
eq(mv.ops.map((o) => o.op + ':' + (o.row?.status ?? '') + ':' + o.row?.workout_date), ['insert:cancelled:2026-12-07', 'insert:scheduled:2026-12-09'], 'moure virtual: amaga original i crea la nova');
eq(mv.ops[1].row.recurrence_id, null, 'la còpia moguda ja no pertany a la recurrència');
eq(moveOps('u', { id: 'a', status: 'scheduled', workout_date: '2026-12-07', recurrence_id: null }, '2026-12-10').ops, [{ op: 'update', id: 'a', patch: { workout_date: '2026-12-10', start_time: null } }], 'moure puntual = update');
eq(moveOps('u', { id: 'a', status: 'completed', workout_date: '2026-12-07' }, '2026-12-10').error !== undefined, true, 'una completada no es mou');
eq(editOps('u', v, { routine_id: 'r2' }).ops[0].row.routine_id, 'r2', 'editar virtual crea excepció');
eq(endRecurrencePatch('2026-12-15'), { end_date: '2026-12-14' }, 'acabar recurrència');
eq(streak('2026-12-10', [{ workout_date: '2026-12-07', status: 'completed', routine_id: 'r1' }, { workout_date: '2026-12-09', status: 'completed', routine_id: 'r1' }], [], [{ workout_date: '2026-12-07' }, { workout_date: '2026-12-09' }]), 2, 'ratxa ignora dies lliures');
eq(streak('2026-12-10', [{ workout_date: '2026-12-07', status: 'scheduled', routine_id: 'r1' }, { workout_date: '2026-12-09', status: 'completed', routine_id: 'r1' }], [], [{ workout_date: '2026-12-09' }]), 1, 'ratxa es trenca per un dia planificat no fet');

// --- Historial ----------------------------------------------------------------
const hEx = [{ id: 'e1', name: 'Curl', tracking_type: 'external' }, { id: 'e2', name: 'Dominades', tracking_type: 'bodyweight' }];
const hSess = ['2026-10-01', '2026-10-08', '2026-10-15', '2026-10-22', '2026-11-05', '2026-11-12'].map((d, i) => ({ id: 's' + i, workout_date: d }));
const hSets = hSess.map((s, i) => ({ session_id: s.id, exercise_id: 'e1', set_number: 1, weight: 10, reps: 10 }))
  .concat(hSess.map((s, i) => ({ session_id: s.id, exercise_id: 'e2', set_number: 1, weight: 72, reps: 5 + (i === 2 ? 1 : 0) })));
const reads = buildReads(hSets, hSess, hEx, [{ measurement_date: '2026-10-01', weight_kg: 72 }]);
eq(reads.length, 12, 'buildReads');
const rep1 = exerciseReport(reads, 'e1');
eq([rep1.sessions.length, rep1.stagnation.status, rep1.totals.volumeKg], [6, 'stable', 600], 'informe d\'exercici estable');
const rep2 = exerciseReport(reads, 'e2');
eq(rep2.prs.map((p) => p.kind), ['max_reps'], 'PR de repeticions amb pes corporal');
eq(rep2.totals.volumeKg, 0, 'pes corporal no té volum en kg');
eq(exerciseReport(reads, 'e1', '2026-11-01').sessions.length, 2, 'filtre per període');
eq(periodStart('4w', '2026-12-21'), '2026-11-23', 'inici de període');
eq(bodyWeightAt('2026-10-05', [{ measurement_date: '2026-10-01', weight_kg: 72 }, { measurement_date: '2026-11-30', weight_kg: 70 }]), 72, 'pes corporal més proper');
const wa = weightAverages([{ measurement_date: '2026-12-20', weight_kg: 70 }, { measurement_date: '2026-12-18', weight_kg: 72 }, { measurement_date: '2026-10-01', weight_kg: 74 }], '2026-12-21');
eq([wa.last7, wa.last30, Math.round(wa.all * 100) / 100, wa.n], [71, 71, 72, 3], 'mitjanes de pes');

// --- Tendència amb moltes repeticions ----------------------------------------------------
near(performanceScore({ type: 'external', loadKg: 10, reps: 20 }), 10 * (1 + 20 / 30), 'score extern sense límit de reps');
eq(exerciseReport(buildReads([{ session_id: 's0', exercise_id: 'e1', set_number: 1, weight: 10, reps: 20 }], [{ id: 's0', workout_date: '2026-10-01' }], hEx, []), 'e1').sessions.length, 1, 'sessions amb >12 reps no desapareixen');

// --- Reprendre una sessió: el temps d'absència no compta ----------------------------------
let tt = 0; const ck = () => tt;
const live = new SessionTimers(ck); tt = 0; live.total.start(); live.rest.start(); tt = 30000;
const stored = JSON.parse(JSON.stringify(live.snapshot())), heartbeat = 30000; // l'app es tanca als 30 s
tt = 30000 + 3 * 3600 * 1000; // es reprèn 3 hores després
const back = new SessionTimers(ck).restore(stored);
const totalWasRunning = back.total.running; back.freezeAt(heartbeat); back.rest.reset(); if (totalWasRunning) back.total.start();
eq([back.total.seconds, back.rest.seconds, back.rest.running], [30, 0, false], 'reprendre: total sense el temps d\'absència, descans reiniciat');
tt += 5000; eq(back.total.seconds, 35, 'reprendre: el total continua comptant');
const sw2 = new Stopwatch(ck); tt = 0; sw2.start(); sw2.freezeAt(8000); eq([sw2.seconds, sw2.running], [8, false], 'freezeAt atura a l\'instant indicat');

print(`${pass} proves OK, ${fail} fallides`);
if (fail) throw new Error('hi ha proves fallides');
