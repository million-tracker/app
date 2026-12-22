// Proof that two index.html do the same: compares the code trees of every script (whitespace, comments, quotes and
// number spelling do not count), every CSS rule and the rest of the page byte for byte.
// node tools/build/same.js old.html new.html
const fs = require('fs');
const acorn = require('acorn');
const postcss = require('postcss');
const [A, B] = process.argv.slice(2, 4).map(f => fs.readFileSync(f, 'utf8'));
const diffs = [];

function parts(h) {
  const re = /<(script|style)\b[^>]*>/g, out = [];
  let p = 0, m;
  while (((re.lastIndex = p), (m = re.exec(h)))) {
    const s = re.lastIndex, e = h.indexOf('</' + m[1] + '>', s);
    out.push(['html', h.slice(p, s)], [m[1], h.slice(s, e)]);
    p = e;
  }
  out.push(['html', h.slice(p)]);
  return out;
}
// const a=1,b=2  =  const a=1;const b=2
const body = l => l.flatMap(n => (n.type === 'VariableDeclaration' ? n.declarations.map(d => ({ ...n, declarations: [d] })) : n.type === 'EmptyStatement' ? [] : [n]));
function plain(n) {
  if (n.type === 'TemplateLiteral' && !n.expressions.length) return { type: 'Literal', value: n.quasis[0].value.cooked };
  if (n.type === 'TemplateElement') return { type: n.type, value: n.value.cooked };
  if (n.type === 'Literal') return n.regex ? { type: 'RegExp', value: n.regex.pattern + '/' + n.regex.flags } : { type: n.type, value: n.value };
  if (n.type === 'Property' && !n.computed) return { ...n, key: { type: 'Literal', value: String(n.key.type === 'Identifier' ? n.key.name : n.key.value) }, shorthand: false };
  return n;
}
// the printer's own spelling: () => { return x }  =  () => x ;  do x; while  =  do { x } while ;  a, (b, c)  =  a, b, c ;  a && (b && c)  =  a && b && c
const flat = l => l.flatMap(e => (e.type === 'SequenceExpression' ? flat(e.expressions) : [e]));
const chain = (n, op) => (n.type === 'LogicalExpression' && n.operator === op ? [...chain(n.left, op), ...chain(n.right, op)] : [n]);
function same(n) {
  if (n.type === 'ArrowFunctionExpression' && n.body.type === 'BlockStatement' && n.body.body.length === 1 && n.body.body[0].type === 'ReturnStatement' && n.body.body[0].argument)
    return { ...n, body: n.body.body[0].argument, expression: true };
  if (n.type === 'DoWhileStatement' && n.body.type === 'BlockStatement' && n.body.body.length === 1) return { ...n, body: n.body.body[0] };
  if (n.type === 'SequenceExpression') return { ...n, expressions: flat(n.expressions) };
  if (n.type === 'LogicalExpression') return { type: n.type, operator: n.operator, parts: chain(n, n.operator) };
  return n;
}
let nodes = 0;
function cmp(a, b, src, at) {
  if (diffs.length > 20) return;
  if (Array.isArray(a) && Array.isArray(b)) {
    if (a.some(x => x && /Statement|Declaration/.test(x.type))) (a = body(a)), (b = body(b));
    if (a.length !== b.length) return void diffs.push(`${at}: ${a.length} ≠ ${b.length} items`);
    return a.forEach((x, i) => cmp(x, b[i], src, at));
  }
  if (a && b && typeof a === 'object' && typeof b === 'object') {
    nodes++;
    const pos = a.start;
    if (a.type) (a = same(plain(a))), (b = same(plain(b)));
    const K = o => Object.keys(o).filter(k => !['start', 'end', 'raw', 'directive'].includes(k)).sort();
    const k = K(a);
    if (a.type !== b.type || k.join() !== K(b).join()) return void diffs.push(`${a.type} ≠ ${b.type}: ${src.slice(pos, pos + 90)}`);
    return k.forEach(x => cmp(a[x], b[x], src, src.slice(pos, pos + 60)));
  }
  if (!Object.is(a, b)) diffs.push(`${String(JSON.stringify(a)).slice(0, 90)} ≠ ${String(JSON.stringify(b)).slice(0, 90)}: ${at}`);
}
// outside quotes only spaces and the spelling of numbers and colours are evened out
const val = s => s.split(/("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|url\([^"')]*\))/s).map((x, i) =>
  i % 2 ? x.replace(/^'(.*)'$/s, '"$1"') : x.replace(/\/\*.*?\*\//gs, '').replace(/\s+/g, ' ').replace(/ ?([,>~!{}]) ?/g, '$1').replace(/\( /g, '(').replace(/ \)/g, ')').replace(/(^|[^\d.])0+\.(?=\d)/g, '$1.')).join('').trim();
function css(n) {
  if (n.type === 'comment') return [];
  if (n.type === 'decl') return [`${n.prop}:${val(n.value)}${n.important ? '!' : ''}`];
  const inner = (n.nodes || []).flatMap(css);
  if (n.type === 'root') return inner;
  return [`${n.type === 'rule' ? val(n.selector) : '@' + n.name + ' ' + val(n.params)}{`, ...inner, '}'];
}

const a = parts(A), b = parts(B);
if (a.length !== b.length) diffs.push(`${a.length} ≠ ${b.length} parts of the page`);
a.forEach(([k, s], i) => {
  const t = (b[i] || [])[1] || '';
  if (k === 'html') s === t || diffs.push('page text differs: ' + s.slice(0, 80));
  else if (k === 'script') cmp(acorn.parse(s, { ecmaVersion: 'latest' }), acorn.parse(t, { ecmaVersion: 'latest' }), s, 'script');
  else {
    const x = css(postcss.parse(s)), y = css(postcss.parse(t));
    x.length !== y.length && diffs.push(`css: ${x.length} ≠ ${y.length} lines`);
    x.forEach((l, j) => l === y[j] || diffs.length > 20 || diffs.push(`css: ${l.slice(0, 120)}  ≠  ${String(y[j]).slice(0, 120)}`));
    nodes += x.length;
  }
});
console.log(diffs.length ? 'DIFFERENT\n' + diffs.join('\n') : `SAME: ${nodes} nodes compared`);
process.exit(diffs.length ? 1 : 0);
