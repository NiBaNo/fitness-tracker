// Figura 2D articulada (cinemàtica directa) que dibuixa una postura com a SVG. Sense DOM: es pot provar.
import { PATTERNS } from './patterns.js';

export const VIEWBOX = '0 -8 200 198';
const L = { torso: 46, neck: 16, head: 10, upper: 27, fore: 25, thigh: 40, shin: 37, foot: 12, hand: 6 };
const RAD = Math.PI / 180;
const step = (p, a, len) => [p[0] + Math.sin(a * RAD) * len, p[1] + Math.cos(a * RAD) * len];
const lerp = (a, b, t) => (Array.isArray(a) ? a.map((v, i) => v + (b[i] - v) * t) : a + (b - a) * t);

export function poseAt(pat, t, bodyweight = false) {
  const a = { ...pat.a, ...(bodyweight ? pat.bw?.a : null) }, b = { ...pat.b, ...(bodyweight ? pat.bw?.b : null) };
  return Object.fromEntries(Object.keys(a).map((k) => [k, lerp(a[k], b[k] ?? a[k], t)]));
}

/** Braç amb la mà fixa (flexions): resol el colze, que sempre surt cap enrere. */
function reach(shoulder, target) {
  const dx = target[0] - shoulder[0], dy = target[1] - shoulder[1];
  const d = Math.min(Math.hypot(dx, dy), L.upper + L.fore - 0.01) || 1;
  const k = (L.upper * L.upper - L.fore * L.fore + d * d) / (2 * d), h = Math.sqrt(Math.max(L.upper * L.upper - k * k, 0));
  const ux = dx / (Math.hypot(dx, dy) || 1), uy = dy / (Math.hypot(dx, dy) || 1);
  const elbow = [shoulder[0] + ux * k - uy * h, shoulder[1] + uy * k + ux * h];
  const wrist = [shoulder[0] + ux * d, shoulder[1] + uy * d];
  return { elbow, wrist, hand: [wrist[0] + 6, wrist[1]] };
}

/** Posició de totes les articulacions, amb la fixa al seu lloc. */
export function joints(pat, pose) {
  const front = pat.view === 'front';
  const sides = front ? [1, -1] : [1, 1];
  const t = front ? 180 : pose.t;
  const hip = [0, 0];
  const shoulder = step(hip, t, L.torso * (pat.torsoScale ?? 1));
  shoulder[1] -= pose.lift ?? 0;
  const neck = step(shoulder, t, 4);
  const head = step(shoulder, t, L.neck);
  const limbs = [0, 1].map((i) => {
    const s = sides[i];
    const off = front ? s * 14 : i ? -3 : 0;
    const arm = (i ? pose.arm2 : null) ?? pose.arm, leg = (i ? pose.leg2 : null) ?? pose.leg;
    const sh = [shoulder[0] + off, shoulder[1] + (i && !front ? -1 : 0)];
    const hp = [hip[0] + (front ? s * 8 : off), hip[1]];
    const elbow = step(sh, s * arm[0], L.upper), wrist = step(elbow, s * arm[1], L.fore);
    const hand = step(wrist, s * (pose.hand ?? arm[1]), pat.handLen ?? L.hand);
    const knee = step(hp, s * leg[0], L.thigh * (pat.thighScale ?? 1)), ankle = step(knee, s * leg[1], L.shin * (pat.shinScale ?? 1));
    const toe = step(ankle, front ? s * 80 : pose.foot ?? 90, front ? 7 : L.foot);
    return { shoulder: sh, hip: hp, elbow, wrist, hand, knee, ankle, toe };
  });
  const [name, x, y] = pat.at;
  const key = name.replace(/2$|s$/, '');
  const ref = name === 'wrists' ? [(limbs[0].wrist[0] + limbs[1].wrist[0]) / 2, limbs[0].wrist[1]]
    : key === 'hip' ? hip : key === 'shoulder' ? shoulder : limbs[name.endsWith('2') ? 1 : 0][key];
  const dx = x - ref[0], dy = y - ref[1];
  const mv = (p) => [p[0] + dx, p[1] + dy];
  const out = limbs.map((l) => Object.fromEntries(Object.entries(l).map(([k, p]) => [k, mv(p)])));
  if (pat.plant) out.forEach((l) => Object.assign(l, reach(l.shoulder, pat.plant)));
  return {
    front, t, hip: mv(hip), shoulder: mv(shoulder), neck: mv(neck), head: mv(head),
    limbs: out,
  };
}

const f = (n) => Math.round(n * 10) / 10;
const line = (a, b, cls, w) => `<line class="${cls}" x1="${f(a[0])}" y1="${f(a[1])}" x2="${f(b[0])}" y2="${f(b[1])}"${w ? ` stroke-width="${w}"` : ''}/>`;
const dot = (p, r, cls) => `<circle class="${cls}" cx="${f(p[0])}" cy="${f(p[1])}" r="${r}"/>`;
const mid = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];

