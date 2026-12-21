// Progressió, rècords i recomanacions. Cada missatge diu per què apareix i si és una dada observada
// o una estimació. Sense prou dades, no es conclou res. Mai es recomana pujar càrregues.
import { INTEL_CONFIG, REGIONS } from './config.js';
import { MUSCLE_GROUPS, isUsable } from '../tracking.js';
import { performanceScore, stagnation, detectPRs } from '../stats.js';
import { labelOf } from '../history.js';
import { daysBetween } from './engine.js';

const fmt = (n) => n.toLocaleString('ca-ES', { maximumFractionDigits: 1 });
const usable = (r) => isUsable(r.read) && r.set_kind !== 'warmup';

/** Millor sèrie de cada sessió per exercici, i estat de la tendència. */
export function exerciseTrends(reads, exercisesById, today, cfg = INTEL_CONFIG) {
  const t = cfg.trends, byEx = new Map();
  for (const r of reads) {
    if (!usable(r) || r.date > today || !exercisesById[r.exercise_id]) continue;
    const sc = performanceScore(r.read); if (sc == null) continue;
    const m = byEx.get(r.exercise_id) ?? byEx.set(r.exercise_id, new Map()).get(r.exercise_id);
    const s = m.get(r.session_id);
    if (!s || sc > s.score) m.set(r.session_id, { date: r.date, score: sc, label: labelOf(r.read), type: r.read.type });
  }
  const out = [];
  for (const [id, m] of byEx) {
    const sessions = [...m.values()].sort((a, b) => a.date.localeCompare(b.date));
    const last = sessions.at(-1);
    if (daysBetween(last.date, today) > t.activeDays) continue;
    const win = sessions.slice(-t.window), first = win[0].score;
    // Puntuacions negatives (assistit): els marges es calculen sobre el valor absolut.
    const rising = win.length === t.window && win.every((s, i) => !i || s.score >= win[i - 1].score - Math.abs(win[i - 1].score) * t.tolerance)
      && last.score > first + Math.abs(first) * t.minGain;
    const st = stagnation(sessions);
    const status = rising ? 'rising' : st.status === 'progressing' ? 'best' : st.status === 'stable' ? 'flat' : st.status === 'declining' ? 'below' : 'insufficient';
    out.push({ id, name: exercisesById[id].name, status, sessions, last,
      message: rising ? `Les últimes ${t.window} sessions mantenen o milloren la marca: de ${win[0].label} a ${last.label}.` : st.message });
  }
  return out.sort((a, b) => b.last.date.localeCompare(a.last.date));
}

export const TREND_LABEL = { rising: 'A l\'alça', best: 'Nou millor', flat: 'Sense millora', below: 'Una mica per sota', insufficient: 'Poques dades' };

/** Rècords: un per exercici, tipus i dia (el més alt). */
export function records(reads, exercisesById) {
  const byEx = new Map();
  for (const r of reads) if (exercisesById[r.exercise_id]) (byEx.get(r.exercise_id) ?? byEx.set(r.exercise_id, []).get(r.exercise_id)).push(r);
  const out = new Map();
  for (const [id, items] of byEx) {
    for (const e of detectPRs(items)) {
      const k = id + '|' + e.kind + '|' + items[e.index].date;
      if (!out.has(k) || out.get(k).value < e.value) out.set(k, { exerciseId: id, name: exercisesById[id].name, kind: e.kind, value: Math.abs(e.value), date: items[e.index].date });
    }
  }
  return [...out.values()].sort((a, b) => b.date.localeCompare(a.date));
}

const sumBy = (muscles, keys, f) => keys.reduce((a, k) => a + f(muscles[k]), 0);

/**
 * @returns [{tone:'good'|'warn'|'info', kind:'observed'|'estimate', title, why, weight}]
 */
