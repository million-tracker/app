// Formats src/: scripts by prettier, styles by css() below (prettier rewrites #D9B44A as #d9b44a, and theme colours are compared as text).
// src/biomech is not touched: it goes into the app byte for byte.   node tools/build/format.js [files]
const fs = require('fs');
const path = require('path');
const postcss = require('postcss');
const prettier = require('prettier');
const SRC = path.join(__dirname, '..', '..', 'src');
const files = process.argv.length > 2 ? process.argv.slice(2).map(f => path.resolve(f))
  : fs.readdirSync(SRC, { recursive: true }).map(f => path.join(SRC, f));
function css(code) {
  const root = postcss.parse(code);
  const tidy = (n, d) => {
    const pad = '\n' + '  '.repeat(d);
    n.raws.before = n === root.first ? '' : pad;
    if (n.type === 'decl') n.raws.between = ': ';
    if (n.nodes) {
      n.raws.between = ' ';
      n.raws.semicolon = true;
      n.raws.after = pad;
      n.nodes.forEach(x => tidy(x, d + 1));
    }
  };
  root.nodes.forEach(n => tidy(n, 0));
  root.raws.after = '\n';
  return root.toString();
}
(async () => {
  for (const p of files) {
    if (!/\.(js|css)$/.test(p) || path.relative(SRC, p).startsWith('biomech')) continue;
    const s = fs.readFileSync(p, 'utf8');
    const r = p.endsWith('.css') ? css(s) : await prettier.format(s, {
      filepath: p, printWidth: 140, quoteProps: 'preserve', arrowParens: 'avoid', embeddedLanguageFormatting: 'off',
    });
    if (r !== s) fs.writeFileSync(p, r), console.log('formatted', path.relative(process.cwd(), p));
  }
})();
