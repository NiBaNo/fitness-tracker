// Cronòmetres basats en marques de temps (no en setInterval acumulatiu):
// segueixen sent correctes si la pestanya queda en segon pla o el mòbil es bloqueja.

export class Stopwatch {
  constructor(now = () => Date.now()) { this.now = now; this.reset(); }
  reset() { this.accMs = 0; this.startedAt = null; return this; }
  get running() { return this.startedAt !== null; }
  start() { if (!this.running) this.startedAt = this.now(); return this; }
  pause() { if (this.running) { this.accMs += this.now() - this.startedAt; this.startedAt = null; } return this; }
  resume() { return this.start(); }
  get elapsedMs() { return this.accMs + (this.running ? this.now() - this.startedAt : 0); }
  get seconds() { return Math.floor(this.elapsedMs / 1000); }
  /** Atura i retorna els segons registrats (per desar automàticament a la sèrie). */
  stop() { this.pause(); const s = Math.round(this.accMs / 1000); return s; }
  /** Atura el cronòmetre com si s'hagués aturat a l'instant `t` (per ignorar el temps que l'app ha estat tancada). */
  freezeAt(t) { if (this.running) { this.accMs += Math.max(0, t - this.startedAt); this.startedAt = null; } return this; }
  snapshot() { return { accMs: this.accMs, startedAt: this.startedAt }; }
  restore(s) { this.accMs = s?.accMs ?? 0; this.startedAt = s?.startedAt ?? null; return this; }
}

/** Tres temporitzadors independents: total de la sessió, descans i exercici. */
export class SessionTimers {
  constructor(now) { this.total = new Stopwatch(now); this.rest = new Stopwatch(now); this.exercise = new Stopwatch(now); }
  freezeAt(t) { this.total.freezeAt(t); this.rest.freezeAt(t); this.exercise.freezeAt(t); return this; }
  snapshot() { return { total: this.total.snapshot(), rest: this.rest.snapshot(), exercise: this.exercise.snapshot() }; }
  restore(s) { if (s) { this.total.restore(s.total); this.rest.restore(s.rest); this.exercise.restore(s.exercise); } return this; }
}

export function formatClock(totalSeconds) {
  const s = Math.max(0, Math.floor(totalSeconds));
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), r = s % 60;
  const mm = String(m).padStart(2, '0'), rr = String(r).padStart(2, '0');
  return h ? `${h}:${mm}:${rr}` : `${mm}:${rr}`;
}
