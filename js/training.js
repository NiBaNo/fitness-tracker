// Pantalla d'entrenament 2.0 (mòdul ES). Substitueix openTraining/resumeActiveWorkout d'app.js
// només si l'esquema 2.0 és present a Supabase; si no, l'app continua amb la versió antiga.
import { SessionTimers, formatClock } from './lib/timers.js';
import { TRACKING_TYPES } from './lib/tracking.js';
import { checkSchema } from './schema.js';
import { createDraft, normalizeDraft, draftKey, draftToSetRows, isSetFilled, emptySet } from './lib/workout.js';

const legacyOpenTraining = window.openTraining;
const legacyResume = window.resumeActiveWorkout;

const beep = () => { try { const C = window.AudioContext || window.webkitAudioContext; if (!C) return; const c = new C(), o = c.createOscillator(), g = c.createGain(); o.frequency.value = 880; g.gain.value = .08; o.connect(g); g.connect(c.destination); o.start(); setTimeout(() => { o.stop(); c.close(); }, 180); } catch (e) { /* sense so */ } };

// Columnes de la graella i capçalera segons la modalitat.
const LAYOUT = {
  external:         [['weight', 'KG', '0.5'], ['reps', 'REPS', '1']],
  bodyweight:       [['reps', 'REPS', '1']],
  bodyweight_added: [['added', '+KG', '0.5'], ['reps', 'REPS', '1']],
  assisted:         [['assist', '−KG AJUDA', '0.5'], ['reps', 'REPS', '1']],
  timed:            [['seconds', 'SEGONS', '1']],
};

async function loadLastByExercise(items) {
  const ids = [...new Set(items.map((i) => i.exercise_id))];
  const { data, error } = await db.from('workout_sets').select('*').eq('user_id', state.user.id).in('exercise_id', ids).order('created_at', { ascending: false }).limit(600);
  if (error) return {};
  const out = {}, latestSession = {};
  for (const s of data) {
    if (!(s.exercise_id in latestSession)) latestSession[s.exercise_id] = s.session_id;
    if (s.session_id === latestSession[s.exercise_id]) (out[s.exercise_id] ??= []).push(s);
  }
  for (const k in out) out[k].sort((a, b) => a.set_number - b.set_number);
  return out;
}

async function newDraft(routineId, scheduledId) {
  const routine = state.routines.find((r) => r.id === routineId);
  const items = await getRoutineExercises(routineId);
  if (!items.length) { toast('Afegeix exercicis a aquesta rutina abans d\'entrenar.', 'error'); return null; }
  return createDraft({ routine, items, scheduledId, workoutDate: todayISO(), now: Date.now(), lastByExercise: await loadLastByExercise(items) });
}

