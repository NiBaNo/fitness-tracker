import { interpretSet, volumeKg, estimated1RM } from '../js/lib/tracking.js';
import { detectPRs, stagnation, muscleDistribution, summarizeSession, performanceScore } from '../js/lib/stats.js';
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

print(`${pass} proves OK, ${fail} fallides`);
if (fail) throw new Error('hi ha proves fallides');
