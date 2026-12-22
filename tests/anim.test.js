import { CATALOG } from '../js/lib/catalog.js';
import { PATTERNS } from '../js/anim/patterns.js';
import { renderFrame, joints, poseAt } from '../js/anim/rig.js';
import { animationFor } from '../js/anim/index.js';
let fail = 0, n = 0;
const ok = (c, m) => { n++; if (!c) { fail++; print('FALLA: ' + m); } };
for (const c of CATALOG) ok(PATTERNS[c.anim], `${c.name}: patró «${c.anim}» inexistent`);
ok(new Set(CATALOG.map((c) => c.name.toLowerCase())).size === CATALOG.length, 'noms de catàleg duplicats');
for (const [key, pat] of Object.entries(PATTERNS)) {
  for (const t of [0, 0.5, 1]) {
    const svg = renderFrame(key, { muscles: { chest: 'p', biceps: 's' }, equipment: 'Barra', t });
    ok(svg && !/NaN|undefined/.test(svg), `${key} t=${t}: SVG invàlid`);
    const j = joints(pat, poseAt(pat, t, true));
    const pts = [j.head, j.hip, ...j.limbs.flatMap((l) => Object.values(l))];
    const out = pts.filter(([x, y]) => x < 0 || x > 200 || y < -8 || y > 190);
    ok(!out.length, `${key} t=${t}: fora del marc ${out.map((p) => p.map(Math.round)).join(' ')}`);
  }
}
ok(animationFor({ name: 'Tenis' }) === null, 'exercici sense animació');
ok(animationFor({ name: 'prensa de piernas', muscle_group: 'quads' })?.key === 'legPress', 'cerca sense majúscules ni accents');
print(fail ? `${fail} errors` : `OK: ${n} comprovacions d'animacions`);
if (fail) throw new Error('tests');
