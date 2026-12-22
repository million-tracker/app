// Builds index.html and biomech.txt (biomechanics + 3D, loaded after the start) from src/.   node tools/build/build.js [--stamp | --check] [--out file]
//   --stamp  first sets the version stamp to the current Kyiv time (src/app/home/footer.js and CLAUDE.md)
//   --check  writes nothing; exit code 1 when index.html differs from what src/ gives (GitHub Actions runs it on every PR)
// Only whitespace and comments are removed: no names are changed, no code is reordered or dropped, so what is in src/ is what runs.
// Placeholders:
//   src/page.html            {{file}}                     a style or a script, minified
//   src/app/main.js          /* @include app/x.js * /      the files of the app in the order they run (one common scope)
//   any .js                  __FILE__("biomech/page.html", "biomech.txt")   the page goes to its own file next to index.html, here stays its address with ?v=<hash of the content>
//   src/biomech/page.html…   {{raw:file}} / {{json:file}} the file as is / as a "string" inside a script
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const acorn = require('acorn');
const postcss = require('postcss');
const terser = require('terser');

const ROOT = path.join(__dirname, '..', '..');
const SRC = path.join(ROOT, 'src');
const used = new Set();
const extra = {}; // files next to index.html: name → content
const die = m => {
  console.error('build: ' + m);
  process.exit(1);
};

function read(f) {
  const p = path.join(SRC, f);
  if (!fs.existsSync(p)) die('no file src/' + f);
  if (used.has(f)) die('src/' + f + ' is used twice');
  used.add(f);
  return fs.readFileSync(p, 'utf8');
}

// biomechanics page: a separate document in an iframe, goes into its own file, byte for byte
function text(f) {
  return read(f).replace(/\{\{(raw|json):([\w./-]+)\}\}/g, (_, how, x) => {
    const s = text(x);
    return how === 'raw' ? s : JSON.stringify(s).replace(/<\/script/g, '<\\/script');
  });
}

