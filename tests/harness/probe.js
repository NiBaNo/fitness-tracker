// Sonda: obre la vista indicada a ?go= i escriu un informe (overflow, errors) a #probe-report.
(async () => {
  const q = new URLSearchParams(location.search), go = q.get('go') || 'dashboard', wait = (ms) => new Promise((r) => setTimeout(r, ms));
  // ?noanim=1: captures estables (el temps virtual de Chrome headless pot deixar transicions a mig fer).
  if (q.get('noanim')) document.head.insertAdjacentHTML('beforeend', '<style>*,*:before,*:after{animation:none!important;transition:none!important}</style>');
  await wait(900);
  try {
    if (go === 'training') { await window.openTraining('r1'); await wait(400); const idx = Number(q.get('ex') || 0); for (let i = 0; i < idx; i++) { const row = document.querySelector('.set-grid'); row.querySelectorAll('input').forEach((n) => { if (!n.value) { n.value = '10'; n.dispatchEvent(new Event('input')); } }); row.querySelector('[data-act=done]').click(); await wait(100); document.querySelector('#t-next').click(); await wait(150); }
      if (q.get('done')) { document.querySelector('.set-grid [data-act=done]').click(); await wait(100); } }
    else if (go.startsWith('view:')) document.querySelector(`[data-view=${go.slice(5)}]`).click();
    else if (go.startsWith('intel')) { document.querySelector('.bottom-nav [data-view=intelligence]').click(); await wait(200); const [, tab, extra] = go.split(':'); if (tab) { document.querySelector(`#in-tab [data-v=${tab}]`).click(); await wait(200); } if (extra === 'sel') document.querySelector('.bm-m[data-muscle=chest]').dispatchEvent(new MouseEvent('click', { bubbles: true })); if (extra === 'back') { document.querySelector('.bm-switch [data-face=back]').click(); await wait(600); } if (extra === 'vol') document.querySelector('#in-mode [data-v=month]').click(); if (extra === 'open') document.querySelector('[data-ex]').click(); }
    else if (go.startsWith('rm')) { document.querySelector('[data-view=routines]').click(); await wait(200); document.querySelector('[data-act=edit]').click(); await wait(500); document.querySelector('.rm-mini').click(); if (go === 'rm:edit') { const i = document.querySelector('#routine-items input[data-f=target_sets]'); i.value = '9'; i.dispatchEvent(new Event('input')); document.querySelector('[data-rm="1"]').click(); } document.querySelector('.bm-m[data-muscle=chest]').dispatchEvent(new MouseEvent('click', { bubbles: true })); const b = document.querySelector('.modal-body'); b.scrollTop = 0; if (go === 'rm:detail') document.querySelector('.rm-bars').scrollIntoView({ block: 'end' }); window.__errors.push('sets:' + document.querySelector('.rm-summary b').textContent); }
    else if (go === 'help') { await window.openTraining('r1'); await wait(400); window.showExerciseHelp(state.exercises.find((e) => e.id === (q.get('id') || 'c0'))); await wait(1600); }
    else if (go.startsWith('generate')) { document.querySelector('[data-view=routines]').click(); await wait(200); document.querySelector('#r-generate').click(); await wait(200); if (go === 'generate:result') { document.querySelector('#gen-go').click(); await wait(600); } }
    else if (go === 'flow:help') { await window.openTraining('r1'); await wait(400); const inp = () => document.querySelector('.set-grid input'); inp().value = '77'; inp().dispatchEvent(new Event('input'));
      document.querySelector('.training-title .help-btn').click(); await wait(300); const open = !!document.querySelector('.xh'); document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); await wait(200);
      window.__errors.push(`help:obert=${open} tancat=${!document.querySelector('.xh')} entrenament=${!!document.querySelector('.training-fullscreen')} valor=${inp()?.value}`); }
    else if (go === 'flow:generate') { const calls = []; const rpc = db.rpc.bind(db), from = db.from.bind(db);
      db.rpc = (n, a) => { calls.push(n + ':' + (a.p_items?.length ?? '') + ':id=' + a.p_id); return rpc(n, a); }; db.from = (t) => { if (/schedul|recurr/.test(t)) calls.push('from:' + t); return from(t); };
      document.querySelector('[data-view=routines]').click(); await wait(200); document.querySelector('#r-generate').click(); await wait(200); document.querySelector('#gen-go').click(); await wait(600);
      const before = document.querySelectorAll('.rx-item').length; document.querySelector('[data-rm="0"]').click(); const after = document.querySelectorAll('.rx-item').length; calls.length = 0;
      document.querySelector('#save-routine').click(); await wait(200); const saved = calls.filter((c) => c.startsWith('save_routine'));
      window.__errors.push(`gen:${before}->${after} ${saved.join()} programat=${calls.some((c) => c.includes('insert'))} modal=${!!document.querySelector('#routine-form')}`); }
    else if (go === 'flow:resume') { // tornar a l'app a mig entrenament: Supabase repeteix l'esdeveniment de sessió
      const secs = () => { const [m, s] = document.querySelector('#t-total').textContent.split(':').map(Number); return m * 60 + s; };
      const monotonic = async () => { let prev = secs(), back = 0; for (let i = 0; i < 12; i++) { await wait(130); const now = secs(); if (now < prev) back++; prev = now; } return back; };
      await window.openTraining('r1'); await wait(1200); window.__auth(); await wait(300);
      const asked = !!document.querySelector('#resume-continue'); if (asked) { document.querySelector('#resume-continue').click(); await wait(600); }
      const a = await monotonic();
      await window.openTraining('r1'); await wait(600); const b = await monotonic(); // obrir-lo dues vegades tampoc no ha de duplicar rellotges
      window.__errors.push(`resume:pregunta=${asked} enrere=${a} enrere2=${b} obert=${!!document.querySelector('.training-fullscreen')}`); }
    else if (go === 'export') { let out = ''; window.open = () => ({ document: { write: (h) => { out += h; }, open: () => { out = ''; }, close() {} }, focus() {}, print() {}, close() { out = 'CLOSED'; } }); document.querySelector('[data-view=profile]').click(); await wait(300); document.querySelector('#exp-pdf').click(); await wait(600); window.__errors.push('pdf:' + out.length + ':' + (out.includes('id="method"') ? 'complet' : out.slice(0, 80))); }
    else if (go === 'session-detail') { document.querySelector('[data-view=progress]').click(); await wait(200); document.querySelector('#pg-tab [data-v=history]').click(); await wait(200); document.querySelector('[data-sid]').click(); }
    else if (go === 'picker') { document.querySelector('[data-view=routines]').click(); await wait(200); document.querySelector('[data-act=edit]').click(); await wait(500); document.querySelector('#add-ex').click(); }
    else if (go === 'login') { document.getElementById('app-view').classList.add('hidden'); document.getElementById('auth-view').classList.remove('hidden'); }
    else if (go === 'ctx') { document.querySelector('[data-view=routines]').click(); await wait(200); document.querySelector('.routine-row .ctx-btn').click(); await wait(300); const b = document.querySelector('.routine-row .ctx-menu button:last-child').getBoundingClientRect(); const hit = document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2); window.__errors.push('ctx-hit:' + (hit?.closest('.ctx-menu') ? 'OK menu clicable' : 'TAPAT per ' + hit?.className + ' btn=' + Math.round(b.left) + ',' + Math.round(b.top) + ' menu=' + JSON.stringify(document.querySelector('.routine-row .ctx-menu').getBoundingClientRect()) + ' hidden=' + document.querySelector('.routine-row .ctx-menu').hidden)); }
    else if (go === 'ctx2') { document.querySelector('[data-view=routines]').click(); await wait(200); const rows = document.querySelectorAll('.routine-row'); rows[rows.length - 1].querySelector('.ctx-btn').click(); await wait(300); const m = rows[rows.length - 1].querySelector('.ctx-menu'); for (const bt of m.querySelectorAll('button')) { const b = bt.getBoundingClientRect(); const hit = document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2); window.__errors.push('ctx2:' + bt.textContent + ':' + (hit === bt ? 'OK' : 'TAPAT per ' + hit?.className)); } }
    else if (go === 'schedule') { document.querySelector('#quick-workout-btn').click(); }
    else if (go === 'schedule-weekly') { document.querySelector('#quick-workout-btn').click(); await wait(300); document.querySelector('#sc-mode [data-v=weekly]').click(); }
    else if (go === 'day') { document.querySelector('.main-nav [data-view=calendar]').click(); await wait(200); document.querySelector('.cal-day.today').click(); }
    else if (go === 'routine-edit') { document.querySelector('.main-nav [data-view=routines]').click(); await wait(200); document.querySelector('[data-act=edit]').click(); }
    else if (go.startsWith('progress:')) { document.querySelector('.main-nav [data-view=progress]').click(); await wait(200); document.querySelector(`#pg-tab [data-v=${go.slice(9)}]`).click(); }
  } catch (e) { window.__errors.push('probe: ' + e.message); }
  await wait(900);
  const vw = document.documentElement.clientWidth, over = [];
  document.querySelectorAll('body *').forEach((el) => { const r = el.getBoundingClientRect(); if ((r.right > vw + 1 || r.left < -1)) over.push((el.closest('.modal-backdrop')?'M:':'P:') + el.tagName + '.' + (el.className?.baseVal ?? el.className) + '<' + (el.parentElement?.className||'') + '>' + (el.textContent||'').slice(0,12) + ' ' + Math.round(r.left) + '→' + Math.round(r.right)); });
  const pre = document.createElement('pre'); pre.id = 'probe-report';
  pre.textContent = JSON.stringify({ vw, scrollW: document.documentElement.scrollWidth, docOverflow: document.documentElement.scrollWidth > vw, over: over.slice(0, 8), errors: window.__errors, text: q.get('text') ? [...document.querySelectorAll('.modal, .page-view.active-view, .bottom-nav, .topbar')].map((e) => e.innerText).join('\n---\n') : undefined });
  pre.style.cssText = 'position:fixed;left:0;bottom:0;z-index:9999;font-size:1px;color:transparent'; document.body.appendChild(pre);
})();
