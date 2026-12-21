# Disseny: DARK PREMIUM PERFORMANCE

Capa visual `css/design.css` (es carrega després de `css/styles.css` i el substitueix visualment). No conté lògica.

## Sistema
- **Tokens** (`:root`): superfícies `--bg/--surface…--surface-4`, text `--text/--text-2/--muted/--faint`, identitat `--accent` (verd llima, només acció primària, estat actiu, progrés i rècords), estats `--danger/--warning/--info`, escala `--fs-*`, espaiat `--sp-*`, radis `--r-*`, elevacions `--e1…--e3`.
- **Components**: botons (`primary/secondary/ghost/danger/small/icon`), `.card`, `.chip`, `.seg`, camps, modals (full inferior en mòbil), menú contextual `.ctx-*`, gràfics (`lineChart`, `colChart`, `barRows` a `js/ui.js`), icones SVG (sprite a `index.html`).
- **Navegació**: barra inferior fixa ≤700 px; barra lateral d'icones 701–1100 px; barra lateral completa >1100 px. Totes les seccions i la sortida de sessió continuen accessibles (a mòbil, botó de sortida a la capçalera).
- **Moviment**: transicions curtes; esquelets de càrrega al panell i a les vistes; `prefers-reduced-motion` ho desactiva.

## Sessió en curs (`js/training.js`, només marcat)
Capçalera compacta (sortir amb confirmació, `n / N`, modalitat, objectiu, progrés segmentat, cronòmetre total) · tires de cronòmetres Descans/Exercici amb estat visual · "Última sessió" en una línia de xips · files de sèries amb `minmax(0,1fr)` (sense amplades fixes: cap overflow) · barra inferior fixa amb safe-area. Els ids i `data-*` que fa servir la lògica no han canviat.

## Validació feta
- `tools/run_tests.sh`: proves de lògica (127 OK).
- `tools/ui_check.sh <vista> [amplada alçada…]`: obre l'app amb Chrome headless i un Supabase fals (`tests/harness/`), desa captures a `$OUT` (per defecte `/tmp/ft-ui`) i informa d'overflow horitzontal i errors de JS. Vistes: `training` (`EXTRA="&ex=2"` per canviar d'exercici), `dashboard`, `view:calendar|routines|profile`, `day`, `routine-edit`, `progress:exercise|muscle|body|history`. Amplades provades: 320, 360, 390, 412, 768, 1024, 1280.
- `tests/harness/app.html` es genera a partir d'`index.html` (canviant només la càrrega de Supabase i afegint la sonda).

## Limitacions
- No s'ha provat en dispositius reals (teclat virtual, safe-areas d'iOS/Android, tacte): cal una passada manual. Checklist: obrir una sessió amb cada modalitat; escriure en un camp amb el teclat obert (la barra inferior no ha de tapar la sèrie); girar el mòbil; completar una sèrie i veure el descans; sortir i reprendre.
- Les dades de les captures són fictícies; no s'ha tocat Supabase ni cap migració.
