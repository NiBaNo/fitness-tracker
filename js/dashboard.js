// Panell 2.0: avui (diverses sessions), ratxa, volum només en pes extern, músculs, rècords i alertes prudents.
import { schemaIsReady, checkSchema } from './schema.js';
import { entriesForDate, sessionsForDate, streak, addDays, isoDate } from './lib/calendar.js';
import { buildReads, exerciseReport, weightAverages, PR_LABELS } from './lib/history.js';
import { muscleDistribution } from './lib/stats.js';
import { isUsable, volumeKg, MUSCLE_GROUPS } from './lib/tracking.js';
import { esc2, nf, fmtDay, fmtDuration, sessionName, lineChart, barRows, colChart } from './ui.js';

const legacy = window.renderDashboard;

function render2() {
  const today = todayISO(), weekStart = startOfWeekISO(), monthStart = startOfMonthISO(), from30 = addDays(today, -30);
  const reads = buildReads(state.workoutSets, state.sessions, state.exercises, state.measurements);
  const exById = Object.fromEntries(state.exercises.map((e) => [e.id, e]));
  const routineOf = (id) => state.routines.find((r) => r.id === id);
  const todays = entriesForDate(today, state.scheduled, state.recurrences), doneToday = sessionsForDate(today, state.sessions);
  const week = state.sessions.filter((s) => s.workout_date >= weekStart && s.workout_date <= today);
  const month = state.sessions.filter((s) => s.workout_date >= monthStart && s.workout_date <= today);
  const weekReads = reads.filter((r) => r.date >= weekStart && isUsable(r.read) && r.set_kind !== 'warmup');
  const weekVolume = weekReads.reduce((a, r) => a + volumeKg(r.read), 0);
  const st = streak(today, state.scheduled, state.recurrences, state.sessions);
  const name = (state.profile?.name || 'Nil').split(' ')[0];

  // Activitat setmanal (dl–dg) i volum de les últimes 8 setmanes: només es representen dades ja existents
  const WDN = ['Dl', 'Dt', 'Dc', 'Dj', 'Dv', 'Ds', 'Dg'];
  const weekDays = WDN.map((n, i) => { const d = addDays(weekStart, i); return { n, d, num: Number(d.slice(8)), done: state.sessions.some((x) => x.workout_date === d), planned: entriesForDate(d, state.scheduled, state.recurrences).length > 0, today: d === today }; });
  const volWeeks = Array.from({ length: 8 }, (_, k) => { const a = addDays(weekStart, -7 * (7 - k)), b = addDays(a, 6);
    const v = reads.filter((r) => r.date >= a && r.date <= b && isUsable(r.read) && r.set_kind !== 'warmup').reduce((acc, r) => acc + volumeKg(r.read), 0);
    return { label: fmtDay(a, { day: 'numeric', month: 'short' }), value: v, hot: k === 7 }; });

  // Músculs (30 dies)
  const dist = muscleDistribution(reads.filter((r) => r.date >= from30), exById);
  const muscleRows = Object.entries(dist).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([k, v]) => ({ label: MUSCLE_GROUPS[k] ?? k, value: v }));

  // Rècords i estancament (només exercicis treballats en els últims 30 dies)
  const recentEx = [...new Set(reads.filter((r) => r.date >= from30).map((r) => r.exercise_id))];
  const prs = [], stable = [];
  for (const id of recentEx) {
    const rep = exerciseReport(reads, id, from30), nm = exById[id]?.name;
    rep.prs.forEach((p) => prs.push({ ...p, name: nm }));
    if (rep.stagnation.status === 'stable') stable.push(nm);
  }
  prs.sort((a, b) => b.date.localeCompare(a.date));

  const wa = weightAverages(state.measurements, today), latest = state.measurements.at(-1), prev = state.measurements.at(-2);
  const wChange = latest && prev ? Number(latest.weight_kg) - Number(prev.weight_kg) : null;
  const recent = [...state.sessions].sort((a, b) => b.workout_date.localeCompare(a.workout_date)).slice(0, 5);

  $('#view-dashboard').innerHTML = `
    <div class="hero-grid"><article class="hero-card"><p class="eyebrow">AVUI · ${new Date().toLocaleDateString('ca-ES', { weekday: 'long' }).toUpperCase()}</p>
      <h3>${todays.length ? (todays.length > 1 ? `${todays.length} entrenaments` : esc2(routineOf(todays[0].routine_id)?.name || 'Entrenament')) : doneToday.length ? 'Entrenament fet ✓' : `Bon dia, ${esc2(name)}`}</h3>
      <p>${todays.length ? 'Tria per on començar.' : doneToday.length ? 'Bona feina. Descansa i recupera.' : 'No tens res programat. Pots fer un entrenament lliure.'}</p>
      <div class="hero-actions">${todays.map((e) => `<button class="primary-btn" data-start="${esc2(e.key)}">${esc2(routineOf(e.routine_id)?.name || 'Començar')} →</button>`).join('')}
        ${todays.length ? '' : '<button class="secondary-btn" id="d-free">Entrenament lliure</button>'}<button class="ghost-btn" id="d-cal">Calendari</button></div></article>
      <article class="card stat-card"><span class="label">PES ACTUAL</span><div class="stat-value">${latest?.weight_kg != null ? nf(latest.weight_kg) + ' kg' : '—'}</div>
        <div class="stat-sub">${wChange !== null ? `${wChange > 0 ? '+' : ''}${nf(wChange)} kg des de l'anterior` : 'Registra el teu pes'}${wa.last7 ? ` · mitjana 7 d: ${nf(wa.last7)} kg` : ''}</div>
        <div style="margin-top:18px"><button class="secondary-btn" id="d-weight">+ Registrar pes</button></div></article></div>
    <div class="stats-grid"><article class="card dashboard-stat"><span>AQUESTA SETMANA</span><strong>${week.length}</strong><small>sessions</small></article>
      <article class="card dashboard-stat"><span>AQUEST MES</span><strong>${month.length}</strong><small>sessions</small></article>
      <article class="card dashboard-stat"><span>RATXA</span><strong>${st || '—'}</strong><small>sessions planificades seguides</small></article>
      <article class="card dashboard-stat"><span>VOLUM SETMANA</span><strong>${nf(weekVolume, 0)} kg</strong><small>${weekReads.length} sèries · només pes extern</small></article></div>
    <div class="two-col"><div><div class="section-head"><h3>Activitat setmanal</h3><span>${week.length} / ${weekDays.filter((x) => x.planned || x.done).length || '—'}</span></div>
        <div class="card week-strip">${weekDays.map((x) => `<div class="wk ${x.done ? 'done' : x.planned ? 'plan' : ''} ${x.today ? 'today' : ''}"><span>${x.n}</span><b>${x.num}</b><i></i></div>`).join('')}</div></div>
      <div><div class="section-head"><h3>Volum setmanal</h3><span>kg · 8 setmanes</span></div><div class="card">${colChart(volWeeks, { unit: 'kg', height: 104 })}</div></div></div>
    <div class="two-col"><div><div class="section-head"><h3>Músculs · 30 dies</h3><span>sèries ponderades</span></div><div class="card">${muscleRows.length ? barRows(muscleRows) : '<div class="empty">Encara no hi ha dades.</div>'}</div></div>
      <div><div class="section-head"><h3>Rècords recents</h3><span>30 dies</span></div><div class="card">${prs.slice(0, 6).map((p) => `<div class="measure-row"><span>${esc2(p.name)}<span class="pr-badge">${PR_LABELS[p.kind] ?? p.kind}</span></span><strong>${fmtDay(p.date)}</strong></div>`).join('') || '<div class="empty">Cap rècord en els últims 30 dies.</div>'}
        ${stable.length ? `<div class="hint">Sense millora recent a: ${stable.slice(0, 3).map(esc2).join(', ')}. Pot ser estabilitat; prova variar càrrega o repeticions.</div>` : ''}</div></div></div>
    <div class="two-col"><div><div class="section-head"><h3>Activitat recent</h3><span>${state.sessions.length} sessions</span></div><div class="card">${recent.map((s) => `<div class="measure-row"><span>${fmtDay(s.workout_date, { weekday: 'short', day: 'numeric', month: 'short' })}</span><strong>${esc2(sessionName(s, state.routines))}${s.duration_seconds ? ` · ${fmtDuration(s.duration_seconds)}` : ''}</strong></div>`).join('') || '<div class="empty">Encara no hi ha entrenaments.</div>'}</div></div>
      <div><div class="section-head"><h3>Evolució del pes</h3><span>${wa.n} mesures</span></div><div class="card">${lineChart(state.measurements.filter((m) => m.weight_kg != null).slice(-20).map((m) => ({ label: fmtDay(m.measurement_date), value: Number(m.weight_kg) })), { unit: 'kg', height: 110 })}</div></div></div>`;
  $$('[data-start]').forEach((b) => b.onclick = () => ft2StartEntry(todays.find((e) => e.key === b.dataset.start), today));
  $('#d-free')?.addEventListener('click', () => openQuickWorkout());
  $('#d-cal')?.addEventListener('click', () => switchView('calendar'));
  $('#d-weight')?.addEventListener('click', () => openMeasurementModal());
}

window.renderDashboard = () => (schemaIsReady ? render2() : legacy());
// El primer pintat pot ser abans de saber si l'esquema 2.0 és present: en confirmar-ho, es repinta el panell nou.
checkSchema().then((ok) => { if (ok && typeof state !== 'undefined' && state.user && state.routines) render2(); });
