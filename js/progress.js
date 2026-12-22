// Progrés 2.0: exercicis (PR, estancament prudent), músculs, pes corporal (CRUD + mitjanes) i historial.
import { TREND_STATUS } from './lib/intel/trend.js';
import { schemaIsReady } from './schema.js';
import { buildReads, exerciseReport, periodStart, weightAverages, PR_LABELS } from './lib/history.js';
import { muscleDistribution, PRIMARY_WEIGHT, SECONDARY_WEIGHT } from './lib/stats.js';
import { isUsable, MUSCLE_GROUPS, TRACKING_TYPES } from './lib/tracking.js';
import { esc2, nf, fmtDay, fmtDuration, sessionName, lineChart, barRows, segmented, bindSegmented, PERIODS } from './ui.js';

const legacy = { render: window.renderProgress, measure: window.openMeasurementModal, detail: window.openMeasurementDetail };
const ui = { tab: 'exercise', period: '12w', exerciseId: null, metric: 'weight' };
const TABS = [['exercise', 'Exercicis'], ['muscle', 'Músculs'], ['body', 'Pes i mesures'], ['history', 'Historial']];
const UNIT = { external: '1RM est. (kg)', bodyweight: 'reps', bodyweight_added: 'llast (kg)', assisted: 'assist. (kg)', timed: 'segons' };

function render2() {
  const today = todayISO(), from = periodStart(ui.period, today);
  const reads = buildReads(state.workoutSets, state.sessions, state.exercises, state.measurements);
  const body = ui.tab === 'exercise' ? exerciseTab(reads, from) : ui.tab === 'muscle' ? muscleTab(reads, from) : ui.tab === 'body' ? bodyTab(today) : historyTab(from);
  $('#view-progress').innerHTML = `<div class="toolbar">${segmented('pg-tab', TABS, ui.tab)}${ui.tab === 'body' ? '' : segmented('pg-period', PERIODS, ui.period)}</div>${body}`;
  bindSegmented('pg-tab', (v) => { ui.tab = v; renderProgress(); });
  bindSegmented('pg-period', (v) => { ui.period = v; renderProgress(); });
  bindTab();
}

