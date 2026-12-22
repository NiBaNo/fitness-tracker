// Gestió de rutines i exercicis 2.0 (mòdul ES): CRUD complet, duplicar, arxivar, reordenar
// i creació d'exercicis en una capa apilada que NO destrueix el formulari de la rutina.
import { checkSchema, schemaIsReady } from './schema.js';
import { TRACKING_TYPES, MUSCLE_GROUPS } from './lib/tracking.js';
import { ctxMenu, bindCtxMenus } from './ui.js';
import { mountRoutineMuscles } from './routine-muscles.js';
import { helpBtn } from './exercise-help.js';
import { openGenerator } from './generator-ui.js';
import { EQUIPMENT, equipmentOf } from './lib/catalog.js';
import { itemFromRow, moveItem, removeItem, addExercises, validateRoutine, itemsToPayload, routineHasHistory, buildExerciseRow } from './lib/routines.js';

const legacy = { render: window.renderRoutines, open: window.openRoutineModal };

// ---- Capes apilades (independents de #modal-root) --------------------------------
function layer(id, title, body, footer = '') {
  document.getElementById(id)?.remove();
  const el = document.createElement('div');
  el.id = id; el.className = 'modal-backdrop layer-backdrop';
  el.innerHTML = `<div class="modal" role="dialog" aria-modal="true"><div class="modal-header"><h3>${title}</h3><button class="modal-close" data-close>×</button></div><div class="modal-body">${body}</div>${footer ? `<div class="modal-footer">${footer}</div>` : ''}</div>`;
  el.addEventListener('click', (e) => { if (e.target === el || e.target.hasAttribute('data-close')) el.remove(); });
  document.body.appendChild(el);
  return el;
}
const closeLayer = (id) => document.getElementById(id)?.remove();

const activeRoutines = () => state.routines.filter((r) => !r.archived_at);
const typeOptions = (sel) => Object.entries(TRACKING_TYPES).map(([k, v]) => `<option value="${k}" ${k === sel ? 'selected' : ''}>${v.label}</option>`).join('');
const groupOptions = (sel, empty = '— cap —') => `<option value="">${empty}</option>` + Object.entries(MUSCLE_GROUPS).map(([k, v]) => `<option value="${k}" ${k === sel ? 'selected' : ''}>${v}</option>`).join('');

// ---- Llista de rutines -------------------------------------------------------------
function renderRoutines2() {
  const act = activeRoutines(), arch = state.routines.filter((r) => r.archived_at);
  const row = (r, archived) => `<div class="routine-row"><div class="routine-color" style="background:${r.color || 'var(--accent)'}"></div>
    <div class="routine-main"><strong>${esc(r.name)}</strong><span>${esc(r.description || '')}</span></div>
    <div class="routine-actions">${archived
      ? `<button class="small-btn" data-act="restore" data-id="${r.id}">Restaurar</button>${routineHasHistory(r.id, state.sessions, state.scheduled) ? '' : `<button class="small-btn danger" data-act="delete" data-id="${r.id}">Eliminar</button>`}`
      : `<button class="small-btn" data-act="train" data-id="${r.id}"><svg class="ic"><use href="#i-play"/></svg> Entrenar</button>${ctxMenu([[`data-act="edit" data-id="${r.id}"`, 'Editar'], [`data-act="sched" data-id="${r.id}"`, 'Programar al calendari'], [`data-act="dup" data-id="${r.id}"`, 'Duplicar'], [`data-act="archive" data-id="${r.id}"`, 'Arxivar', true]])}`}</div></div>`;
  $('#view-routines').innerHTML = `<div class="section-head" style="margin-top:0"><div><h3>Les teves rutines</h3><span>Crea sessions adaptades al teu material i objectius.</span></div>
      <div class="head-actions"><button class="secondary-btn" id="r-exercises">Exercicis</button><button class="secondary-btn" id="r-generate">✦ Generar rutina</button><button class="primary-btn" id="new-routine">+ Nova rutina</button></div></div>
    <div class="routine-list">${act.map((r) => row(r, false)).join('') || '<div class="empty">Encara no tens rutines.</div>'}</div>
    ${arch.length ? `<details class="archived-box"><summary>Arxivades (${arch.length})</summary><div class="routine-list">${arch.map((r) => row(r, true)).join('')}</div></details>` : ''}`;
  $('#new-routine').onclick = () => openRoutineModal2();
  $('#r-exercises').onclick = openExerciseManager;
  $('#r-generate').onclick = () => openGenerator();
  $$('#view-routines [data-act]').forEach((b) => b.onclick = () => routineAction(b.dataset.act, b.dataset.id));
  bindCtxMenus($('#view-routines'));
}

