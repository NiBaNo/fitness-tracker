# Fitness Tracker 2.0 — Registre de progrés

Branca: `ft-2.0`. Aquest document es manté actualitzat a cada fase.

## Renovació de desembre 2026 (vegeu `docs/RENOVACIO_2026-12.md`)

| Fase | Estat |
|------|-------|
| Auditoria i còpia verificada | Feta |
| Catàleg i migració | Feta i aplicada a Supabase |
| Animacions 2D i botó «?» | Feta |
| Intel·ligència ampliada | Feta |
| Generador de rutines | Feta |
| Inici nou i editor compacte | Feta |
| Proves locals i captures | Fetes (falta prova en telèfon real) |
| Publicació a `main` | Feta el 22-12-2026; pendent de revisió al telèfon |

## Historial anterior (pot estar desfasat: l'esquema 2.0 ja és a producció)

### Estat per fases

| Fase | Contingut | Estat |
|------|-----------|-------|
| 0 | Branca, backup verificat, registre | Completada |
| 1 | Migracions versionades + rollback + proves RLS (només fitxers) | Escrita, NO aplicada a producció |
| 2 | Eliminar nutrició del frontend, modularitzar JS | Nutrició eliminada; modularització pendent |
| 3 | Rutines i exercicis (CRUD complet, drawer apilat) | Escrita (`js/routines.js`), pendent de prova al navegador amb esquema 2.0 |
| 4 | Pantalla d'entrenament i temporitzadors | Escrita (`js/training.js`), pendent de prova al navegador amb esquema 2.0 |
| 5 | Historial, calendari, pes corporal | Escrita (`calendar.js`, `progress.js`), pendent de prova al navegador |
| 6 | Dashboard i estadístiques | Escrita (`dashboard.js`, `progress.js`), pendent de prova al navegador |
| 7 | Exportació CSV/PDF, QA, README | Exportació feta; QA al navegador i README pendents |

### Autoritzacions pendents (NO aplicat a Supabase)

- Aplicar la migració `supabase/migrations/20261221000000_ft2_schema.sql` a producció.
  Cal la teva autorització explícita. Rollback a `supabase/rollback/`.
- Eliminar les taules `nutrition_*` (146 aliments, 592 registres). Requereix un backup propi i autorització.

### Backup (Fase 0)

- Ubicació: `backups/20261221/` (ignorat per Git, 148 KB). Manifest amb MD5 calculats a la base de dades.
- Verificat: 9 taules, 1.109 sèries; MD5 idèntics als de la base de dades.
- Verificador: `python3 -I tools/verify_backup.py backups/20261221`.
- Limitació: l'únic accés és SQL via MCP, per això el backup és una transcripció compacta (no un `pg_dump`).
  Un `pg_dump` oficial (`supabase db dump`) seria més sòlid i es recomana igualment abans d'aplicar la migració.
- Fora d'abast: `nutrition_foods` i `nutrition_entries` (no es modifiquen).

### Problemes detectats

1. Calendari: índex únic `(user_id, workout_date)` impedeix diversos entrenaments el mateix dia.
2. Rutines: el botó × d'un exercici no té cap listener; desar fa DELETE + INSERT no atòmic.
3. Crear un exercici dins d'una rutina substitueix el modal i es perd el formulari.
4. Eliminar una rutina esborra en cascada recurrències i programacions, també les completades.
   Les sessions queden amb `routine_id = NULL` i perden el nom.
5. Dades històriques inconsistents (vegeu `docs/DADES_HISTORIQUES.md`).
6. `translateTree` amb `MutationObserver` recorre tot el DOM a cada canvi.
7. `app.js` té 1.228 línies amb tot barrejat; `nutrition.js` hi depèn per globals.

### Decisions tècniques

- Mantenir HTML + CSS + JS vanilla, sense build. Mòduls ES natius (compatibles amb GitHub Pages).
- La interpretació de dades antigues es fa en lectura (JS), sense modificar cap fila històrica.
- Atribució muscular: principal 1,0 i secundari 0,5 (documentat a `docs/METODOLOGIA.md`).
- Sense dependències pesades; ZIP i PDF amb codi propi.

### Proves executades

- Migració contrastada (només SELECT) amb l'esquema real: noms d'exercicis, columnes, polítiques i FK existents. Trobat i corregit: `exercises.primary_muscle` ja existia (text lliure), la columna nova és `muscle_group`. Sense noms duplicats que impedeixin l'índex únic.
- Les proves `supabase/tests/rls_tests.sql` NO s'han executat encara: necessiten una branca o base de prova amb la migració aplicada (no es fa a producció).