async function openTraining2(routineId, scheduledId = null, restoreDraft = null) {
  const key = draftKey(state.user.id);
  let draft = restoreDraft ? normalizeDraft(restoreDraft) : null;
  if (!draft) { try { draft = normalizeDraft(JSON.parse(localStorage.getItem(key) || 'null')); } catch (e) { draft = null; } }
  if (!draft || draft.routineId !== routineId) draft = await newDraft(routineId, scheduledId);
  if (!draft) return;
  draft.scheduledId = scheduledId || draft.scheduledId || null;

  const timers = new SessionTimers().restore(draft.timers);
  if (draft.heartbeat) {
    // Sessió reprèn: el temps que l'app ha estat tancada no compta. Es congela tot a l'últim batec;
    // el total continua si corria; el descans (obsolet) es reinicia i l'exercici queda en pausa.
    const totalWasRunning = timers.total.running;
    timers.freezeAt(draft.heartbeat);
    timers.rest.reset();
    if (totalWasRunning) timers.total.start();
  } else if (!timers.total.running && timers.total.elapsedMs === 0) timers.total.start();
  let tick = null, restAlerted = false;
  const save = () => { draft.timers = timers.snapshot(); draft.heartbeat = Date.now(); localStorage.setItem(key, JSON.stringify(draft)); };
  const stopTicking = () => { clearInterval(tick); tick = null; };
  const leave = () => { stopTicking(); save(); closeModal(); };

  function paintTimers() {
    const ex = draft.exercises[draft.currentIndex];
    const set = (id, v) => { const el = $(id); if (el) el.textContent = v; };
    set('#t-total', formatClock(timers.total.seconds));
    set('#t-exercise', formatClock(timers.exercise.seconds));
    set('#t-rest', formatClock(timers.rest.seconds));
    const target = ex.restSeconds ?? 90;
    const done = timers.rest.running && timers.rest.seconds >= target;
    $('#rest-box')?.classList.toggle('finished', done);
    if (done && !restAlerted) { restAlerted = true; beep(); }
    $$('[data-act]').forEach((b) => { const w = timers[b.dataset.t]; if (w && b.dataset.act === 'toggle') b.textContent = w.running ? 'Pausa' : (w.elapsedMs ? 'Reprèn' : 'Inicia'); });
  }

  function render() {
    const idx = draft.currentIndex, ex = draft.exercises[idx], last = idx === draft.exercises.length - 1;
    const cols = LAYOUT[ex.trackingType] ?? LAYOUT.external;
    const grid = `28px ${cols.map(() => '1fr').join(' ')} 34px 34px`;
    const rows = ex.sets.map((s, i) => `<div class="set-grid ${s.completed ? 'completed-set' : ''}" data-i="${i}" style="grid-template-columns:${grid}">
        <span class="set-number">${i + 1}</span>
        ${cols.map(([f, , step]) => `<input data-f="${f}" type="number" min="0" step="${step}" inputmode="decimal" placeholder="${f === 'seconds' ? 's' : f === 'reps' ? 'reps' : 'kg'}" value="${esc(s[f])}">`).join('')}
        <button type="button" class="set-kind ${s.kind === 'warmup' ? 'is-warmup' : ''}" data-act="kind" title="Escalfament">E</button>
        <button type="button" class="set-complete ${s.completed ? 'is-complete' : ''}" data-act="done">${s.completed ? '✓' : '○'}</button>
      </div>`).join('');
    const target = ex.trackingType === 'timed' ? (ex.targetDuration ? `${ex.targetDuration}s` : '—') : `${ex.targetRepsMin || '—'}–${ex.targetRepsMax || '—'} reps`;
    modal(esc(draft.routineName), `<div class="training-fullscreen">
      <div class="training-sticky-top">
        <div class="training-heading"><button type="button" class="training-exit" id="t-exit" aria-label="Sortir de l'entrenament">×</button>
          <div><span class="training-step">${idx + 1} / ${draft.exercises.length} · ${TRACKING_TYPES[ex.trackingType]?.label ?? ''}</span><h3 class="training-title">${esc(ex.name)}</h3><p>Objectiu: ${target} · ${ex.restSeconds ?? 90}s descans</p></div></div>
        <div class="training-timer-wrap"><span>TOTAL</span><strong id="t-total">00:00</strong><button type="button" class="small-btn" data-t="total" data-act="toggle">Pausa</button></div>
      </div>
      <div class="timer-row">
        <div class="timer-box" id="rest-box"><span>DESCANS</span><strong id="t-rest">00:00</strong><div><button type="button" class="small-btn" data-t="rest" data-act="toggle">Inicia</button><button type="button" class="small-btn" data-t="rest" data-act="reset">Reinicia</button></div></div>
        <div class="timer-box"><span>EXERCICI</span><strong id="t-exercise">00:00</strong><div><button type="button" class="small-btn" data-t="exercise" data-act="toggle">Inicia</button><button type="button" class="small-btn" data-t="exercise" data-act="reset">Reinicia</button></div></div>
      </div>
      <div class="training-progress"><i style="width:${(idx / draft.exercises.length) * 100}%"></i></div>
      <div class="training-previous"><span>ÚLTIMA SESSIÓ</span><strong>${esc(ex.lastText || 'Sense registre anterior')}</strong></div>
      <div class="training-set-list"><div class="set-header" style="grid-template-columns:${grid}"><span>#</span>${cols.map(([, h]) => `<span>${h}</span>`).join('')}<span>E</span><span></span></div>${rows}</div>
      <div class="training-row-actions"><button type="button" class="ghost-btn" id="t-add">+ Afegir sèrie</button><button type="button" class="ghost-btn" id="t-remove">− Treure l'última</button></div>
      <div class="training-bottom-actions">${idx > 0 ? '<button type="button" class="secondary-btn" id="t-prev">← Anterior</button>' : '<button type="button" class="secondary-btn" id="t-close">Tancar</button>'}<button type="button" class="primary-btn" id="t-next">${last ? 'Finalitzar entrenament' : 'Següent exercici'} →</button></div>
    </div>`);
    $('#modal-close')?.addEventListener('click', leave);
    $('#t-exit')?.addEventListener('click', leave);
    $('#t-close')?.addEventListener('click', leave);
    $('#t-prev')?.addEventListener('click', () => { draft.currentIndex -= 1; save(); render(); });
    $('#t-add')?.addEventListener('click', () => { ex.sets.push(emptySet()); save(); render(); });
    $('#t-remove')?.addEventListener('click', () => { if (ex.sets.length > 1) { ex.sets.pop(); save(); render(); } });
    $$('[data-t]').forEach((b) => b.addEventListener('click', () => {
      const w = timers[b.dataset.t];
      if (b.dataset.act === 'toggle') (w.running ? w.pause() : w.start());
      else { w.reset(); if (b.dataset.t === 'rest') restAlerted = false; }
      save(); paintTimers();
    }));
    $$('.set-grid').forEach((row) => {
      const i = Number(row.dataset.i), s = ex.sets[i];
      $$('input', row).forEach((inp) => inp.addEventListener('input', () => { s[inp.dataset.f] = inp.value; save(); }));
      $('[data-act=kind]', row).addEventListener('click', () => { s.kind = s.kind === 'warmup' ? 'working' : 'warmup'; save(); render(); });
      $('[data-act=done]', row).addEventListener('click', () => {
        if (s.completed) s.completed = false;
        else {
          if (ex.trackingType === 'timed' && s.seconds === '' && timers.exercise.elapsedMs) s.seconds = String(timers.exercise.stop()); // auto-registre del temps
          if (!isSetFilled(ex.trackingType, s)) { toast('Omple les dades de la sèrie abans de completar-la.', 'error'); return; }
          s.rest = timers.rest.elapsedMs ? String(Math.round(timers.rest.elapsedMs / 1000)) : '';
          s.completed = true;
          timers.exercise.reset(); timers.rest.reset().start(); restAlerted = false;
        }
        save(); render();
      });
    });
    $('#t-next')?.addEventListener('click', async () => {
      if (!ex.sets.some((s) => s.completed)) { toast('Completa almenys una sèrie abans de continuar.', 'error'); return; }
      if (!last) { draft.currentIndex = idx + 1; timers.exercise.reset(); save(); render(); } else await finish();
    });
    let beats = 0;
    stopTicking(); paintTimers(); tick = setInterval(() => { paintTimers(); if (++beats % 10 === 0) save(); }, 500); // batec cada ~5 s: si es tanca l'app, no es perd ni s'infla el temps
  }

  async function finish() {
    timers.total.pause(); stopTicking();
    const { data: session, error } = await db.from('workout_sessions').insert({
      user_id: state.user.id, routine_id: draft.routineId, routine_name_snapshot: draft.routineName,
      scheduled_workout_id: draft.scheduledId || null, workout_date: draft.workoutDate,
      started_at: new Date(draft.startedAt).toISOString(), completed_at: new Date().toISOString(),
      duration_seconds: timers.total.seconds,
    }).select().single();
    if (error) { toast(error.message, 'error'); timers.total.start(); render(); return; }
    const rows = draftToSetRows(draft, state.user.id, session.id);
    if (rows.length) {
      const { error: e } = await db.from('workout_sets').insert(rows);
      if (e) { await db.from('workout_sessions').delete().eq('id', session.id).eq('user_id', state.user.id); toast(e.message, 'error'); timers.total.start(); render(); return; }
    }
    if (draft.scheduledId) await db.from('scheduled_workouts').update({ status: 'completed' }).eq('id', draft.scheduledId).eq('user_id', state.user.id);
    localStorage.removeItem(key); closeModal(); await loadBaseData(); renderAll(); toast('Entrenament desat');
  }

  save(); render();
}