/** Franja muscular sobre un segment, desplaçada cap a la cara anterior (+) o posterior (−). */
function patch(a, b, from, to, offset, width, cls, torso = false) {
  const dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy) || 1;
  const n = torso ? [-dy / len, dx / len] : [dy / len, -dx / len]; // normal "cap endavant"
  const p = mid(a, b, from), q = mid(a, b, to);
  return line([p[0] + n[0] * offset, p[1] + n[1] * offset], [q[0] + n[0] * offset, q[1] + n[1] * offset], cls, width);
}

function sideMuscles(j, l, m) {
  const out = [];
  const add = (g, a, b, from, to, offset, width, torso) => { if (m[g]) out.push(patch(a, b, from, to, offset, width, `ex-m ex-m-${m[g]}`, torso)); };
  add('chest', j.hip, j.shoulder, 0.6, 0.92, 6, 8, true);
  add('back', j.hip, j.shoulder, 0.35, 0.92, -6, 8, true);
  add('abs', j.hip, j.shoulder, 0.12, 0.52, 6, 7, true);
  add('glutes', j.hip, l.knee, -0.06, 0.2, -5, 10);
  add('quads', l.hip, l.knee, 0.2, 0.85, 4, 7);
  add('hamstrings', l.hip, l.knee, 0.22, 0.85, -4, 7);
  add('calves', l.knee, l.ankle, 0.1, 0.55, -3, 6);
  add('shoulders', l.shoulder, l.elbow, -0.02, 0.22, 0, 11);
  add('biceps', l.shoulder, l.elbow, 0.3, 0.85, 3, 5);
  add('triceps', l.shoulder, l.elbow, 0.28, 0.85, -3, 5);
  add('forearms', l.elbow, l.wrist, 0.12, 0.7, 0, 6);
  return out.join('');
}

function frontMuscles(j, m) {
  const out = [];
  const cls = (g) => `ex-m ex-m-${m[g]}`;
  const sh = j.shoulder, hp = j.hip;
  [1, -1].forEach((s, i) => {
    const l = j.limbs[i];
    if (m.back) out.push(line([sh[0] + s * 10, sh[1] + 6], [hp[0] + s * 4, mid(sh, hp, 0.72)[1]], cls('back'), 9));
    if (m.chest) out.push(line([sh[0] + s * 3, sh[1] + 9], [sh[0] + s * 11, sh[1] + 8], cls('chest'), 10));
    if (m.abs) out.push(line([hp[0] + s * 4, mid(sh, hp, 0.45)[1]], [hp[0] + s * 4, hp[1] - 5], cls('abs'), 6));
    if (m.glutes) out.push(dot([hp[0] + s * 7, hp[1] + 3], 7, cls('glutes')));
    if (m.quads || m.hamstrings) out.push(line(mid(l.hip, l.knee, 0.2), mid(l.hip, l.knee, 0.85), cls(m.quads ? 'quads' : 'hamstrings'), 8));
    if (m.calves) out.push(line(mid(l.knee, l.ankle, 0.12), mid(l.knee, l.ankle, 0.55), cls('calves'), 6));
    if (m.shoulders) out.push(dot(mid(l.shoulder, l.elbow, 0.08), 6.5, cls('shoulders')));
    if (m.biceps || m.triceps) out.push(line(mid(l.shoulder, l.elbow, 0.32), mid(l.shoulder, l.elbow, 0.85), cls(m.biceps === 'p' || !m.triceps ? 'biceps' : 'triceps'), 6));
    if (m.forearms) out.push(line(mid(l.elbow, l.wrist, 0.12), mid(l.elbow, l.wrist, 0.7), cls('forearms'), 5));
  });
  return out.join('');
}

const limbSvg = (j, i, cls) => {
  const l = j.limbs[i];
  return `<g class="${cls}">${line(l.hip, l.knee, 'ex-b', 14)}${line(l.knee, l.ankle, 'ex-b', 10)}${line(l.ankle, l.toe, 'ex-b', 6)}</g>`;
};
const armSvg = (j, i, cls) => {
  const l = j.limbs[i];
  return `<g class="${cls}">${line(l.shoulder, l.elbow, 'ex-b', 10)}${line(l.elbow, l.wrist, 'ex-b', 8)}${line(l.wrist, l.hand, 'ex-b', 6)}</g>`;
};

