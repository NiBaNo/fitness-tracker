// Exportació: CSV i ZIP (sense compressió, sense dependències) i dades per a l'informe.
import { interpretSet } from './tracking.js';

export function csvCell(v) {
  if (v === null || v === undefined) return '';
  const s = String(v);
  // Evita la injecció de fórmules en obrir el CSV a Excel/Sheets.
  const safe = /^[=+@]/.test(s) || (/^-/.test(s) && !/^-?\d/.test(s)) ? `'${s}` : s;
  return /[",\n\r;]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe;
}

export function toCSV(columns, rows) {
  const head = columns.join(',');
  const body = rows.map((r) => columns.map((c) => csvCell(r[c])).join(','));
  return '\ufeff' + [head, ...body].join('\r\n') + '\r\n';
}

// ---- ZIP "stored" ------------------------------------------------------------------
const CRC_TABLE = (() => { const t = []; for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
export function crc32(bytes) { let c = 0xffffffff; for (let i = 0; i < bytes.length; i++) c = CRC_TABLE[(c ^ bytes[i]) & 0xff] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; }

export function utf8(str) {
  if (typeof TextEncoder !== 'undefined') return new TextEncoder().encode(str);
  const out = []; // alternativa per a entorns sense TextEncoder (proves)
  for (const ch of str) {
    const cp = ch.codePointAt(0);
    if (cp < 0x80) out.push(cp);
    else if (cp < 0x800) out.push(0xc0 | (cp >> 6), 0x80 | (cp & 63));
    else if (cp < 0x10000) out.push(0xe0 | (cp >> 12), 0x80 | ((cp >> 6) & 63), 0x80 | (cp & 63));
    else out.push(0xf0 | (cp >> 18), 0x80 | ((cp >> 12) & 63), 0x80 | ((cp >> 6) & 63), 0x80 | (cp & 63));
  }
  return Uint8Array.from(out);
}

/** @param files [{name, content: string|Uint8Array}] @param date Date per a les marques de temps */
export function zipStore(files, date = new Date()) {
  const dosTime = (date.getHours() << 11) | (date.getMinutes() << 5) | (date.getSeconds() >> 1);
  const dosDate = ((date.getFullYear() - 1980) << 9) | ((date.getMonth() + 1) << 5) | date.getDate();
  const chunks = [], central = [];
  let offset = 0;
  const u16 = (v) => [v & 255, (v >> 8) & 255], u32 = (v) => [v & 255, (v >> 8) & 255, (v >> 16) & 255, (v >>> 24) & 255];
  for (const f of files) {
    const name = utf8(f.name), data = typeof f.content === 'string' ? utf8(f.content) : f.content, crc = crc32(data);
    const common = [...u16(20), ...u16(0x0800), ...u16(0), ...u16(dosTime), ...u16(dosDate), ...u32(crc), ...u32(data.length), ...u32(data.length), ...u16(name.length), ...u16(0)];
    chunks.push(Uint8Array.from([0x50, 0x4b, 3, 4, ...common]), name, data);
    central.push(Uint8Array.from([0x50, 0x4b, 1, 2, ...u16(20), ...common.slice(0, 26).slice(0), ...u16(0), ...u16(0), ...u16(0), ...u32(0), ...u32(offset)]), name);
    offset += 30 + name.length + data.length;
  }
  const centralSize = central.reduce((a, c) => a + c.length, 0);
  const end = Uint8Array.from([0x50, 0x4b, 5, 6, 0, 0, 0, 0, ...u16(files.length), ...u16(files.length), ...u32(centralSize), ...u32(offset), 0, 0]);
  const all = [...chunks, ...central, end], out = new Uint8Array(all.reduce((a, c) => a + c.length, 0));
  let p = 0; for (const c of all) { out.set(c, p); p += c.length; }
  return out;
}

// ---- Dades per exportar --------------------------------------------------------------------
export function buildExportFiles({ sessions, sets, exercises, routines, measurements, scheduled }, now = new Date()) {
  const exById = Object.fromEntries(exercises.map((e) => [e.id, e]));
  const routineName = Object.fromEntries(routines.map((r) => [r.id, r.name]));
  const sessById = Object.fromEntries(sessions.map((s) => [s.id, s]));
  const sName = (s) => s.routine_name_snapshot || routineName[s.routine_id] || '';

  const sessionRows = sessions.map((s) => ({ id: s.id, data: s.workout_date, rutina: sName(s), inici: s.started_at, final: s.completed_at, durada_s: s.duration_seconds, notes: s.notes }));
  const setRows = sets.map((x) => {
    const ex = exById[x.exercise_id] ?? {}, r = interpretSet(x, ex), s = sessById[x.session_id] ?? {};
    return { sessio_id: x.session_id, data: s.workout_date, rutina: s ? sName(s) : '', exercici: ex.name, tipus: r.type, num_serie: x.set_number, tipus_serie: x.set_kind ?? '',
      pes_original: x.weight, reps_original: x.reps, durada_original_s: x.duration_seconds, llast_kg: x.added_weight_kg, assistencia_kg: x.assistance_kg, descans_s: x.rest_seconds,
      fiabilitat: x.tracking_type_snapshot ? 'ok (2.0)' : r.level, interpretat_reps: r.reps, interpretat_segons: r.seconds, interpretat_kg: r.loadKg, nota_interpretacio: r.note };
  });
  const files = [
    ['sessions.csv', ['id', 'data', 'rutina', 'inici', 'final', 'durada_s', 'notes'], sessionRows],
    ['series.csv', Object.keys(setRows[0] ?? { sessio_id: 1 }), setRows],
    ['exercicis.csv', ['id', 'name', 'tracking_type', 'muscle_group', 'muscles_secondary', 'category', 'equipment', 'is_system', 'archived_at'], exercises.map((e) => ({ ...e, muscles_secondary: (e.muscles_secondary ?? []).join('|') }))],
    ['pes_corporal.csv', ['measurement_date', 'weight_kg', 'waist_cm', 'notes'], measurements],
    ['programacions.csv', ['id', 'workout_date', 'status', 'routine_id', 'recurrence_id', 'notes'], scheduled],
  ];
  const out = files.map(([name, cols, rows]) => ({ name, content: toCSV(cols, rows) }));
  out.push({ name: 'LLEGEIX-ME.txt', content: `Exportació de Fitness Tracker (${now.toISOString().slice(0, 10)}).\r\n` +
    'Les columnes *_original són les dades tal com es van registrar. Les columnes interpretat_* són la lectura segons el tipus d\'exercici;\r\n' +
    'fiabilitat: ok / reps_only (pes antic descartat) / ambiguous / empty. Cap valor original s\'ha modificat.\r\n' });
  return out;
}