window.openTraining = async function (routineId, scheduledId = null, restoreDraft = null) {
  if (await checkSchema()) return openTraining2(routineId, scheduledId, restoreDraft);
  return legacyOpenTraining(routineId, scheduledId, restoreDraft);
};

window.resumeActiveWorkout = async function () {
  if (!state.user || !(await checkSchema())) return legacyResume();
  const key = draftKey(state.user.id);
  let draft = null;
  try { draft = normalizeDraft(JSON.parse(localStorage.getItem(key) || 'null')); } catch (e) { /* esborrany corrupte */ }
  if (!draft) { localStorage.removeItem(key); return legacyResume(); }
  if (!state.routines.find((r) => r.id === draft.routineId)) { localStorage.removeItem(key); return; }
  modal('Entrenament en curs', `<div class="notice"><strong>${esc(draft.routineName)}</strong><p>Hi ha una sessió sense finalitzar. Pots reprendre-la on ho vas deixar.</p></div>`,
    '<button class="secondary-btn" id="resume-discard">Descartar</button><button class="primary-btn" id="resume-continue">Reprendre</button>');
  $('#resume-discard')?.addEventListener('click', () => { localStorage.removeItem(key); closeModal(); });
  $('#resume-continue')?.addEventListener('click', () => { closeModal(); openTraining2(draft.routineId, draft.scheduledId, draft); });
};
