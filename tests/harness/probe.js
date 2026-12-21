// Sonda: obre la vista indicada a ?go= i escriu un informe (overflow, errors) a #probe-report.
(async () => {
  const q = new URLSearchParams(location.search), go = q.get('go') || 'dashboard', wait = (ms) => new Promise((r) => setTimeout(r, ms));
  await wait(900);
  try {
    if (go === 'training') { await window.openTraining('r1'); await wait(400); const idx = Number(q.get('ex') || 0); for (let i = 0; i < idx; i++) { const row = document.querySelector('.set-grid'); row.querySelectorAll('input').forEach((n) => { if (!n.value) { n.value = '10'; n.dispatchEvent(new Event('input')); } }); row.querySelector('[data-act=done]').click(); await wait(100); document.querySelector('#t-next').click(); await wait(150); }
      if (q.get('done')) { document.querySelector('.set-grid [data-act=done]').click(); await wait(100); } }
    else if (go.startsWith('view:')) document.querySelector(`[data-view=${go.slice(5)}]`).click();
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
