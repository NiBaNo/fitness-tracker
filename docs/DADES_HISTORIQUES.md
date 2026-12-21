# Dades històriques: classificació per grau de confiança

Les sèries anteriors a 2.0 no tenen `tracking_type_snapshot`. Això **no** vol dir que siguin incorrectes.
Cap valor original es modifica ni s'elimina. La interpretació es fa en lectura, amb regles deterministes.

## Què s'ha observat (48 sessions, 1.109 sèries)

- Exercicis de pes corporal (dominades, flexions, elevacions de cames) tenen `weight` = 71–72 kg, que coincideix amb el pes corporal mesurat (71,2–72,8 kg).
- Exercicis isomètrics (plancha, plancha lateral, dead hang, frog stand) guarden els segons a `reps`. Els objectius de la rutina (45 i 30) ho confirmen.
- Algunes sèries tenen `weight = 35`, `40`, `45` o `78` en exercicis de pes corporal: no es pot saber si és una estimació, una càrrega o un error.
- Hi ha sèries `0 × 0` (cap dada) i sèries amb `weight = 0` i repeticions.

## Nivells (implementats a `js/lib/tracking.js`, funció `interpretSet`)

| Nivell | Significat | Ús a les estadístiques |
|--------|------------|------------------------|
| `ok` | Tots els camps tenen una lectura coherent | Sí, completament |
| `reps_only` | Repeticions o segons fiables; el pes antic no s'explica (32, 35, 41... kg en pes corporal) | Només repeticions/durada. Mai en kg |
| `ambiguous` | Pes extern amb repeticions però sense pes (`weight = 0`) | Exclosa; es mostra marcada |
| `empty` | Sense dades (`0 × 0`) | Exclosa |

## Regles

1. **Pes extern**: `weight > 0` i `reps > 0` és `ok`. `weight = 0` amb repeticions és `ambiguous`.
2. **Pes corporal**: les repeticions són fiables. Pes 0 o proper (±3 kg) al pes corporal mesurat més pròxim és `ok`; qualsevol altre és `reps_only`.
3. **Temporitzats**: `reps` són segons. Mateixa regla del pes que el pes corporal.
4. **Pes corporal + llast / assistit**: un pes que no coincideix amb el pes corporal es llegeix com a llast o assistència (`ok`); si coincideix, `reps_only`.
5. `0 × 0` és `empty`.
6. Les sèries 2.0 porten `tracking_type_snapshot` i són `ok` per construcció.

## Resultat sobre les dades reals (1.109 sèries, `tests/historic.check.js`)

- `ok` 878 · `reps_only` 156 · `empty` 65 · `ambiguous` 10. És a dir, 1.034 sèries (93 %) s'utilitzen a les estadístiques.
- Volum de l'app antiga (pes × reps de totes les sèries): 442.751 kg, inflat pels pesos corporals.
  Volum 2.0 (només pes extern interpretable): 93.177 kg.
