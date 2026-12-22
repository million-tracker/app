#!/usr/bin/env node
// Builds the autocorrect dictionaries of the Million keyboard: kbd/uk.txt, kbd/ru.txt, kbd/en.txt
// (one word per line, most frequent first; ~25 000 words each).
//
// Source (licence CC BY-SA 4.0): Hermit Dave, FrequencyWords, OpenSubtitles 2018 frequency lists
//   https://github.com/hermitdave/FrequencyWords  (content/2018/<lang>/<lang>_50k.txt)
// Download the three files first, then:
//   node tools/kbdict-build.js <dir with uk_50k.txt ru_50k.txt en_50k.txt>
//
// Rules:
// - only words of the language's letters (uk: а-я і ї є ґ ', ru: а-я ё, en: a-z '), count >= 3;
// - the Ukrainian subtitles contain a lot of Russian text («что» is word 8): a uk word is dropped when its
//   relative frequency in uk is < 0.6 of its relative frequency in ru (Russian-only words come out at ~0.4);
// - gym words used by the app itself (exercise names, hints in index.html) are added at the end, so
//   «лопаток», «присідання» are never "corrected" (en: only words already in the 50k list).
const fs = require('fs');
const path = require('path');
// - obscene words and slurs are never suggested (QA 11.12: «fu» offered «fucking», «ху» offered «хуй» — subtitles are full of them):
//   BAD below is applied to the source lists and to the app words; `node tools/kbdict-build.js --clean` filters kbd/*.txt in place.
const BAD = {
  ru: /^(на|по|от|ни|за|о|а)?ху[йеёяи]|^хуи$|хули$|пизд|^бля|^блят|блядь|выбляд|^[её]б(а|у|ну|ан|ёт|ет|ись|ло|ля|учий|е$)|ъеб|^[её]бан|(за|на|вы|по)[её]бан|^сук[аиуо]$|^сук(ин|ой|ины|ина)|^сучк|^сучар|^мудак|^мудил|шлюх|^педик|^пидор|^пидар|^пидр|^хер$|^хер[аунюи]$|^херн|^нахер|^похер|дерьм|говн|^жоп|(^|за|об|на|по)сран|^срат|насрат|^дроч|^мраз|ублюд|гр[её]бан|залуп|гандон|курв|^жид(ы|ов|ам|овка|яра)?$|^ебе$/,
  uk: /^(на|по|от|ни|за|о|а)?ху[йеєяиї]|^хуі$|пизд|^бля|^блят|блядь|^[єе]б(а|у|ну|ан|ать|ись|ло|ля)|ъеб|'єб|^сук[аиуо]$|^сук(ин|ою)|^сучк|^мудак|^мудил|шлюх|^педик|^підор|^підар|^пидор|^хер$|^херн|^нахер|^похер|лайн[оау]$|^срак|(^|за|об|на|по)сран|^срат|^дроч|^мраз|ублюд|гр[ьи]?обан|гр[её]бан|залуп|гандон|курв|^жид(и|ів|ам|івка|яра)?$/,
  en: /fuck|shit|^bitch|^cunt|asshole|arsehole|^whore|^slut|nigg|^fag(s|got|gots)?$|^dick(s|head|heads)?$|^cock(s|sucker)?$|^puss(y|ies)$|^twat|^wank|^bastard|^retard|dumbass|jackass|^bollocks$|^tits$|^titties$|^piss|^ass$|^asses$|^motherf/,
};
if (process.argv[2] === '--clean') {
  for (const l of ['uk', 'ru', 'en']) {
    const f = path.join(__dirname, '..', 'kbd', l + '.txt'), w = fs.readFileSync(f, 'utf8').split('\n').filter(Boolean), o = w.filter(x => !BAD[l].test(x));
    fs.writeFileSync(f, o.join('\n') + '\n'); console.log(l, w.length, '→', o.length, 'removed:', w.filter(x => BAD[l].test(x)).join(' '));
  }
  process.exit(0);
}
const src = process.argv[2] || '/tmp/kbsrc';
const root = path.join(__dirname, '..');
const N = 25000;
const RE = { uk: /^[а-щьюяієїґ']+$/, ru: /^[а-яё]+$/, en: /^[a-z']+$/ };
const ONE = { uk: 'вуійзаоя', ru: 'вксуоаия', en: 'ai' };
const load = l => {
  const m = new Map(); let tot = 0; const order = [];
  for (const line of fs.readFileSync(path.join(src, l + '_50k.txt'), 'utf8').split('\n')) {
    const [w0, c0] = line.trim().split(/\s+/); const c = +c0; if (!w0 || !c) continue;
    const w = w0.toLowerCase().replace(/[’ʼ`]/g, "'");
    tot += c; if (m.has(w)) { m.set(w, m.get(w) + c); continue; } m.set(w, c); order.push(w);
  }
  return { m, tot, order };
};
const D = { uk: load('uk'), ru: load('ru'), en: load('en') };
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8') + '`' + fs.readFileSync(path.join(root, 'biomech.txt'), 'utf8');
// app texts: split into string-like chunks; a chunk with uk-only letters is Ukrainian, with ru-only letters Russian
// (regex chunks with | ( \\ are skipped: they hold word stems, not words)
const appW = { uk: new Map(), ru: new Map(), en: new Map() };
for (const ch of html.split(/["`<>]|\\n/)) {
  if (/[|\\(?[]/.test(ch) || !/\s/.test(ch.trim())) continue;
  const ws = ch.match(/[A-Za-zА-ЯҐЄІЇа-яґєіїёЁ'’]+/g) || [];
  const cyr = ws.filter(w => /[а-яґєіїё]/i.test(w)).join(' ').toLowerCase();
  const lang = /[ієїґ]/.test(cyr) ? 'uk' : /[ыэъё]/.test(cyr) ? 'ru' : cyr ? null : 'en';
  for (const w0 of ws) {
    const w = w0.toLowerCase().replace(/’/g, "'").replace(/^'+|'+$/g, '');
    if (w.length < 3 || /[A-Z]/.test(w0.slice(1))) continue;
    const L = /[a-z]/.test(w) ? 'en' : lang; if (!L || L === 'en' && lang !== 'en' && !/[a-z]/.test(w)) continue;
    if (L !== 'en' && !/[а-яґєіїё]/.test(w)) continue;
    appW[L].set(w, (appW[L].get(w) || 0) + 1);
  }
}
fs.mkdirSync(path.join(root, 'kbd'), { recursive: true });
for (const l of ['uk', 'ru', 'en']) {
  const { m, tot, order } = D[l];
  const ok = w => RE[l].test(w) && !BAD[l].test(w) && !/^'|'$/.test(w) && (w.length > 1 || ONE[l].includes(w)) && m.get(w) >= 3;
  let out = order.filter(ok);
  if (l === 'uk') {
    const r = D.ru;
    out = out.filter(w => { const b = (r.m.get(w) || 0) / r.tot; return !b || (m.get(w) / tot) / b >= 0.6; });
  }
  out = out.slice(0, N);
  const have = new Set(out);
  const extra = [...appW[l].entries()].filter(([w]) => !have.has(w) && RE[l].test(w) && !BAD[l].test(w) && (l !== 'en' || m.has(w)))
    .sort((a, b) => b[1] - a[1]).map(x => x[0]);
  const all = out.slice(0, N - Math.min(extra.length, 4000)).concat(extra.slice(0, 4000));
  fs.writeFileSync(path.join(root, 'kbd', l + '.txt'), all.join('\n') + '\n');
  console.log(l, all.length, 'words,', extra.length, 'app words,', fs.statSync(path.join(root, 'kbd', l + '.txt')).size, 'bytes');
}
