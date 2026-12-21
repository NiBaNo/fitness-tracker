// Informe complet per desar com a PDF i compartir amb un especialista. Funció pura: rep les dades i
// retorna un document HTML autònom (tema clar per imprimir, gràfics SVG). No escriu ni modifica res.
import { TRACKING_TYPES, MUSCLE_GROUPS, isUsable, volumeKg } from './tracking.js';
import { buildReads, exerciseReport, PR_LABELS, labelOf } from './history.js';
import { addDays } from './calendar.js';
import { INTEL_CONFIG as CFG, REGIONS } from './intel/config.js';
import { GROUPS, buildEvents, analyzeMuscles, daysBetween, unclassified, involvement } from './intel/engine.js';
import { exerciseTrends, records, recommendations, TREND_LABEL } from './intel/insights.js';
import { routineDistribution } from './intel/routine.js';
import { MUSCLES, SILHOUETTE } from '../anatomy/paths.js';

const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
const nf = (n, d = 1) => (n == null || !Number.isFinite(Number(n)) ? '—' : Number(n).toLocaleString('ca-ES', { maximumFractionDigits: d }));
const day = (s) => (s ? `${s.slice(8, 10)}/${s.slice(5, 7)}/${s.slice(0, 4)}` : '—');
const short = (s) => `${s.slice(8, 10)}/${s.slice(5, 7)}`;
const signed = (n, d = 1) => (n > 0 ? '+' : '') + nf(n, d);
const WEEKDAYS = ['dilluns', 'dimarts', 'dimecres', 'dijous', 'divendres', 'dissabte', 'diumenge'];
const weekdayOf = (s) => (new Date(s + 'T12:00').getDay() + 6) % 7;
const mondayOf = (s) => addDays(s, -weekdayOf(s));
const STATUS = { high: ['#e5484d', 'Càrrega recent alta'], mid: ['#f59e0b', 'En recuperació'], near: ['#d4c619', 'Gairebé recuperat'], clear: ['#30a46c', 'Sense càrrega pendent'], nodata: ['#d5d8de', 'Sense dades'] };
const LOAD = { below: 'per sota de l\'habitual', usual: 'habitual', above: 'per sobre de l\'habitual', new: 'sense referència', none: 'sense càrrega', insufficient: 'poc historial' };
const GREEN = '#4d8f12';

