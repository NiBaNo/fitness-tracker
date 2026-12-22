// Generador de rutines: regles fixes sobre el catàleg i l'historial. Sense DOM, xarxa ni atzar.
// Mai s'inventa un pes: sense historial d'un exercici, el camp queda buit. Mai se supera el màxim ja mogut.
import { MUSCLE_GROUPS, isUsable } from './tracking.js';
import { catalogEntry, equipmentOf, EQUIPMENT } from './catalog.js';
import { newItem } from './routines.js';

export const GOALS = { hypertrophy: 'Hipertròfia', strength: 'Força', maintenance: 'Manteniment' };
export const FOCUS = { full: 'Full body', upper: 'Tren superior', lower: 'Tren inferior', balance: 'Equilibri muscular' };
export const SIZES = { short: { label: 'Curta', n: 4 }, medium: { label: 'Mitjana', n: 6 }, long: { label: 'Llarga', n: 8 } };

const SLOTS = {
  full: ['quads', 'chest', 'back', 'hamstrings', 'shoulders', 'abs', 'biceps', 'triceps'],
  upper: ['back', 'chest', 'shoulders', 'back', 'biceps', 'triceps', 'chest', 'shoulders'],
  lower: ['quads', 'hamstrings', 'glutes', 'calves', 'quads', 'abs', 'hamstrings', 'glutes'],
};
const RULES = {
  hypertrophy: { compound: [8, 12, 90], isolation: [10, 15, 75], setsCap: 5 },
  strength: { compound: [4, 6, 180], isolation: [8, 10, 90], setsCap: 5 },
  maintenance: { compound: [8, 12, 90], isolation: [10, 12, 60], setsCap: 3 },
};
// Sense haver-los fet mai, no es proposen abans que alternatives més assequibles.
const DEMANDING = /dominadas|nórdico|frog stand|rueda|paralelas|pica|diamante|negativas|isométricas|colgado|búlgara/i;
const median = (a) => { const s = [...a].sort((x, y) => x - y), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
const kg = (n) => String(Math.round(n * 100) / 100).replace('.', ',');

/** Historial per exercici: sessions (cronològiques) amb les sèries de treball llegibles. */
export function historyByExercise(reads, today) {
  const out = new Map();
  for (const r of reads) {
    if (r.set_kind === 'warmup' || !isUsable(r.read) || r.date > today) continue;
    const m = out.get(r.exercise_id) ?? out.set(r.exercise_id, new Map()).get(r.exercise_id);
    (m.get(r.session_id) ?? m.set(r.session_id, { date: r.date, sets: [] }).get(r.session_id)).sets.push(r.read);
  }
  return new Map([...out].map(([id, m]) => [id, [...m.values()].sort((a, b) => a.date.localeCompare(b.date))]));
}

/** Objectiu d'un exercici a partir de les regles i, sobretot, del que ja s'ha fet. */
export function prescribe(exercise, sessions, goal) {
  const rules = RULES[goal];
  const compound = (exercise.muscles_secondary?.length ?? 0) > 0;
  const [lo, hi, rest] = compound ? rules.compound : rules.isolation;
  const type = exercise.tracking_type || 'external';
  const recent = sessions.slice(-4), last = sessions.at(-1);
  const habitual = recent.length ? Math.round(median(recent.map((s) => s.sets.length))) : (goal === 'strength' && compound ? 4 : 3);
  const item = { ...newItem(exercise), target_sets: Math.min(rules.setsCap, Math.max(2, habitual)), rest_seconds: String(rest) };
  if (type === 'timed') {
    const best = recent.map((s) => Math.max(...s.sets.map((r) => r.seconds ?? 0))).filter(Boolean);
    item.target_duration_seconds = String(best.length ? Math.round(median(best)) : 30);
    item.rest_seconds = '60';
    item.notes = best.length ? `Últimes marques al voltant de ${Math.round(median(best))} s. Objectiu: sumar 5 s quan totes les sèries surtin netes.` : 'Sense historial: comença amb 30 s i ajusta.';
    return item;
  }
  Object.assign(item, { target_reps_min: String(lo), target_reps_max: String(hi) });
  if (!last) {
    item.notes = type === 'external' ? 'Sense historial: el pes queda buit. Comença lleuger i deixa 2–3 repeticions de marge.' : 'Sense historial: atura\'t quan et quedin 1–2 repeticions.';
    return item;
  }
  if (type !== 'external') {
    const reps = recent.map((s) => Math.max(...s.sets.map((r) => r.reps ?? 0)));
    const typical = Math.round(median(reps));
    item.target_reps_min = String(Math.max(1, Math.round(typical * 0.75)));
    item.target_reps_max = String(typical + 2);
    const load = Math.max(...last.sets.map((r) => r.loadKg ?? 0));
    const extra = type === 'bodyweight_added' && load ? ` amb ${kg(load)} kg de llast` : type === 'assisted' && load ? ` amb ${kg(load)} kg d'assistència` : '';
    item.notes = `Acostumes a fer unes ${typical} repeticions${extra}. Objectiu: sumar-ne una per sèrie.`;
    return item;
  }
  const top = Math.max(...last.sets.map((r) => r.loadKg ?? 0));
  if (!top) { item.notes = 'No hi ha cap pes fiable a l\'historial: queda buit.'; return item; }
  const reps = Math.max(...last.sets.filter((r) => r.loadKg === top).map((r) => r.reps ?? 0));
  const used = [...new Set(sessions.flatMap((s) => s.sets.map((r) => r.loadKg).filter(Boolean)))].sort((a, b) => a - b);
  // Estimació (Epley) amb un 10 % de marge, només per traslladar el pes a un altre rang de repeticions.
  const estimate = (top * (1 + Math.min(reps, 12) / 30)) / (1 + (lo + hi) / 2 / 30) * 0.9;
  let weight = top;
  if (reps > hi) weight = used.filter((w) => w > top && w <= Math.min(estimate, top * 1.15)).at(-1) ?? top;
  else if (reps < lo) weight = used.filter((w) => w <= Math.min(estimate, top)).at(-1) ?? Math.max(0.5, Math.floor(Math.min(estimate, top) * 2) / 2);
  item.target_weight = String(weight);
  item.notes = `Última vegada: ${kg(top)} kg × ${reps}.${weight !== top ? ` Ajustat a ${kg(weight)} kg per al nou rang.` : ''} ${reps > hi && weight === top ? 'Ja superes el rang: pots provar el salt de pes més petit.' : `Quan arribis a ${hi} repeticions en totes les sèries, puja el mínim salt de pes.`}`;
  return item;
}

/** Material que l'usuari ja ha fet servir (per defecte del formulari). */
export function usedEquipment(reads, exercisesById) {
  const found = new Set([EQUIPMENT.C]);
  for (const r of reads) if (exercisesById[r.exercise_id]) found.add(equipmentOf(exercisesById[r.exercise_id]));
  return [...found];
}

/**
 * @param muscles sortida d'analyzeMuscles · @param routineItems [{exercise_id}] de les rutines actuals
 * @returns {name, description, color, items, notes: string[]}
 */
export function generateRoutine({ goal = 'hypertrophy', focus = 'full', size = 'medium', equipment, exercises, reads, muscles, routineItems = [], routineNames = [], today }) {
  const allowed = new Set(equipment ?? Object.values(EQUIPMENT));
  const history = historyByExercise(reads, today);
  const inRoutines = new Set(routineItems.map((r) => r.exercise_id));
  const n = SIZES[size].n;
  const pool = exercises.filter((e) => !e.archived_at && e.muscle_group && allowed.has(equipmentOf(e)) && (catalogEntry(e) || history.has(e.id)));

  let slots = SLOTS[focus];
  if (focus === 'balance') {
    const order = Object.keys(MUSCLE_GROUPS).filter((g) => g !== 'forearms')
      .sort((a, b) => muscles[a].weighted28 - muscles[b].weighted28);
    slots = [...order, ...order];
  }

  const chosen = [], patterns = new Set(), skipped = [];
  const score = (e, g) => {
    const h = history.get(e.id)?.length ?? 0, entry = catalogEntry(e);
    let s = h ? 6 + Math.min(h, 10) * 0.4 : 0;
    if (inRoutines.has(e.id)) s += 2;
    const compound = (e.muscles_secondary?.length ?? 0) > 0;
    if (compound && chosen.length < 3) s += goal === 'strength' ? 3 : 1.5;
    if (goal === 'strength' && ['Barra', 'Máquina'].includes(equipmentOf(e))) s += 2;
    if (goal === 'strength' && e.tracking_type === 'timed') s -= 6;
    if (!h && DEMANDING.test(e.name)) s -= 4;
    if (!h && e.tracking_type === 'assisted') s -= 3;
    if (entry && patterns.has(entry.anim)) s -= 5;
    // Ordre del catàleg: a igualtat, els moviments bàsics primer.
    s += entry ? (200 - Math.min(entry.rank, 200)) / 400 : 0;
    return s - (muscles[g] && e.muscle_group !== g ? 2 : 0);
  };
  for (const g of slots) {
    if (chosen.length >= n) break;
    const best = pool.filter((e) => e.muscle_group === g && !chosen.includes(e))
      .map((e) => [score(e, g), e]).sort((a, b) => b[0] - a[0] || a[1].name.localeCompare(b[1].name))[0];
    if (!best) { skipped.push(MUSCLE_GROUPS[g]); continue; }
    chosen.push(best[1]);
    const entry = catalogEntry(best[1]); if (entry) patterns.add(entry.anim);
  }
  // Compostos primer, abdomen i temporitzats al final.
  const weight = (e) => (e.muscle_group === 'abs' || e.tracking_type === 'timed' ? 2 : e.muscles_secondary?.length ? 0 : 1);
  chosen.sort((a, b) => weight(a) - weight(b));
  const items = chosen.map((e) => prescribe(e, history.get(e.id) ?? [], goal));

  const minutes = Math.round(items.reduce((t, i) => t + i.target_sets * (Number(i.rest_seconds) + 45), 0) / 60);
  const notes = [`${items.length} exercicis, uns ${minutes} minuts.`];
  const fresh = chosen.filter((e) => !history.has(e.id)).length;
  notes.push(fresh ? `Pesos i repeticions surten del teu historial; ${fresh} exercici${fresh > 1 ? 's no en tenen' : ' no en té'} i cal que els ajustis.` : 'Pesos i repeticions surten del teu historial.');
  const groups = [...new Set(chosen.map((e) => e.muscle_group))];
  if (focus === 'balance') notes.push(`Prioritza el que menys has treballat en 28 dies: ${groups.slice(0, 4).map((g) => MUSCLE_GROUPS[g]).join(', ')}.`);
  const loaded = groups.filter((g) => muscles[g]?.recovery.status === 'high').map((g) => MUSCLE_GROUPS[g]);
  if (loaded.length) notes.push(`Càrrega recent alta (estimació): ${loaded.join(', ')}. Potser convé fer-la un altre dia.`);
  if (skipped.length) notes.push(`Sense cap exercici amb el material triat per a: ${[...new Set(skipped)].join(', ')}.`);

  const base = `${FOCUS[focus]} · ${GOALS[goal]}`;
  let name = base;
  for (let i = 2; routineNames.includes(name); i++) name = `${base} ${i}`;
  return { name, description: `${GOALS[goal]} · ${FOCUS[focus].toLowerCase()}`, color: '#b7f36b', items, notes };
}
