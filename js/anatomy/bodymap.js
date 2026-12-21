// Mapa muscular interactiu (renderitzador SVG).
// Contracte del renderitzador, pensat per poder-lo substituir per un de 3D (Three.js):
//   createBodyMap(element, { onSelect }) → { paint(colorsByGroup), select(muscleId|null), setView('front'|'back') }
// onSelect rep {id, name, group}. No coneix cap algoritme: només pinta el que se li passa.
import { MUSCLES, SILHOUETTE } from './paths.js';
import { MUSCLE_GROUPS } from '../lib/tracking.js';

let seq = 0;
const esc = (v) => String(v).replace(/[&<>"']/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
const MIRROR = 'matrix(-1 0 0 1 200 0)';

function figure(uid, view) {
  const muscles = MUSCLES[view].map((m) => ['l', 'r'].map((side) => `<path id="${uid}-${view}-${m.id}-${side}" class="bm-m ${m.group ? '' : 'bm-off'}" d="${m.d}" ${side === 'r' ? `transform="${MIRROR}"` : ''}
      data-muscle="${m.id}" ${m.group ? `data-group="${m.group}" ${side === 'l' ? `tabindex="0" role="button" aria-label="${esc(m.name)} · ${MUSCLE_GROUPS[m.group]}"` : ''}` : 'aria-hidden="true"'}></path>`).join('')).join('');
  return `<svg class="bm-svg" data-view="${view}" viewBox="14 2 172 418" preserveAspectRatio="xMidYMid meet">
    <g class="bm-skin"><path d="${SILHOUETTE}"/><path d="${SILHOUETTE}" transform="${MIRROR}"/><ellipse cx="100" cy="29" rx="15" ry="20"/></g>${muscles}</svg>`;
}

export function createBodyMap(root, { onSelect } = {}) {
  const uid = `bm${++seq}`;
  root.innerHTML = `<div class="bm" data-face="front">
    <div class="bm-switch" role="tablist"><button type="button" role="tab" data-face="front" aria-selected="true">Frontal</button><button type="button" role="tab" data-face="back" aria-selected="false">Posterior</button></div>
    <div class="bm-stage"><div class="bm-face">${figure(uid, 'front')}<span>Frontal</span></div><div class="bm-face">${figure(uid, 'back')}<span>Posterior</span></div></div></div>`;
  const box = root.firstElementChild;

  function setView(face) {
    if (box.dataset.face === face) return;
    box.dataset.face = face;
    box.querySelectorAll('.bm-switch button').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.face === face)));
  }
  function select(id) {
    const all = [...box.querySelectorAll('.bm-m')];
    const group = all.find((p) => p.dataset.muscle === id)?.dataset.group;
    all.forEach((p) => {
      p.classList.toggle('sel', !!id && p.dataset.muscle === id);
      p.classList.toggle('kin', !!group && p.dataset.group === group && p.dataset.muscle !== id);
    });
    box.classList.toggle('has-sel', !!group);
  }
  /** colors: {grup: {fill, opacity?}}; els grups absents queden amb el color base. */
  function paint(colors) {
    box.querySelectorAll('.bm-m[data-group]').forEach((p) => {
      const c = colors[p.dataset.group];
      p.style.fill = c?.fill ?? ''; p.style.fillOpacity = c?.opacity ?? '';
    });
  }
  const pick = (path) => {
    if (!path?.dataset.group) return;
    const m = [...MUSCLES.front, ...MUSCLES.back].find((x) => x.id === path.dataset.muscle);
    select(m.id); onSelect?.({ id: m.id, name: m.name, group: m.group });
  };
  box.querySelectorAll('.bm-switch button').forEach((b) => b.addEventListener('click', () => setView(b.dataset.face)));
  box.addEventListener('click', (e) => pick(e.target.closest('.bm-m')));
  box.addEventListener('keydown', (e) => { if ((e.key === 'Enter' || e.key === ' ') && e.target.classList?.contains('bm-m')) { e.preventDefault(); pick(e.target); } });
  // Lliscar horitzontalment canvia de vista (només tacte; el desplaçament vertical es respecta).
  let x0 = null, y0 = null;
  const stage = box.querySelector('.bm-stage');
  stage.addEventListener('pointerdown', (e) => { if (e.pointerType === 'touch') { x0 = e.clientX; y0 = e.clientY; } });
  stage.addEventListener('pointerup', (e) => {
    if (x0 == null) return;
    const dx = e.clientX - x0, dy = e.clientY - y0; x0 = null;
    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.5) setView(box.dataset.face === 'front' ? 'back' : 'front');
  });

  /** Mostra la cara on es veu un grup (quan es tria des de la llista). */
  function reveal(group) {
    const face = box.dataset.face;
    if (MUSCLES[face].some((m) => m.group === group)) return MUSCLES[face].find((m) => m.group === group);
    const other = face === 'front' ? 'back' : 'front';
    setView(other);
    return MUSCLES[other].find((m) => m.group === group);
  }
  const chooseGroup = (group) => {
    // Múscul representatiu del grup (el més gran o característic).
    const main = { chest: 'chest', back: 'lats', shoulders: 'delt-front', biceps: 'biceps', triceps: 'triceps-long', forearms: 'forearm-flexors', quads: 'quad-rectus', hamstrings: 'ham-lateral', glutes: 'glute-max', calves: 'gastroc-medial', abs: 'abs-rectus' }[group];
    const face = MUSCLES.front.some((m) => m.id === main) ? 'front' : 'back';
    const m = MUSCLES[face].find((x) => x.id === main) ?? reveal(group);
    setView(face); select(m.id); onSelect?.({ id: m.id, name: m.name, group });
  };

  return { paint, select, setView, chooseGroup };
}