// ---- Exercicis ---------------------------------------------------------------------------
function exerciseTab(reads, from) {
  const ids = [...new Set(reads.map((r) => r.exercise_id))];
  const exs = ids.map((id) => state.exercises.find((e) => e.id === id)).filter(Boolean).sort((a, b) => a.name.localeCompare(b.name));
  if (!exs.length) return '<div class="card"><div class="empty">Encara no hi ha sèries registrades.</div></div>';
  if (!exs.some((e) => e.id === ui.exerciseId)) ui.exerciseId = exs[0].id;
  const ex = exs.find((e) => e.id === ui.exerciseId), rep = exerciseReport(reads, ex.id, from), type = ex.tracking_type;
  const t = rep.totals;
  const hint = rep.trend.status === 'progression' ? 'good' : '';
  return `<div class="card"><div class="toolbar"><select id="pg-ex">${exs.map((e) => `<option value="${e.id}" ${e.id === ex.id ? 'selected' : ''}>${esc2(e.name)}</option>`).join('')}</select><span class="chip">${TRACKING_TYPES[type]?.label ?? ''}</span></div>
    <div class="kpi-grid"><div class="kpi"><span>SESSIONS</span><strong>${rep.sessions.length}</strong></div><div class="kpi"><span>SÈRIES</span><strong>${t.sets}</strong></div>
      ${type === 'timed' ? `<div class="kpi"><span>TEMPS TOTAL</span><strong>${nf(t.seconds / 60)} min</strong></div>` : `<div class="kpi"><span>REPETICIONS</span><strong>${t.reps}</strong></div>`}
      ${type === 'external' ? `<div class="kpi"><span>VOLUM</span><strong>${nf(t.volumeKg, 0)} kg</strong></div>` : ''}<div class="kpi"><span>RÈCORDS</span><strong>${rep.prs.length}</strong></div></div>
    <h4 class="mini-title">Millor de cada sessió · ${UNIT[type]}</h4>
    ${lineChart(rep.sessions.map((s) => ({ label: fmtDay(s.date), value: type === 'assisted' ? -s.score : s.score })), { unit: UNIT[type] })}
    <div class="hint ${hint}"><b>${TREND_STATUS[rep.trend.status]}.</b> ${esc2(rep.trend.message)}</div>
    ${rep.excluded ? `<div class="hint">${rep.excluded} sèries antigues sense dades fiables (buides o sense pes) no s'inclouen.</div>` : ''}
    ${type !== 'external' ? '<div class="hint">En aquest tipus d\'exercici no es calcula volum en kg: es mostren repeticions o segons.</div>' : ''}</div>
    <div class="two-col"><div><div class="section-head"><h3>Rècords</h3><span>${rep.prs.length}</span></div><div class="card">${[...rep.prs].reverse().slice(0, 10).map((p) => `<div class="measure-row"><span>${PR_LABELS[p.kind] ?? p.kind}</span><strong>${nf(p.value, 1)} · ${fmtDay(p.date)}</strong></div>`).join('') || '<div class="empty">Sense rècords al període.</div>'}</div></div>
      <div><div class="section-head"><h3>Últimes sessions</h3></div><div class="card">${[...rep.sessions].reverse().slice(0, 8).map((s) => `<div class="measure-row"><span>${fmtDay(s.date)}</span><strong>${esc2(s.topLabel)} · ${s.sets} sèr.</strong></div>`).join('')}</div></div></div>`;
}

// ---- Músculs -----------------------------------------------------------------------------
function muscleTab(reads, from) {
  const exById = Object.fromEntries(state.exercises.map((e) => [e.id, e]));
  const dist = muscleDistribution(reads.filter((r) => r.date >= from), exById);
  const rows = Object.entries(dist).sort((a, b) => b[1] - a[1]).map(([k, v]) => ({ label: MUSCLE_GROUPS[k] ?? k, value: v }));
  const total = rows.reduce((a, r) => a + r.value, 0) || 1;
  return `<div class="card"><h4 class="mini-title">Sèries ponderades per grup muscular</h4>${rows.length ? barRows(rows.map((r) => ({ ...r, note: Math.round((r.value / total) * 100) + ' %' }))) : '<div class="empty">Sense dades al període.</div>'}
    <div class="hint">Metodologia: cada sèria de treball útil suma ${nf(PRIMARY_WEIGHT, 1)} al múscul principal i ${nf(SECONDARY_WEIGHT, 1)} a cada secundari. Les sèries d'escalfament, buides o ambigües no compten.</div></div>`;
}

// ---- Pes i mesures (CRUD) --------------------------------------------------------------------
const METRICS = { weight: ['Pes', 'weight_kg', 'kg'], waist: ['Cintura', 'waist_cm', 'cm'], chest: ['Pit', 'chest_cm', 'cm'], arm: ['Braç', 'arm_cm', 'cm'], thigh: ['Cuixa', 'thigh_cm', 'cm'] };
function bodyTab(today) {
  const [label, col, unit] = METRICS[ui.metric], data = state.measurements.filter((m) => m[col] != null);
  const wa = weightAverages(state.measurements, today);
  const hist = [...state.measurements].sort((a, b) => b.measurement_date.localeCompare(a.measurement_date));
  return `<div class="card"><div class="weight-hero"><b>${nf(data.at(-1)?.[col])}</b><small>${unit} · ${label.toLowerCase()} actual</small>${data.length > 1 ? (() => { const dl = data.at(-1)[col] - data.at(-2)[col]; return `<span class="trend ${dl > 0 ? 'up' : dl < 0 ? 'down' : ''}">${dl > 0 ? '▲' : dl < 0 ? '▼' : '='} ${nf(Math.abs(dl))} ${unit}</span>`; })() : ''}</div><div class="toolbar">${segmented('pg-metric', Object.entries(METRICS).map(([k, v]) => [k, v[0]]), ui.metric)}<button class="primary-btn" id="m-add">+ Afegir</button></div>
    <div class="kpi-grid"><div class="kpi"><span>ACTUAL</span><strong>${nf(data.at(-1)?.[col])} ${unit}</strong></div>
      ${ui.metric === 'weight' ? `<div class="kpi"><span>MITJANA 7 D</span><strong>${nf(wa.last7)} kg</strong></div><div class="kpi"><span>MITJANA 30 D</span><strong>${nf(wa.last30)} kg</strong></div><div class="kpi"><span>MITJANA TOTAL</span><strong>${nf(wa.all)} kg</strong></div>` : ''}
      <div class="kpi"><span>CANVI TOTAL</span><strong>${data.length > 1 ? nf(data.at(-1)[col] - data[0][col]) + ' ' + unit : '—'}</strong></div></div>
    ${lineChart(data.slice(-30).map((m) => ({ label: fmtDay(m.measurement_date), value: Number(m[col]) })), { unit })}</div>
    <div class="section-head"><h3>Historial de mesures</h3><span>${hist.length}</span></div><div class="card">${hist.map((m) => `<button type="button" class="measure-row measure-row-button" data-mid="${m.id}"><span>${fmtDay(m.measurement_date, { day: 'numeric', month: 'short', year: 'numeric' })}</span><strong>${nf(m.weight_kg)} kg${m.waist_cm ? ' · ' + nf(m.waist_cm) + ' cm' : ''}</strong><span>›</span></button>`).join('') || '<div class="empty">Encara no hi ha mesures.</div>'}</div>`;
}

