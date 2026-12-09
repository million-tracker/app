// «Аналізи» → «Що робити»: prints the steps of every LBK marker × status × every LBXT combination it can take part in × flags,
// the same way LbInfo builds them (LbCombos/LbFlags/LbDd are taken from index.html). Use it to look for repeated advice after editing
// LBK / LBXT / LbFlags (owner 09.12). Exit code 1 when one language drops a sentence that another keeps (texts must match in meaning).
// node tools/labs-advice.js [ru|uk|en] [marker]   (default uk, all markers)
const fs = require('fs'), path = require('path');
const src = fs.readFileSync(process.env.APP_HTML || path.join(__dirname, '..', 'index.html'), 'utf8');
const obj = name => { const i = src.indexOf('const ' + name + '={'); let j = src.indexOf('{', i), d = 0, k = j, q = null;
  for (; k < src.length; k++) { const c = src[k]; if (q) { if (c === '\\') { k++; continue } if (c === q) q = null; continue }
    if (c === '"' || c === "'" || c === '`') { q = c; continue } if (c === '{' || c === '[') d++; else if (c === '}' || c === ']') { d--; if (!d) break } }
  return eval('(' + src.slice(j, k + 1) + ')'); };
const fn = n => { const i = src.indexOf('function ' + n + '('); return eval('(' + src.slice(i, src.indexOf('\n', i)).replace('function ' + n, 'function') + ')'); };
const LBK = obj('LBK'), LBXT = obj('LBXT'), LBAU = obj('LBAU'), LbFlags = fn('LbFlags'), LbCombos = fn('LbCombos'), LbDd = fn('LbDd');
const LG = { ru: 0, uk: 1, en: 2 }[process.argv[2] || 'uk'] ?? 1, ONLY = process.argv[3];
// values that switch each flag on: [value, unit, upper limit, lower limit]
const FV = { hematocrit: [[55, '%', 50]], hba1c: [[6.8, '%', 6], [6, '%', 6.5], [6, '%', 5.7]], ferritin: [[20, 'ng/ml', 300], [40, 'ng/ml', 300], [20, 'ng/ml', 300, 30]],
  alt: [[250, 'u/l', 41]], amylase: [[400, 'u/l', 100]], ldl: [[5.2, 'mmol/l', 3.4], [3.3, 'mmol/l', 3.4]], glucose: [[7.5, 'mmol/l', 6.1], [5.8, 'mmol/l', 6.1], [6.3, 'mmol/l', 6.1]],
  crp: [[15, 'mg/l', 5], [4, 'mg/l', 5], [4, 'mg/l', 3]], triglycerides: [[12, 'mmol/l', 1.7]], psa_total: [[4.5, 'ng/ml', 6]] };
const parts = a => a.reduce((n, t) => n + String(t).split(/([.;!?])\s+/).filter((x, i) => i % 2 === 0 && x.trim()).length, 0);
function steps(b, st, D, f, L) { const LT = a => a ? a[L] : '', K = LBK[b], F = f ? LbFlags(f).sort((p, q) => q[0] - p[0]) : [];
  const C0 = LbCombos(D), C = C0.filter(c => (C0.by[c] || []).includes(b)), cv = z => C.some(c => ((LBXT[c][2] || {})[b] || '').includes(z)), s2 = [];
  st ? cv('s') || s2.push(LT(st === 1 ? K && K.hi : K && K.lo) || LT(LBAU.gen)) : s2.push(LT(LBAU.okm));
  F.forEach(x => s2.push(LT(x[1]))); C.forEach(c => s2.push(LT(LBXT[c][0]))); K && K.t && !cv('t') && s2.push(LT(K.t));
  const out = LbDd(s2); out.drop = parts(s2) - parts(out); out.C = C; return out; }
const keys = new Set(Object.keys(LBK)); Object.values(LBXT).forEach(c => c[1].forEach(k => keys.add(k)));
let bad = 0, n = 0; const seen = new Set();
for (const b of keys) { if (ONLY && b !== ONLY) continue;
  const rel = new Set(); Object.values(LBXT).forEach(c => c[1].includes(b) && c[1].forEach(k => k !== b && rel.add(k)));
  if (b === 'alt' || b === 'ast') rel.add('ferritin'); if (b === 'ferritin') rel.add('alt');
  const R = [...rel];
  for (const st of [1, -1, 0]) { const fv = (FV[b] || []).map(([v, un, hi, lo]) => ({ v, un, hi, lo, b, st: v > hi ? 1 : lo && v < lo ? -1 : 0 })).filter(x => x.st === st);
    for (let i = 0; i < 4 ** R.length; i++) { const D = { [b]: { st } }; let z = i; for (const r of R) { const s = z % 4; z = Math.floor(z / 4); if (s < 3) D[r] = { st: [1, -1, 0][s] }; }
      for (const f of [null, ...fv]) { const per = [0, 1, 2].map(L => steps(b, st, D, f, L)); n++;
        if (per[0].drop !== per[1].drop || per[0].drop !== per[2].drop) { bad++; console.error('DROP MISMATCH', b, st, per.map(p => p.drop).join('/')); }
        const key = b + st + per[LG].join('|'); if (seen.has(key)) continue; seen.add(key);
        console.log('### ' + b + ' ' + ['ok', 'high', 'low'][st === 1 ? 1 : st === -1 ? 2 : 0] + (per[LG].C.length ? ' + ' + per[LG].C.join(',') : '') + (f ? ' (value ' + f.v + ')' : ''));
        per[LG].forEach((t, i) => console.log('  ' + (i + 1) + '. ' + t)); } } } }
console.error(n + ' scenarios, ' + seen.size + ' distinct, language mismatches: ' + bad);
process.exit(bad ? 1 : 0);
