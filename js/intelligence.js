// Secció "Intel·ligència": recuperació estimada, distribució, progressió, rècords i consells.
// Només llegeix les dades ja carregades (state); no escriu res a Supabase.
import { PR_LABELS } from './lib/history.js';
import { analyse, loadRoutineItems } from './shared-data.js';
import { helpBtn } from './exercise-help.js';
import { catalogEntry } from './lib/catalog.js';
import { entriesForDate, addDays } from './lib/calendar.js';
import { MUSCLE_GROUPS } from './lib/tracking.js';
import { INTEL_CONFIG as CFG } from './lib/intel/config.js';
import { unclassified, involvement, periodDistribution, groupSessions } from './lib/intel/engine.js';
import { exerciseTrends, records, recommendations, TREND_LABEL } from './lib/intel/insights.js';
import { createBodyMap } from './anatomy/bodymap.js';
import { esc2, nf, fmtDay, sessionName, lineChart, colChart, segmented, bindSegmented } from './ui.js';

const TABS = [['map', 'Cos'], ['dist', 'Distribució'], ['trend', 'Progressió'], ['prs', 'Rècords'], ['tips', 'Consells']];
const MODES = [['recovery', 'Recuperació'], ['week', 'Volum 7 d'], ['month', 'Volum 28 d']];
const ui = { tab: 'map', mode: 'recovery', muscle: null, face: 'front', exercise: null, period: '28d' };
const PERIOD_OPTS = [['7d', '7 dies'], ['28d', '28 dies'], ['12w', '12 setm.'], ['all', 'Tot']];

const RECOVERY = {
  high: { fill: '#ff6b5e', label: 'Càrrega recent alta' },
  mid: { fill: '#ffb84c', label: 'En recuperació' },
  near: { fill: '#e6e36a', label: 'Gairebé recuperat' },
  clear: { fill: '#5fd39a', label: 'Sense càrrega pendent' },
  nodata: { fill: '#3a3d46', label: 'Sense dades' },
};
const LOAD = { below: 'per sota de l\'habitual', usual: 'en la línia habitual', above: 'per sobre de l\'habitual', new: 'sense referència prèvia', none: 'sense càrrega' };

export function volumeColor(value, max) {
  return value ? { fill: '#b7f36b', opacity: (0.22 + 0.78 * Math.min(1, value / (max || 1))).toFixed(2) } : { fill: '#3a3d46' };
}

function plannedWeek(today, exById) {
  const ids = [];
  for (let i = 0; i < 7; i++) for (const e of entriesForDate(addDays(today, i), state.scheduled, state.recurrences)) if (e.routine_id) ids.push(e.routine_id);
  return { ids, sessions: ids.length };
}

function colorsFor(muscles) {
  const max = Math.max(...Object.values(muscles).map((m) => (ui.mode === 'week' ? m.weighted7 : m.weighted28)));
  return Object.fromEntries(Object.values(muscles).map((m) => [m.group, ui.mode === 'recovery'
    ? { fill: RECOVERY[m.recovery.status].fill } : volumeColor(ui.mode === 'week' ? m.weighted7 : m.weighted28, max)]));
}

const legend = () => (ui.mode === 'recovery'
  ? Object.values(RECOVERY).map((r) => `<span><i style="background:${r.fill}"></i>${r.label}</span>`).join('')
  : '<span class="bm-ramp">Menys<i></i>Més sèries</span><span><i style="background:#3a3d46"></i>Sense sèries</span>');

const tipCard = (t) => `<article class="tip tip-${t.tone}"><h4>${esc2(t.title)}</h4><p>${esc2(t.why)}</p><span class="tip-kind">${t.kind === 'estimate' ? 'Estimació' : 'Dada observada'}</span></article>`;

