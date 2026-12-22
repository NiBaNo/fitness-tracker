// Inici: en pocs segons, on ets i què toca. Les gràfiques completes viuen a Progrés i Intel·ligència.
import { schemaIsReady, checkSchema } from './schema.js';
import { entriesForDate, sessionsForDate, streak, addDays } from './lib/calendar.js';
import { weightAverages } from './lib/history.js';
import { draftKey, normalizeDraft } from './lib/workout.js';
import { MUSCLE_GROUPS, isUsable } from './lib/tracking.js';
import { exerciseTrends, recommendations, suggestRoutine } from './lib/intel/insights.js';
import { staticFigure } from './anatomy/figure.js';
import { analyse, loadRoutineItems } from './shared-data.js';
import { openGenerator } from './generator-ui.js';
import { esc2, nf, fmtDay, fmtDuration, sessionName } from './ui.js';

const legacy = window.renderDashboard;
const RECOVERY = { high: '#ff6b5e', mid: '#ffb84c', near: '#e6e36a', clear: '#5fd39a' };
const WDN = ['Dl', 'Dt', 'Dc', 'Dj', 'Dv', 'Ds', 'Dg'];
const routineOf = (id) => state.routines.find((r) => r.id === id);
const longDay = (d) => fmtDay(d, { weekday: 'long', day: 'numeric', month: 'long' });

function activeDraft() {
  try {
    const d = normalizeDraft(JSON.parse(localStorage.getItem(draftKey(state.user.id)) || 'null'));
    return d && routineOf(d.routineId) ? d : null;
  } catch (e) { return null; }
}

function nextScheduled(today) {
  for (let i = 1; i <= 14; i++) {
    const date = addDays(today, i), e = entriesForDate(date, state.scheduled, state.recurrences)[0];
    if (e) return { date, entry: e };
  }
  return null;
}

/** La targeta principal: una sola cosa a fer ara. */
function hero(today, suggestion) {
  const draft = activeDraft();
  const todays = entriesForDate(today, state.scheduled, state.recurrences), done = sessionsForDate(today, state.sessions);
  const pending = todays.filter((e) => !done.some((s) => s.routine_id === e.routine_id));
  const next = nextScheduled(today);
  const card = (eyebrow, title, text, actions) => `<article class="hero-card dash-hero"><p class="eyebrow">${eyebrow}</p><h3>${title}</h3><p>${text}</p><div class="hero-actions">${actions}</div></article>`;
  const free = '<button class="ghost-btn" data-go="free">Entrenament lliure</button>';
  if (draft) return card('SESSIÓ EN CURS', esc2(draft.routineName), 'Tens un entrenament sense acabar.', '<button class="primary-btn" data-go="resume">Reprendre →</button>');
  if (pending.length) return card('AVUI TOCA', esc2(routineOf(pending[0].routine_id)?.name || 'Entrenament'),
    pending.length > 1 ? `I ${pending.length - 1} més programat avui.` : 'Programat per a avui.',
    pending.map((e, i) => `<button class="${i ? 'secondary-btn' : 'primary-btn'}" data-start="${esc2(e.key)}">${i ? esc2(routineOf(e.routine_id)?.name || 'Començar') : 'Començar'} →</button>`).join('') + free);
  const upcoming = next ? `Pròxim programat: <b>${esc2(routineOf(next.entry.routine_id)?.name || 'Entrenament')}</b>, ${longDay(next.date)}.` : 'No tens res programat els pròxims 14 dies.';
  if (done.length) return card('AVUI', 'Entrenament fet ✓', upcoming, '<button class="secondary-btn" data-go="progress">Veure progrés</button>' + free);
  if (suggestion) return card('AVUI · SUGGERIMENT', esc2(suggestion.routine.name), `${upcoming} Aquesta encaixa ara: ${esc2(suggestion.why)}.`,
    `<button class="primary-btn" data-train="${suggestion.routine.id}">Començar →</button>` + free);
  return card('AVUI', 'Comencem?', upcoming, '<button class="primary-btn" data-go="generate">✦ Generar rutina</button>' + free);
}