/** Material que es mou amb la figura. `equipment` ve de l'exercici, així un mateix patró serveix per variants. */
function held(pat, j, equipment) {
  const out = [];
  const at = pat.holdAt;
  const points = j.front ? j.limbs.map((l) => l.hand) : [j.limbs[0].hand];
  const cableLike = equipment === 'Polea' || equipment === 'Banda elástica';
  if (pat.wheel) out.push(dot(j.limbs[0].hand, 8, 'ex-wheel'));
  if (cableLike && pat.cable) {
    const cls = equipment === 'Polea' ? 'ex-cable' : 'ex-band';
    const ends = pat.cableAt === 'ankle' ? [j.limbs[0].ankle] : points;
    ends.forEach((p, i) => out.push(line(i && pat.mirrorCable ? [200 - pat.cable[0], pat.cable[1]] : pat.cable, p, cls)));
  }
  if (pat.noHeld || pat.wheel) return out.join('');
  if (pat.oneBar && j.front) { // barra única entre les dues mans
    const [r, l] = points;
    out.push(line([l[0] - 9, l[1]], [r[0] + 9, r[1]], 'ex-bar'));
  } else if (equipment === 'Barra') {
    const p = at === 'neck' ? j.neck : at === 'hip' ? [j.hip[0], j.hip[1] - 8] : at === 'knee' ? j.limbs[0].knee : j.limbs[0].hand;
    if (j.front) { const [r, l] = points; out.push(line([l[0] - 14, l[1]], [r[0] + 14, r[1]], 'ex-bar'), dot([l[0] - 14, l[1]], 7, 'ex-wt'), dot([r[0] + 14, r[1]], 7, 'ex-wt')); }
    else out.push(dot(p, 12, 'ex-plate'), dot(p, 2.5, 'ex-wt'));
  } else if (equipment === 'Mancuernas' || equipment === 'Kettlebell') {
    const list = at === 'hip' ? [[j.hip[0], j.hip[1] - 10]] : at === 'knee' ? [[j.limbs[0].knee[0], j.limbs[0].knee[1] - 9]] : points;
    for (const p of list) {
      if (equipment === 'Kettlebell') out.push(dot([p[0], p[1] + 7], 8, 'ex-wt'));
      else out.push(dot(p, 6.5, 'ex-wt'), dot(p, 2, 'ex-hub'));
    }
  } else if (cableLike) points.forEach((p) => out.push(dot(p, 3.5, 'ex-wt')));
  return out.join('');
}

function props(list) {
  return list.map((p) => (p[0] === 'rect' ? `<rect class="ex-prop" x="${p[1]}" y="${p[2]}" width="${p[3]}" height="${p[4]}" rx="3"/>` : line([p[1], p[2]], [p[3], p[4]], 'ex-frame'))).join('');
}

/**
 * Contingut SVG d'un fotograma.
 * @param muscles { chest: 'p', triceps: 's' } · @param t 0 = inici, 1 = final
 */
export function renderFrame(key, { muscles = {}, equipment = '', t = 0 } = {}) {
  const pat = PATTERNS[key];
  if (!pat) return '';
  const bw = !['Mancuernas', 'Barra', 'Kettlebell'].includes(equipment);
  const j = joints(pat, poseAt(pat, t, bw));
  const l = j.limbs[0];
  const machine = equipment === 'Máquina' && !j.front
    ? (pat.foot === 'plate' ? line([l.ankle[0] - 2, l.ankle[1] - 16], [l.ankle[0] + 10, l.ankle[1] + 14], 'ex-bar') : pat.foot === 'pad' ? dot(l.ankle, 6, 'ex-wt') : dot(l.hand, 4, 'ex-wt'))
    : '';
  const torso = j.front
    ? `<path class="ex-torso" d="M${f(j.shoulder[0] - 14)} ${f(j.shoulder[1])}L${f(j.shoulder[0] + 14)} ${f(j.shoulder[1])}L${f(j.hip[0] + 9)} ${f(j.hip[1])}L${f(j.hip[0] - 9)} ${f(j.hip[1])}Z"/>`
    : line(j.hip, j.shoulder, 'ex-b', 20);
  const floor = '<line class="ex-floor" x1="6" y1="186" x2="194" y2="186"/>';
  if (j.front) {
    return floor + props(pat.props) + limbSvg(j, 0, 'ex-near') + limbSvg(j, 1, 'ex-near') + torso + dot(j.head, L.head, 'ex-head')
      + armSvg(j, 0, 'ex-near') + armSvg(j, 1, 'ex-near') + frontMuscles(j, muscles) + held(pat, j, equipment);
  }
  return floor + props(pat.props) + limbSvg(j, 1, 'ex-far') + armSvg(j, 1, 'ex-far') + torso + dot(j.head, L.head, 'ex-head')
    + limbSvg(j, 0, 'ex-near') + armSvg(j, 0, 'ex-near') + sideMuscles(j, l, muscles) + machine + held(pat, j, equipment);
}
