# Fitness Tracker

> Personal workout tracking web application built with **HTML, CSS, Vanilla JavaScript and Supabase**.

[🇨🇦 Català](#català) · [🇬🇧 English](#english)

---

# Català

## Descripció

**Fitness Tracker** és una aplicació web personal per planificar, registrar i analitzar els entrenaments.

Està pensada principalment per entrenar a casa i evitar haver de portar un Excel amb les rutines, pesos i repeticions.

L'aplicació permet:

- Planificar entrenaments des d'un calendari.
- Crear i editar rutines.
- Utilitzar un catàleg d'exercicis.
- Crear exercicis personalitzats.
- Programar entrenaments recurrents, per exemple dilluns, dimecres i divendres.
- Modificar o eliminar només un dia concret d'una programació recurrent.
- Iniciar una sessió d'entrenament.
- Registrar el pes i les repeticions de cada sèrie.
- Consultar el que es va fer en la sessió anterior.
- Utilitzar un cronòmetre d'entrenament.
- Utilitzar un temporitzador de descans.
- Registrar el pes corporal i altres mesures.
- Consultar estadístiques generals.
- Consultar la progressió de cada exercici.
- Veure l'evolució del pes corporal.
- Utilitzar la interfície en català o castellà.

## Tecnologies

El projecte intenta mantenir una arquitectura senzilla i sense frameworks:

- **HTML5** — estructura i semàntica.
- **CSS3** — estil i responsive design.
- **JavaScript Vanilla** — lògica de l'aplicació.
- **Supabase** — autenticació, PostgreSQL i Row Level Security (RLS).
- **GitHub Pages** — hosting del frontend.

No utilitza React, Vue, Angular, Node.js ni cap backend propi.

## Estructura

```text
fitness-tracker/
│
├── index.html
├── favicon.svg
├── manifest.webmanifest
├── README.md
│
├── css/
│   └── styles.css
│
└── js/
    ├── app.js
    └── config.js
```

## Supabase

Supabase s'utilitza per gestionar:

- Login i autenticació.
- Perfil de l'usuari.
- Exercicis.
- Rutines.
- Programació del calendari.
- Entrenaments realitzats.
- Sèries, pesos i repeticions.
- Mesures corporals.

L'accés a les dades està protegit amb **RLS** perquè cada usuari només pugui accedir a les seves pròpies dades.

Els usuaris no es registren des de la web. Els comptes es creen directament des de Supabase.

### Configuració

La configuració del client es troba a:

```text
js/config.js
```

Aquest fitxer conté la URL pública del projecte i la **Publishable Key**.

La Publishable Key està pensada per poder ser utilitzada en aplicacions frontend. La seguretat real de les dades depèn de Supabase Auth + RLS.

**No s'ha de posar mai una secret/service-role key al frontend.**

## Calendari i recurrències

Les rutines es poden programar:

- Una sola vegada.
- Setmanalment en diversos dies.

Per exemple:

```text
Full Body
└── Dilluns
└── Dimecres
└── Divendres
```

Les programacions recurrents poden tenir una data final opcional.

També es poden modificar o eliminar dies individuals sense modificar tota la recurrència.

## Entrenaments

Quan s'inicia una sessió, es carreguen els exercicis de la rutina i es poden registrar les sèries:

```text
Exercici
├── Sèrie 1 → kg + repeticions
├── Sèrie 2 → kg + repeticions
└── Sèrie 3 → kg + repeticions
```

La sessió anterior de cada exercici es mostra com a referència per facilitar la progressió.

També hi ha:

- Cronòmetre de la sessió.
- Temporitzador de descans.
- Afegir/eliminar sèries.
- Marcar sèries com completades.

## Estadístiques

El Dashboard mostra dades calculades a partir dels entrenaments guardats:

- Sessions de la setmana.
- Sessions del mes.
- Racha actual.
- Volum de la setmana.
- Pes actual.
- Evolució del pes.
- Activitat recent.

El volum es calcula com:

```text
volum = pes × repeticions
```

Per exemple:

```text
12 kg × 10 reps = 120 kg
12 kg × 9 reps  = 108 kg
12 kg × 8 reps  = 96 kg

Volum total = 324 kg
```

Per exercicis de pes corporal sense càrrega addicional, el volum no representa el pes corporal.

## Progrés per exercici

La secció **Progrés** permet seleccionar exercicis que ja tenen historial i consultar:

- Millor sèrie.
- Última sessió.
- Volum de l'última sessió.
- Evolució de les millors sèries.
- Historial de les últimes sessions.

Aquesta secció està pensada especialment per controlar la progressió de força.

## Idiomes

La interfície està disponible en:

- Català.
- Castellà.

L'idioma seleccionat es desa localment al navegador.

El català és l'idioma inicial.

## Desenvolupament

No cal instal·lar dependències.

El projecte és estàtic i es pot obrir directament des de GitHub Pages.

Per actualitzar-lo:

1. Modificar els fitxers.
2. Fer commit.
3. Fer push al repositori.
4. GitHub Pages publicarà la nova versió.

## Objectiu del projecte

L'objectiu és mantenir una aplicació personal:

**simple → ràpida → visualment cuidada → útil durant els entrenaments.**

No es busca convertir-la en una plataforma de fitness completa, sinó en una eina personal per mantenir la constància i veure la progressió.

---

# English

## Description

**Fitness Tracker** is a personal web application for planning, recording and analysing workouts.

It is mainly designed for home training and replaces the need for an Excel spreadsheet to track routines, weights and repetitions.

The application allows you to:

- Plan workouts using a calendar.
- Create and edit routines.
- Use an exercise catalogue.
- Create custom exercises.
- Schedule recurring workouts, for example Monday, Wednesday and Friday.
- Modify or remove a single day from a recurring schedule.
- Start a workout session.
- Record weight and repetitions for every set.
- See what was done during the previous session.
- Use a workout timer.
- Use a rest timer.
- Record body weight and other measurements.
- View general statistics.
- View progress for individual exercises.
- Track body-weight evolution.
- Use the interface in Catalan or Spanish.

## Technologies

The project intentionally uses a simple architecture without frontend frameworks:

- **HTML5** — structure and semantics.
- **CSS3** — styling and responsive design.
- **Vanilla JavaScript** — application logic.
- **Supabase** — authentication, PostgreSQL and Row Level Security (RLS).
- **GitHub Pages** — frontend hosting.

It does not use React, Vue, Angular, Node.js or a custom backend.

## Structure

```text
fitness-tracker/
│
├── index.html
├── favicon.svg
├── manifest.webmanifest
├── README.md
│
├── css/
│   └── styles.css
│
└── js/
    ├── app.js
    └── config.js
```

## Supabase

Supabase is used for:

- Login and authentication.
- User profiles.
- Exercises.
- Workout routines.
- Calendar scheduling.
- Completed workouts.
- Sets, weights and repetitions.
- Body measurements.

Database access is protected with **RLS**, so users can only access their own data.

Users cannot register from the website. Accounts are created directly from Supabase.

### Configuration

The client configuration is stored in:

```text
js/config.js
```

This file contains the public project URL and the **Publishable Key**.

The Publishable Key is intended for frontend applications. Actual data protection relies on Supabase Auth + RLS.

**A secret/service-role key must never be placed in the frontend.**

## Calendar and recurring schedules

Routines can be scheduled:

- Once.
- Weekly on multiple days.

For example:

```text
Full Body
└── Monday
└── Wednesday
└── Friday
```

Recurring schedules can optionally have an end date.

Individual days can also be modified or removed without changing the entire recurring schedule.

## Workouts

When a workout session starts, the routine exercises are loaded and sets can be recorded:

```text
Exercise
├── Set 1 → weight + repetitions
├── Set 2 → weight + repetitions
└── Set 3 → weight + repetitions
```

The previous session for each exercise is shown as a reference to make progressive overload easier to follow.

The workout screen also includes:

- Session timer.
- Rest timer.
- Add/remove sets.
- Mark sets as completed.

## Statistics

The Dashboard calculates statistics from the stored workout data:

- Sessions this week.
- Sessions this month.
- Current streak.
- Weekly training volume.
- Current body weight.
- Weight evolution.
- Recent activity.

Training volume is calculated as:

```text
volume = weight × repetitions
```

For example:

```text
12 kg × 10 reps = 120 kg
12 kg × 9 reps  = 108 kg
12 kg × 8 reps  = 96 kg

Total volume = 324 kg
```

For bodyweight exercises without additional load, volume does not account for body weight.

## Exercise progress

The **Progress** section allows you to select exercises that already have workout history and view:

- Best set.
- Last session.
- Last-session volume.
- Evolution of best sets.
- Recent session history.

This section is specifically intended to track strength progression.

## Languages

The interface is available in:

- Catalan.
- Spanish.

The selected language is stored locally in the browser.

Catalan is the default language.

## Development

No dependencies need to be installed.

The project is static and can be served directly from GitHub Pages.

To update it:

1. Modify the files.
2. Commit the changes.
3. Push to the repository.
4. GitHub Pages will publish the new version.

## Project goal

The goal is to keep the application:

**simple → fast → polished → useful during workouts.**

It is not intended to become a complete fitness platform, but rather a personal tool to maintain consistency and track progression over time.


---

## Versió 2.0 (branca `ft-2.0`)

- **Esquema:** `supabase/migrations/20261221000000_ft2_schema.sql` (additiu; rollback a `supabase/rollback/`). Sense la migració, l'app continua funcionant com la 1.x: els mòduls 2.0 només s'activen quan detecten l'esquema nou (`js/schema.js`).
- **Mòduls** (`js/`): `training.js` (entrenament amb 3 temporitzadors), `routines.js` (rutines i exercicis), `calendar.js`, `dashboard.js`, `progress.js`, `export.js`; lògica pura i provada a `js/lib/`.
- **Nutrició:** eliminada del frontend. Les taules `nutrition_*` continuen a la base de dades, intactes.
- **Proves:** `tools/run_tests.sh` (JavaScriptCore de macOS, sense Node).
- **Documentació:** `PROGRESS.md`, `docs/METODOLOGIA.md`, `docs/DADES_HISTORIQUES.md`, `docs/CLASSIFICACIO_EXERCICIS.md`.
- **Backups:** `backups/` (fora de Git). Verificació: `python3 -I tools/verify_backup.py backups/20261221`.

## Intel·ligència

Recuperació estimada, distribució muscular, progressió i consells calculats localment. Vegeu [docs/INTELLIGENCE.md](docs/INTELLIGENCE.md).

## Renovació desembre 2026
Inici nou, generador de rutines, biblioteca d'exercicis animada i catàleg ampliat: `docs/RENOVACIO_2026-12.md`.
Proves: `tools/run_tests.sh`.