async function refresh() { await loadBaseData(); renderRoutines(); renderDashboard(); renderCalendar(); }

async function routineAction(act, id) {
  const r = state.routines.find((x) => x.id === id);
  if (act === 'train') return openTraining(id);
  if (act === 'edit') return openRoutineModal2(id);
  if (act === 'sched') return openScheduleModal(id);
  if (act === 'dup') {
    const { error } = await db.rpc('duplicate_routine', { p_id: id });
    if (error) return toast(error.message, 'error');
    await refresh(); return toast('Rutina duplicada');
  }
  if (act === 'archive') {
    return confirmAction('Arxivar rutina?', `«${r.name}» deixarà de sortir a la llista però l'historial i les programacions completades es conserven. Podràs restaurar-la.`, 'Arxivar', async () => {
      const { error } = await db.from('routines').update({ archived_at: new Date().toISOString() }).eq('id', id).eq('user_id', state.user.id);
      if (error) { toast(error.message, 'error'); return false; }
      await refresh(); toast('Rutina arxivada');
    });
  }
  if (act === 'restore') {
    const { error } = await db.from('routines').update({ archived_at: null }).eq('id', id).eq('user_id', state.user.id);
    if (error) return toast(error.message, 'error');
    await refresh(); return toast('Rutina restaurada');
  }
  if (act === 'delete') {
    if (routineHasHistory(id, state.sessions, state.scheduled)) return toast('Aquesta rutina té historial: només es pot arxivar.', 'error');
    return confirmAction('Eliminar rutina?', `«${r.name}» s'eliminarà definitivament. No té cap sessió ni programació completada.`, 'Eliminar', async () => {
      const { error } = await db.from('routines').delete().eq('id', id).eq('user_id', state.user.id);
      if (error) { toast(error.message, 'error'); return false; }
      await refresh(); toast('Rutina eliminada');
    });
  }
}

// ---- Editor de rutina ---------------------------------------------------------------
/** `preset` (del generador): {name, description, color, items, notes} — és una rutina nova sense desar. */
async function openRoutineModal2(id = null, preset = null) {
  const routine = id ? state.routines.find((r) => r.id === id) : preset;
  let items = id ? (await getRoutineExercises(id)).map(itemFromRow) : (preset?.items.map((i) => ({ ...i })) ?? []);

  modal(id ? 'Editar rutina' : preset ? 'Proposta de rutina' : 'Nova rutina', `<form id="routine-form" class="stack" onsubmit="return false">
      ${preset ? `<div class="notice gen-notice"><strong>Proposta sense desar.</strong> Revisa-la i canvia el que vulguis; no es programa al calendari.<ul>${preset.notes.map((n) => `<li>${esc(n)}</li>`).join('')}</ul></div>` : ''}
      <div class="form-grid"><div class="field"><label>Nom<input id="r-name" required value="${esc(routine?.name || '')}"></label></div>
      <div class="field"><label>Color<input id="r-color" type="color" value="${routine?.color || '#b7f36b'}"></label></div>
      <div class="field wide"><label>Descripció<textarea id="r-desc" placeholder="Ex. Tren superior · força">${esc(routine?.description || '')}</textarea></label></div></div>
      <div class="section-head" style="margin:8px 0 0"><h3>Exercicis</h3><button type="button" class="ghost-btn" id="add-ex">+ Afegir</button></div>
      <div id="routine-muscles"></div>
      <div id="routine-items" class="stack"></div>
      <div class="notice">Pots deixar el pes buit i registrar-lo durant la sessió. Els exercicis temporitzats utilitzen una durada objectiu en lloc de repeticions.</div></form>`,
    '<button class="secondary-btn" id="cancel-routine">Cancel·lar</button><button class="primary-btn" id="save-routine">Desar rutina</button>');

  const field = (i, f, label, ph, step = '1') => `<label class="mini-field"><span class="mini-label">${label}</span><input data-i="${i}" data-f="${f}" type="number" min="0" step="${step}" inputmode="decimal" placeholder="${ph}" value="${esc(items[i][f])}"></label>`;
  const updateMuscles = mountRoutineMuscles($('#routine-muscles'));
  function paint() {
    $('#routine-items').innerHTML = items.map((it, i) => `<div class="rx-item"><div class="rx-head"><strong>${i + 1}. ${esc(it.name)}${helpBtn(it.exercise_id)}</strong><span class="chip">${TRACKING_TYPES[it.trackingType]?.label ?? ''}</span>
        <span class="rx-tools"><button type="button" class="icon-btn" data-mv="-1" data-i="${i}" ${i === 0 ? 'disabled' : ''} aria-label="Pujar">↑</button><button type="button" class="icon-btn" data-mv="1" data-i="${i}" ${i === items.length - 1 ? 'disabled' : ''} aria-label="Baixar">↓</button><button type="button" class="icon-btn" data-rm="${i}" aria-label="Treure">×</button></span></div>
        <div class="rx-fields">${field(i, 'target_sets', 'SÈRIES', '3')}${it.trackingType === 'timed'
          ? field(i, 'target_duration_seconds', 'SEGONS', '45')
          : field(i, 'target_reps_min', 'REPS MÍN', '8') + field(i, 'target_reps_max', 'REPS MÀX', '12') + (it.trackingType === 'external' ? field(i, 'target_weight', 'KG', 'kg', '0.5') : '')}${field(i, 'rest_seconds', 'DESCANS (s)', '90')}</div>${it.notes ? `<p class="rx-note">${esc(it.notes)}</p>` : ''}</div>`).join('')
      || '<div class="empty">Afegeix exercicis a la rutina.</div>';
    $$('#routine-items input').forEach((inp) => inp.addEventListener('input', () => { items[inp.dataset.i][inp.dataset.f] = inp.value; if (inp.dataset.f === 'target_sets') updateMuscles(items, state.exercises); }));
    $$('#routine-items [data-mv]').forEach((b) => b.onclick = () => { items = moveItem(items, Number(b.dataset.i), Number(b.dataset.mv)); paint(); });
    $$('#routine-items [data-rm]').forEach((b) => b.onclick = () => { items = removeItem(items, Number(b.dataset.rm)); paint(); });
    updateMuscles(items, state.exercises);
  }
  paint();

  $('#cancel-routine').onclick = closeModal;
  $('#add-ex').onclick = () => openPicker(items.map((i) => i.exercise_id), (chosen) => { items = addExercises(items, chosen); paint(); });
  $('#save-routine').onclick = async () => {
    const name = $('#r-name').value.trim();
    const errors = validateRoutine(name, items);
    if (errors.length) return toast(errors[0], 'error');
    $('#save-routine').disabled = true;
    const { error } = await db.rpc('save_routine', { p_id: id, p_name: name, p_description: $('#r-desc').value, p_color: $('#r-color').value, p_items: itemsToPayload(items) });
    if (error) { $('#save-routine').disabled = false; return toast(error.message, 'error'); }
    closeModal(); await refresh(); toast('Rutina desada');
  };
}