function bodyCard(d) {
  const has = state.workoutSets.length > 0;
  const fill = (g) => RECOVERY[d.muscles[g].recovery.status] ?? null;
  const list = (status) => Object.values(d.muscles).filter((m) => status.includes(m.recovery.status)).map((m) => MUSCLE_GROUPS[m.group]);
  const loaded = list(['high', 'mid']), ready = list(['clear']);
  return `<button type="button" class="card dash-body" data-go="intelligence"><span class="dash-figs">${['front', 'back'].map((v) => staticFigure(v, fill, { cls: 'dash-fig', skin: '#232833', base: '#3a3d46', edge: '#171b22' })).join('')}</span>
    <span class="dash-body-text"><span class="eyebrow">ESTAT MUSCULAR · ESTIMAT</span>
      ${has ? `<span><i style="background:#ff6b5e"></i>${loaded.length ? loaded.join(', ') : 'Cap grup amb càrrega alta'}</span><span><i style="background:#5fd39a"></i>${ready.length ? ready.join(', ') : 'Cap grup lliure del tot'}</span>` : '<span>Encara no hi ha sèries registrades.</span>'}
      <em>Obrir Intel·ligència ›</em></span></button>`;
}

function lastWorkout(d, today) {
  const s = [...state.sessions].filter((x) => x.workout_date <= today).sort((a, b) => b.workout_date.localeCompare(a.workout_date) || String(b.completed_at ?? '').localeCompare(String(a.completed_at ?? '')))[0];
  if (!s) return '<div class="card"><div class="empty">Encara no hi ha entrenaments.</div></div>';
  const reads = d.reads.filter((r) => r.session_id === s.id && r.set_kind !== 'warmup' && isUsable(r.read));
  const byEx = new Map(); for (const r of reads) byEx.set(r.exercise_id, (byEx.get(r.exercise_id) ?? 0) + 1);
  return `<div class="card dash-last"><div class="dash-line"><strong>${esc2(sessionName(s, state.routines))}</strong><span>${fmtDay(s.workout_date, { weekday: 'short', day: 'numeric', month: 'short' })}</span></div>
    <p>${reads.length} sèries · ${byEx.size} exercicis${s.duration_seconds ? ` · ${fmtDuration(s.duration_seconds)}` : ''}</p>
    ${[...byEx].slice(0, 4).map(([id, n]) => `<div class="measure-row"><span>${esc2(d.exById[id]?.name)}</span><strong>${n} sèr.</strong></div>`).join('')}
    ${byEx.size > 4 ? `<p class="mp-note">+ ${byEx.size - 4} exercicis més</p>` : ''}</div>`;
}

function weekCard(today) {
  const start = startOfWeekISO();
  const days = WDN.map((n, i) => { const d = addDays(start, i); return { n, d, done: state.sessions.some((x) => x.workout_date === d), planned: entriesForDate(d, state.scheduled, state.recurrences).length > 0 }; });
  const week = state.sessions.filter((s) => s.workout_date >= start && s.workout_date <= today).length;
  const month = state.sessions.filter((s) => s.workout_date >= addDays(today, -27) && s.workout_date <= today).length;
  const st = streak(today, state.scheduled, state.recurrences, state.sessions);
  return `<button type="button" class="card dash-week" data-go="calendar"><span class="week-strip">${days.map((x) => `<span class="wk ${x.done ? 'done' : x.planned ? 'plan' : ''} ${x.d === today ? 'today' : ''}"><span>${x.n}</span><b>${Number(x.d.slice(8))}</b><i></i></span>`).join('')}</span>
    <span class="dash-nums"><span><b>${week}</b>aquesta setmana</span><span><b>${month}</b>en 28 dies</span><span><b>${st || '—'}</b>ratxa planificada</span></span></button>`;
}

