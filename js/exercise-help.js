// Finestra d'ajuda d'exercici: animació, músculs i una indicació del moviment.
// Viu fora de #modal-root: obrir-la o tancar-la no toca l'entrenament ni cap formulari.
import { animationFor } from './anim/index.js';
import { renderFrame, VIEWBOX } from './anim/rig.js';
import { MUSCLE_GROUPS } from './lib/tracking.js';
import { esc2 } from './ui.js';

let box = null, raf = 0, opener = null;
export const helpBtn = (id) => `<button type="button" class="help-btn" data-help="${esc2(id)}" aria-label="Com es fa aquest exercici">?</button>`;

// Cicle: pausa a l'inici, anada, pausa al final, tornada (ms).
const PHASES = [[700, 0, 0, 'Inici'], [1100, 0, 1, 'Moviment'], [700, 1, 1, 'Final'], [1100, 1, 0, 'Tornada']];
const CYCLE = PHASES.reduce((s, p) => s + p[0], 0);
function at(ms) {
  let x = ms % CYCLE;
  for (const [d, a, b, label] of PHASES) {
    if (x < d) return { t: a + (b - a) * (1 - Math.cos(Math.PI * x / d)) / 2, label };
    x -= d;
  }
  return { t: 0, label: 'Inici' };
}

export function closeHelp() {
  cancelAnimationFrame(raf);
  box?.remove(); box = null;
  opener?.focus?.({ preventScroll: true }); opener = null;
}

export function showHelp(exercise) {
  closeHelp();
  if (!exercise) return;
  const anim = animationFor(exercise);
  const primary = anim?.primary ?? exercise.muscle_group;
  const secondary = anim?.secondary ?? exercise.muscles_secondary ?? [];
  const chips = (primary ? `<span>${esc2(MUSCLE_GROUPS[primary] ?? primary)}</span>` : '')
    + secondary.map((g) => `<span class="sec">${esc2(MUSCLE_GROUPS[g] ?? g)}</span>`).join('');
  const svg = (t) => `<svg class="ex-fig" viewBox="${VIEWBOX}" aria-hidden="true">${renderFrame(anim.key, { ...anim, t })}</svg>`;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const stage = !anim ? '<p class="xh-none">Animació no disponible per a aquest exercici.</p>'
    : still ? `<div class="xh-stills"><figure>${svg(0)}<figcaption>Inici</figcaption></figure><figure>${svg(1)}<figcaption>Final</figcaption></figure></div>`
      : `<div class="xh-stage"><span class="xh-phase">Inici</span>${svg(0)}</div>`;
  box = document.createElement('div');
  box.className = 'xh';
  box.innerHTML = `<div class="xh-card" role="dialog" aria-modal="true" aria-label="${esc2(exercise.name)}">
    <div class="xh-head"><h4>${esc2(exercise.name)}</h4><button type="button" class="xh-close" aria-label="Tancar">×</button></div>
    ${stage}<div class="xh-muscles">${chips}</div>${anim ? `<p class="xh-cue">${esc2(anim.cue)}</p>` : ''}</div>`;
  document.body.appendChild(box);
  box.addEventListener('click', (e) => { if (e.target === box || e.target.closest('.xh-close')) closeHelp(); });
  box.querySelector('.xh-close').focus({ preventScroll: true });
  if (!anim || still) return;
  const el = box.querySelector('.xh-stage svg'), phase = box.querySelector('.xh-phase');
  let start = 0, last = 0;
  const tick = (now) => {
    raf = requestAnimationFrame(tick);
    if (now - last < 32) return; // ~30 fps són suficients
    last = now; start ||= now;
    const f = at(now - start);
    el.innerHTML = renderFrame(anim.key, { ...anim, t: f.t });
    if (phase.textContent !== f.label) phase.textContent = f.label;
  };
  raf = requestAnimationFrame(tick);
}

document.addEventListener('click', (e) => {
  const b = e.target.closest?.('[data-help]');
  if (!b) return;
  e.preventDefault(); e.stopPropagation();
  opener = null;
  showHelp(state.exercises.find((x) => x.id === b.dataset.help));
  opener = b;
}, true);
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && box) { e.stopPropagation(); closeHelp(); } }, true);
window.showExerciseHelp = showHelp;