// ---- Selector d'exercicis (capa 1) i formulari d'exercici (capa 2) -----------------------
function openPicker(excludeIds, onAdd) {
  const chosen = new Map();
  let q = '', group = '', equip = '';
  const used = new Set(state.workoutSets.map((s) => s.exercise_id));
  const el = layer('layer-picker', 'Afegir exercicis', `<div class="picker-tools"><input id="px-q" type="search" placeholder="Cerca…" autocomplete="off"><select id="px-g">${groupOptions('', 'Tots els grups')}</select><select id="px-e"><option value="">Tot el material</option>${Object.values(EQUIPMENT).map((e) => `<option>${e}</option>`).join('')}</select></div><div id="px-list" class="exercise-list"></div>`,
    '<button class="secondary-btn" id="px-new">+ Crear exercici nou</button><button class="primary-btn" id="px-ok">Afegir</button>');
  function list() {
    const norm = (s) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    const rows = state.exercises.filter((e) => !e.archived_at && !excludeIds.includes(e.id) && (!group || e.muscle_group === group || (e.muscles_secondary ?? []).includes(group)) && (!equip || equipmentOf(e) === equip) && norm(e.name).includes(norm(q)))
      .sort((a, b) => (used.has(b.id) - used.has(a.id)) || a.name.localeCompare(b.name, 'es'));
    $('#px-list', el).innerHTML = rows.map((e) => `<label class="exercise-option"><input type="checkbox" data-id="${e.id}" ${chosen.has(e.id) ? 'checked' : ''}><span><strong>${esc(e.name)}${helpBtn(e.id)}</strong><small>${MUSCLE_GROUPS[e.muscle_group] ?? esc(e.category || '')} · ${equipmentOf(e)}${used.has(e.id) ? ' · ja l\'has fet' : ''}</small></span></label>`).join('') || '<div class="empty">Cap exercici trobat.</div>';
    $$('#px-list input', el).forEach((c) => c.onchange = () => { c.checked ? chosen.set(c.dataset.id, true) : chosen.delete(c.dataset.id); $('#px-ok', el).textContent = chosen.size ? `Afegir (${chosen.size})` : 'Afegir'; });
  }
  list();
  $('#px-q', el).oninput = (e) => { q = e.target.value; list(); };
  $('#px-g', el).onchange = (e) => { group = e.target.value; list(); };
  $('#px-e', el).onchange = (e) => { equip = e.target.value; list(); };
  $('#px-new', el).onclick = () => openExerciseForm(null, (created) => { chosen.set(created.id, true); list(); $('#px-ok', el).textContent = `Afegir (${chosen.size})`; });
  $('#px-ok', el).onclick = () => { onAdd(state.exercises.filter((e) => chosen.has(e.id))); closeLayer('layer-picker'); };
}