// ---- Peces gràfiques -------------------------------------------------------------------------------
const table = (head, rows, cls = '') => (rows.length ? `<table class="${cls}"><thead><tr>${head.map((h) => `<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table>` : '<p class="empty">Sense dades.</p>');
const kpis = (list) => `<div class="kpis">${list.map(([v, l]) => `<div class="kpi"><b>${v}</b><span>${l}</span></div>`).join('')}</div>`;

/** Barres verticals amb eix i valors. items: [{label, value}] */
function bars(items, { height = 150, width = 700, color = GREEN, digits = 0 } = {}) {
  if (!items.length) return '<p class="empty">Sense dades.</p>';
  const max = Math.max(...items.map((i) => i.value)) || 1, step = (width - 8) / items.length, bw = Math.min(34, step * 0.7), base = height - 18;
  const every = Math.ceil(items.length / (width / 45));
  return `<svg class="chart" viewBox="0 0 ${width} ${height}"><line x1="0" x2="${width}" y1="${base}" y2="${base}" stroke="#c9ccd3"/>${items.map((it, i) => {
    const h = (it.value / max) * (base - 16), x = 4 + i * step + (step - bw) / 2;
    return `<rect x="${x.toFixed(1)}" y="${(base - h).toFixed(1)}" width="${bw.toFixed(1)}" height="${h.toFixed(1)}" rx="2" fill="${color}"/>${it.value && items.length <= 30 ? `<text x="${(x + bw / 2).toFixed(1)}" y="${(base - h - 3).toFixed(1)}" text-anchor="middle">${nf(it.value, digits)}</text>` : ''}${i % every ? '' : `<text class="ax" x="${(x + bw / 2).toFixed(1)}" y="${height - 5}" text-anchor="middle">${esc(it.label)}</text>`}`;
  }).join('')}${items.length > 30 ? `<text x="2" y="10">màx. ${nf(max, digits)}</text>` : ''}</svg>`;
}

/** Línia temporal amb punts, mínim, màxim i dates. points: [{date, value}] */
function line(points, { height = 140, width = 700, unit = '' } = {}) {
  if (points.length < 2) return points.length ? `<p class="empty">Una sola mesura: ${nf(points[0].value, 2)} ${unit} (${day(points[0].date)}).</p>` : '<p class="empty">Sense dades.</p>';
  const vals = points.map((p) => p.value), min = Math.min(...vals), max = Math.max(...vals), range = max - min || 1;
  const t0 = Date.parse(points[0].date), span = Date.parse(points.at(-1).date) - t0 || 1;
  const X = (p) => 46 + ((Date.parse(p.date) - t0) / span) * (width - 60), Y = (v) => height - 24 - ((v - min) / range) * (height - 40);
  return `<svg class="chart" viewBox="0 0 ${width} ${height}">${[min, (min + max) / 2, max].map((v) => `<line x1="46" x2="${width - 14}" y1="${Y(v).toFixed(1)}" y2="${Y(v).toFixed(1)}" stroke="#e3e5ea"/><text class="ax" x="40" y="${(Y(v) + 3).toFixed(1)}" text-anchor="end">${nf(v)}</text>`).join('')}
    <polyline fill="none" stroke="${GREEN}" stroke-width="2" stroke-linejoin="round" points="${points.map((p) => `${X(p).toFixed(1)},${Y(p.value).toFixed(1)}`).join(' ')}"/>${points.map((p) => `<circle cx="${X(p).toFixed(1)}" cy="${Y(p.value).toFixed(1)}" r="2.6" fill="${GREEN}"/>`).join('')}
    <text class="ax" x="46" y="${height - 6}">${day(points[0].date)}</text><text class="ax" x="${width - 14}" y="${height - 6}" text-anchor="end">${day(points.at(-1).date)}</text></svg>`;
}

/** Figura anatòmica estàtica. fill(grup) → color. */
function figure(view, fill, cls = '') {
  const mirror = 'matrix(-1 0 0 1 200 0)';
  return `<svg class="body ${cls}" viewBox="14 2 172 418"><g fill="#eceef2"><path d="${SILHOUETTE}"/><path d="${SILHOUETTE}" transform="${mirror}"/><ellipse cx="100" cy="29" rx="15" ry="20"/></g>${MUSCLES[view].map((m) => {
    const f = (m.group && fill(m.group)) || '#d5d8de';
    return `<path d="${m.d}" fill="${f}" stroke="#fff" stroke-width=".9"/><path d="${m.d}" fill="${f}" stroke="#fff" stroke-width=".9" transform="${mirror}"/>`;
  }).join('')}</svg>`;
}
const bodyPair = (title, fill, legend) => `<div class="bodycard"><h3>${title}</h3><div class="pair"><figure>${figure('front', fill)}<figcaption>Frontal</figcaption></figure><figure>${figure('back', fill)}<figcaption>Posterior</figcaption></figure></div><div class="legend">${legend}</div></div>`;
const chip = (c, l) => `<span><i style="background:${c}"></i>${l}</span>`;
const ramp = (v, max) => (v ? `rgb(${[[210, 77], [236, 143], [180, 18]].map(([a, b]) => Math.round(a + (b - a) * Math.min(1, v / (max || 1)))).join(',')})` : null);
const rampLegend = '<span class="ramp">Menys<i></i>Més sèries</span>' + chip('#d5d8de', 'Sense sèries');

// ---- Informe -------------------------------------------------------------------------------------
export function reportHTML(data, { now = new Date(), today = now.toISOString().slice(0, 10) } = {}) {
  const { profile = null, sessions = [], sets = [], exercises = [], routines = [], routineExercises = [], measurements = [], scheduled = [], recurrences = [] } = data;
  const exById = Object.fromEntries(exercises.map((e) => [e.id, e]));
  const routineById = Object.fromEntries(routines.map((r) => [r.id, r]));
  const sName = (s) => s.routine_name_snapshot || routineById[s.routine_id]?.name || 'Entrenament lliure';
  const past = [...sessions].filter((s) => s.workout_date <= today).sort((a, b) => a.workout_date.localeCompare(b.workout_date));
  const reads = buildReads(sets, past, exercises, measurements);
  const good = reads.filter((r) => r.set_kind !== 'warmup' && isUsable(r.read));
  const warmups = reads.filter((r) => r.set_kind === 'warmup').length;
  const unreliable = reads.filter((r) => r.set_kind !== 'warmup' && !isUsable(r.read)).length;
  const events = buildEvents(reads, exById);
  const muscles = analyzeMuscles(events, today);
  const from = past[0]?.workout_date ?? null, to = past.at(-1)?.workout_date ?? null;
  const spanWeeks = from ? Math.max(1, (daysBetween(from, to) + 1) / 7) : 1;
  const seconds = past.reduce((a, s) => a + (s.duration_seconds ?? 0), 0), timed = past.filter((s) => s.duration_seconds).length;
  const volume = good.reduce((a, r) => a + volumeKg(r.read), 0);
  const weights = measurements.filter((m) => m.weight_kg != null).sort((a, b) => a.measurement_date.localeCompare(b.measurement_date));

  // Setmanes (dilluns a diumenge), des de la primera sessió fins avui, incloses les buides.
  const weeks = [];
  if (from) for (let w = mondayOf(from); w <= today; w = addDays(w, 7)) {
    const end = addDays(w, 6), inW = (d) => d >= w && d <= end, gs = good.filter((r) => inW(r.date)), ev = events.filter((e) => inW(e.date));
    const groups = Object.fromEntries(GROUPS.map((g) => [g, ev.reduce((a, e) => a + (e.groups[g] ?? 0), 0)]));
    weeks.push({ start: w, label: short(w), sessions: past.filter((s) => inW(s.workout_date)).length, sets: gs.length, volume: gs.reduce((a, r) => a + volumeKg(r.read), 0), minutes: past.filter((s) => inW(s.workout_date)).reduce((a, s) => a + (s.duration_seconds ?? 0), 0) / 60, groups });
  }
  const weekly = (f) => weeks.map((w) => ({ label: w.label, value: f(w) }));

  // Totals per grup al llarg de tot l'historial.
  const total = Object.fromEntries(GROUPS.map((g) => {
    const ev = events.filter((e) => g in e.groups), per = new Map();
    for (const e of ev) { const x = per.get(e.exercise_id) ?? { sets: 0, role: e.groups[g] >= CFG.primaryWeight ? 'principal' : 'secundari', tonnage: 0 }; x.sets++; x.tonnage += e.tonnage; per.set(e.exercise_id, x); }
    return [g, { sets: ev.length, weighted: ev.reduce((a, e) => a + e.groups[g], 0), tonnage: ev.reduce((a, e) => a + e.tonnage * e.groups[g], 0), sessions: new Set(ev.map((e) => e.session_id)).size, exercises: [...per].sort((a, b) => b[1].sets - a[1].sets) }];
  }));
  const maxTotal = Math.max(...GROUPS.map((g) => total[g].weighted)), max28 = Math.max(...GROUPS.map((g) => muscles[g].weighted28));
  const sumTotal = GROUPS.reduce((a, g) => a + total[g].weighted, 0) || 1;

  // Exercicis: informe complet de cada un.
  const trends = exerciseTrends(reads, exById, today);
  const trendById = Object.fromEntries(trends.map((t) => [t.id, t]));
  const exReports = [...new Set(reads.map((r) => r.exercise_id))].map((id) => {
    const rep = exerciseReport(reads, id), ex = exById[id];
    const first = rep.sessions[0], last = rep.sessions.at(-1);
    const best = rep.sessions.reduce((a, s) => (!a || s.score > a.score ? s : a), null);
    // Canvi percentual només si la puntuació és positiva (l'assistit puntua en negatiu).
    const change = rep.sessions.length > 1 && first.score > 0 ? ((last.score - first.score) / first.score) * 100 : null;
    const bestChange = rep.sessions.length > 1 && first.score > 0 ? ((best.score - first.score) / first.score) * 100 : null;
    const state = trendById[id] ? TREND_LABEL[trendById[id].status] : 'Sense activitat recent';
    return { id, ex, rep, first, last, best, change, bestChange, state };
  }).filter((e) => e.rep.sessions.length).sort((a, b) => b.rep.totals.sets - a.rep.totals.sets);
  const exRep = Object.fromEntries(exReports.map((e) => [e.id, e]));
  const changeTxt = (c) => (c == null ? '—' : `<b class="${c > 0.5 ? 'up' : c < -0.5 ? 'down' : ''}">${signed(c)} %</b>`);

  // Planificació dels pròxims 7 dies (per a les observacions).
  const rx = {}; for (const r of routineExercises) (rx[r.routine_id] ??= []).push(r);
  for (const k in rx) rx[k].sort((a, b) => a.exercise_order - b.exercise_order);
  const planIds = [];
  for (let i = 0; i < 7; i++) {
    const d = addDays(today, i), concrete = scheduled.filter((s) => s.workout_date === d);
    if (concrete.length) planIds.push(...concrete.filter((s) => s.status !== 'cancelled').map((s) => s.routine_id));
    else planIds.push(...recurrences.filter((r) => d >= r.start_date && (!r.end_date || d <= r.end_date) && (r.weekdays ?? []).map(Number).includes(weekdayOf(d) + 1)).map((r) => r.routine_id));
  }
  const planGroups = new Set(planIds.flatMap((id) => (rx[id] ?? []).flatMap((x) => Object.keys(involvement(exById[x.exercise_id])))));
  const tips = recommendations({ muscles, trends, sessions: past, today, planned: planGroups.size ? { sessions: planIds.length, groups: planGroups } : null });
  const allRecords = records(reads, exById);
  const age = to ? daysBetween(to, today) : null;

  const section = (id, title, body) => `<section id="${id}"><h2>${title}</h2>${body}</section>`;
  const out = [];

  // 1. Resum
  out.push(`<header><p class="eyebrow">FITNESS TRACKER · INFORME COMPLET D'ENTRENAMENT</p><h1>${esc(profile?.name || 'Informe d\'entrenament')}</h1>
    <p class="meta">Generat el ${day(today)} · Dades del ${day(from)} al ${day(to)}${profile?.height_cm ? ` · Alçada ${nf(profile.height_cm)} cm` : ''}${weights.length ? ` · Pes ${nf(weights.at(-1).weight_kg)} kg (${day(weights.at(-1).measurement_date)})` : ''}</p></header>
    ${age > 7 ? `<p class="warn">L'última sessió registrada és de fa ${age} dies: l'activitat recent i la recuperació es calculen a data ${day(today)}.</p>` : ''}
    ${kpis([[past.length, 'sessions'], [nf(past.length / spanWeeks), 'sessions per setmana'], [good.length, 'sèries de treball'], [nf(volume, 0) + ' kg', 'volum amb pes extern'],
      ...(timed ? [[nf(seconds / 3600) + ' h', 'temps registrat'], [nf(seconds / timed / 60, 0) + ' min', 'durada mitjana']] : [[warmups, 'sèries d\'escalfament'], [unreliable, 'sèries sense dada fiable']]), [exReports.length, 'exercicis diferents'], [allRecords.length, 'rècords superats']])}
    <p class="index">Contingut: observacions · cos i pes · freqüència i volum · mapa muscular · fitxa de cada múscul · progressió per exercici · rècords · rutines i planificació · registre complet de sessions · metodologia.</p>`);

  // 2. Observacions
  out.push(section('obs', 'Observacions automàtiques', `<p class="sub">Generades amb regles fixes a partir de l'historial; no són un diagnòstic.</p>${tips.length ? tips.map((t) => `<div class="tip ${t.tone}"><b>${esc(t.title)}</b><span>${t.kind === 'estimate' ? 'Estimació' : 'Dada observada'}</span><p>${esc(t.why)}</p></div>`).join('') : '<p class="empty">Res destacable.</p>'}`));

  // 3. Cos i pes
  const metrics = [['weight_kg', 'Pes corporal', 'kg'], ['waist_cm', 'Cintura', 'cm'], ['chest_cm', 'Pit', 'cm'], ['arm_cm', 'Braç', 'cm'], ['thigh_cm', 'Cuixa', 'cm']];
  const series = metrics.map(([k, l, u]) => [l, u, measurements.filter((m) => m[k] != null).map((m) => ({ date: m.measurement_date, value: Number(m[k]) })).sort((a, b) => a.date.localeCompare(b.date))]).filter((s) => s[2].length);
  const allM = [...measurements].sort((a, b) => b.measurement_date.localeCompare(a.measurement_date));
  out.push(section('body', 'Pes corporal i mesures', series.length ? `${table(['Mesura', 'Primera', 'Última', 'Canvi', 'Mínim', 'Màxim', 'Registres'], series.map(([l, u, p]) => [l, `${nf(p[0].value)} ${u}`, `${nf(p.at(-1).value)} ${u}`, `${signed(p.at(-1).value - p[0].value)} ${u}`, nf(Math.min(...p.map((x) => x.value))), nf(Math.max(...p.map((x) => x.value))), p.length]))}
    ${series.filter((x) => x[2].length > 1).map(([l, u, p]) => `<div class="block"><h3>${l} (${u})</h3>${line(p, { unit: u })}</div>`).join('')}
    <h3>Totes les mesures</h3>${table(['Data', 'Pes (kg)', 'Cintura', 'Pit', 'Braç', 'Cuixa', 'Notes'], allM.map((m) => [day(m.measurement_date), nf(m.weight_kg), nf(m.waist_cm), nf(m.chest_cm), nf(m.arm_cm), nf(m.thigh_cm), esc(m.notes ?? '')]), 'compact')}` : '<p class="empty">No hi ha mesures registrades.</p>'));

  // 4. Freqüència i volum
  const perWeekday = WEEKDAYS.map((n, i) => ({ label: n.slice(0, 3), value: past.filter((s) => weekdayOf(s.workout_date) === i).length }));
  out.push(section('freq', 'Freqüència i volum per setmana', `<div class="block"><h3>Sessions per setmana</h3>${bars(weekly((w) => w.sessions))}</div>
    <div class="block"><h3>Sèries de treball per setmana</h3>${bars(weekly((w) => w.sets))}</div>
    <div class="block"><h3>Volum amb pes extern per setmana (kg)</h3>${bars(weekly((w) => Math.round(w.volume)))}</div>
    ${timed ? `<div class="block"><h3>Minuts registrats per setmana</h3>${bars(weekly((w) => Math.round(w.minutes)))}</div>` : '<p class="sub">Cap sessió té la durada registrada.</p>'}
    <div class="block"><h3>Sessions per dia de la setmana</h3>${bars(perWeekday, { height: 120 })}</div>
    <h3>Detall setmanal</h3>${table(['Setmana del', 'Sessions', 'Sèries', 'Volum (kg)', ...(timed ? ['Minuts'] : [])], [...weeks].reverse().map((w) => [day(w.start), w.sessions, w.sets, nf(w.volume, 0), ...(timed ? [nf(w.minutes, 0)] : [])]), 'compact')}
    <p class="sub">La primera i l'última setmana poden ser incompletes.</p>`));

  // 5. Mapa muscular
  const split = (a, b, la, lb) => { const sum = (keys, f) => keys.reduce((x, k) => x + f(k), 0);
    return [`${la} / ${lb}`, ...[(k) => muscles[k].weighted28, (k) => total[k].weighted].map((f) => { const x = sum(a, f), y = sum(b, f); return x + y ? `${Math.round((x / (x + y)) * 100)} % / ${Math.round((y / (x + y)) * 100)} %` : '—'; })]; };
  out.push(section('map', 'Mapa muscular', `
    <div class="bodies">${bodyPair(`Recuperació estimada a ${day(today)}`, (g) => STATUS[muscles[g].recovery.status][0], Object.values(STATUS).map(([c, l]) => chip(c, l)).join(''))}
    ${bodyPair('Treball en els últims 28 dies', (g) => ramp(muscles[g].weighted28, max28), rampLegend)}
    ${bodyPair('Treball en tot l\'historial', (g) => ramp(total[g].weighted, maxTotal), rampLegend)}</div>
    <h3>Resum per grup muscular</h3>${table(['Grup', 'Últim cop', 'Sèries 7 d', 'Sèries 28 d', 'Sèries totals', 'Ponderades totals', '% del total', 'Recuperació est.', 'Càrrega 7 d'],
      GROUPS.map((g) => { const m = muscles[g], t = total[g]; return [`<b class="nw">${MUSCLE_GROUPS[g]}</b>`, m.lastDate ? short(m.lastDate) : '—', m.sets7, m.sets28, t.sets, nf(t.weighted), nf((t.weighted / sumTotal) * 100) + ' %', m.recovery.pct == null ? '—' : `<span class="dot" style="background:${STATUS[m.recovery.status][0]}"></span>${m.recovery.pct} %`, LOAD[m.load.label]]; }), 'compact')}
    <h3>Equilibri (sèries ponderades)</h3>${table(['Relació', 'Últims 28 dies', 'Tot l\'historial'], [split(REGIONS.push, REGIONS.pull, 'Empenta', 'tracció'), split(REGIONS.upper, REGIONS.legs, 'Tren superior', 'cames'), split(['quads'], ['hamstrings'], 'Quàdriceps', 'isquiotibials')])}
    <p class="sub">Les espatlles no entren a empenta/tracció: la classificació no distingeix davant i darrere.</p>`));

  // 6. Fitxa de cada múscul
  out.push(section('muscles', 'Fitxa de cada múscul', GROUPS.map((g) => {
    const m = muscles[g], t = total[g], mark = (x) => (x === g ? GREEN : null), [c, l] = STATUS[m.recovery.status];
    const head = `<div class="mfigs">${figure('front', mark, 'mini')}${figure('back', mark, 'mini')}</div>`;
    if (!t.sets) return `<div class="muscle">${head}<div><h3>${MUSCLE_GROUPS[g]}</h3><p class="empty">Cap sèrie registrada en tot l'historial.</p></div></div>`;
    const improved = t.exercises.map(([id]) => exRep[id]).filter(Boolean);
    const up = improved.filter((e) => e.change > 0.5).length, known = improved.filter((e) => e.change != null).length;
    return `<div class="muscle">${head}<div><h3>${MUSCLE_GROUPS[g]} <span class="badge"><i style="background:${c}"></i>${l}${m.recovery.pct == null ? '' : ` · ${m.recovery.pct} %`}</span></h3>
      <p>Últim cop: <b>${day(m.lastDate)}</b> (fa ${m.daysSince} dies). Total: <b>${t.sets}</b> sèries (${nf(t.weighted)} ponderades) en ${t.sessions} sessions. Últims 7 / 28 dies: ${m.sets7} / ${m.sets28} sèries. Càrrega recent: ${LOAD[m.load.label]}. Tonatge ponderat: ${nf(t.tonnage, 0)} kg.${known ? ` <b>${up} de ${known}</b> exercicis han millorat entre la primera i l'última sessió.` : ''}</p></div></div>
      <div class="muscle-data"><h4>Sèries ponderades per setmana</h4>${bars(weekly((w) => w.groups[g]), { height: 100, digits: 1 })}
      ${table(['Exercici', 'Paper', 'Sèries', 'Primera sessió', 'Última sessió', 'Canvi', 'Estat'], t.exercises.map(([id, x]) => { const e = exRep[id]; return [esc(exById[id].name), x.role, x.sets, e ? esc(e.first.topLabel) : '—', e ? `${esc(e.last.topLabel)}<small>${day(e.last.date)}</small>` : '—', e ? changeTxt(e.change) : '—', e ? e.state : '—']; }), 'compact')}</div>`;
  }).join('')));

  // 7. Progressió per exercici
  const unit = { external: '1RM estimat (kg)', bodyweight: 'repeticions', bodyweight_added: 'llast (kg) + reps/100', assisted: 'assistència (kg), menys és millor', timed: 'segons' };
  out.push(section('progress', 'Progressió per exercici', `<p class="sub">«Canvi» compara la primera sessió amb l'última (en pes extern, pel 1RM estimat). Un salt molt gran pot venir d'un canvi de màquina, de material, de tècnica o del rang de repeticions, i no només de força: convé mirar les sèries reals.</p>${table(['Exercici', 'Sessions', 'Sèries', 'Primera', 'Última', 'Canvi', 'Millor canvi', 'Estat'], exReports.map((e) => [esc(e.ex.name), e.rep.sessions.length, e.rep.totals.sets, esc(e.first.topLabel), esc(e.last.topLabel), changeTxt(e.change), changeTxt(e.bestChange), e.state]), 'compact')}
    ${exReports.map((e) => { const type = e.ex.tracking_type, t = e.rep.totals;
      return `<div class="exercise"><h3>${esc(e.ex.name)}</h3><p class="sub">${TRACKING_TYPES[type]?.label ?? ''} · principal: ${MUSCLE_GROUPS[e.ex.muscle_group] ?? '—'}${(e.ex.muscles_secondary ?? []).length ? ` · secundaris: ${e.ex.muscles_secondary.map((x) => MUSCLE_GROUPS[x]).join(', ')}` : ''}</p>
        <p>${e.rep.sessions.length} sessions (${day(e.first.date)} – ${day(e.last.date)}) · ${t.sets} sèries · ${type === 'timed' ? `${nf(t.seconds / 60)} min totals` : `${t.reps} repeticions`}${t.volumeKg ? ` · ${nf(t.volumeKg, 0)} kg de volum` : ''}${e.rep.excluded ? ` · ${e.rep.excluded} sèries sense dades fiables` : ''}. Millor: <b>${esc(e.best.topLabel)}</b> (${day(e.best.date)}).</p>
        ${e.rep.sessions.length > 1 ? `<p class="sub">Millor de cada sessió · ${unit[type] ?? ''}</p>${line(e.rep.sessions.map((s) => ({ date: s.date, value: type === 'assisted' ? -s.score : s.score })), { height: 110 })}` : ''}
        ${table(['Data', 'Millor sèrie', 'Sèries', type === 'timed' ? 'Segons' : 'Reps', 'Volum (kg)'], [...e.rep.sessions].reverse().map((s) => [day(s.date), esc(s.topLabel), s.sets, type === 'timed' ? s.seconds : s.reps, s.volumeKg ? nf(s.volumeKg, 0) : '—']), 'compact')}</div>`; }).join('')}`));

  // 8. Rècords
  out.push(section('prs', 'Rècords', `<p class="sub">Cada vegada que s'ha superat una marca anterior.</p>${table(['Data', 'Exercici', 'Tipus de rècord', 'Valor'], allRecords.map((p) => [day(p.date), esc(p.name), PR_LABELS[p.kind] ?? p.kind, nf(p.value)]), 'compact')}`));

  // 9. Rutines i planificació
  const target = (x, ex) => {
    if (x.target_duration_seconds) return `${x.target_duration_seconds} s`;
    const lo = x.target_reps_min, hi = x.target_reps_max;
    if (lo == null && hi == null) return '—';
    const range = lo != null && hi != null && lo !== hi ? `${lo}–${hi}` : `${lo ?? hi}`;
    return ex?.tracking_type === 'timed' ? `${range} s` : `${range} reps${x.target_weight ? ` · ${nf(x.target_weight)} kg` : ''}`;
  };
  const routineCards = routines.filter((r) => !r.archived_at).map((r) => {
    const items = rx[r.id] ?? [], dist = routineDistribution(items, exById);
    const max = Math.max(...Object.values(dist.groups).map((x) => x.weighted), 0);
    const fill = (g) => ramp(dist.groups[g]?.weighted, max);
    return `<div class="routine"><h3>${esc(r.name)}</h3>${r.description ? `<p class="sub">${esc(r.description)}</p>` : ''}
      <div class="rgrid"><div class="mfigs">${figure('front', fill, 'mini')}${figure('back', fill, 'mini')}</div><div>${table(['Exercici', 'Sèries', 'Objectiu', 'Descans'], items.map((x) => [esc(exById[x.exercise_id]?.name ?? '—'), x.target_sets ?? '—',
        target(x, exById[x.exercise_id]), x.rest_seconds ? x.rest_seconds + ' s' : '—']), 'compact')}</div></div>
      <p>${Object.values(dist.groups).sort((a, b) => b.weighted - a.weighted).map((x) => `${MUSCLE_GROUPS[x.group]} <b>${nf(x.weighted)}</b>`).join(' · ')}</p></div>`;
  }).join('');
  const activeRec = [...new Map(recurrences.filter((r) => !r.end_date || r.end_date >= today).map((r) => [JSON.stringify([r.routine_id, r.weekdays, r.start_date, r.end_date]), r])).values()];
  const upcoming = scheduled.filter((s) => s.workout_date >= today && s.status !== 'cancelled').sort((a, b) => a.workout_date.localeCompare(b.workout_date));
  const planned = scheduled.filter((s) => s.workout_date < today && s.status !== 'cancelled');
  const donePlanned = planned.filter((s) => past.some((p) => p.workout_date === s.workout_date)).length;
  out.push(section('routines', 'Rutines i planificació', `${routineCards || '<p class="empty">Cap rutina activa.</p>'}
    <h3>Repeticions setmanals actives</h3>${table(['Rutina', 'Dies', 'Des de', 'Fins a'], activeRec.map((r) => [esc(routineById[r.routine_id]?.name ?? '—'), (r.weekdays ?? []).map((d) => WEEKDAYS[d - 1]).join(', '), day(r.start_date), r.end_date ? day(r.end_date) : 'sense final']))}
    <h3>Pròxims entrenaments programats</h3>${table(['Data', 'Rutina'], upcoming.slice(0, 30).map((s) => [day(s.workout_date), esc(routineById[s.routine_id]?.name ?? '—')]), 'compact')}
    ${planned.length ? `<p>Compliment de les programacions concretes passades: <b>${donePlanned} de ${planned.length}</b> amb alguna sessió aquell dia.</p>` : ''}`));

  // 10. Registre complet
  const raw = {}; for (const s of sets) (raw[s.session_id] ??= []).push(s);
  const hasRest = sets.some((s) => s.rest_seconds != null);
  const setTxt = (s, ex, date) => {
    const r = buildReads([s], [{ id: s.session_id, workout_date: date }], [ex], measurements)[0].read;
    const txt = isUsable(r) ? (r.type === 'bodyweight_added' && !r.loadKg ? `${r.reps} reps` : labelOf(r)) : `sense dada fiable (original ${s.weight ?? '—'} × ${s.reps ?? '—'})`;
    const orig = r.level === 'reps_only' ? ` <small>(pes original ${nf(s.weight)})</small>` : '';
    return `${s.set_kind === 'warmup' ? '<em>escalf.</em> ' : ''}${esc(txt)}${orig}${s.rir != null ? ` · RIR ${s.rir}` : ''}${s.notes ? ` · ${esc(s.notes)}` : ''}`;
  };
  out.push(section('log', 'Registre complet de sessions', [...past].reverse().map((s) => {
    const by = new Map();
    for (const x of (raw[s.id] ?? []).filter((x) => exById[x.exercise_id]).sort((a, b) => String(a.created_at ?? '').localeCompare(String(b.created_at ?? '')) || a.set_number - b.set_number)) (by.get(x.exercise_id) ?? by.set(x.exercise_id, []).get(x.exercise_id)).push(x);
    return `<div class="session"><h4>${day(s.workout_date)} · ${WEEKDAYS[weekdayOf(s.workout_date)]} · ${esc(sName(s))}${s.duration_seconds ? ` · ${nf(s.duration_seconds / 60, 0)} min` : ''}</h4>${s.notes ? `<p class="sub">${esc(s.notes)}</p>` : ''}
      ${table(['Exercici', 'Sèries (en ordre)', ...(hasRest ? ['Descans mitjà'] : [])], [...by].map(([id, list]) => { const rest = list.filter((x) => x.rest_seconds != null); return [esc(exById[id].name), [...list].sort((a, b) => a.set_number - b.set_number).map((x) => setTxt(x, exById[id], s.workout_date)).join(' &nbsp;|&nbsp; '), ...(hasRest ? [rest.length ? Math.round(rest.reduce((a, x) => a + x.rest_seconds, 0) / rest.length) + ' s' : '—'] : [])]; }), `compact log${hasRest ? ' rest' : ''}`)}</div>`;
  }).join('') || '<p class="empty">Sense sessions.</p>'));

  // 11. Metodologia
  const miss = unclassified(reads, exById);
  out.push(section('method', 'Metodologia i limitacions', `<ul>
    <li>Sèries registrades: ${reads.length}; de treball utilitzades: ${good.length}; d'escalfament: ${warmups}; sense dades fiables (excloses): ${unreliable}. Cap valor original s'ha modificat.</li>
    <li>Volum en kg: només pes extern (kg × repeticions). En pes corporal, llast, assistit i temporitzats es mostren repeticions, càrrega afegida o segons.</li>
    <li>1RM estimat: fórmula d'Epley, kg × (1 + reps/30); com a rècord, només amb ≤ 12 repeticions. És una estimació, no una prova de força.</li>
    <li>Sèries ponderades: ${nf(CFG.primaryWeight)} al múscul principal i ${nf(CFG.secondaryWeight)} a cada secundari; no se sumen entre grups. Les dades es registren per grup muscular, no per múscul anatòmic.</li>
    <li>Recuperació: càrrega residual amb decaïment exponencial (semivides d'entre ${Math.min(...Object.values(CFG.recovery.halfLifeHours))} i ${Math.max(...Object.values(CFG.recovery.halfLifeHours))} h segons el grup, ajustades per la mida de la sessió) respecte a la sessió habitual de l'usuari. <b>Són convencions, no una mesura fisiològica validada.</b></li>
    <li>No es registren son, nutrició, dolor, lesions ni proximitat a la fallada. L'activitat no anotada a l'app no hi consta.</li>
    ${miss.length ? `<li>Exercicis sense grup muscular (fora de l'anàlisi muscular): ${miss.map(esc).join(', ')}.</li>` : ''}</ul>`));

  return `<!doctype html><html lang="ca"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Informe d'entrenament ${esc(profile?.name ?? '')} ${today}</title><style>
  @page{size:A4;margin:12mm}
  *{box-sizing:border-box;-webkit-print-color-adjust:exact;print-color-adjust:exact}
  body{font:12px/1.5 -apple-system,"Segoe UI",Roboto,Helvetica,Arial,sans-serif;color:#15171c;background:#fff;margin:0 auto;max-width:800px;padding:20px}
  header{border-bottom:3px solid ${GREEN};padding-bottom:10px}h1{font-size:28px;margin:2px 0;letter-spacing:-.5px}.eyebrow{margin:0;font-size:10px;letter-spacing:.16em;font-weight:700;color:${GREEN}}
  .meta,.sub,.index,.empty{color:#626773}.sub,.index{font-size:11px}
  h2{font-size:18px;margin:0 0 10px;padding-bottom:5px;border-bottom:1px solid #c9ccd3}h3{font-size:13.5px;margin:18px 0 6px;break-after:avoid}h4{font-size:12px;margin:12px 0 4px;break-after:avoid}
  section{margin-top:28px}
  .warn{background:#fff6e0;border:1px solid #f1d58a;border-radius:8px;padding:8px 12px}
  .kpis{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin-top:14px}.kpi{border:1px solid #dfe2e7;border-radius:8px;padding:9px 10px}.kpi b{display:block;font-size:18px}.kpi span{font-size:9.5px;color:#626773;text-transform:uppercase;letter-spacing:.05em}
  table{width:100%;border-collapse:collapse;margin:4px 0 8px}thead{display:table-header-group}tr{break-inside:avoid}
  th,td{text-align:left;vertical-align:top;padding:4px 6px;border-bottom:1px solid #e9ebef;overflow-wrap:break-word}.nw{white-space:nowrap}th{font-size:9px;text-transform:uppercase;letter-spacing:.04em;color:#626773;border-bottom:1px solid #c9ccd3;overflow-wrap:normal}
  table.compact{font-size:10.5px}table.log td:first-child{width:28%}table.log.rest td:last-child{width:12%}td small{display:block;color:#626773}table.log small{display:inline}
  .up{color:#2f7d0c}.down{color:#c22f34}.dot{display:inline-block;width:8px;height:8px;border-radius:50%;margin-right:4px}
  .chart{display:block;width:100%;height:auto}.chart text{font-size:9px;fill:#15171c}.chart text.ax{fill:#626773}
  .block,.bodycard,.tip,.session,.muscle,.rgrid{break-inside:avoid}
  .tip{border-left:4px solid #3b82f6;background:#f7f8fa;border-radius:0 8px 8px 0;padding:7px 12px;margin:6px 0}.tip.good{border-color:${GREEN}}.tip.warn{border-color:#f59e0b;background:#f7f8fa}.tip span{float:right;font-size:9px;text-transform:uppercase;color:#626773}.tip p{margin:2px 0 0}
  .bodies{display:grid;grid-template-columns:1fr 1fr;gap:10px}.bodycard{border:1px solid #dfe2e7;border-radius:10px;padding:0 10px 10px}
  .pair{display:flex;justify-content:center;gap:12px}figure{margin:0;text-align:center;flex:1}figcaption{font-size:9px;color:#626773;text-transform:uppercase;letter-spacing:.1em}
  .body{width:100%;max-width:140px;height:auto}.body.mini{width:54px;height:132px}
  .legend{display:flex;flex-wrap:wrap;justify-content:center;gap:4px 10px;font-size:9.5px;margin-top:6px}.legend i,.badge i{display:inline-block;width:8px;height:8px;border-radius:2px;margin-right:4px}.legend .ramp i{width:46px;margin:0 4px;background:linear-gradient(90deg,#d2ecb4,${GREEN})}
  .muscle{display:flex;gap:14px;align-items:center;margin-top:20px;padding-top:12px;border-top:2px solid #e3e5ea;break-after:avoid}.muscle h3{margin:0 0 4px}.muscle p{margin:0}.mfigs{display:flex;gap:4px;flex:none}
  .badge{font-size:10px;font-weight:600;border:1px solid #dfe2e7;border-radius:99px;padding:2px 8px;margin-left:6px}
  .exercise{border-top:1px solid #dfe2e7;margin-top:14px}.exercise p{margin:2px 0 4px}
  .rgrid{display:flex;gap:14px}.rgrid>div:last-child{flex:1;min-width:0}
  .bar{position:sticky;top:0;background:#fff;padding:8px 0;text-align:right;z-index:2}.bar button{font:700 14px inherit;background:#b7f36b;border:0;border-radius:10px;padding:11px 18px}
  @media(max-width:620px){body{padding:12px}.kpis{grid-template-columns:1fr 1fr}.bodies{grid-template-columns:1fr}.rgrid{display:block}table.compact{font-size:9.5px}th,td{padding:3px}}
  @media print{body{padding:0;max-width:none}.bar{display:none}#obs,#body,#freq,#map,#muscles,#progress,#prs,#routines,#log,#method{break-before:page;margin-top:0}}
  </style></head><body><div class="bar"><button onclick="window.print()">Desa com a PDF</button></div>${out.join('')}</body></html>`;
}
