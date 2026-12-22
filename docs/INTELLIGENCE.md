# Intel·ligència d'entrenament i mapa muscular

Tot es calcula al navegador a partir de les dades ja carregades de Supabase. No hi ha IA externa, ni
canvis d'esquema, ni escriptures: la secció només llegeix.

## Arquitectura
| Fitxer | Responsabilitat |
|---|---|
| `js/lib/intel/config.js` | **Tots els paràmetres ajustables** |
| `js/lib/intel/engine.js` | Participació muscular, intensitat, càrrega i recuperació estimada (funcions pures) |
| `js/lib/intel/routine.js` | Distribució d'una rutina abans de desar-la |
| `js/lib/intel/insights.js` | Tendències, rècords i consells |
| `js/anatomy/paths.js` · `bodymap.js` | Mapa SVG frontal/posterior |
| `js/intelligence.js` · `js/routine-muscles.js` | Secció i apartat de l'editor |
| `css/intelligence.css` | Presentació |

Canvis al codi existent: botó de navegació i contenidor (`index.html`), tres enganxaments a `app.js`
(títol, render i traducció) i el muntatge de la distribució a `js/routines.js`.

## Classificació muscular
S'usa **només** `exercises.muscle_group` i `muscles_secondary` (11 grups). El mapa dibuixa músculs
anatòmics separats (trapezi, dorsal, lumbars, tres porcions del deltoide…), però cadascun pren les
dades del seu grup, i el panell ho diu. Separar-los de veritat exigiria ampliar la classificació
(migració de les restriccions `check` i reclassificar 62 exercicis). Coll, adductors, tibial i genoll
es dibuixen sense dades.

## Algorisme
**Sèrie efectiva**: de treball (no escalfament) i llegible (`ok` o `reps_only`, vegeu `DADES_HISTORIQUES.md`).

**Participació**: principal 1,0 · secundari 0,5. Cada grup compta una vegada per sèrie. Com que una sèrie
suma a diversos grups, les sèries ponderades dels grups **no s'han de sumar** per obtenir sèries totals.

**Intensitat relativa**: `factor = clamp(1 + (marca/millor_marca_prèvia − 0,85), 0,75, 1,15)`, només amb
≥ 3 sessions prèvies de l'exercici; si no (o en assistits), 1. No s'usa RIR: l'app no el registra.

Es distingeixen tres coses:
1. **Activitat recent**: últim dia, sèries dels últims 7 i 28 dies.
2. **Càrrega acumulada**: últims 7 dies contra la mitjana setmanal dels dies 8–35. Cal ≥ 35 dies d'historial.
3. **Recuperació estimada**:
   - Càrrega de sessió = Σ participació × intensitat.
   - `habitual` = mediana de les sessions del grup (90 dies; amb < 3 sessions, 6 i "poc fiable").
   - `residual = Σ càrrega × 0,5^(hores / semivida_efectiva)` (últims 14 dies).
   - `semivida_efectiva = semivida_del_grup × clamp(càrrega/habitual, 0,75, 1,5)`.
   - `recuperació = 100 × (1 − min(1, residual/habitual))`.

| Estimació | Etiqueta |
|---|---|
| < 45 % | Càrrega recent alta |
| 45–74 % | En recuperació |
| 75–89 % | Gairebé recuperat |
| ≥ 90 % | Sense càrrega pendent |
| cap sèrie mai | Sense dades |

Semivides (h): quàdriceps i isquios 48, glutis 44, pit i esquena 40, espatlles 32, bíceps i tríceps 30,
bessons 28, avantbraç i abdomen 24. **Són convencions de disseny, no valors fisiològics validats.**
No hi ha cap regla de "48 h = recuperat".

## Consells (regles i llindars)
- **A l'alça**: les 4 últimes sessions no baixen (marge 0,5 %) i l'última supera la primera en > 1 %.
- **Sense millora / per sota**: la mateixa regla prudent `stagnation()` de Progrés.
- **Canvi setmanal**: ≥ 30 % i ≥ 3 sèries, amb ≥ 2 sessions a cada setmana.
- **Caiguda de cames / tren superior**: ≥ 30 % (2 setmanes contra les 4 anteriors), amb ≥ 6 setmanes d'historial.
- **Desequilibri**: proporció ≥ 2:1 en 28 dies, amb ≥ 6 sessions. A l'editor, ≥ 2,5:1 i ≥ 6 sèries.
- **Planificació**: grups treballats habitualment que no surten a les rutines dels pròxims 7 dies.
- Cap regla recomana pujar càrregues. Cada targeta indica si és dada observada o estimació.

## Limitacions
- Només existeix el que s'ha registrat. Activitat no registrada (o `Tennis`, sense grup) no compta.
- Les sessions només tenen data: una sessió d'avui es considera acabada de fer (0 h).
- No es té en compte son, nutrició, dolor, edat ni nivell. El tempo i la proximitat a la fallada no es coneixen.
- Pes corporal i temporitzats: compten sèries, no tonatge. La intensitat es compara només amb l'historial propi.
- Canviar la classificació d'un exercici canvia l'anàlisi de tot el seu historial.
- Les espatlles no entren a empenta/tracció perquè la classificació no distingeix davant i darrere.

## Futur model 3D
`createBodyMap(element, {onSelect})` retorna `{paint, select, setView, chooseGroup}`. Un renderitzador
Three.js que compleixi el mateix contracte i faci servir els `id` de `paths.js` pot substituir l'SVG
sense tocar els algorismes. No s'ha afegit cap dependència.

## Proves
`tools/run_tests.sh` inclou `tests/intel.test.js` i, si hi ha backup local, `tests/intel.historic.check.js`.
`tools/ui_check.sh intel[:map|dist|trend|prs|tips][:sel|back|vol|open]` i `rm[:edit|:detail]` fan captures
(`EXTRA="&noanim=1"` per a captures sense transicions a mig fer).

## Informe PDF (Perfil → Informe PDF)
`js/lib/report.js` genera un document A4 autònom (tema clar, gràfics i figures SVG) amb observacions, mesures,
freqüència i volum, mapa muscular, fitxa per múscul, progressió per exercici, rècords, rutines, registre complet
de sessions i metodologia. S'obre en una finestra nova; «Desa com a PDF» es fa des del diàleg d'impressió.
Només llegeix dades. Inclou el nom i tot l'historial: convé revisar-lo abans d'enviar-lo.


## Actualització desembre 2026
Les tendències d'exercici es classifiquen amb `js/lib/intel/trend.js` (progressió, estabilitat, possible
estancament, possible regressió) i la pestanya Distribució permet triar període. Detall a `RENOVACIO_2026-12.md`.
