// Pantalla d'entrenament 2.0 (mòdul ES). Substitueix openTraining/resumeActiveWorkout d'app.js
// només si l'esquema 2.0 és present a Supabase; si no, l'app continua amb la versió antiga.
import { helpBtn } from './exercise-help.js';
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

// Només hi pot haver un entrenament en marxa: dos rellotges alhora s'alternarien a la pantalla.
let stopActive = null;

async function openTraining2(routineId, scheduledId = null, restoreDraft = null) {
  stopActive?.();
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
  // En passar a segon pla es desa l'instant exacte, per si el mòbil tanca la pàgina.
  const onHide = () => { if (document.hidden && tick) save(); };
  const stopTicking = () => { clearInterval(tick); tick = null; document.removeEventListener('visibilitychange', onHide); };
  stopActive = stopTicking;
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
    $$('[data-t]').forEach((b) => { const w = timers[b.dataset.t]; b.closest('.tm')?.classList.toggle('running', w.running); });
    $$('[data-act]').forEach((b) => { const w = timers[b.dataset.t]; if (w && b.dataset.act === 'toggle') b.textContent = w.running ? 'Pausa' : (w.elapsedMs ? 'Reprèn' : 'Inicia'); });
  }

  let flashIdx = -1;
  function askLeave() {
    if ($('#t-leave-sheet')) return;
    const el = document.createElement('div');
    el.id = 't-leave-sheet'; el.className = 'ts-sheet-backdrop';
    el.innerHTML = `<div class="ts-sheet" role="alertdialog" aria-modal="true"><h4>Sortir de l'entrenament?</h4>
      <p>La sessió es desa com a esborrany i la podràs reprendre. El temps d'absència no compta.</p>
      <button type="button" class="primary-btn" id="t-stay">Continuar entrenant</button>
      <button type="button" class="ghost-btn" id="t-leave-ok">Sortir i desar l'esborrany</button></div>`;
    $('.training-fullscreen').appendChild(el);
    $('#t-stay').addEventListener('click', () => el.remove());
    el.addEventListener('click', (e) => { if (e.target === el) el.remove(); });
    $('#t-leave-ok').addEventListener('click', leave);
  }

  function render() {
    const idx = draft.currentIndex, ex = draft.exercises[idx], last = idx === draft.exercises.length - 1;
    const cols = LAYOUT[ex.trackingType] ?? LAYOUT.external;
    const header = `<div class="set-header cols-${cols.length}"><span>SÈRIE</span>${cols.map(([, h]) => `<span>${h}</span>`).join('')}<span></span></div>`;
    const rows = ex.sets.map((s, i) => `<div class="set-grid cols-${cols.length} ${s.completed ? 'completed-set' : ''} ${i === flashIdx ? 'just-done' : ''}" data-i="${i}">
        <button type="button" class="set-kind ${s.kind === 'warmup' ? 'is-warmup' : ''}" data-act="kind" title="Toca per marcar escalfament" aria-label="Sèrie ${i + 1}${s.kind === 'warmup' ? ' (escalfament)' : ''}">${s.kind === 'warmup' ? 'E' : i + 1}</button>
        ${cols.map(([f, h, step]) => `<input data-f="${f}" type="number" min="0" step="${step}" inputmode="decimal" enterkeyhint="next" aria-label="${h}" placeholder="${f === 'seconds' ? 's' : f === 'reps' ? 'reps' : 'kg'}" value="${esc(s[f])}">`).join('')}
        <button type="button" class="set-complete ${s.completed ? 'is-complete' : ''}" data-act="done" aria-label="${s.completed ? 'Desmarcar sèrie' : 'Completar sèrie'}" aria-pressed="${s.completed}">${s.completed ? '✓' : ''}</button>
      </div>`).join('');
    flashIdx = -1;
    const target = ex.trackingType === 'timed' ? (ex.targetDuration ? `${ex.targetDuration}s` : 'Sense temps objectiu') : ex.targetRepsMin || ex.targetRepsMax ? `${ex.targetRepsMin || '—'}–${ex.targetRepsMax || '—'} reps` : 'Reps lliures';
    const doneSets = ex.sets.filter((s) => s.completed).length;
    const segs = draft.exercises.map((e, n) => `<i class="${n < idx ? 'done' : n === idx ? 'cur' : ''}"></i>`).join('');
    const lastChips = ex.lastText ? ex.lastText.split(' · ').map((t) => `<span>${esc(t)}</span>`).join('') : '<em>Sense registre anterior</em>';
    modal(esc(draft.routineName), `<div class="training-fullscreen">
      <header class="ts-head">
        <div class="ts-bar">
          <button type="button" class="training-exit" id="t-exit" aria-label="Sortir de l'entrenament"><svg class="ic"><use href="#i-chev-down"/></svg></button>
          <div class="ts-meta"><span class="training-step">${idx + 1} / ${draft.exercises.length}</span><span class="chip">${TRACKING_TYPES[ex.trackingType]?.label ?? ''}</span></div>
          <div class="tm tm-total"><strong id="t-total">00:00</strong><button type="button" class="small-btn" data-t="total" data-act="toggle">Pausa</button></div>
        </div>
        <h3 class="training-title">${esc(ex.name)}${helpBtn(ex.exerciseId)}</h3>
        <p class="ts-target"><b>${target}</b><span>·</span>${ex.restSeconds ?? 90}s descans<span>·</span>${doneSets}/${ex.sets.length} sèries</p>
        <div class="training-progress" role="progressbar" aria-valuemin="0" aria-valuemax="${draft.exercises.length}" aria-valuenow="${idx}">${segs}</div>
      </header>
      <div class="ts-scroll">
        <div class="tm-strip">
          <div class="tm tm-rest" id="rest-box"><div class="tm-t"><span>DESCANS</span><strong id="t-rest">00:00</strong></div><div class="tm-b"><button type="button" class="small-btn" data-t="rest" data-act="toggle">Inicia</button><button type="button" class="small-btn" data-t="rest" data-act="reset" aria-label="Reinicia el descans">↺</button></div></div>
          <div class="tm tm-ex"><div class="tm-t"><span>EXERCICI</span><strong id="t-exercise">00:00</strong></div><div class="tm-b"><button type="button" class="small-btn" data-t="exercise" data-act="toggle">Inicia</button><button type="button" class="small-btn" data-t="exercise" data-act="reset" aria-label="Reinicia el temps de l'exercici">↺</button></div></div>
        </div>
        <div class="training-previous"><span>ÚLTIMA SESSIÓ</span><div class="prev-chips">${lastChips}</div></div>
        <div class="training-set-list">${header}${rows}</div>
        <div class="training-row-actions"><button type="button" class="ghost-btn" id="t-add">+ Afegir sèrie</button><button type="button" class="ghost-btn" id="t-remove">− Treure l'última</button></div>
      </div>
      <div class="training-bottom-actions">${idx > 0 ? '<button type="button" class="secondary-btn" id="t-prev" aria-label="Exercici anterior">←</button>' : '<button type="button" class="secondary-btn" id="t-close" aria-label="Tancar">✕</button>'}<button type="button" class="primary-btn" id="t-next">${last ? 'Finalitzar entrenament' : 'Següent exercici'} →</button></div>
    </div>`);
    $('#modal-close')?.addEventListener('click', leave);
    $('#t-exit')?.addEventListener('click', askLeave);
    $('#t-close')?.addEventListener('click', askLeave);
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
      $$('input', row).forEach((inp) => {
        inp.addEventListener('input', () => { s[inp.dataset.f] = inp.value; save(); });
        inp.addEventListener('focus', () => { inp.select?.(); setTimeout(() => inp.scrollIntoView({ block: 'center', behavior: 'smooth' }), 300); }); // teclat virtual: la fila queda visible
      });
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
        flashIdx = s.completed ? i : -1;
        save(); render();
      });
    });
    $('#t-next')?.addEventListener('click', async () => {
      if (!ex.sets.some((s) => s.completed)) { toast('Completa almenys una sèrie abans de continuar.', 'error'); return; }
      if (!last) { draft.currentIndex = idx + 1; timers.exercise.reset(); save(); render(); } else await finish();
    });
    let beats = 0;
    stopTicking(); paintTimers(); document.addEventListener('visibilitychange', onHide);
    tick = setInterval(() => {
      if (!$('.training-fullscreen')) return stopTicking(); // la pantalla s'ha tancat per una altra via
      paintTimers(); if (++beats % 10 === 0) save();
    }, 500); // batec cada ~5 s: si es tanca l'app, no es perd ni s'infla el temps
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
  if ($('.training-fullscreen')) return; // ja hi ets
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
