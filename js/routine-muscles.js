// "Distribució muscular" dins l'editor de rutines: mateix mapa, actualitzat a cada canvi.
import { MUSCLE_GROUPS } from './lib/tracking.js';
import { routineDistribution } from './lib/intel/routine.js';
import { createBodyMap } from './anatomy/bodymap.js';
import { staticFigure } from './anatomy/figure.js';
import { esc2, nf } from './ui.js';

export function mountRoutineMuscles(root) {
  root.innerHTML = `<button type="button" class="rm-mini" aria-expanded="false"><span class="rm-figs"></span><span class="rm-mini-text"></span><span class="rm-toggle">Detall ▾</span></button>
    <div class="rm" hidden><div class="rm-summary"></div><div class="rm-map"></div>
    <div class="bm-legend"><span><i style="background:#b7f36b"></i>Principal</span><span><i style="background:#6ea8ff"></i>Només secundari</span><span><i style="background:#3a3d46"></i>Sense treball</span></div>
    <div class="rm-detail" aria-live="polite"></div><div class="rm-bars"></div><div class="rm-notes"></div></div>`;
  const q = (s) => root.querySelector(s);
  const mini = q('.rm-mini');
  mini.onclick = () => {
    const open = q('.rm').hidden;
    q('.rm').hidden = !open; mini.setAttribute('aria-expanded', String(open)); q('.rm-toggle').textContent = open ? 'Amaga ▴' : 'Detall ▾';
  };
  let dist = { groups: {}, totalSets: 0, unclassified: [], notes: [] }, selected = null;
  const map = createBodyMap(q('.rm-map'), { onSelect: (sel) => { selected = sel; detail(); } });

  function detail() {
    if (!selected) { q('.rm-detail').innerHTML = '<div class="mp-empty">Toca un múscul per veure quins exercicis el treballen.</div>'; return; }
    const g = dist.groups[selected.group], name = MUSCLE_GROUPS[selected.group];
    q('.rm-detail').innerHTML = `<div class="rm-card"><div class="rm-card-head"><div><p class="eyebrow">${name.toUpperCase()}</p><h4>${esc2(selected.name)}</h4></div><b>${nf(g?.weighted ?? 0)}<small>sèries pond.</small></b></div>
      ${g ? g.exercises.map((x) => `<div class="measure-row"><span>${esc2(x.name)}<span class="role ${x.role}">${x.role === 'primary' ? 'principal' : 'secundari'}</span></span><strong>${x.sets} sèr.</strong></div>`).join('') : '<p class="mp-note">Cap exercici d\'aquesta rutina treballa aquest grup.</p>'}</div>`;
  }

  return function update(items, exercises) {
    dist = routineDistribution(items, Object.fromEntries(exercises.map((e) => [e.id, e])));
    const list = Object.values(dist.groups).sort((a, b) => b.weighted - a.weighted);
    const max = list[0]?.weighted || 1;
    map.paint(Object.fromEntries(Object.keys(MUSCLE_GROUPS).map((k) => {
      const g = dist.groups[k];
      return [k, g ? { fill: g.primary ? '#b7f36b' : '#6ea8ff', opacity: (0.35 + 0.65 * (g.weighted / max)).toFixed(2) } : { fill: '#3a3d46' }];
    })));
    const fill = (k) => (dist.groups[k] ? (dist.groups[k].primary ? '#b7f36b' : '#6ea8ff') : null);
    q('.rm-figs').innerHTML = ['front', 'back'].map((v) => staticFigure(v, fill, { cls: 'rm-fig', skin: '#232833', base: '#3a3d46', edge: '#171b22' })).join('');
    q('.rm-mini-text').innerHTML = list.length
      ? `<b>${dist.totalSets} sèries</b><span>${list.filter((g) => g.primary).slice(0, 4).map((g) => MUSCLE_GROUPS[g.group]).join(' · ') || 'Només treball secundari'}</span>`
      : '<b>Músculs treballats</b><span>Afegeix exercicis per veure\'ls</span>';
    q('.rm-summary').innerHTML = `<div><b>${dist.totalSets}</b><span>sèries efectives</span></div><div><b>${list.filter((g) => g.primary).length}</b><span>grups principals</span></div><div><b>${list.filter((g) => !g.primary).length}</b><span>només secundaris</span></div>`;
    q('.rm-bars').innerHTML = list.length ? list.map((g) => `<button type="button" class="dist-row" data-group="${g.group}"><span>${MUSCLE_GROUPS[g.group]}</span><div class="dist-track"><i class="${g.primary ? '' : 'sec'}" style="width:${(g.weighted / max) * 100}%"></i></div><strong>${nf(g.weighted)}</strong></button>`).join('') : '<div class="empty">Afegeix exercicis per veure la distribució.</div>';
    q('.rm-bars').querySelectorAll('[data-group]').forEach((b) => b.onclick = () => map.chooseGroup(b.dataset.group));
    q('.rm-notes').innerHTML = [...dist.notes,
      ...(dist.unclassified.length ? [`Sense múscul assignat (no es compten): ${dist.unclassified.join(', ')}.`] : [])].map((n) => `<div class="hint">${esc2(n)}</div>`).join('')
      + (list.length ? '<p class="mp-note">Principal = 1 sèrie, secundari = 0,5. Un exercici suma a diversos grups, per això els grups no s\'han de sumar entre ells. L\'escalfament no compta.</p>' : '');
    detail();
  };
}
