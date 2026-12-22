// Catàleg d'exercicis: metadades compartides per la migració, les animacions i el generador.
// La classificació que fa servir l'app és sempre la de la base de dades; això només l'alimenta i la completa.
// Format: nom|tipus|principal|secundaris|material|animació   (l'ordre dins de cada grup és de més a menys bàsic)
export const EQUIPMENT = { D: 'Mancuernas', B: 'Barra', M: 'Máquina', P: 'Polea', C: 'Peso corporal', E: 'Banda elástica', BD: 'Barra de dominadas', K: 'Kettlebell' };
const T = { x: 'external', b: 'bodyweight', a: 'bodyweight_added', s: 'assisted', t: 'timed' };

const RAW = `
Press de banca con barra|x|chest|triceps,shoulders|B|bench
Press de pecho con mancuernas|x|chest|triceps,shoulders|D|bench
Press de pecho en máquina|x|chest|triceps,shoulders|M|seatedPress
Press inclinado con mancuernas|x|chest|shoulders,triceps|D|inclinePress
Press inclinado con barra|x|chest|shoulders,triceps|B|inclinePress
Press declinado con barra|x|chest|triceps|B|bench
Press de pecho en multipower|x|chest|triceps,shoulders|M|bench
Flexiones|b|chest|triceps,shoulders|C|pushUp
Flexiones inclinadas|b|chest|triceps|C|inclinePushUp
Flexiones declinadas|b|chest|shoulders,triceps|C|declinePushUp
Flexiones abiertas|b|chest|shoulders|C|pushUp
Flexiones con pausa|b|chest|triceps,shoulders|C|pushUp
Fondos en paralelas|b|chest|triceps,shoulders|C|dip
Aperturas con mancuernas|x|chest|shoulders|D|fly
Aperturas inclinadas con mancuernas|x|chest|shoulders|D|fly
Contractora de pecho|x|chest|shoulders|M|fly
Cruce de poleas|x|chest|shoulders|P|cableFly
Press de pecho con banda|x|chest|triceps|E|seatedPress

Dominadas pronas|b|back|biceps|BD|pullUp
Dominadas supinas|b|back|biceps|BD|pullUp
Dominadas agarre neutro|b|back|biceps|BD|pullUp
Dominadas lastradas|a|back|biceps|BD|pullUp
Dominadas asistidas en máquina|s|back|biceps|M|pullUp
Dominadas negativas|b|back|biceps|BD|pullUp
Dominadas isométricas|t|back|biceps|BD|chinHold
Dead hang|t|back|forearms|BD|deadHang
Jalón al pecho|x|back|biceps|P|pulldown
Jalón agarre cerrado|x|back|biceps|P|pulldown
Remo con barra|x|back|biceps,shoulders|B|row
Remo con mancuerna|x|back|biceps|D|oneArmRow
Remo con dos mancuernas|x|back|biceps|D|row
Remo sentado en polea|x|back|biceps|P|seatedRow
Remo en máquina|x|back|biceps|M|seatedRow
Remo en barra T|x|back|biceps|B|row
Remo invertido|b|back|biceps|C|invertedRow
Remo con banda|x|back|biceps|E|seatedRow
Pullover con mancuerna|x|back|chest|D|pullover
Pullover en polea alta|x|back||P|straightArmPulldown
Hiperextensiones|b|back|glutes,hamstrings|C|backExtension
Encogimientos con mancuernas|x|back|forearms|D|shrug
Encogimientos con barra|x|back|forearms|B|shrug

Press militar con mancuernas|x|shoulders|triceps|D|overheadPress
Press militar con barra|x|shoulders|triceps|B|overheadPress
Press de hombros en máquina|x|shoulders|triceps|M|overheadPress
Press Arnold|x|shoulders|triceps|D|overheadPress
Flexiones pica|b|shoulders|triceps|C|pikePushUp
Elevaciones laterales|x|shoulders||D|lateralRaise
Elevaciones laterales en polea|x|shoulders||P|lateralRaise
Elevaciones laterales con banda|x|shoulders||E|lateralRaise
Elevaciones frontales|x|shoulders||D|frontRaise
Pájaros con mancuernas|x|shoulders|back|D|rearFly
Pájaros en máquina|x|shoulders|back|M|rearFly
Face pull|x|shoulders|back|P|facePull
Remo al mentón|x|shoulders|back,biceps|B|uprightRow
Frog stand|t|shoulders|abs,forearms|C|frogStand

Curl de bíceps con mancuernas|x|biceps||D|curl
Curl con barra|x|biceps|forearms|B|curl
Curl con barra Z|x|biceps|forearms|B|curl
Curl martillo|x|biceps|forearms|D|curl
Curl inclinado con mancuernas|x|biceps||D|inclineCurl
Curl concentrado|x|biceps||D|concentrationCurl
Curl en banco Scott|x|biceps||B|preacherCurl
Curl en polea baja|x|biceps||P|curl
Curl con banda|x|biceps||E|curl
Curl Zottman|x|biceps|forearms|D|curl

Extensión de tríceps en polea|x|triceps||P|pushdown
Extensión de tríceps con cuerda|x|triceps||P|pushdown
Extensión de tríceps sobre la cabeza|x|triceps||D|overheadExtension
Press francés con mancuernas|x|triceps||D|skullCrusher
Press francés con barra|x|triceps||B|skullCrusher
Press cerrado con barra|x|triceps|chest,shoulders|B|bench
Patada de tríceps|x|triceps||D|kickback
Extensión de tríceps con banda|x|triceps||E|pushdown
Flexiones diamante|b|triceps|chest|C|pushUp
Fondos en silla|b|triceps|chest,shoulders|C|benchDip
Fondos entre superficies|b|triceps|chest,shoulders|C|dip
Fondos en máquina|x|triceps|chest|M|dip

Curl de muñeca|x|forearms||D|wristCurl
Curl de muñeca inverso|x|forearms||D|wristCurl
Curl inverso con barra|x|forearms|biceps|B|curl
Paseo del granjero|t|forearms|back,abs|D|farmerWalk

Sentadilla con barra|x|quads|glutes,hamstrings|B|barSquat
Sentadilla frontal con barra|x|quads|glutes|B|squat
Sentadilla con mancuerna|x|quads|glutes|D|squat
Goblet squat|x|quads|glutes|D|squat
Sentadilla con peso corporal|b|quads|glutes|C|squat
Sentadilla en multipower|x|quads|glutes|M|barSquat
Sentadilla hack|x|quads|glutes|M|legPress
Prensa de piernas|x|quads|glutes|M|legPress
Sentadilla búlgara|x|quads|glutes|D|splitSquat
Zancadas|a|quads|glutes|C|lunge
Zancadas caminando|a|quads|glutes|D|lunge
Subidas al banco|a|quads|glutes|D|stepUp
Extensión de cuádriceps|x|quads||M|legExtension
Sentadilla isométrica en pared|t|quads|glutes|C|wallSit

Peso muerto con barra|x|hamstrings|glutes,back|B|hinge
Peso muerto rumano con barra|x|hamstrings|glutes,back|B|hinge
Peso muerto rumano con mancuernas|x|hamstrings|glutes|D|hinge
Peso muerto a una pierna|x|hamstrings|glutes|D|singleLegHinge
Curl femoral|x|hamstrings||M|legCurl
Curl femoral sentado|x|hamstrings||M|seatedLegCurl
Curl nórdico|b|hamstrings||C|nordicCurl
Buenos días con barra|x|hamstrings|glutes,back|B|goodMorning

Hip thrust|x|glutes|hamstrings|D|hipThrust
Hip thrust con barra|x|glutes|hamstrings|B|hipThrust
Puente de glúteos|b|glutes|hamstrings|C|bridge
Zancadas hacia atrás|a|glutes|quads|C|reverseLunge
Zancadas laterales|a|glutes|quads|C|lateralLunge
Patada de glúteo en polea|x|glutes|hamstrings|P|gluteKickback
Abducción de cadera en máquina|x|glutes||M|hipAbduction
Abducción de cadera con banda|b|glutes||E|hipAbduction
Swing con kettlebell|x|glutes|hamstrings,back|K|kbSwing
Peso muerto sumo|x|glutes|hamstrings,quads,back|B|hinge

Elevación de gemelos|a|calves||C|calfRaise
Elevación de gemelos en máquina|x|calves||M|calfRaise
Elevación de gemelos sentado|x|calves||M|seatedCalfRaise
Elevación de gemelos a una pierna|a|calves||D|calfRaise

Crunch abdominal|b|abs||C|crunch
Crunch inverso|b|abs||C|reverseCrunch
Crunch en polea|x|abs||P|cableCrunch
Elevaciones de piernas|b|abs||C|legRaise
Elevaciones de piernas colgado|b|abs|forearms|BD|hangingLegRaise
Plancha|t|abs|shoulders|C|plank
Plancha lateral|t|abs|shoulders|C|sidePlank
Dead bug|b|abs||C|deadBug
Bird dog|b|abs|glutes|C|birdDog
Mountain climbers|b|abs|shoulders|C|mountainClimber
Russian twist|b|abs||C|russianTwist
Press Pallof|x|abs|shoulders|P|pallof
Rueda abdominal|b|abs|back,shoulders|C|abWheel
`;

