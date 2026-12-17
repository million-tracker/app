// Loads fixtures/dirty-data.json as storage entries: {key: string}. tg = CloudStorage of the fake Telegram ("cs:" prefix), else "tb_" (plain browser / audit).
// "@d+N" → date N days from today (Kyiv), "@t+N" → time in ms N days from now, "@t+NS" → the same as a string, "RAW:…" → stored as is.
const F = require('./fixtures/dirty-data.json');
const day = n => new Date(Date.now() + 2 * 3600e3 + n * 864e5).toISOString().slice(0, 10);
const fill = j => j.replace(/"@t([+-]\d+)S"/g, (m, n) => '"' + (Date.now() + n * 864e5) + '"').replace(/"@t([+-]\d+)"/g, (m, n) => String(Date.now() + n * 864e5)).replace(/@d([+-]\d+)/g, (m, n) => day(+n));
function entries(tg = true) {
  const out = {};
  for (const k in F.cloud) {
    const v = F.cloud[k], key = fill(JSON.stringify(k)).slice(1, -1);
    out[(tg ? 'cs:' : 'tb_') + key] = typeof v === 'string' && v.startsWith('RAW:') ? v.slice(4) : typeof v === 'string' ? v : fill(JSON.stringify(v));
  }
  for (const k in F.local) out[k] = fill(JSON.stringify(F.local[k]));
  return out;
}
module.exports = { F, day, entries };
