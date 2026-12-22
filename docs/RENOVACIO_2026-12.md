# Renovació 2.0 · desembre de 2026

## Funcionalitats implementades
- **Inici** (`js/dashboard.js`): acció principal (reprendre, començar el programat o rutina suggerida), setmana i
  ratxa, figura amb la recuperació estimada, dues observacions, últim entrenament i pes corporal.
- **Intel·ligència**: períodes (7 d, 28 d, 12 setmanes, tot), punts febles i forts amb exercicis que hi
  contribueixen, últimes sessions per múscul, tendències en quatre estats i «prioritza al pròxim entrenament».
- **Generador de rutines** (Rutines → Generar rutina): la proposta s'obre a l'editor; no es desa ni es programa sola.
- **Biblioteca visual**: botó «?» a l'entrenament, l'editor, el selector i el gestor d'exercicis.
- **Editor de rutines**: resum muscular compacte i desplegable a sobre dels exercicis.
- **Catàleg**: de 62 a 131 exercicis actius.

## Arquitectura nova
| Fitxer | Paper |
|---|---|
| `js/lib/catalog.js` | Metadades del catàleg (tipus, músculs, material, animació) |
| `js/anim/patterns.js`, `rig.js`, `index.js` | Postures, dibuix SVG i assignació per exercici |
| `js/exercise-help.js` | Finestra d'ajuda, independent dels modals |
| `js/lib/generator.js`, `js/generator-ui.js` | Lògica del generador i formulari |
| `js/lib/intel/trend.js` | Classificació de tendències |
| `js/shared-data.js` | Anàlisi compartida per Inici, Intel·ligència i generador |
| `js/anatomy/figure.js` | Figura anatòmica estàtica |

### Afegir un exercici animat
Afegeix la línia a `js/lib/catalog.js` amb la clau d'animació. Si el moviment és nou, escriu la postura inicial i
final a `js/anim/patterns.js`. `tests/anim.test.js` comprova que la clau existeix i que la figura no surt del marc.
Els exercicis propis amb un nom que no és al catàleg mostren «Animació no disponible».

## Base de dades
- Còpia prèvia de totes les taules a l'esquema `backup_20261222` (recomptes i MD5 idèntics; sense accés des de l'API).
- Migració `20261222000000_catalog.sql` (aplicada): afegeix exercicis, reanomena conservant l'identificador,
  normalitza material i arxiva «Elevaciones posteriores» (duplicada i sense ús).
- Verificat després: `workout_sets` i `routine_exercises` idèntics a la còpia; tipus i músculs dels 62 antics intactes.
- Reanomenats: Press Cames → Prensa de piernas · Push de Pecho Máquina → Press de pecho en máquina ·
  Tríceps Cadira → Fondos en silla · Tríceps Politja → Extensión de tríceps en polea · Dead Hang → Dead hang ·
  Frog Stand → Frog stand · Tennis → Tenis.
- Reversió: `supabase/rollback/20261222000000_catalog_rollback.sql`.

## Metodologia del generador
- Blocs fixos de grups per enfocament; «Equilibri» ordena els grups del menys al més treballat en 28 dies.
- Prioritza els exercicis que ja fas, els de les teves rutines i els bàsics; evita repetir el mateix moviment.
- Repeticions i descans segons l'objectiu (compost/aïllament); sèries segons el teu costum (2–5).
- **Pes**: el de l'última sessió. Si el rang objectiu és diferent, s'estima amb Epley amb un 10 % de marge i només
  es puja fins a pesos que ja has mogut (màxim +15 %). Sense historial, queda buit.

## Tendències (`trend.js`)
Calen 4 sessions en 14 dies. Es compara la mediana dels dos últims blocs de 3 sessions.
- Possible regressió: baixada ≥ 5 % i cap millor marca en les últimes 3 sessions.
- Progressió: millor marca en les últimes 2 sessions o millora ≥ 2 %.
- Possible estancament: cap marca nova en ≥ 6 sessions i ≥ 35 dies.
- Si no, estabilitat.

## Decisions
- La classificació que mana és la de la base de dades; el catàleg només l'alimenta.
- Les animacions són esquemàtiques (vista lateral o frontal). Serveixen per reconèixer el moviment, no substitueixen
  l'ensenyament de la tècnica.
- Corregit un error antic de traducció que substituïa trossos de paraula.

## Limitacions
- Provat amb un Supabase simulat i amb la còpia local de l'historial; no amb una sessió real ni en un telèfon físic.
- Les animacions s'han revisat en fotogrames inicial i final; convé que algú que entrena en repassi la tècnica.
- El perfil secundari no veu els exercicis del sistema que coincideixen amb el nom d'un de propi del perfil principal
  (p. ex. «Prensa de piernas»).
- Llindars de recuperació, volum i tendència: convencions orientatives, no mesures fisiològiques.
