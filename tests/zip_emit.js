// Genera un ZIP d'exemple i el imprimeix en base64 perquè tools/verify_zip.py el validi amb un lector extern.
import { buildExportFiles, zipStore } from '../js/lib/export.js';
const files = buildExportFiles({
  sessions: [{ id: 's1', workout_date: '2026-12-01', routine_id: 'r1', duration_seconds: 3000 }],
  sets: [{ session_id: 's1', exercise_id: 'e1', set_number: 1, weight: 72, reps: 5 }],
  exercises: [{ id: 'e1', name: 'Dominades, ñ à·l', tracking_type: 'bodyweight', muscles_secondary: ['biceps'] }],
  routines: [{ id: 'r1', name: 'Esquena' }], measurements: [], scheduled: [],
}, new Date('2026-12-21T10:00:00'));
const zip = zipStore(files, new Date('2026-12-21T10:00:00'));
let b = ''; for (const x of zip) b += String.fromCharCode(x);
print('ZIPB64:' + btoa(b));