export const CATALOG = RAW.split('\n').filter((l) => l.includes('|')).map((l) => {
  const [name, t, muscle_group, sec, eq, anim] = l.split('|');
  return { name, tracking_type: T[t], muscle_group, muscles_secondary: sec ? sec.split(',') : [], equipment: EQUIPMENT[eq], anim };
});

export const normName = (s) => String(s ?? '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, ' ').trim();
const byName = new Map(CATALOG.map((c, i) => [normName(c.name), { ...c, rank: i }]));
export const catalogEntry = (ex) => byName.get(normName(ex?.name)) ?? null;

/** Material normalitzat d'un exercici (propi o del sistema). */
export function equipmentOf(ex) {
  const s = normName(ex?.equipment);
  const known = Object.values(EQUIPMENT).find((e) => normName(e) === s);
  if (known) return known;
  if (/mancuern|manuell/.test(s)) return EQUIPMENT.D;
  if (/dominad/.test(s)) return EQUIPMENT.BD;
  if (/polea|politja|cable/.test(s)) return EQUIPMENT.P;
  if (/maquin/.test(s)) return EQUIPMENT.M;
  if (/banda|goma|elastic/.test(s)) return EQUIPMENT.E;
  if (/barra/.test(s)) return EQUIPMENT.B;
  return catalogEntry(ex)?.equipment ?? EQUIPMENT.C;
}
