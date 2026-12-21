// Calendari: programacions (concretes i recurrents) i sessions completades són entitats separades.
// Funcions pures: retornen dades o operacions a executar, mai toquen la base de dades.

const pad = (n) => String(n).padStart(2, '0');
export const isoDate = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const parseISO = (s) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d, 12); };
export const isoWeekday = (s) => { const d = parseISO(s).getDay(); return d === 0 ? 7 : d; };
export const addDays = (s, n) => { const d = parseISO(s); d.setDate(d.getDate() + n); return isoDate(d); };

export function recurrenceMatches(rec, date) {
  if (!rec || date < rec.start_date || (rec.end_date && date > rec.end_date)) return false;
  return (Array.isArray(rec.weekdays) ? rec.weekdays.map(Number) : []).includes(isoWeekday(date));
}

/**
 * Entrades programades d'un dia (poden ser diverses). Una ocurrència recurrent es "materialitza"
 * amb una fila concreta (data + recurrence_id); aquesta substitueix la virtual, també si està cancel·lada.
 */
export function entriesForDate(date, scheduled, recurrences) {
  const concrete = scheduled.filter((s) => s.workout_date === date);
  const out = concrete.filter((s) => s.status !== 'cancelled')
    .map((s) => ({ ...s, key: s.id, virtual: false }))
    .sort((a, b) => String(a.start_time ?? '99').localeCompare(String(b.start_time ?? '99')));
  for (const rec of recurrences) {
    if (!recurrenceMatches(rec, date)) continue;
    if (concrete.some((s) => s.recurrence_id === rec.id)) continue;
    out.push({ id: null, key: `rec:${rec.id}:${date}`, virtual: true, recurrence_id: rec.id, routine_id: rec.routine_id,
      workout_date: date, status: 'scheduled', notes: rec.notes ?? null, start_time: rec.start_time ?? null });
  }
  return out;
}

export const sessionsForDate = (date, sessions) => sessions.filter((s) => s.workout_date === date);

/** Fila concreta a partir d'una entrada (per materialitzar una ocurrència virtual). */
const concreteRow = (uid, e, over = {}) => ({
  user_id: uid, routine_id: e.routine_id, workout_date: e.workout_date, status: 'scheduled',
  notes: e.notes ?? null, recurrence_id: e.recurrence_id ?? null, is_exception: !!e.recurrence_id, start_time: e.start_time ?? null, ...over,
});

/** Operacions per cancel·lar una entrada. Una programació completada no es pot cancel·lar mai. */
export function cancelOps(uid, e) {
  if (e.status === 'completed') return { error: 'Una programació completada no es pot eliminar.' };
  if (e.virtual) return { ops: [{ op: 'insert', row: concreteRow(uid, e, { status: 'cancelled' }) }] };
  if (e.recurrence_id) return { ops: [{ op: 'update', id: e.id, patch: { status: 'cancelled', is_exception: true } }] };
  return { ops: [{ op: 'delete', id: e.id }] };
}

/** Operacions per moure una entrada a una altra data (i/o hora). La completada no es mou. */
export function moveOps(uid, e, newDate, newTime = e.start_time ?? null) {
  if (e.status === 'completed') return { error: 'Una programació completada no es pot moure.' };
  if (newDate === e.workout_date && newTime === (e.start_time ?? null)) return { ops: [] };
  if (e.virtual) {
    return { ops: [
      { op: 'insert', row: concreteRow(uid, e, { status: 'cancelled' }) }, // amaga l'ocurrència original
      { op: 'insert', row: concreteRow(uid, { ...e, recurrence_id: null }, { workout_date: newDate, start_time: newTime, is_exception: true }) },
    ] };
  }
  if (e.recurrence_id && newDate !== e.workout_date) {
    return { ops: [
      { op: 'update', id: e.id, patch: { status: 'cancelled', is_exception: true } },
      { op: 'insert', row: concreteRow(uid, { ...e, recurrence_id: null }, { workout_date: newDate, start_time: newTime, is_exception: true }) },
    ] };
  }
  return { ops: [{ op: 'update', id: e.id, patch: { workout_date: newDate, start_time: newTime } }] };
}

/** Canvia la rutina/notes/hora d'una sola entrada (excepció si és recurrent). */
export function editOps(uid, e, patch) {
  if (e.status === 'completed') return { error: 'Una programació completada no es pot editar.' };
  if (e.virtual) return { ops: [{ op: 'insert', row: concreteRow(uid, e, { ...patch, is_exception: true }) }] };
  return { ops: [{ op: 'update', id: e.id, patch: { ...patch, ...(e.recurrence_id ? { is_exception: true } : {}) } }] };
}

/** Acaba una recurrència a partir d'una data: les ocurrències anteriors (i les completades) no es toquen. */
export const endRecurrencePatch = (fromDate) => ({ end_date: addDays(fromDate, -1) });

/** Ratxa: dies consecutius planificats (amb alguna entrada) on s'ha fet alguna sessió. Els dies lliures no la trenquen. */
export function streak(today, scheduled, recurrences, sessions, maxDays = 730) {
  const done = new Set(sessions.map((s) => s.workout_date));
  let n = 0, cur = today;
  for (let i = 0; i < maxDays; i++, cur = addDays(cur, -1)) {
    const planned = entriesForDate(cur, scheduled, recurrences).length > 0 || scheduled.some((s) => s.workout_date === cur && s.status === 'completed');
    if (!planned) continue;
    if (done.has(cur)) n++; else if (cur !== today) break;
  }
  return n;
}