// ---- Pestanya "Cos" ------------------------------------------------------------------------------
function mapTab(d, tips) {
  const last = state.sessions.reduce((a, s) => (s.workout_date <= d.today && (!a || s.workout_date > a) ? s.workout_date : a), null);
  return `<div class="intel-grid"><div class="intel-hero">
      ${segmented('in-mode', MODES, ui.mode)}
      <div id="in-map"></div>
      <div class="bm-legend">${legend()}</div>
      <p class="intel-foot">${last ? `Dades fins al ${fmtDay(last, { day: 'numeric', month: 'long' })}.` : 'Encara no hi ha sessions.'} Els colors són una estimació a partir del que has registrat, no una mesura fisiològica.</p>
    </div>
    <div class="intel-side"><div id="in-panel" aria-live="polite"></div>
      <div class="section-head" style="margin-top:0"><h3>Grups musculars</h3><span>${ui.mode === 'recovery' ? 'recuperació est.' : 'sèries pond.'}</span></div>
      <div class="mg-list">${Object.values(d.muscles).sort((a, b) => sortKey(a) - sortKey(b)).map(groupRow).join('')}</div>
      ${tips.length ? `<div class="section-head"><h3>Ara mateix</h3><button type="button" class="ghost-btn" id="in-all">Tots els consells</button></div>${tips.slice(0, 2).map(tipCard).join('')}` : ''}
    </div></div>`;
}
const sortKey = (m) => (ui.mode === 'recovery' ? (m.recovery.pct ?? 101) : -(ui.mode === 'week' ? m.weighted7 : m.weighted28));
function groupRow(m) {
  const color = ui.mode === 'recovery' ? RECOVERY[m.recovery.status].fill : '#b7f36b';
  const value = ui.mode === 'recovery' ? (m.recovery.pct == null ? '—' : m.recovery.pct + ' %') : nf(ui.mode === 'week' ? m.weighted7 : m.weighted28);
  return `<button type="button" class="mg-row" data-group="${m.group}"><i style="background:${color}"></i><span><strong>${MUSCLE_GROUPS[m.group]}</strong><small>${m.daysSince == null ? 'sense registres' : ago(m.daysSince)}</small></span><b>${value}</b></button>`;
}
const ago = (n) => (n === 0 ? 'avui' : n === 1 ? 'ahir' : `fa ${n} dies`);

function ring(pct, color) {
  const c = 2 * Math.PI * 26;
  return `<svg class="ring" viewBox="0 0 64 64" role="img" aria-label="Recuperació estimada"><circle cx="32" cy="32" r="26"/><circle cx="32" cy="32" r="26" stroke="${color}" stroke-dasharray="${((pct ?? 0) / 100) * c} ${c}" transform="rotate(-90 32 32)"/><text x="32" y="37">${pct == null ? '—' : pct + '%'}</text></svg>`;
}