function openExerciseForm(ex, onSaved) {
  const sec = new Set(ex?.muscles_secondary ?? []);
  const el = layer('layer-exform', ex ? 'Editar exercici' : 'Nou exercici', `<form class="form-grid" onsubmit="return false">
      <div class="field wide"><label>Nom<input id="xf-name" value="${esc(ex?.name || '')}"></label></div>
      <div class="field"><label>Tipus de registre<select id="xf-type">${typeOptions(ex?.tracking_type || 'external')}</select></label></div>
      <div class="field"><label>Múscul principal<select id="xf-group">${groupOptions(ex?.muscle_group || '')}</select></label></div>
      <div class="field wide"><span class="mini-label">MÚSCULS SECUNDARIS</span><div class="chip-row">${Object.entries(MUSCLE_GROUPS).map(([k, v]) => `<label class="chip-check"><input type="checkbox" value="${k}" ${sec.has(k) ? 'checked' : ''}>${v}</label>`).join('')}</div></div>
      <div class="field wide"><label>Material<input id="xf-equip" list="xf-equips" value="${esc(ex?.equipment || '')}" placeholder="Ex. Mancuernas"><datalist id="xf-equips">${Object.values(EQUIPMENT).map((e) => `<option value="${e}">`).join('')}</datalist></label></div></form>`,
    '<button class="secondary-btn" data-close>Cancel·lar</button><button class="primary-btn" id="xf-save">Desar</button>');
  $('#xf-save', el).onclick = async () => {
    const form = { id: ex?.id, name: $('#xf-name', el).value, tracking_type: $('#xf-type', el).value, muscle_group: $('#xf-group', el).value,
      muscles_secondary: $$('.chip-check input:checked', el).map((c) => c.value), equipment: $('#xf-equip', el).value };
    const { errors, row } = buildExerciseRow(form, state.user.id, state.exercises);
    if (errors.length) return toast(errors[0], 'error');
    const q = ex ? db.from('exercises').update(row).eq('id', ex.id).eq('user_id', state.user.id).select().single() : db.from('exercises').insert(row).select().single();
    const { data, error } = await q;
    if (error) return toast(error.message, 'error');
    await loadBaseData(); closeLayer('layer-exform'); toast(ex ? 'Exercici actualitzat' : 'Exercici creat');
    onSaved?.(data);
  };
}

function openExerciseManager() {
  const el = layer('layer-exmgr', 'Exercicis', '<div id="em-list" class="exercise-list"></div>', '<button class="primary-btn" id="em-new">+ Nou exercici</button>');
  function list() {
    $('#em-list', el).innerHTML = state.exercises.map((e) => `<div class="exercise-option"><span><strong>${esc(e.name)}${e.archived_at ? ' (arxivat)' : ''}${helpBtn(e.id)}</strong><small>${TRACKING_TYPES[e.tracking_type]?.label ?? ''} · ${MUSCLE_GROUPS[e.muscle_group] ?? '—'}${e.is_system ? ' · del sistema' : ''}</small></span>
      ${e.is_system ? '' : `<span class="rx-tools"><button class="small-btn" data-ed="${e.id}">Editar</button><button class="small-btn" data-ar="${e.id}">${e.archived_at ? 'Restaurar' : 'Arxivar'}</button></span>`}</div>`).join('');
    $$('[data-ed]', el).forEach((b) => b.onclick = () => openExerciseForm(state.exercises.find((e) => e.id === b.dataset.ed), list));
    $$('[data-ar]', el).forEach((b) => b.onclick = async () => {
      const e = state.exercises.find((x) => x.id === b.dataset.ar);
      const { error } = await db.from('exercises').update({ archived_at: e.archived_at ? null : new Date().toISOString() }).eq('id', e.id).eq('user_id', state.user.id);
      if (error) return toast(error.message, 'error');
      await loadBaseData(); list();
    });
  }
  list();
  $('#em-new', el).onclick = () => openExerciseForm(null, list);
}

// ---- Substitució condicionada a l'esquema 2.0 ------------------------------------------------
window.renderRoutines = function () { return schemaIsReady ? renderRoutines2() : legacy.render(); };
window.openRoutineModal = function (id, preset) { return schemaIsReady ? openRoutineModal2(id, preset) : legacy.open(id); };
checkSchema().then((ok) => { if (ok && typeof state !== 'undefined' && state.user) renderRoutines(); });
