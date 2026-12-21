# Dades històriques: classificació per grau de confiança

Les sèries anteriors a 2.0 no tenen `tracking_type_snapshot`. Això **no** vol dir que siguin incorrectes.
Cap valor original es modifica ni s'elimina. La interpretació es fa en lectura, amb regles deterministes.

## Què s'ha observat (48 sessions, 1.109 sèries)

- Exercicis de pes corporal (dominades, flexions, elevacions de cames) tenen `weight` = 71–72 kg, que coincideix amb el pes corporal mesurat (71,2–72,8 kg).
- Exercicis isomètrics (plancha, plancha lateral, dead hang, frog stand) guarden els segons a `reps`. Els objectius de la rutina (45 i 30) ho confirmen.
- Algunes sèries tenen `weight = 35`, `40`, `45` o `78` en exercicis de pes corporal: no es pot saber si és una estimació, una càrrega o un error.
- Hi ha sèries `0 × 0` (cap dada) i sèries amb `weight = 0` i repeticions.

## Nivells

| Nivell | Significat | Ús a les estadístiques |
|--------|------------|------------------------|
| `ok` | Tots els camps són interpretables amb seguretat | Sí, completament |
| `reps_only` | Les repeticions o segons són fiables; el pes no | Només repeticions/durada. Sense volum en kg |
| `ambiguous` | No es pot determinar què significa el valor | No entra en càlculs; es mostra marcada |
| `empty` | Sense dades (`0 × 0`) | Exclosa |

## Regles (per tipus d'exercici)

1. **Pes extern** (mancuernes, màquines): `weight > 0` i `reps > 0` és `ok`. `weight = 0` amb repeticions és `ambiguous` (pes no registrat o sense càrrega).
2. **Pes corporal**: les repeticions són `ok`. El pes és `reps_only` si coincideix amb el pes corporal de l'època (±3 kg) i es descarta. Un altre valor és `ambiguous`.
3. **Temporitzats**: `reps` es llegeixen com a segons (`ok`). El pes es descarta si és el pes corporal; sinó és `ambiguous`.
4. `0 × 0` és `empty`.
5. Tipus d'exercici per defecte: el definit a `exercises.tracking_type`. Els exercicis personalitzats es classifiquen per nom a la migració i es poden canviar des de l'app.

Les sèries noves porten `tracking_type_snapshot` i són `ok` per construcció.