function panel(d, sel) {
  const m = d.muscles[sel.group], r = RECOVERY[m.recovery.status], name = MUSCLE_GROUPS[sel.group];
  const siblings = sel.name !== name ? `<p class="mp-note">Les dades es registren per grup: són les de tot el grup «${name}».</p>` : '';
  const head = `<div class="mp-head">${ring(m.recovery.pct, r.fill)}<div><p class="eyebrow">${name.toUpperCase()}</p><h3>${esc2(sel.name)}</h3><span class="mp-status" style="--c:${r.fill}">${r.label}</span></div></div>${siblings}`;
  if (!m.lastDate) return `<div class="card mp">${head}<div class="empty">Cap sèrie registrada per a aquest grup. No es pot estimar res.</div></div>`;
  const week = m.weeks.map((v, i) => ({ label: i === 7 ? 'ara' : `−${7 - i}s`, value: Math.round(v * 10) / 10, hot: i === 7 }));
  return `<div class="card mp">${head}
    <div class="mp-block"><h5>Activitat recent</h5><div class="mp-kpis"><div><span>Últim cop</span><strong>${fmtDay(m.lastDate)}</strong><small>${ago(m.daysSince)}</small></div>
      <div><span>Sèries 7 d</span><strong>${m.sets7}</strong><small>${nf(m.weighted7)} ponderades</small></div>
      <div><span>Sèries 28 d</span><strong>${m.sets28}</strong><small>${m.sessions28} sessions</small></div></div></div>
    <div class="mp-block"><h5>Càrrega acumulada</h5><p>${m.load.label === 'insufficient' ? `Encara cal més historial (${CFG.load.minHistoryDays / 7} setmanes) per comparar la càrrega d'aquesta setmana.` : `Aquesta setmana, <b>${LOAD[m.load.label]}</b>${m.load.ratio != null ? ` (${nf(m.weighted7)} davant d'una mitjana de ${nf(m.previousWeekly)} en les 4 anteriors)` : ''}.`}
      ${m.tonnage28 ? `Tonatge amb pes extern en 28 d: <b>${nf(m.tonnage28, 0)} kg</b> (ponderat per participació).` : 'Sense tonatge en kg: en 28 dies no hi ha sèries amb pes extern.'}</p></div>
    <div class="mp-block"><h5>Evolució · sèries ponderades per setmana</h5>${colChart(week, { height: 96 })}</div>
    <div class="mp-block"><h5>Últimes sessions</h5>${groupSessions(d.events, sel.group, d.today).map((x) => {
      const session = state.sessions.find((s) => s.id === x.session_id);
      return `<div class="mp-session"><div><strong>${fmtDay(x.date)} · ${esc2(sessionName(session ?? {}, state.routines))}</strong><b>${nf(x.weighted)} <small>sèr. pond.</small></b></div><small>${x.exercises.map((e) => `${esc2(d.exById[e.id]?.name)} × ${e.sets}`).join(' · ')}${x.relative ? ` — càrrega ${{ above: 'alta', below: 'baixa', usual: 'habitual' }[x.relative]} per a tu` : ''}</small></div>`;
    }).join('')}</div>
    <div class="mp-block"><h5>Exercicis que el treballen (28 d)</h5>${m.exercises.map((x) => `<div class="measure-row"><span>${esc2(d.exById[x.id]?.name)}${helpBtn(x.id)}<span class="role ${x.role}">${x.role === 'primary' ? 'principal' : 'secundari'}</span></span><strong>${x.sets} sèr.</strong></div>`).join('') || '<div class="empty">Cap en els últims 28 dies.</div>'}</div>
    <p class="mp-note">${m.recovery.confidence === 'low' ? 'Estimació poc fiable: hi ha poques sessions per saber quina és la teva càrrega habitual. ' : ''}La recuperació compara la càrrega residual amb una sessió teva habitual (${nf(m.recovery.reference)} sèries pond.).</p></div>`;
}

// ---- Distribució ---------------------------------------------------------------------------------
function periodRange(d) {
  const first = d.events.reduce((a, e) => (!a || e.date < a ? e.date : a), null) ?? d.today;
  const from = ui.period === '7d' ? addDays(d.today, -6) : ui.period === '28d' ? addDays(d.today, -27) : ui.period === '12w' ? addDays(d.today, -83) : first;
  const span = Math.max(1, Math.round((Date.parse(d.today) - Date.parse(from)) / 86400000) + 1);
  // Si l'historial és més curt que el període, la mitjana setmanal es fa sobre el que hi ha.
  const covered = Math.min(span, Math.round((Date.parse(d.today) - Date.parse(first)) / 86400000) + 1);
  return { from, weeks: Math.max(1, covered / 7) };
}

/** Exercicis per a un grup fluix: primer els que ja fas, després bàsics del catàleg. */
function options(d, group) {
  const used = new Set(d.events.map((e) => e.exercise_id));
  return state.exercises.filter((e) => !e.archived_at && e.muscle_group === group && (used.has(e.id) || catalogEntry(e)))
    .sort((a, b) => (used.has(b.id) - used.has(a.id)) || (catalogEntry(a)?.rank ?? 999) - (catalogEntry(b)?.rank ?? 999)).slice(0, 3);
}
const contributors = (d, g) => g.exercises.slice(0, 3).map((x) => `${esc2(d.exById[x.id]?.name)} (${x.sets})`).join(', ');

function weakPoints(d, list, sessions) {
  if (sessions < 3) return '<div class="card"><div class="empty">Dades insuficients: calen almenys 3 sessions al període per parlar de punts febles.</div></div>';
  const main = list.filter((g) => g.group !== 'forearms').sort((a, b) => a.weighted - b.weighted);
  const block = (title, rows) => `<div class="card weak"><h4 class="mini-title">${title}</h4>${rows}</div>`;
  const low = main.slice(0, 3).map((g) => `<div class="weak-row"><div><strong>${MUSCLE_GROUPS[g.group]}</strong><b>${nf(g.weighted)}</b></div>
      <small>${g.exercises.length ? `Hi contribueixen: ${contributors(d, g)}` : 'Cap exercici l\'ha treballat al període.'}</small>
      <small>Oportunitat: ${options(d, g.group).map((e) => `<span class="weak-ex">${esc2(e.name)}${helpBtn(e.id)}</span>`).join(' ') || 'crea un exercici d\'aquest grup'}</small></div>`).join('');
  const high = main.slice(-3).reverse().map((g) => `<div class="weak-row"><div><strong>${MUSCLE_GROUPS[g.group]}</strong><b>${nf(g.weighted)}</b></div>
      <small>${contributors(d, g) || '—'}${g.sessions === 1 && g.weighted >= 6 ? ' · tot concentrat en una sola sessió' : ''}</small></div>`).join('');
  return `<div class="two-col">${block('Menys treballats', low)}${block('Més carregats', high)}</div>`;
}

function distTab(d) {
  const { from, weeks } = periodRange(d);
  const dist = periodDistribution(d.events, from, d.today);
  const list = Object.values(dist.groups).sort((a, b) => b.weighted - a.weighted);
  const max = list[0]?.weighted || 1;
  const picker = segmented('in-period', PERIOD_OPTS, ui.period);
  if (!list[0]?.weighted) return `${picker}<div class="card"><div class="empty">Cap sèrie registrada en aquest període.</div></div>`;
  const sum = (keys) => keys.reduce((a, k) => a + dist.groups[k].weighted, 0);
  const split = (title, a, b, la, lb) => { const x = sum(a), y = sum(b), p = x + y ? Math.round((x / (x + y)) * 100) : null;
    return `<div class="split"><div class="split-top"><span>${la} <b>${p == null ? '—' : p + ' %'}</b></span><small>${title}</small><span><b>${p == null ? '—' : 100 - p + ' %'}</b> ${lb}</span></div><div class="split-bar"><i style="width:${p ?? 50}%"></i></div></div>`; };
  const level = (g) => { const w = g.weighted / weeks; return !g.weighted ? 'sense treball' : w < 4 ? 'molt baix' : w < 8 ? 'baix' : w <= 20 ? 'moderat' : 'alt'; };
  const miss = unclassified(d.reads, d.exById);
  return `${picker}
    <div class="card dist-list"><p class="mp-note">${dist.sessions} sessions · total de sèries ponderades i mitjana per setmana</p>${list.map((g) => `<div class="dist-row"><span>${MUSCLE_GROUPS[g.group]}<small>${level(g)}</small></span><div class="dist-track"><i style="width:${(g.weighted / max) * 100}%"></i></div><strong>${nf(g.weighted)}<small>${nf(g.weighted / weeks)}/s</small></strong></div>`).join('')}</div>
    <div class="section-head"><h3>Punts febles i forts</h3><span>sèries ponderades</span></div>${weakPoints(d, list, dist.sessions)}
    <div class="section-head"><h3>Equilibri</h3></div><div class="card">
      ${split('empenta / tracció', ['chest', 'triceps'], ['back', 'biceps'], 'Empenta', 'Tracció')}
      ${split('tren superior / cames', ['chest', 'back', 'shoulders', 'biceps', 'triceps', 'forearms'], ['quads', 'hamstrings', 'glutes', 'calves'], 'Superior', 'Cames')}
      ${split('cuixa davant / darrere', ['quads'], ['hamstrings'], 'Quàdriceps', 'Isquios')}
      <p class="mp-note">Les espatlles no s'inclouen a empenta/tracció: la classificació no distingeix davant i darrere.</p></div>
    <p class="intel-foot">Cada sèrie de treball compta ${nf(CFG.primaryWeight)} al múscul principal i ${nf(CFG.secondaryWeight)} a cada secundari. Els nivells (molt baix &lt; 4, baix &lt; 8, moderat fins a 20 sèries per setmana) són una convenció orientativa. L'escalfament i les sèries sense dades fiables no compten.${miss.length ? ` Sense grup muscular (fora de l'anàlisi): ${miss.map(esc2).join(', ')}.` : ''}</p>`;
}

