// Calendari 2.0: diverses sessions per dia, moure/editar/cancel·lar, recurrències gestionables.
// Programat i completat són entitats separades: editar o eliminar una programació mai toca sessions fetes.
import { schemaIsReady, checkSchema } from './schema.js';
import { entriesForDate, sessionsForDate, cancelOps, moveOps, editOps, endRecurrencePatch, isoDate, addDays } from './lib/calendar.js';
import { esc2, fmtDay, sessionName } from './ui.js';

const legacy = { render: window.renderCalendar, openDay: window.openDay, schedule: window.openScheduleModal };
const WD = ['Dl', 'Dt', 'Dc', 'Dj', 'Dv', 'Ds', 'Dg'];
const routineOf = (id) => state.routines.find((r) => r.id === id);
const entries = (d) => entriesForDate(d, state.scheduled, state.recurrences);
const refreshAll = async () => { await loadBaseData(); renderAll(); };

async function runOps(ops) {
  for (const o of ops) {
    const t = db.from('scheduled_workouts');
    const r = o.op === 'insert' ? await t.insert(o.row) : o.op === 'update' ? await t.update(o.patch).eq('id', o.id).eq('user_id', state.user.id) : await t.delete().eq('id', o.id).eq('user_id', state.user.id);
    if (r.error) return r.error;
  }
  return null;
}
async function apply(res, okMsg, reopen) {
  if (res.error) return toast(res.error, 'error');
  const err = await runOps(res.ops);
  if (err) return toast(err.message, 'error');
  await refreshAll(); toast(okMsg); if (reopen) openDay2(reopen);
}

let lastMonthKey = null;
function renderCalendar2() {
  const d = new Date(state.calendarDate), y = d.getFullYear(), m = d.getMonth(), today = todayISO();
  const monthKey = y * 12 + m, slide = lastMonthKey === null || monthKey === lastMonthKey ? '' : monthKey > lastMonthKey ? 'slide-l' : 'slide-r';
  lastMonthKey = monthKey;
  const start = (new Date(y, m, 1).getDay() + 6) % 7, days = new Date(y, m + 1, 0).getDate();
  let cells = '';
  for (let i = 0; i < 42; i++) {
    const date = new Date(y, m, i - start + 1), id = isoDate(date), other = i - start + 1 < 1 || i - start + 1 > days;
    const es = entries(id), done = sessionsForDate(id, state.sessions);
    cells += `<button class="cal-day ${other ? 'other' : ''} ${id === today ? 'today' : ''} ${done.length ? 'completed' : ''} ${es.length ? 'has-workout' : ''}" data-date="${id}">
      <div class="cal-top"><span class="cal-number">${date.getDate()}</span></div>
      <div class="cal-dots">${es.slice(0, 4).map((e) => `<i style="background:${esc2(routineOf(e.routine_id)?.color || 'var(--accent)')}" title="${esc2(routineOf(e.routine_id)?.name || '')}"></i>`).join('')}</div>
      ${es[0] ? `<div class="cal-routine ${es[0].virtual ? 'recurring' : ''}"><span class="cal-routine-name">${esc2(routineOf(es[0].routine_id)?.name || 'Entrenament')}${es.length > 1 ? ` +${es.length - 1}` : ''}</span></div>` : ''}
      ${done.length ? `<div class="cal-completed">✓${done.length > 1 ? ' ×' + done.length : ''}</div>` : ''}</button>`;
  }
  const monthName = d.toLocaleDateString('ca-ES', { month: 'long', year: 'numeric' });
  $('#view-calendar').innerHTML = `<div class="calendar-wrap"><div class="card calendar-card">
      <div class="calendar-head"><div><p class="eyebrow">PLANIFICACIÓ</p><h3 style="text-transform:capitalize">${monthName}</h3></div>
      <div class="calendar-actions"><button class="icon-btn" id="cal-prev" aria-label="Mes anterior">‹</button><button class="icon-btn" id="cal-next" aria-label="Mes següent">›</button><button class="ghost-btn" id="cal-today">Avui</button></div></div>
      <div class="calendar-grid ${slide}">${WD.map((x) => `<div class="cal-label">${x}</div>`).join('')}${cells}</div></div>
    <aside class="card side-day"><p class="eyebrow">ACCIONS</p><h3>Planifica la teva setmana</h3>
      <p>Pots programar diverses sessions el mateix dia i repetir-les cada setmana.</p>
      <button class="primary-btn full" id="schedule-btn">+ Programar entrenament</button><div style="height:8px"></div>
      <button class="secondary-btn full" id="rec-btn">Gestionar recurrències</button></aside></div>`;
  $('#cal-prev').onclick = () => { state.calendarDate = new Date(y, m - 1, 1); renderCalendar(); };
  $('#cal-next').onclick = () => { state.calendarDate = new Date(y, m + 1, 1); renderCalendar(); };
  $('#cal-today').onclick = () => { state.calendarDate = new Date(); renderCalendar(); };
  $('#schedule-btn').onclick = () => openSchedule2();
  $('#rec-btn').onclick = openRecurrences;
  $$('.cal-day').forEach((b) => b.onclick = () => openDay2(b.dataset.date));
}