function weightCard(today) {
  const w = state.measurements.filter((m) => m.weight_kg != null);
  if (!w.length) return '<div class="card dash-weight"><p>Encara no has registrat cap pes.</p><button class="secondary-btn" data-go="weight">+ Registrar pes</button></div>';
  const last = w.at(-1), since = w.filter((m) => m.measurement_date >= addDays(today, -30));
  const change = since.length > 1 ? Number(last.weight_kg) - Number(since[0].weight_kg) : null;
  const avg = weightAverages(state.measurements, today).last7;
  const vals = w.slice(-12).map((m) => Number(m.weight_kg)), min = Math.min(...vals), range = Math.max(...vals) - min || 1;
  const pts = vals.map((v, i) => `${(i / Math.max(1, vals.length - 1)) * 100},${28 - ((v - min) / range) * 24}`).join(' ');
  return `<div class="card dash-weight"><div><strong>${nf(last.weight_kg)} kg</strong><small>${fmtDay(last.measurement_date)}${change != null ? ` · ${change > 0 ? '+' : ''}${nf(change)} kg en 30 d` : ''}${avg ? ` · mitjana 7 d ${nf(avg)}` : ''}</small></div>
    ${vals.length > 1 ? `<svg class="dash-spark" viewBox="-2 0 104 32" preserveAspectRatio="none" aria-label="Evolució del pes"><polyline points="${pts}"/></svg>` : '<span></span>'}
    <button class="secondary-btn" data-go="weight" aria-label="Registrar pes">+ Pes</button></div>`;
}

function render2() {
  const root = $('#view-dashboard');
  if (!root || !state.user) return;
  const d = analyse(), today = d.today;
  const items = state.routineExercisesCache ?? [];
  const suggestion = items.length ? suggestRoutine({ routines: state.routines, routineItems: items, muscles: d.muscles, sessions: state.sessions, exercisesById: d.exById, today }) : null;
  const tips = state.sessions.length ? recommendations({ muscles: d.muscles, trends: exerciseTrends(d.reads, d.exById, today), sessions: state.sessions, today }) : [];
  // Dues observacions de temes diferents, sense repetir el que ja mostra la figura.
  const shown = tips.filter((t) => t.kind === 'observed').slice(0, 2);
  const todays = entriesForDate(today, state.scheduled, state.recurrences);
  const suggestExtra = suggestion && (todays.length || activeDraft() || sessionsForDate(today, state.sessions).length);

  root.innerHTML = `<div class="dash">
    ${hero(today, suggestion)}
    <div class="dash-quick"><button type="button" class="secondary-btn" data-go="calendar">Calendari</button><button type="button" class="secondary-btn" data-go="routines">Rutines</button><button type="button" class="secondary-btn" data-go="generate">✦ Generar</button></div>
    ${weekCard(today)}
    ${bodyCard(d)}
    ${shown.length ? `<section><div class="section-head"><h3>Observacions</h3><button type="button" class="ghost-btn" data-go="intelligence">Totes</button></div><div class="dash-tips">${shown.map((t) => `<article class="tip tip-${t.tone}"><h4>${esc2(t.title)}</h4><p>${esc2(t.why)}</p></article>`).join('')}</div>
      ${suggestExtra ? `<p class="dash-next">Pròxima rutina recomanada: <b>${esc2(suggestion.routine.name)}</b> — ${esc2(suggestion.why)}.</p>` : ''}</section>` : ''}
    <div class="dash-cols"><section><div class="section-head"><h3>Últim entrenament</h3></div>${lastWorkout(d, today)}</section>
      <section><div class="section-head"><h3>Pes corporal</h3></div>${weightCard(today)}</section></div></div>`;

  const actions = {
    free: () => openQuickWorkout(), resume: () => resumeActiveWorkout(), generate: () => openGenerator(), weight: () => openMeasurementModal(),
    calendar: () => switchView('calendar'), routines: () => switchView('routines'), intelligence: () => switchView('intelligence'), progress: () => switchView('progress'),
  };
  $$('[data-go]', root).forEach((b) => b.onclick = () => actions[b.dataset.go]());
  $$('[data-start]', root).forEach((b) => b.onclick = () => ft2StartEntry(todays.find((e) => e.key === b.dataset.start), today));
  $$('[data-train]', root).forEach((b) => b.onclick = () => openTraining(b.dataset.train));
  refreshItems();
}

// La recomanació de rutina necessita els exercicis de cada rutina: es carreguen i es repinta una vegada.
let itemsFor = null;
async function refreshItems() {
  if (itemsFor === state.routines) return;
  itemsFor = state.routines;
  await loadRoutineItems();
  render2();
}

window.renderDashboard = () => (schemaIsReady ? render2() : legacy());
// El primer pintat pot ser abans de saber si l'esquema 2.0 és present: en confirmar-ho, es repinta el panell nou.
checkSchema().then((ok) => { if (ok && typeof state !== 'undefined' && state.user && state.routines) render2(); });