// ---- Progressió ----------------------------------------------------------------------------------
function spark(values) {
  const min = Math.min(...values), range = Math.max(...values) - min || 1;
  const pts = values.map((v, i) => `${(i / Math.max(1, values.length - 1)) * 60},${22 - ((v - min) / range) * 20}`).join(' ');
  return `<svg class="spark" viewBox="-2 0 64 24" aria-hidden="true"><polyline points="${pts}"/></svg>`;
}
function trendTab(trends) {
  if (!trends.length) return `<div class="card"><div class="empty">Cap exercici en els últims ${CFG.trends.activeDays} dies.</div></div>`;
  const count = (s) => trends.filter((t) => t.status === s).length;
  return `<div class="kpi-grid trend-kpis">${['progression', 'stable', 'stagnation', 'regression'].map((k) => `<div class="kpi"><span>${TREND_LABEL[k].toUpperCase()}</span><strong>${count(k)}</strong></div>`).join('')}</div>
    <div class="trend-list">${trends.map((t) => { const open = ui.exercise === t.id, sign = t.last.type === 'assisted' ? -1 : 1;
      return `<div class="trend-item ${open ? 'open' : ''}"><button type="button" class="trend-head" data-ex="${t.id}" aria-expanded="${open}"><span><strong>${esc2(t.name)}</strong><small><em class="st st-${t.status}">${TREND_LABEL[t.status]}</em> ${esc2(t.last.label)} · ${fmtDay(t.last.date)}</small></span>${spark(t.sessions.slice(-8).map((s) => s.score))}</button>
        ${open ? `<div class="trend-body">${lineChart(t.sessions.slice(-16).map((s) => ({ label: fmtDay(s.date), value: sign * s.score })), { height: 120 })}<p>${esc2(t.message)}</p></div>` : ''}</div>`; }).join('')}</div>
    <p class="intel-foot">La mètrica és el 1RM estimat (pes extern), les repeticions, el llast, l'assistència o els segons segons el tipus d'exercici.</p>`;
}

