# Classificació dels 62 exercicis (migració 2.0)

La migració assigna a cada exercici existent `tracking_type`, `muscle_group` i `muscles_secondary`.
La revisió s'ha fet creuant el mapping amb l'historial real (pesos i repeticions registrats) i l'equipament.
Si algun exercici no està classificat (excepte Tennis), la migració s'avorta i es desfà sencera.
Tots els valors es poden canviar des de l'app (edició d'exercici); la migració només fixa el punt de partida.

Grups: `chest, back, shoulders, biceps, triceps, forearms, quads, hamstrings, glutes, calves, abs`.
`primary_muscle` (text lliure en castellà, ús antic) es conserva intacte.

## Casos dubtosos

| Exercici | Assignat | Dubte | Evidència |
|---|---|---|---|
| Elevación de gemelos | `bodyweight_added` | Pot fer-se només amb pes corporal | Equipament "Peso corporal / Mancuernas"; pesos 10–20 kg: és càrrega afegida |
| Zancadas, Zancadas hacia atrás, Zancadas laterales | `bodyweight_added` | Idem | Sense historial; es poden deixar a 0 kg afegits |
| Dominadas negativas | `bodyweight` | Excèntric: potser millor `timed` | Sense historial |
| Dominadas isométricas | `timed` | — | Sense historial |
| Mountain climbers | `bodyweight` | Normalment es fa per temps | Sense historial; canviar a `timed` si es mesura en segons |
| Tennis | `timed`, sense grup | Activitat, no exercici de força | 1 sèrie buida; fora de les estadístiques musculars |
| Curl de muñeca | `external`, `forearms` | Pes de 2 kg (9 sèries) | Antebraç; grup afegit per aquesta raó |
| Extensión de tríceps sobre la cabeza | `external` | 35 kg és poc creïble amb una mancuerna | 6 sèries `35×15`; el valor 35 apareix també en exercicis de pes corporal: possible error de registre |
| Remo con dos mancuernas | `external` | Pes per mà o total? | 30 i 40 kg; es manté tal com es va registrar |
| Press Cames, Push de Pecho Máquina, Jalón al pecho, Tríceps Politja | `external` | Màquina/politja: el pes és de la pila | Pesos coherents (25–55 kg) |
| Tríceps Cadira | `bodyweight` | Pesos 32/35 sense explicació | Equipament "Silla"; el pes es descarta, es conserven les repeticions |
| Plancha, Plancha lateral, Dead Hang, Frog Stand | `timed` | Les `reps` històriques són segons | Valors 30–60 |
| Sentadilla con peso corporal | `bodyweight` | — | Sense historial |

## Efecte sobre l'historial

Vegeu `DADES_HISTORIQUES.md`. En resum, per al pes corporal i els temporitzats les repeticions/segons són fiables.
El pes (32, 35, 41, 71, 72, 78 kg) s'ignora per al volum i no es mostra com a càrrega.
Cap valor original es modifica.
