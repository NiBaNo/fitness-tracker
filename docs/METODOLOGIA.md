# Metodologia de càlcul (Fitness Tracker 2.0)

## Tipus de registre
| Tipus | Es registra | Mètrica de rendiment | Volum en kg |
|---|---|---|---|
| `external` (pes extern) | kg + reps | 1RM estimat (Epley: kg × (1 + reps/30)) | Sí: kg × reps |
| `bodyweight` | reps | reps | No |
| `bodyweight_added` | llast (kg) + reps | llast, després reps | No |
| `assisted` | assistència (kg) + reps | menys assistència, després reps | No |
| `timed` | segons | segons | No |

El volum només té sentit amb pes extern. En la resta es mostren sèries, repeticions o segons.
Les sèries d'escalfament no compten per a volum, rècords, músculs ni estancament.

## Rècords (PR)
Es detecten per modalitat: pes màxim, 1RM estimat (només ≤ 12 reps) i volum de sèrie (extern);
repeticions màximes (pes corporal); llast màxim; menys assistència; temps màxim (temporitzat).
La primera marca d'un exercici no és un rècord (no hi ha referència).

## Estancament (prudent)
Cal ≥ 5 sessions i ≥ 21 dies entre les 4 últimes. Si la millor marca de les 4 últimes no supera la
millor anterior, el missatge és «estable» (mai «estancat»), amb un suggeriment. Amb menys dades
no es conclou res.

## Distribució muscular
Cada sèrie de treball útil suma **1,0** al múscul principal i **0,5** a cada secundari.
Els pesos són una convenció simple i editable a `js/lib/stats.js` (`PRIMARY_WEIGHT`, `SECONDARY_WEIGHT`).

## Dades històriques
Vegeu `DADES_HISTORIQUES.md`: les sèries antigues s'interpreten en lectura segons el tipus d'exercici,
amb nivells de fiabilitat. Cap valor original es modifica.