// ---- Rècords --------------------------------------------------------------------------------------
function prsTab(d) {
  const all = records(d.reads, d.exById);
  if (!all.length) return '<div class="card"><div class="empty">Encara no hi ha rècords: cal superar una marca anterior.</div></div>';
  const month = all.filter((p) => p.date >= addDays(d.today, -28));
  const weeks = Array.from({ length: 8 }, (_, i) => { const b = addDays(d.today, -7 * (7 - i)), a = addDays(b, -6); return { label: i === 7 ? 'ara' : `−${7 - i}s`, value: all.filter((p) => p.date >= a && p.date <= b).length, hot: i === 7 }; });
  const best = new Map();
  for (const p of all) { const k = p.exerciseId + '|' + p.kind, b = best.get(k); if (!b || (p.kind === 'min_assistance' ? p.value < b.value : p.value > b.value)) best.set(k, p); }
  const byEx = new Map(); for (const p of best.values()) (byEx.get(p.name) ?? byEx.set(p.name, []).get(p.name)).push(p);
  return `<div class="card pr-hero"><div><b>${month.length}</b><span>rècords en 28 dies</span></div>${colChart(weeks, { height: 96 })}</div>
    <div class="section-head"><h3>Recents</h3></div><div class="card">${all.slice(0, 8).map((p) => `<div class="measure-row"><span>${esc2(p.name)}<span class="pr-badge">${PR_LABELS[p.kind]}</span></span><strong>${nf(p.value)} · ${fmtDay(p.date)}</strong></div>`).join('')}</div>
    <div class="section-head"><h3>Millors marques</h3><span>${byEx.size} exercicis</span></div><div class="pr-grid">${[...byEx].sort((a, b) => a[0].localeCompare(b[0])).map(([n, ps]) => `<div class="card"><h4>${esc2(n)}</h4>${ps.map((p) => `<div class="measure-row"><span>${PR_LABELS[p.kind]}</span><strong>${nf(p.value)}</strong></div>`).join('')}</div>`).join('')}</div>`;
}

