// Formulari curt de «Generar rutina». El resultat s'obre a l'editor normal, sense desar ni programar res.
import { generateRoutine, usedEquipment, GOALS, FOCUS, SIZES } from './lib/generator.js';
import { EQUIPMENT } from './lib/catalog.js';
import { analyse, loadRoutineItems } from './shared-data.js';
import { esc2 } from './ui.js';

const prefs = { goal: 'hypertrophy', focus: 'full', size: 'medium', equipment: null };
const radios = (name, options) => `<div class="chip-row">${Object.entries(options).map(([k, v]) => `<label class="chip-check"><input type="radio" name="${name}" value="${k}" ${prefs[name] === k ? 'checked' : ''}>${esc2(v.label ?? v)}</label>`).join('')}</div>`;

export function openGenerator(defaults = {}) {
  Object.assign(prefs, defaults);
  const d = analyse();
  const equip = new Set(prefs.equipment ?? usedEquipment(d.reads, d.exById));
  modal('Generar rutina', `<form class="stack gen-form" onsubmit="return false">
      <div><span class="mini-label">OBJECTIU</span>${radios('goal', GOALS)}</div>
      <div><span class="mini-label">ENFOCAMENT</span>${radios('focus', FOCUS)}</div>
      <div><span class="mini-label">DURADA</span>${radios('size', SIZES)}</div>
      <div><span class="mini-label">MATERIAL DISPONIBLE</span><div class="chip-row">${Object.values(EQUIPMENT).map((e) => `<label class="chip-check"><input type="checkbox" name="equip" value="${e}" ${equip.has(e) ? 'checked' : ''}>${e}</label>`).join('')}</div></div>
      <p class="mp-note">Es calcula en aquest dispositiu a partir del teu historial. Després la podràs editar abans de desar-la.</p></form>`,
    '<button class="secondary-btn" id="gen-cancel">Cancel·lar</button><button class="primary-btn" id="gen-go">Generar</button>');
  $('#gen-cancel').onclick = closeModal;
  $('#gen-go').onclick = async () => {
    for (const k of ['goal', 'focus', 'size']) prefs[k] = $(`.gen-form input[name=${k}]:checked`).value;
    prefs.equipment = $$('.gen-form input[name=equip]:checked').map((c) => c.value);
    if (!prefs.equipment.length) return toast('Marca com a mínim un tipus de material.', 'error');
    $('#gen-go').disabled = true;
    const routineItems = await loadRoutineItems();
    const result = generateRoutine({ ...prefs, exercises: state.exercises, reads: d.reads, muscles: d.muscles, today: d.today,
      routineItems, routineNames: state.routines.map((r) => r.name) });
    if (!result.items.length) { $('#gen-go').disabled = false; return toast('No hi ha cap exercici amb aquest material.', 'error'); }
    window.openRoutineModal(null, result);
  };
}
window.openGenerator = openGenerator;
