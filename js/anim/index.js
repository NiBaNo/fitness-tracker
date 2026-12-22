// Quina animació i quins ressaltats corresponen a un exercici (del catàleg o propi).
import { PATTERNS } from './patterns.js';
import { catalogEntry, equipmentOf } from '../lib/catalog.js';

export function animationFor(exercise) {
  const entry = catalogEntry(exercise);
  if (!entry || !PATTERNS[entry.anim]) return null;
  const primary = exercise.muscle_group || entry.muscle_group;
  const secondary = exercise.muscles_secondary?.length ? exercise.muscles_secondary : entry.muscles_secondary;
  const muscles = {};
  for (const g of secondary) muscles[g] = 's';
  if (primary) muscles[primary] = 'p';
  return { key: entry.anim, muscles, primary, secondary: secondary.filter((g) => g !== primary), equipment: equipmentOf(exercise), cue: PATTERNS[entry.anim].cue };
}