- Backup: recomptes i MD5 de les 9 taules contra la base de dades (OK).

- Fase 2 (part 1): eliminats nav, vista, `js/nutrition.js` (recuperable des de Git), CSS i dependències de nutrició a `app.js`. Sintaxi de `app.js` validada amb `jsc`. Pendent: prova al navegador.
- Branca de Supabase de prova: la creació s'ha denegat pel classificador de permisos; pendent d'autorització i cost (vegeu nota a sota).

### Fase 2 (2/2) i nucli de lògica — fet

- `js/lib/tracking.js` (modalitats, interpretació de sèries històriques i 2.0, volum només en pes extern, 1RM),
  `js/lib/stats.js` (rècords per modalitat, estancament prudent, distribució muscular 1,0/0,5),
  `js/lib/timers.js` (3 cronòmetres basats en marques de temps, serialitzables per reprendre sessions).
- Proves: `tools/run_tests.sh` → 38 proves unitàries OK (jsc) + comprovació sobre l'historial real.
- Classificació dels 62 exercicis revisada: `docs/CLASSIFICACIO_EXERCICIS.md`. S'ha afegit el grup `forearms` a la migració.
- Decisió: no es crearà branca de Supabase. Les proves RLS (`supabase/tests/rls_tests.sql`) i el rollback queden **sense executar**;
  s'han d'executar en un entorn de prova abans d'aplicar la migració a producció.

### Fase 4 — pantalla d'entrenament (escrita, no provada al navegador)

- `js/lib/workout.js`: esborrany v2 (clau `fitness-active-workout-v2-<uid>`), valors per defecte **per exercici** (última sessió on es va fer, qualsevol rutina), conversió a files segons modalitat. 60 proves OK.
- `js/training.js`: 3 temporitzadors (total, descans, exercici) amb inicia/pausa/reprèn/reinicia, persistits a l'esborrany (es poden reprendre sessions interrompudes), registre automàtic del temps en exercicis temporitzats, marca d'escalfament per sèrie, descans real desat a `rest_seconds`, durada neta a `workout_sessions.duration_seconds`, nom de la rutina congelat.
- **Compatibilitat:** el mòdul només substitueix l'entrenament antic si detecta l'esquema 2.0 (`tracking_type_snapshot`). Sense migració, l'app es comporta com abans.
- Pendent: prova manual al navegador (no hi ha Node/navegador automatitzat en aquest entorn) un cop aplicada la migració en un entorn de prova.

### Fase 3 — rutines i exercicis (escrita, no provada al navegador)

