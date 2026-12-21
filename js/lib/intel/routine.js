// Distribució muscular d'una rutina (abans de desar-la). Les sèries objectiu d'una rutina són sèries
// de treball: l'escalfament només es marca durant la sessió i mai es compta.
import { INTEL_CONFIG, REGIONS } from './config.js';
import { MUSCLE_GROUPS } from '../tracking.js';
import { involvement } from './engine.js';

export function routineDistribution(items, exercisesById, cfg = INTEL_CONFIG) {
  const groups = {}, unclassified = [];
  let totalSets = 0;
  for (const it of items) {
    const ex = exercisesById[it.exercise_id];
    const n = Math.max(0, Math.round(Number(it.target_sets) || 0));
    totalSets += n;
    const inv = involvement(ex, cfg);
    if (!Object.keys(inv).length) { unclassified.push(ex?.name ?? it.name ?? 'Exercici'); continue; }
    if (!n) continue;
    for (const [g, w] of Object.entries(inv)) {
      const s = (groups[g] ??= { group: g, primary: 0, secondary: 0, weighted: 0, exercises: [] });
      const role = w >= cfg.primaryWeight ? 'primary' : 'secondary';
      s[role] += n; s.weighted += n * w;
      s.exercises.push({ id: ex.id, name: ex.name, sets: n, role });
    }
  }
  return { groups, totalSets, unclassified, notes: balanceNotes(groups, cfg) };
}

const sum = (groups, keys) => keys.reduce((a, k) => a + (groups[k]?.weighted ?? 0), 0);

export function balanceNotes(groups, cfg = INTEL_CONFIG) {
  const a = cfg.advice, notes = [];
  const pair = (x, y, nx, ny) => {
    const hi = Math.max(x, y), lo = Math.min(x, y);
    if (hi < a.routineMinSets || (lo && hi / lo < a.routineRatio)) return;
    const [more, less] = x > y ? [nx, ny] : [ny, nx];
    notes.push(`Aquesta rutina carrega molt més ${more} (${fmt(hi)} sèries pond.) que ${less} (${fmt(lo)}). És normal si ho compenses en una altra rutina.`);
  };
  pair(sum(groups, REGIONS.push), sum(groups, REGIONS.pull), 'empenta (pit i tríceps)', 'tracció (esquena i bíceps)');
  pair(sum(groups, ['quads']), sum(groups, ['hamstrings']), MUSCLE_GROUPS.quads.toLowerCase(), MUSCLE_GROUPS.hamstrings.toLowerCase());
  return notes;
}
const fmt = (n) => n.toLocaleString('ca-ES', { maximumFractionDigits: 1 });