// ---- Render ---------------------------------------------------------------------------------------
function render() {
  const root = document.getElementById('view-intelligence');
  if (!root || !state.user) return;
  const d = analyse();
  const needTips = ui.tab === 'map' || ui.tab === 'tips';
  const trends = needTips || ui.tab === 'trend' ? exerciseTrends(d.reads, d.exById, d.today) : [];
  let tips = [];
  if (needTips) {
    const plan = plannedWeek(d.today, d.exById);
    const items = state.routineExercisesCache ?? [];
    const groups = new Set(items.filter((x) => plan.ids.includes(x.routine_id)).flatMap((x) => Object.keys(involvement(d.exById[x.exercise_id]))));
    tips = recommendations({ muscles: d.muscles, trends, sessions: state.sessions, today: d.today, planned: groups.size ? { sessions: plan.sessions, groups } : null });
  }
  const body = ui.tab === 'map' ? mapTab(d, tips) : ui.tab === 'dist' ? distTab(d) : ui.tab === 'trend' ? trendTab(trends) : ui.tab === 'prs' ? prsTab(d)
    : `<div class="tip-list">${tips.map(tipCard).join('') || '<div class="card"><div class="empty">No hi ha res destacable ara mateix.</div></div>'}</div><p class="intel-foot">Els consells surten de regles fixes sobre el teu historial, calculades en aquest dispositiu. Cap no substitueix el criteri d'un professional.</p>`;
  root.innerHTML = `<div class="intel">${segmented('in-tab', TABS, ui.tab)}${body}</div>`;
  bindSegmented('in-tab', (v) => { ui.tab = v; render(); });
  if (ui.tab === 'dist') bindSegmented('in-period', (v) => { ui.period = v; render(); });
  root.querySelector('#in-all')?.addEventListener('click', () => { ui.tab = 'tips'; render(); window.scrollTo({ top: 0, behavior: 'smooth' }); });
  root.querySelectorAll('[data-ex]').forEach((b) => b.onclick = () => { ui.exercise = ui.exercise === b.dataset.ex ? null : b.dataset.ex; render(); });
  if (ui.tab === 'map') mountMap(root, d);
}

function mountMap(root, d) {
  const out = root.querySelector('#in-panel');
  let touched = false;
  const map = createBodyMap(root.querySelector('#in-map'), { onSelect: (sel) => {
    ui.muscle = sel; ui.face = root.querySelector('#in-map .bm').dataset.face;
    out.innerHTML = panel(d, sel);
    if (touched && window.matchMedia('(max-width:900px)').matches) out.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  } });
  map.paint(colorsFor(d.muscles));
  if (ui.muscle) { map.setView(ui.face); map.select(ui.muscle.id); out.innerHTML = panel(d, ui.muscle); }
  else out.innerHTML = '<div class="mp-empty">Toca un múscul del cos per veure\'n el detall.</div>';
  touched = true;
  bindSegmented('in-mode', (v) => { ui.mode = v; ui.face = root.querySelector('#in-map .bm').dataset.face; render(); });
  root.querySelectorAll('.mg-row').forEach((b) => b.onclick = () => map.chooseGroup(b.dataset.group));
}

// Les rutines programades necessiten els seus exercicis.
let routinesFor = null;
async function loadPlanned() {
  if (!state.user || routinesFor === state.routines) return;
  routinesFor = state.routines;
  await loadRoutineItems();
  if (state.currentView === 'intelligence' && (ui.tab === 'map' || ui.tab === 'tips')) render();
}

window.renderIntelligence = () => { render(); loadPlanned(); };
if (typeof state !== 'undefined' && state.currentView === 'intelligence') window.renderIntelligence();