export function recommendations({ muscles, trends, sessions, today, planned = null }, cfg = INTEL_CONFIG) {
  const a = cfg.advice, out = [];
  const push = (weight, tone, kind, title, why) => out.push({ weight, tone, kind, title, why });
  const done = sessions.filter((s) => s.workout_date <= today);
  const inDays = (from, to) => done.filter((s) => { const d = daysBetween(s.workout_date, today); return d >= from && d < to; }).length;
  const all = Object.values(muscles);
  const name = (g) => MUSCLE_GROUPS[g].toLowerCase();

  // Com a molt dues targetes per exercici de cada tipus; la resta s'agrupa en una.
  const grouped = (status, weight, tone, title, why, moreTitle) => {
    const list = trends.filter((t) => t.status === status);
    list.slice(0, 2).forEach((t) => push(weight, tone, 'observed', title(t), why(t)));
    if (list.length > 2) push(weight - 30, tone, 'observed', moreTitle(list.length - 2), list.slice(2).map((t) => t.name).join(', ') + '.');
  };
  grouped('rising', 78, 'good', (t) => `Has millorat a ${t.name}`, (t) => t.message, (n) => `També millores en ${n} exercicis més`);
  grouped('flat', 60, 'warn', (t) => `Sense millora recent a ${t.name}`,
    () => 'Les últimes 4 sessions no superen la teva millor marca anterior. Pot ser simplement estabilitat: pots provar de variar repeticions, tempo o descans.',
    (n) => `${n} exercicis més sense millora recent`);

  // Setmana (7 dies) contra els 7 anteriors.
  if (inDays(0, 7) >= 2 && inDays(7, 14) >= 2) {
    for (const m of all) {
      const diff = m.weighted7 - m.prevWeek;
      if (!m.prevWeek || Math.abs(diff) < a.weekChangeSets || Math.abs(diff) / m.prevWeek < a.weekChange) continue;
      push(50 + Math.abs(diff), 'info', 'observed', `El volum de ${name(m.group)} ${diff > 0 ? 'ha augmentat' : 'ha baixat'} aquesta setmana`,
        `${fmt(m.weighted7)} sèries ponderades en els últims 7 dies, ${fmt(m.prevWeek)} en els 7 anteriors.`);
    }
  }

  // Cames: últimes 2 setmanes contra les 4 anteriors.
  const oldest = done.reduce((x, s) => Math.max(x, daysBetween(s.workout_date, today)), 0);
  if (oldest >= 42) {
    for (const [label, keys] of [['de cames', REGIONS.legs], ['del tren superior', REGIONS.upper]]) {
      const recent = sumBy(muscles, keys, (m) => m.weeks[6] + m.weeks[7]) / 2;
      const before = sumBy(muscles, keys, (m) => m.weeks[2] + m.weeks[3] + m.weeks[4] + m.weeks[5]) / 4;
      if (before >= a.weekChangeSets && recent < before * (1 - a.declineDrop))
        push(80, 'warn', 'observed', `El volum ${label} ha disminuït les últimes setmanes`,
          `Mitjana de ${fmt(recent)} sèries ponderades per setmana (últimes 2) davant de ${fmt(before)} (les 4 anteriors).`);
    }
  }

  const n28 = inDays(0, 28);
  if (n28 >= a.minSessions28) {
    const balance = (ka, kb, na, nb) => {
      const x = sumBy(muscles, ka, (m) => m.weighted28), y = sumBy(muscles, kb, (m) => m.weighted28);
      const hi = Math.max(x, y), lo = Math.min(x, y);
      if (hi < a.balanceMinSets || (lo && hi / lo < a.balanceRatio)) return;
      const [more, less] = x > y ? [na, nb] : [nb, na];
      push(70, 'warn', 'observed', `Distribució desequilibrada: més ${more} que ${less}`,
        `En 28 dies, ${fmt(hi)} sèries ponderades davant de ${fmt(lo)}. El llindar (${a.balanceRatio}:1) és una convenció orientativa.`);
    };
    balance(REGIONS.push, REGIONS.pull, 'empenta', 'tracció');
    balance(['quads'], ['hamstrings'], 'quàdriceps', 'isquiotibials');
    const none = all.filter((m) => !m.sets28).map((m) => name(m.group));
    if (none.length) push(65, 'info', 'observed', `Sense treball registrat en 28 dies: ${none.join(', ')}`,
      `Cap sèrie de les ${n28} sessions d'aquest període els té com a múscul principal o secundari.`);
  }

  if (planned && planned.sessions > 1) {
    const missing = Object.keys(MUSCLE_GROUPS).filter((g) => !planned.groups.has(g) && muscles[g].sets28);
    if (missing.length) push(40, 'info', 'observed', `La planificació dels pròxims 7 dies no inclou ${missing.map(name).join(', ')}`,
      `Segons les ${planned.sessions} rutines programades. Els entrenaments lliures no es poden preveure.`);
  }

  const high = all.filter((m) => m.recovery.status === 'high').map((m) => name(m.group));
  if (high.length) push(75, 'info', 'estimate', `Càrrega recent alta: ${high.join(', ')}`,
    'Estimació a partir de les sèries registrades i els dies passats. No mesura el teu estat físic: fes cas de com et trobes.');

  if (!n28) push(100, 'info', 'observed', 'No hi ha sessions en els últims 28 dies', 'Sense dades recents no es poden fer recomanacions fiables.');
  else if (n28 < a.minSessions28) push(30, 'info', 'observed', 'Encara hi ha poques dades recents',
    `Amb ${n28} sessions en 28 dies no es valora l'equilibri muscular (en calen ${a.minSessions28}).`);

  return out.sort((x, y) => y.weight - x.weight);
}