- `js/lib/routines.js` (21 proves): reordenar, treure, afegir sense duplicar, validació, payload de `save_routine`, regla d'historial, validació d'exercicis (nom únic, secundaris nets).
- `js/routines.js`: llista amb entrenar/editar/duplicar/programar/arxivar/restaurar/eliminar (només sense historial); editor amb ↑↓× i desar atòmic (`save_routine`); selector d'exercicis amb cerca i filtre; creació/edició d'exercici en **capes apilades** (el formulari de la rutina es conserva); gestor d'exercicis (arxivar/restaurar, mai eliminar).
- Corregit: el botó × d'un exercici de la rutina no feia res; el desar ja no és DELETE+INSERT sense transacció.
- `js/schema.js`: sonda l'esquema; sense migració, tot continua amb el codi antic.
- **Error corregit també a l'app actual:** `workout_sets` es carregava sense paginar i PostgREST talla a 1.000 files (l'historial en té 1.109): les estadístiques ignoraven sèries en silenci. Ara es pagina (`fetchAllSets`).
- Decisió: arxivar una rutina no toca les programacions pendents ni les completades. Les rutines no tenen ordre propi (no hi ha columna d'ordre; es pot afegir en una futura migració).

### Fase 7 (part) — exportació i informe

- `js/lib/export.js`: CSV amb BOM i protecció contra injecció de fórmules, ZIP propi (sense compressió). Validat amb `zipfile` de Python (CRC i UTF-8 OK): `tools/verify_zip.py`.
- Cada sèrie s'exporta amb valors **originals** i **interpretats** + fiabilitat.
- `js/lib/report.js` i `js/export.js`: botons a Perfil: ZIP de CSV, còpia JSON i informe imprimible (Desa com a PDF). Només pes extern compta com a volum.
- Proves totals: 97 unitàries OK + validació del ZIP + passada sobre l'historial real (`tools/run_tests.sh`).

### Pendent (ordre previst)

1. Autoritzar i provar la migració en un entorn de prova (RLS, `save_routine`/`duplicate_routine`, rollback) — **bloquejat per decisió: no hi ha branca**.
2. Prova manual al navegador de les fases 3, 4 i exportació (cap s'ha executat en un navegador real).
3. UI de dashboard i estadístiques per exercici/múscul amb selector de període (la lògica ja existeix).
4. Calendari amb diverses sessions per dia, moure/recurrències; CRUD del pes corporal amb mitjanes.
5. Modularitzar la resta d'`app.js` i treure `translateTree`/MutationObserver; actualitzar README i `docs/METODOLOGIA.md`.

### Fases 5 i 6 — escrites (no provades al navegador)

- `js/lib/calendar.js` (programacions concretes + recurrents, diverses sessions/dia, moure/editar/cancel·lar com a operacions pures, ratxa) i `js/lib/history.js` (lectura de sèries, informe per exercici, mitjanes de pes). 124 proves.
- `js/calendar.js`: graella mensual amb punts de color, vista de dia amb Començar/Moure/Editar/Eliminar, «aquest i els següents», gestor de recurrències. Una programació completada no es pot moure ni eliminar (també al trigger de la BD).
- `js/dashboard.js`: avui (diverses sessions), ratxa, volum només pes extern, músculs 30 d, rècords recents, avisos prudents, evolució del pes.
- `js/progress.js`: pestanyes Exercicis (PR, tendència, estancament), Músculs (1,0/0,5), Pes i mesures (CRUD + mitjanes 7/30 d/total), Historial (detall de sessió amb valor original i interpretat).
- Corregit durant la revisió: sessions amb >12 repeticions no sortien al gràfic (el 1RM no es calcula per >12; la tendència sí).

### Migració aplicada a producció (autoritzada per l'usuari, 2026-12-21)

- `ft2_schema` aplicada. Verificat just després: MD5 de les 1.109 sèries idèntic al backup; 48 sessions, 80 programacions, 8 rutines i 62 exercicis intactes; nutrició intacta (592 + 146); índex d'un entrenament/dia eliminat; 2 RPC i 3 triggers creats; 62 exercicis classificats (només Tennis sense grup, previst); 37 sessions amb el nom de la rutina congelat (les 11 restants ja no tenien `routine_id`).
- Proves RLS executades en una transacció amb ROLLBACK: les proves 1–7 (aïllament, FK alienes, snapshot, rutina amb historial protegida, diverses programacions/dia, programació completada protegida) han passat.
- **Error trobat per les proves:** `save_routine` falla (`WITH ORDINALITY` no admet llista de columnes). Corregit a `supabase/migrations/20261221000100_fix_save_routine.sql` (i al fitxer original). **Aplicada** (després que caduqués dues confirmacions).
- Bateria RLS completa re-executada després de la correcció (12 casos + exercici inexistent): tots OK, i el ROLLBACK ha deixat les dades intactes (8 rutines, 2 usuaris, 48 sessions).
- Avisos de seguretat de Supabase (anteriors a la 2.0, no tocats): `update_updated_at` sense `search_path` fix; `handle_new_user` (trigger SECURITY DEFINER) executable per `anon`/`authenticated` via RPC; protecció de contrasenyes filtrades desactivada (Auth). Recomanable revocar EXECUTE de `handle_new_user` i activar la protecció al panell.
- Rollback: **no s'ha provat** (no s'ha volgut desfer la migració en producció).

### Correcció: cronòmetres en reprendre una sessió (reportat per l'usuari, 2026-12-21)

- Causa: l'esborrany desava els cronòmetres amb la marca d'inici encara activa; en reprendre, el descans comptava tot el temps d'absència.
- Arreglat: l'esborrany guarda un batec cada ~5 s; en reprendre, tot es congela a l'últim batec, el total continua (si corria), el descans es reinicia i l'exercici queda en pausa. El descans ja es pot iniciar a mà. Provat amb simulació de 3 hores d'absència (127 proves OK).

### Intel·ligència d'entrenament i mapa muscular (2026-12-21)

- Secció «Intel·ligència» (Cos, Distribució, Progressió, Rècords, Consells), mapa SVG frontal/posterior i «Distribució muscular» a l'editor de rutines. Sense canvis d'esquema ni escriptures noves. Documentat a `docs/INTELLIGENCE.md`.
- Proves: 127 + 24 noves OK; motor contrastat amb el backup (1.109 sèries, 1.034 efectives). Captures a 320–1280 px amb Supabase fals.
- Pendent: passada manual en un mòbil real i amb la sessió real.