// compress and mangle are off on purpose: the same code, only without spaces and comments
async function js(code, name) {
  try {
    return (await terser.minify(code, { parse: { bare_returns: true }, compress: false, mangle: false, format: { comments: /^!/ } })).code;
  } catch (e) {
    die('src/' + name + (e.line ? ':' + e.line + ' ' + e.message + '\n    ' + (code.split('\n')[e.line - 1] || '').trim().slice(0, 160) : ' ' + e.message));
  }
}
function css(code, name) {
  // spaces outside quotes; "a > b" stays valid, spaces inside calc() are kept
  const sp = s => s.split(/("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*')/s).map((x, i) => (i % 2 ? x : x.replace(/\/\*.*?\*\//gs, '').replace(/\s+/g, ' ').replace(/, /g, ','))).join('').trim();
  let root;
  try {
    root = postcss.parse(code);
  } catch (e) {
    die('src/' + name + ':' + e.line + ' ' + e.reason);
  }
  const one = n => {
    if (n.type === 'comment') return '';
    if (n.type === 'decl') return n.prop + ':' + sp(n.value) + (n.important ? '!important' : '');
    const inner = n.nodes && n.nodes.map(one).filter(Boolean).reduce((s, x) => s + (s && !s.endsWith('}') ? ';' : '') + x, '');
    if (n.type === 'root') return inner;
    if (n.type === 'rule') return sp(n.selector) + '{' + inner + '}';
    return '@' + n.name + (n.params ? ' ' + sp(n.params) : '') + (n.nodes ? '{' + inner + '}' : ';');
  };
  return one(root);
}
// a file of the app: one top-level statement = one line of index.html (short diffs, exact line in error reports)
async function part(f, tops) {
  const code = read(f);
  let ast;
  try {
    ast = acorn.parse(code, { ecmaVersion: 'latest', locations: true, allowReturnOutsideFunction: true });
  } catch (e) {
    die('src/' + f + ':' + (e.loc ? e.loc.line : '?') + ' ' + e.message);
  }
  const out = [];
  for (const n of ast.body) {
    if (n.type === 'EmptyStatement') continue;
    // a second function with the same name silently replaces the first one, a second const / let stops the whole app
    const ids = n.id ? [n.id] : n.type === 'VariableDeclaration' ? n.declarations.map(d => d.id) : [];
    for (const { name } of ids) {
      if (!name) continue; // destructuring: caught by the check of the whole script
      const at = 'src/' + f + ':' + n.loc.start.line;
      if (tops.has(name)) die(name + ' is declared twice: ' + tops.get(name) + ' and ' + at);
      tops.set(name, at);
    }
    const s = await js(code.slice(n.start, n.end), f);
    out.push(/[;}]$/.test(s) ? s : s + ';');
  }
  return out.join('\n');
}

async function script(f) {
  const files = [], texts = [], tops = new Map();
  let code = read(f).replace(/^ *\/\* @include (\S+) \*\/$/gm, (_, x) => '__INC_' + (files.push(x) - 1) + '__;');
  code = await js(code, f);
  for (let i = 0; i < files.length; i++) {
    // the splash has its own scope
    const s = await part(files[i], files[i].endsWith('/splash.js') ? new Map() : tops);
    code = code.replace(new RegExp('\\n?__INC_' + i + '__;?'), () => '\n' + s + '\n');
  }
  try {
    acorn.parse(code, { ecmaVersion: 'latest' });
  } catch (e) {
    die('src/' + f + ' with its files: ' + e.message);
  }
  return code.replace(/__FILE__\("([\w./-]+)","([\w-]+\.txt)"\)/g, (_, x, out) => {
    extra[out] = text(x);
    return JSON.stringify(out + '?v=' + crypto.createHash('sha256').update(extra[out]).digest('hex').slice(0, 10));
  });
}

async function build() {
  const page = read('page.html').split(/\{\{([\w./-]+)\}\}/);
  for (let i = 1; i < page.length; i += 2) {
    const f = page[i], isCss = f.endsWith('.css');
    page[i] = isCss ? css(read(f), f) : await script(f);
    if ((isCss ? /<\/style/i : /<\/script/i).test(page[i])) die('src/' + f + ' has a closing tag inside: write <\\/script>');
  }
  const html = page.join('');
  const stamp = html.match(/const Hi="[^"]*"/g) || [];
  if (stamp.length !== 1) die('version stamp const Hi="…" found ' + stamp.length + ' times');
  for (const f of fs.readdirSync(SRC, { recursive: true, withFileTypes: true })) {
    const p = path.relative(SRC, path.join(f.parentPath, f.name));
    if (f.isFile() && !used.has(p)) die('src/' + p + ' is not used: add it to src/app/main.js (or delete it)');
  }
  return html;
}

(async () => {
  const arg = process.argv.slice(2);
  if (arg.includes('--stamp')) {
    const d = Object.fromEntries(new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Europe/Kyiv', day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
    }).formatToParts(new Date()).map(x => [x.type, x.value]));
    for (const f of ['src/app/home/footer.js', 'CLAUDE.md']) {
      const p = path.join(ROOT, f), old = fs.readFileSync(p, 'utf8');
      if (!/const Hi ?= ?"[^"]*"/.test(old)) die('no version stamp in ' + f);
      fs.writeFileSync(p, old.replace(/(const Hi ?= ?")[^"]*"/, `$1${d.day}.${d.month} · ${d.hour}:${d.minute}"`));
    }
  }
  const html = await build();
  const out = arg.includes('--out') ? arg[arg.indexOf('--out') + 1] : path.join(ROOT, 'index.html');
  const files = Object.entries(extra).map(([f, s]) => [path.join(path.dirname(out), f), s]);
  if (arg.includes('--check')) {
    for (const [f, s] of [[out, html], ...files])
      if (!fs.existsSync(f) || fs.readFileSync(f, 'utf8') !== s) die(path.basename(f) + ' does not match src/. Edit src/, run "node tools/build/build.js" and commit both.');
    console.log('index.html and ' + Object.keys(extra).join(', ') + ' match src/');
  } else {
    fs.writeFileSync(out, html);
    for (const [f, s] of files) {
      fs.writeFileSync(f, s);
      console.log(path.relative(process.cwd(), f) + ': ' + Buffer.byteLength(s) + ' bytes');
    }
    console.log(path.relative(process.cwd(), out) + ': ' + Buffer.byteLength(html) + ' bytes, ' + html.match(/const Hi="([^"]*)"/)[1]);
  }
})();
