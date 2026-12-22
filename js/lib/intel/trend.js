// Classificació de la tendència d'un exercici a partir de la millor sèrie de cada sessió.
// Mai es conclou res per una sola sessió dolenta: es comparen medianes de blocs de sessions.
export const TREND = {
  minSessions: 4, minSpanDays: 14,   // per dir qualsevol cosa
  block: 3,                          // sessions per bloc (últim i anterior)
  change: 0.02, drop: 0.05,          // millora / baixada mínimes entre blocs
  stallSessions: 6, stallDays: 35,   // sense cap marca nova
};
export const TREND_STATUS = { progression: 'Progressió', stable: 'Estabilitat', stagnation: 'Possible estancament', regression: 'Possible regressió', insufficient: 'Poques dades' };

const median = (a) => { const s = [...a].sort((x, y) => x - y), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
const days = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / 86400000);
const day = (d) => d.split('-').reverse().slice(0, 2).join('/');
const pct = (n) => `${n > 0 ? '+' : ''}${(n * 100).toLocaleString('ca-ES', { maximumFractionDigits: 1 })} %`;

/** @param sessions [{date, score, label?}] cronològiques · @returns {status, message, data} */
export function classifyTrend(sessions) {
  const n = sessions.length, span = n ? days(sessions[0].date, sessions.at(-1).date) : 0;
  if (n < TREND.minSessions || span < TREND.minSpanDays) {
    return { status: 'insufficient', message: `Calen almenys ${TREND.minSessions} sessions repartides en ${TREND.minSpanDays} dies (n'hi ha ${n} en ${span}).`, data: { n, span } };
  }
  let bestAt = 0;
  sessions.forEach((s, i) => { if (s.score > sessions[bestAt].score + 1e-9) bestAt = i; });
  const best = sessions[bestAt], sinceBest = n - 1 - bestAt, daysSinceBest = days(best.date, sessions.at(-1).date);
  const size = Math.min(TREND.block, Math.floor(n / 2));
  const recent = median(sessions.slice(-size).map((s) => s.score)), before = median(sessions.slice(-2 * size, -size).map((s) => s.score));
  const change = before ? (recent - before) / Math.abs(before) : 0;
  const data = { n, span, sinceBest, daysSinceBest, change, block: size, best: best.label ?? null, bestDate: best.date };
  const compare = `Mediana de les últimes ${size} sessions vs. les ${size} anteriors: ${pct(change)}.`;
  const mark = `Millor marca${best.label ? ` (${best.label})` : ''}: ${day(best.date)}, fa ${sinceBest} sessions.`;
  const out = (status, message) => ({ status, message, data });
  if (n >= 2 * TREND.block && change <= -TREND.drop && sinceBest >= TREND.block) return out('regression', `${compare} ${mark}`);
  if ((bestAt > 0 && sinceBest < 2) || change >= TREND.change) return out('progression', `${compare} ${mark}`);
  if (sinceBest >= TREND.stallSessions && daysSinceBest >= TREND.stallDays) return out('stagnation', `Cap marca nova en ${sinceBest} sessions (${daysSinceBest} dies). ${mark} ${compare}`);
  return out('stable', `Rendiment estable. ${compare} ${mark}`);
}