function measureForm(m) {
  const f = (id, label, v, step = '0.1') => `<div class="field"><label>${label}<input id="${id}" type="number" step="${step}" min="0" value="${v ?? ''}"></label></div>`;
  modal(m ? 'Editar mesura' : 'Registrar mesura', `<div class="form-grid"><div class="field"><label>Data<input id="mf-d" type="date" value="${m?.measurement_date ?? todayISO()}"></label></div>
    ${f('mf-w', 'Pes (kg)', m?.weight_kg ?? state.measurements.at(-1)?.weight_kg)}${f('mf-wa', 'Cintura (cm)', m?.waist_cm)}${f('mf-c', 'Pit (cm)', m?.chest_cm)}${f('mf-ar', 'Braç (cm)', m?.arm_cm)}${f('mf-t', 'Cuixa (cm)', m?.thigh_cm)}</div>`,
    `${m ? '<button class="danger-btn" id="mf-del">Eliminar</button>' : ''}<button class="secondary-btn" id="mf-c-btn">Cancel·lar</button><button class="primary-btn" id="mf-ok">Desar</button>`);
  const num = (id) => { const v = parseFloat($(id).value); return Number.isFinite(v) ? v : null; };
  $('#mf-c-btn').onclick = closeModal;
  $('#mf-ok').onclick = async () => {
    const w = num('#mf-w'); if (w === null || w <= 0) return toast('Introdueix un pes vàlid.', 'error');
    const row = { user_id: state.user.id, measurement_date: $('#mf-d').value, weight_kg: w, waist_cm: num('#mf-wa'), chest_cm: num('#mf-c'), arm_cm: num('#mf-ar'), thigh_cm: num('#mf-t') };
    const q = m ? db.from('body_measurements').update(row).eq('id', m.id).eq('user_id', state.user.id) : db.from('body_measurements').insert(row);
    const { error } = await q; if (error) return toast(error.message, 'error');
    closeModal(); await loadBaseData(); renderAll(); toast('Mesura desada');
  };
  $('#mf-del')?.addEventListener('click', async () => {
    const { error } = await db.from('body_measurements').delete().eq('id', m.id).eq('user_id', state.user.id); if (error) return toast(error.message, 'error');
    closeModal(); await loadBaseData(); renderAll(); toast('Mesura eliminada');
  });
}

// ---- Historial ---------------------------------------------------------------------------------
function historyTab(from) {
  const list = state.sessions.filter((s) => s.workout_date >= from).sort((a, b) => b.workout_date.localeCompare(a.workout_date));
  const nSets = (id) => state.workoutSets.filter((s) => s.session_id === id).length;
  return `<div class="section-head" style="margin-top:0"><h3>Sessions</h3><span>${list.length}</span></div><div>${list.map((s) => `<button type="button" class="hist-card" data-sid="${s.id}"><span class="hist-date"><b>${fmtDay(s.workout_date, { day: 'numeric' })}</b><small>${fmtDay(s.workout_date, { month: 'short' })}</small></span><span class="hist-main"><strong>${esc2(sessionName(s, state.routines))}</strong><span>${fmtDay(s.workout_date, { weekday: 'long', year: 'numeric' })}</span></span><span class="hist-side">${s.duration_seconds ? fmtDuration(s.duration_seconds) : ''}<br>${nSets(s.id)} sèr.</span></button>`).join('') || '<div class="empty">Cap sessió al període.</div>'}</div>`;
}

