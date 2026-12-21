// Paràmetres del motor d'intel·ligència. Són CONVENCIONS ajustables, no constants fisiològiques
// (vegeu docs/INTELLIGENCE.md). Els pesos principal/secundari es comparteixen amb les estadístiques.
import { PRIMARY_WEIGHT, SECONDARY_WEIGHT } from '../stats.js';

export const INTEL_CONFIG = {
  primaryWeight: PRIMARY_WEIGHT,
  secondaryWeight: SECONDARY_WEIGHT,
  intensity: {
    minPriorSessions: 3,   // sense tantes sessions prèvies de l'exercici, factor neutre (1)
    pivot: 0.85,           // fracció de la millor marca prèvia que equival a factor 1
    min: 0.75, max: 1.15,
  },
  recovery: {
    // Hores en què la càrrega residual estimada es redueix a la meitat.
    halfLifeHours: { chest: 40, back: 40, shoulders: 32, biceps: 30, triceps: 30, forearms: 24, quads: 48, hamstrings: 48, glutes: 44, calves: 28, abs: 24 },
    sizeScale: [0.75, 1.5], // una sessió més gran del que és habitual dura més (i al revés)
    lookbackDays: 14,
    referenceDays: 90,      // finestra per calcular la sessió "habitual" de cada múscul
    minReferenceSessions: 3,
    defaultReference: 6,    // sèries ponderades, si encara no hi ha prou historial
    thresholds: { high: 45, mid: 75, near: 90 }, // % de recuperació estimada
  },
  load: { minHistoryDays: 35, below: 0.7, above: 1.3 },
  trends: { window: 4, activeDays: 56, tolerance: 0.005, minGain: 0.01 },
  advice: {
    weekChange: 0.3,        // canvi setmanal mínim per comentar-lo
    weekChangeSets: 3,
    declineDrop: 0.3,
    balanceRatio: 2,        // relació empenta/tracció, etc.
    balanceMinSets: 8,
    minSessions28: 6,       // sessions en 28 dies per parlar d'equilibri o grups oblidats
    routineRatio: 2.5,
    routineMinSets: 6,
  },
};

export const REGIONS = {
  upper: ['chest', 'back', 'shoulders', 'biceps', 'triceps', 'forearms'],
  legs: ['quads', 'hamstrings', 'glutes', 'calves'],
  push: ['chest', 'triceps'],
  pull: ['back', 'biceps'],
};