function openDay2(date) {
  const es = entries(date), done = sessionsForDate(date, state.sessions);
  const label = new Date(date + 'T12:00').toLocaleDateString('ca-ES', { weekday: 'long', day: 'numeric', month: 'long' });
  const card = (e) => { const r = routineOf(e.routine_id); return `<div class="day-entry"><span class="routine-color" style="background:${esc2(r?.color || 'var(--accent)')}"></span>
      <div class="routine-main"><strong>${esc2(r?.name || 'Rutina')}</strong><span>${e.start_time ? e.start_time.slice(0, 5) + ' · ' : ''}${e.virtual || e.recurrence_id ? '↻ recurrent' : 'puntual'}${e.notes ? ' · ' + esc2(e.notes) : ''}</span></div>
      <div class="routine-actions"><button class="small-btn" data-a="start" data-k="${esc2(e.key)}">Començar</button><button class="small-btn" data-a="move" data-k="${esc2(e.key)}">Moure</button><button class="small-btn" data-a="edit" data-k="${esc2(e.key)}">Editar</button><button class="small-btn danger" data-a="del" data-k="${esc2(e.key)}">Eliminar</button></div></div>`; };
  modal(esc2(label), `<div class="stack"><div><p class="eyebrow">PROGRAMAT</p>${es.map(card).join('') || '<div class="empty">Cap entrenament programat.</div>'}</div>
      ${done.length ? `<div><p class="eyebrow">COMPLETAT</p>${done.map((s) => `<div class="measure-row"><span>✓ ${esc2(sessionName(s, state.routines))}</span><strong>${s.duration_seconds ? Math.round(s.duration_seconds / 60) + ' min' : ''}</strong></div>`).join('')}</div>` : ''}
      <button class="secondary-btn full" id="day-add">+ Afegir entrenament a aquest dia</button></div>`);
  $('#day-add').onclick = () => openSchedule2(null, date);
  $$('[data-a]').forEach((b) => b.onclick = () => dayAction(b.dataset.a, es.find((e) => e.key === b.dataset.k), date));
}

export async function startEntry(e, date) {
  let id = e.id;
  if (e.virtual) {
    const { data, error } = await db.from('scheduled_workouts').insert({ user_id: state.user.id, routine_id: e.routine_id, workout_date: date, status: 'scheduled', notes: e.notes, recurrence_id: e.recurrence_id, is_exception: true }).select().single();
    if (error) return toast(error.message, 'error'); id = data.id; await loadBaseData();
  }
  return openTraining(e.routine_id, id);
}
window.ft2StartEntry = startEntry;