function sessionDetail(id) {
  const s = state.sessions.find((x) => x.id === id); if (!s) return;
  const reads = buildReads(state.workoutSets.filter((x) => x.session_id === id), [s], state.exercises, state.measurements);
  const raw = Object.fromEntries(state.workoutSets.filter((x) => x.session_id === id).map((x) => [x.exercise_id + '#' + x.set_number, x]));
  const byEx = {}; reads.forEach((r) => (byEx[r.exercise_id] ??= []).push(r));
  const line = (r) => { const o = raw[r.exercise_id + '#' + r.set_number], rd = r.read;
    const txt = !isUsable(rd) ? `<em>sense dades fiables (${o?.weight ?? '—'} × ${o?.reps ?? '—'})</em>` : rd.type === 'timed' ? `${rd.seconds} s` : rd.type === 'external' ? `${nf(rd.loadKg, 2)} kg × ${rd.reps}` : `${rd.loadKg ? (rd.type === 'assisted' ? '−' : '+') + nf(rd.loadKg, 2) + ' kg ' : ''}${rd.reps} reps`;
    return `<div class="measure-row"><span>${r.set_kind === 'warmup' ? 'Escalf.' : 'Sèrie ' + r.set_number}</span><strong>${txt}</strong></div>`; };
  modal(fmtDay(s.workout_date, { day: 'numeric', month: 'long', year: 'numeric' }), `<div class="stack"><div><h3 style="margin:0;font-family:Manrope">${esc2(sessionName(s, state.routines))}</h3><p class="muted">${s.duration_seconds ? 'Durada ' + fmtDuration(s.duration_seconds) : ''}</p></div>
    ${Object.entries(byEx).map(([eid, rs]) => `<div><p class="eyebrow">${esc2(state.exercises.find((e) => e.id === eid)?.name)}</p>${rs.map(line).join('')}</div>`).join('') || '<div class="empty">Sense sèries.</div>'}
    <div class="notice">Els valors es mostren tal com es van registrar; les sèries antigues s'interpreten segons el tipus d'exercici. Cap dada original es modifica.</div></div>`,
    '<button class="danger-btn" id="sd-del">Eliminar sessió</button><button class="secondary-btn" id="sd-close">Tancar</button>');
  $('#sd-close').onclick = closeModal;
  $('#sd-del').onclick = () => confirmAction('Eliminar la sessió?', 'S\'eliminaran la sessió i totes les seves sèries. Les programacions del calendari no es toquen. Aquesta acció no es pot desfer.', 'Eliminar sessió', async () => {
    const { error } = await db.from('workout_sessions').delete().eq('id', id).eq('user_id', state.user.id);
    if (error) { toast(error.message, 'error'); return false; } await loadBaseData(); renderAll(); toast('Sessió eliminada'); });
}

function bindTab() {
  $('#pg-ex')?.addEventListener('change', (e) => { ui.exerciseId = e.target.value; renderProgress(); });
  bindSegmented('pg-metric', (v) => { ui.metric = v; renderProgress(); });
  $('#m-add')?.addEventListener('click', () => measureForm(null));
  $$('[data-mid]').forEach((b) => b.onclick = () => measureForm(state.measurements.find((m) => m.id === b.dataset.mid)));
  $$('[data-sid]').forEach((b) => b.onclick = () => sessionDetail(b.dataset.sid));
}

window.renderProgress = () => (schemaIsReady ? render2() : legacy.render());
window.openMeasurementModal = () => (schemaIsReady ? measureForm(null) : legacy.measure());
window.openMeasurementDetail = (id) => (schemaIsReady ? measureForm(state.measurements.find((m) => m.id === id)) : legacy.detail(id));