async function dayAction(a, e, date) {
  const r = routineOf(e.routine_id);
  if (a === 'start') { closeModal(); return startEntry(e, date); }
  if (a === 'move') {
    modal('Moure entrenament', `<div class="form-grid"><div class="field"><label>Nova data<input id="mv-date" type="date" value="${date}"></label></div><div class="field"><label>Hora (opcional)<input id="mv-time" type="time" value="${esc2((e.start_time || '').slice(0, 5))}"></label></div></div>
      <div class="notice">Només es mou aquesta sessió. Les sessions ja fetes no es toquen.</div>`, '<button class="secondary-btn" id="mv-c">Cancel·lar</button><button class="primary-btn" id="mv-ok">Moure</button>');
    $('#mv-c').onclick = () => openDay2(date);
    $('#mv-ok').onclick = () => { const nd = $('#mv-date').value; if (!nd) return toast('Tria una data.', 'error'); closeModal(); apply(moveOps(state.user.id, e, nd, $('#mv-time').value || null), 'Entrenament mogut', nd); };
    return;
  }
  if (a === 'edit') {
    modal('Editar entrenament', `<div class="form-grid"><div class="field"><label>Rutina<select id="ed-r">${state.routines.filter((x) => !x.archived_at || x.id === e.routine_id).map((x) => `<option value="${x.id}" ${x.id === e.routine_id ? 'selected' : ''}>${esc2(x.name)}</option>`).join('')}</select></label></div>
      <div class="field"><label>Hora<input id="ed-t" type="time" value="${esc2((e.start_time || '').slice(0, 5))}"></label></div><div class="field wide"><label>Notes<textarea id="ed-n">${esc2(e.notes || '')}</textarea></label></div></div>
      ${e.virtual || e.recurrence_id ? '<div class="notice">Es crearà una excepció només per a aquest dia.</div>' : ''}`, '<button class="secondary-btn" id="ed-c">Cancel·lar</button><button class="primary-btn" id="ed-ok">Desar</button>');
    $('#ed-c').onclick = () => openDay2(date);
    $('#ed-ok').onclick = () => { closeModal(); apply(editOps(state.user.id, e, { routine_id: $('#ed-r').value, notes: $('#ed-n').value.trim() || null, start_time: $('#ed-t').value || null }), 'Entrenament actualitzat', date); };
    return;
  }
  if (a === 'del') {
    const recurring = e.virtual || e.recurrence_id;
    modal('Eliminar entrenament?', `<p>${recurring ? 'Només s\'eliminarà aquest dia; la recurrència continua.' : `«${esc2(r?.name)}» s'eliminarà d'aquest dia.`} Les sessions ja fetes no es toquen.</p>`,
      `<button class="secondary-btn" id="dl-c">Cancel·lar</button>${recurring ? '<button class="secondary-btn" id="dl-fut">Aquest i els següents</button>' : ''}<button class="danger-btn" id="dl-ok">Eliminar</button>`);
    $('#dl-c').onclick = () => openDay2(date);
    $('#dl-ok').onclick = () => { closeModal(); apply(cancelOps(state.user.id, e), 'Entrenament eliminat', date); };
    $('#dl-fut')?.addEventListener('click', async () => {
      const { error } = await db.from('workout_recurrences').update(endRecurrencePatch(date)).eq('id', e.recurrence_id).eq('user_id', state.user.id);
      if (error) return toast(error.message, 'error'); closeModal(); await refreshAll(); toast('Recurrència acabada'); });
  }
}

function openSchedule2(routineId = null, date = null) {
  const rs = state.routines.filter((r) => !r.archived_at);
  if (!rs.length) return toast('Crea primer una rutina.', 'error');
  modal('Programar entrenament', `<form class="form-grid" onsubmit="return false">
    <div class="field wide"><label>Rutina<select id="sc-r">${rs.map((r) => `<option value="${r.id}" ${r.id === routineId ? 'selected' : ''}>${esc2(r.name)}</option>`).join('')}</select></label></div>
    <div class="field wide"><div class="seg" id="sc-mode"><button type="button" data-v="once" class="active">Un dia</button><button type="button" data-v="weekly">Cada setmana</button></div></div>
    <div class="field"><label>Data<input id="sc-d" type="date" value="${date || todayISO()}"></label></div>
    <div class="field" id="sc-time-f"><label>Hora (opcional)<input id="sc-t" type="time"></label></div>
    <div class="field wide hidden" id="sc-wd"><span class="mini-label">DIES</span><div class="chip-row">${WD.map((x, i) => `<label class="chip-check"><input type="checkbox" value="${i + 1}">${x}</label>`).join('')}</div></div>
    <div class="field hidden" id="sc-end-f"><label>Fins (opcional)<input id="sc-e" type="date"></label></div>
    <div class="field wide"><label>Notes<textarea id="sc-n"></textarea></label></div></form>`, '<button class="secondary-btn" id="sc-c">Cancel·lar</button><button class="primary-btn" id="sc-ok">Programar</button>');
  let mode = 'once';
  $$('#sc-mode button').forEach((b) => b.onclick = () => { mode = b.dataset.v; $$('#sc-mode button').forEach((x) => x.classList.toggle('active', x === b)); ['sc-wd', 'sc-end-f'].forEach((id) => $('#' + id).classList.toggle('hidden', mode !== 'weekly')); $('#sc-time-f').classList.toggle('hidden', mode === 'weekly'); });
  $('#sc-c').onclick = closeModal;
  $('#sc-ok').onclick = async () => {
    const base = { user_id: state.user.id, routine_id: $('#sc-r').value, notes: $('#sc-n').value.trim() || null };
    const d = $('#sc-d').value; if (!d) return toast('Tria una data.', 'error');
    let error;
    if (mode === 'once') ({ error } = await db.from('scheduled_workouts').insert({ ...base, workout_date: d, status: 'scheduled', start_time: $('#sc-t').value || null }));
    else {
      const weekdays = $$('#sc-wd input:checked').map((c) => Number(c.value)); if (!weekdays.length) return toast('Tria almenys un dia de la setmana.', 'error');
      ({ error } = await db.from('workout_recurrences').insert({ ...base, weekdays, start_date: d, end_date: $('#sc-e').value || null }));
    }
    if (error) return toast(error.message, 'error');
    closeModal(); await refreshAll(); toast('Entrenament programat');
  };
}

function openRecurrences() {
  const rows = state.recurrences.map((r) => `<div class="day-entry"><span class="routine-color" style="background:${esc2(routineOf(r.routine_id)?.color || 'var(--accent)')}"></span>
    <div class="routine-main"><strong>${esc2(routineOf(r.routine_id)?.name || 'Rutina')}</strong><span>${r.weekdays.map((n) => WD[n - 1]).join(' · ')} · des de ${fmtDay(r.start_date, { day: 'numeric', month: 'short', year: 'numeric' })}${r.end_date ? ' fins ' + fmtDay(r.end_date, { day: 'numeric', month: 'short', year: 'numeric' }) : ''}</span></div>
    <div class="routine-actions">${!r.end_date || r.end_date >= todayISO() ? `<button class="small-btn" data-end="${r.id}">Acabar avui</button>` : ''}<button class="small-btn danger" data-rm="${r.id}">Eliminar</button></div></div>`).join('');
  modal('Recurrències', `<div class="stack">${rows || '<div class="empty">No tens recurrències.</div>'}<div class="notice">Acabar o eliminar una recurrència no afecta les sessions ni les programacions ja completades.</div></div>`);
  $$('[data-end]').forEach((b) => b.onclick = async () => { const { error } = await db.from('workout_recurrences').update(endRecurrencePatch(addDays(todayISO(), 1))).eq('id', b.dataset.end).eq('user_id', state.user.id); if (error) return toast(error.message, 'error'); await refreshAll(); openRecurrences(); });
  $$('[data-rm]').forEach((b) => b.onclick = async () => { const { error } = await db.from('workout_recurrences').delete().eq('id', b.dataset.rm).eq('user_id', state.user.id); if (error) return toast(error.message, 'error'); await refreshAll(); openRecurrences(); });
}

window.renderCalendar = () => (schemaIsReady ? renderCalendar2() : legacy.render());
window.openDay = (d) => (schemaIsReady ? openDay2(d) : legacy.openDay(d));
window.openScheduleModal = (r) => (schemaIsReady ? openSchedule2(r) : legacy.schedule(r));
checkSchema().then((ok) => { if (ok && typeof state !== 'undefined' && state.user) renderAll(); });
