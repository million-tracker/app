// Shared test setup for Million (see README.md next to this file).
// Every "phone" is its own browser context (iPhone 13, own localStorage = own Telegram CloudStorage),
// with a fake Telegram.WebApp and a small in-memory stand-in for the Worker API (only the endpoints
// the scenarios need: status, plan links, coach access). Nothing leaves the machine: every other host is aborted.
const base = require('@playwright/test');
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..', '..');
const APP = process.env.APP_HTML || path.join(ROOT, 'index.html');
const noTg = h => h.replace(/<script src="https:\/\/telegram.org\/js\/telegram-web-app.js"[^>]*><\/script>/, '');
const HTML = noTg(fs.readFileSync(APP, 'utf8'));
const ORIGIN = 'https://million-tracker.github.io';
const URL0 = ORIGIN + '/app/';

// ---- in-memory Worker (one per test, shared by all phones of the test) ----
function mockApi() {
  const kv = new Map();
  const log = [];
  let n = 0;
  const id = () => 'T' + String(++n).padStart(8, '0');
  const now = () => Math.floor(Date.now() / 1000);
  const api = { kv, log, updLog: [], pg: new Map(), pgLog: [], noInbox: false, noMenuInbox: false, noT0: false }; // noT0 = server before api 14.12 (share/get without t0) // noMenuInbox = server before api 12.12 (inbox only for s/x)
  const handle = (p, body, uid) => {
    // client booking (24.12): bk-mock.js as on the live server; api.bk = null → old server (404), api.bkOff = no D1 (503); requests in api.bkLog
    if (p.startsWith('/api/bk/')) {
      if (api.bk === undefined) api.bk = require('./bk-mock').make();
      if (!api.bk) return [404, { error: 'not found' }];
      if (api.bkOff) return [503, { error: 'off' }];
      const op = p.slice(8); (api.bkLog = api.bkLog || []).push({ uid, op, body: { ...body, initData: undefined } });
      return api.bk.call(op, body, uid, (JSON.parse(new URLSearchParams(body.initData || '').get('user') || '{}')).first_name || '', api.bkCo ? api.bkCo.has(uid) : false);
    }
    // username → account (like KV un:<username>, written by /api/status on the real server)
    try { const u = JSON.parse(new URLSearchParams(body.initData || '').get('user') || '{}'); if (u.username) kv.set('un:' + String(u.username).toLowerCase(), uid); } catch {}
    if (api.noInbox && p.startsWith('/api/inbox/')) return [404, { error: 'not found' }];
    // programs with a change journal (api 19.12, step 3): a small stand-in of /api/pg/* (D1 rules simplified: n per program; a row keeps the coach layer d/b/x with
    // its change numbers (v = last coach change, cdn / cbn = of the date / the sets, default v) and the client layer kd/kdn, kx/kxn, dn/dnn; what the client sees = the later change per field; stale by base; journal g.ev)
    // api.pgOff = D1 not bound (503 off), api.pgBusy = 503 busy, api.noPg = server before 19.12 (404); every request is in api.pgLog
    if (p.startsWith('/api/pg/')) {
      if (api.noPg) return [404, { error: 'not found' }];
      if (api.pgOff) return [503, { error: 'off' }];
      api.pgLog.push({ uid, p, body: JSON.parse(JSON.stringify({ ...body, initData: undefined })) });
      if (api.pgBusy) return [503, { error: 'busy' }];
      const W = /^[A-Za-z0-9_-]{1,24}$/, D = /^\d{4}-\d{2}-\d{2}$/, ok = b => b && Array.isArray(b.i) && b.i.length <= 20;
      if (p === '/api/pg/put') {
        const L = Array.isArray(body.w) ? body.w : []; if (!L.length || L.length > 60) return [400, { error: 'size' }];
        if (L.some(x => !W.test(String(x.w || '')) || !D.test(String(x.d || '')) || !ok(x.b))) return [400, { error: 'bad' }];
        const pid = ('P' + id() + 'xyz').slice(0, 12), ck = 'K' + id().slice(1);
        let to = 0; if (body.tok) { const sh = kv.get('sht:' + body.tok); if (sh && (kv.get('lk:' + uid) || []).includes(body.tok)) to = sh.uid; }
        if (!to && body.un) { const u = kv.get('un:' + String(body.un).toLowerCase()); if (u && u !== uid && kv.get('rel:' + uid + ':' + u)) to = u; }
        const w = new Map(L.map((x, i) => [x.w, { w: x.w, d: x.d, b: JSON.stringify(x.b), x: 0, v: 1, o: x.o ?? i }]));
        api.pg.set(pid, { id: pid, coach: uid, client: to || null, ci: body.ci || null, nm: body.nm, cn: body.c, ck, n: 1, cr: now(), at: now(), w, ev: [{ n: 1, w: null, by: 'c', op: 'new', d: {}, at: now() }], q: new Map() });
        if (body.cl && !api.pgNoCl) { const M = (api.pgCl = api.pgCl || {})[uid] || (api.pgCl[uid] = new Map()); (M.get(body.cl.ci) || {}).del || M.set(body.cl.ci, { ...body.cl }); }
        return { ok: true, id: pid, ck, n: 1, to: to ? 1 : 0, ...(body.cl && !api.pgNoCl ? { cl: 1 } : {}) };
      }
      const V = r => Math.max(r.v, r.kdn || 0, r.kxn || 0, r.dnn || 0);
      const eff = r => ({ d: (r.kdn || 0) > (r.cdn ?? r.v) ? r.kd : r.d, x: r.x ? 1 : r.kx && (r.kxn || 0) > r.v ? 1 : 0 });
      const out = r => { const e = eff(r); return { w: r.w, o: r.o, v: V(r), d: e.d, b: JSON.parse(r.b), x: e.x, c: { d: r.d, b: JSON.parse(r.b), x: r.x, n: [r.cdn ?? r.v, r.cbn ?? r.v, r.cxn || (r.x ? r.v : 0)] },
        ...(r.kdn || r.kxn || r.dnn ? { k: { d: r.kdn ? r.kd : null, b: null, x: r.kx || 0, dn: r.dn || null, n: [r.kdn || 0, 0, r.kxn || 0, r.dnn || 0] } } : {}) }; };
      const head = (g, me) => ({ id: g.id, me, nm: g.nm || '', c: g.cn || '', ci: g.ci, n: g.n, st: g.st === 0 ? 0 : 1, cr: g.cr || 0, at: g.at || 0, to: g.client ? 1 : 0, ...(me === 'c' ? { ck: g.ck } : {}) });
      const ev = (g, w, by, op, d, q) => { g.n++; g.at = now(); (g.ev = g.ev || []).push({ n: g.n, w, by, op, d: d || {}, at: now() }); q && (g.q = g.q || new Map()).set(q, g.n); return g.n; };
      api.pgEv = ev; api.pgOut = out; // tests change the server by hand («another phone of the coach»)
      // client cards of the coach (27.12): api.pgCl {uid: Map(ci → {ci, n, …, del})}, api.pgNoCl = server before 27.12
      const cards = c => {
        if (api.pgNoCl || !c || typeof c !== 'object') return {};
        const M = (api.pgCl = api.pgCl || {})[uid] || (api.pgCl[uid] = new Map());
        for (const x of c.s || []) (M.get(x.ci) || {}).del || M.set(x.ci, { ...x }); for (const i of c.d || []) M.set(i, { ci: i, del: 1 });
        const L = [...M.values()], lk = kv.get('lk:' + uid) || [];
        return { cl: L.filter(x => !x.del).map(({ t, ...x }) => (t && lk.includes(t) ? { ...x, t } : x)), clx: L.filter(x => x.del).map(x => x.ci) };
      };
      if (p === '/api/pg/list') { // newest first; ≤100 as the coach and ≤100 as the client, more = cut; api.pgOldList = server before 23.12: ≤100 together, no «more»
        const by = f => [...api.pg.values()].filter(f).sort((a, b) => (b.at || 0) - (a.at || 0)), h = g => head(g, g.coach === uid ? 'c' : 'k');
        if (api.pgOldList) return { list: by(g => g.coach === uid || g.client === uid).slice(0, 100).map(h) };
        const c = by(g => g.coach === uid), k = by(g => g.client === uid);
        // {ld: date}: api.pgNoLd = server before 27.12
        const ld = body.ld && !api.pgNoLd, W = c.flatMap(g => [...g.w.values()]), last = g => [...g.w.values()].filter(x => !x.x && !x.dn).map(x => eff(x).d).sort().pop() || '';
        const top = [...c.slice(0, 100), ...(ld ? c.slice(100).filter(g => last(g) >= body.ld) : [])];
        return { list: [...top, ...k.slice(0, 100)].map(g => (ld && g.coach === uid ? { ...h(g), ld: last(g) } : h(g))), ...(ld ? { dw: [...new Set(W.filter(x => x.x && W.some(y => y !== x && y.w === x.w)).map(x => x.w))] } : {}), ...cards(body.cl), more: { c: c.length > 100 ? 1 : 0, k: k.length > 100 ? 1 : 0 } };
      }
      const g = api.pg.get(String(body.id || '')); if (!g) return [400, { error: 'no program' }];
      const me = g.coach === uid ? 'c' : g.client === uid ? 'k' : '';
      if (p === '/api/pg/claim') {
        if (String(body.k || '') !== g.ck) return [403, { error: 'key' }];
        if (me === 'c') return [403, { error: 'own' }];
        if (me === 'k') return { ok: true, pg: head(g, 'k') };
        if (g.client) return [403, { error: 'taken' }];
        g.client = uid; ev(g, null, 'k', 'claim'); return { ok: true, pg: head(g, 'k') };
      }
      if (!me) return [403, { error: 'not yours' }];
      if (p === '/api/pg/get') {
        const since = Math.max(0, Math.floor(+body.since || 0));
        if (body.since !== undefined && since >= g.n) return { pg: head(g, me), same: 1 };
        return { pg: head(g, me), w: [...g.w.values()].map(out), ev: (g.ev || []).filter(e => e.n > since) };
      }
      if (p === '/api/pg/edit') {
        const ops = Array.isArray(body.ops) ? body.ops : []; if (!ops.length || ops.length > 30) return [400, { error: 'size' }];
        if (g.st === 0) return [400, { error: 'ended' }];
        const CO = ['add', 'set', 'del', 'meta'], CL = ['mv', 'kb', 'hide', 'show', 'done', 'undo'];
        const r = ops.map(op => {
          const w = String(op.w || ''), cur = g.w.get(w), q = op.q ? String(op.q) : '';
          if (q && g.q && g.q.has(q)) return { w, ok: 1, n: g.q.get(q), dup: 1 };
          if (!(me === 'c' ? CO : CL).includes(op.op)) return { w, err: 'role' };
          if (op.op === 'add') { if (cur) return { w, err: 'exists', cur: out(cur) }; if (!D.test(op.d) || !ok(op.b)) return { w, err: 'bad' }; const n = ev(g, w, 'c', 'add', { d: op.d }, q); g.w.set(w, { w, d: op.d, b: JSON.stringify(op.b), x: 0, v: n, o: op.o || 0 }); return { w, ok: 1, n }; }
          if (!cur) return { w, err: 'none' };
          const base = +op.base || 0, e = eff(cur);
          if (op.op === 'set') { // as pgApply in api worker.js: the date and the sets have their own change numbers
            const F = !!op.force, d = op.d, b = op.b === undefined ? undefined : JSON.stringify(op.b), c0 = cur.cdn ?? cur.v, c1 = cur.cbn ?? cur.v;
            const dc = d && (F || d !== cur.d), bc = b && (F || b !== cur.b), xc = !!cur.x;
            if (!dc && !bc && !xc) return { w, ok: 1, n: V(cur), same: 1 };
            if (!F && (dc && Math.max(c0, cur.kdn || 0) > base || bc && c1 > base || xc && cur.v > base)) return { w, err: 'stale', cur: out(cur) };
            const n = ev(g, w, 'c', 'set', { ...(dc ? { d, f: e.d } : {}), ...(bc ? { b: 1 } : {}) }, q);
            Object.assign(cur, { cdn: dc ? n : c0, cbn: bc ? n : c1, x: 0, v: n }, xc ? { cxn: n } : {}, dc ? { d } : {}, bc ? { b } : {}); return { w, ok: 1, n }; }
          if (op.op === 'del') { if (cur.x) return { w, ok: 1, n: V(cur), same: 1 }; if (base < cur.v) return { w, err: 'stale', cur: out(cur) }; const n = ev(g, w, 'c', 'del', { f: e.d }, q); cur.x = 1; cur.v = cur.cxn = n; return { w, ok: 1, n }; }
          if (op.op === 'done') { if (!W.test(String(op.r || ''))) return { w, err: 'bad' }; if (cur.dn === op.r) return { w, ok: 1, n: V(cur), same: 1 }; const n = ev(g, w, 'k', 'done', { r: op.r, d: e.d }, q); cur.dn = op.r; cur.dnn = n; return { w, ok: 1, n }; }
          if (cur.x) return { w, err: 'gone', cur: out(cur) };
          if (op.op === 'mv') { if (!D.test(String(op.d || ''))) return { w, err: 'bad' }; if (op.d === e.d) return { w, ok: 1, n: V(cur), same: 1 }; if (!op.force && base < Math.max(cur.v, cur.kdn || 0)) return { w, err: 'stale', cur: out(cur) }; const n = ev(g, w, 'k', 'mv', { d: op.d, f: e.d }, q); cur.kd = op.d; cur.kdn = n; return { w, ok: 1, n }; }
          if (op.op === 'hide' || op.op === 'show') { const x = op.op === 'hide' ? 1 : 0; if (e.x === x) return { w, ok: 1, n: V(cur), same: 1 }; if (!op.force && base < Math.max(cur.v, cur.kxn || 0)) return { w, err: 'stale', cur: out(cur) }; const n = ev(g, w, 'k', op.op, {}, q); cur.kx = x; cur.kxn = n; return { w, ok: 1, n }; }
          return { w, err: 'op' };
        });
        return { ok: true, n: g.n, r };
      }
      return [404, { error: 'not found' }];
    }
    switch (p) {
      case '/api/status':
        return { plan: 'coach', until: Math.floor(Date.now() / 1000) + 30 * 864e2, trial: true, lite: 0, coach: 0, td: 14, prices: { lite: 1, coach: 1 }, ct: true, cc: false, tipOff: false, remOff: false, sh: 0 };
      case '/api/mplan/put': { const i = id(); kv.set('mp:' + i, { by: uid, at: Math.floor(Date.now() / 1000), plan: body.plan }); return { id: i, at: Math.floor(Date.now() / 1000) }; }
      case '/api/mplan/upd': { const v = kv.get('mp:' + body.id); if (!v) return [404, { error: 'not found' }]; api.updLog.push(body.plan.w); return (api.updQ = (api.updQ || Promise.resolve()).then(async () => { api.mbLog = [...(api.mbLog || []), body.mb]; const R = api.oldUpd ? [body.plan.w, []] : await require('./pack-mock')(v.plan.w, body.plan.w, v.at, { mb: body.mb, bs: body.bs, sid: uid, auth: 0 }, v.mb = v.mb || {}); if (!R) return [409, { error: 'old app' }]; const [w, wk] = R; v.plan = { ...body.plan, w }; v.at++; return { ok: true, at: v.at, ...(wk.length ? { wk } : {}) }; })); } // api.oldUpd = server before 28.12
      case '/api/mplan/get': { const v = kv.get('mp:' + body.id); return v ? { plan: v.plan, at: v.at, cc: true, ...(api.noInbox || v.by !== uid ? {} : { own: 1 }) } : [404, { error: 'not found' }]; }
      // like the server: only plans with a newer version than the client's «since» come back (16.12: was always empty, so coach edits after sending were never tested)
      case '/api/mplan/many': { const r = {}, since = body.since && typeof body.since === 'object' ? body.since : {}; (body.ids || []).forEach(i => { const v = kv.get('mp:' + i); if (v && v.by !== uid) { v.got = v.got || now(); kv.set('rel:' + v.by + ':' + uid, 1); } if (v && v.plan && v.plan.k === 'w' && (v.at || 0) > (+since[i] || 0)) r[i] = { at: v.at || 0, plan: v.plan }; }); return { r, cc: true }; }
      case '/api/mplan/got': { const g = {}; (body.ids || []).forEach(i => { const v = kv.get('mp:' + i); if (v && v.by === uid && v.got) g[i] = v.got; }); return { g }; }
      // inbox (protocol: /tmp/cc-inbox-protocol.md): the coach puts a sent link into the client's inbox, the client's app takes it on open
      case '/api/inbox/put': {
        const id = String(body.id || ''); if (!new RegExp(api.noMenuInbox ? '^[sx][A-Za-z0-9]{6,16}$' : '^[sxm][A-Za-z0-9]{6,16}$').test(id)) return [400, { error: 'id' }];
        const v = kv.get('mp:' + id.slice(1)); if (!v || v.by !== uid) return [403, { error: 'not yours' }];
        let to = 0;
        if (body.tok) { const sh = kv.get('sht:' + body.tok); if (sh && (kv.get('lk:' + uid) || []).includes(body.tok)) to = sh.uid; }
        if (!to && body.un) { const u = kv.get('un:' + String(body.un).toLowerCase()); if (u && u !== uid && kv.get('rel:' + uid + ':' + u)) to = u; }
        if (!to) return { ok: true, to: 0 };
        const L = (kv.get('ib:' + to) || []).filter(x => x.id !== id); L.push({ id, by: uid, c: String(body.c || '').slice(0, 40), at: now() }); kv.set('ib:' + to, L.slice(-20));
        api.bot = api.bot || []; api.bot.push({ to, k: id[0] === 'm' ? 'menu' : 'plan', id });
        return { ok: true, to: 1 };
      }
      // menus (m…) only for {m:1} (api 12.12), with plan = the menu like the real server
      case '/api/inbox/get': return { list: (kv.get('ib:' + uid) || []).filter(x => x.id[0] !== 'm' || body.m).map(x => { const o = { id: x.id, c: x.c, at: x.at }; const v = x.id[0] === 'm' && kv.get('mp:' + x.id.slice(1)); if (v) o.plan = v.plan; return o; }) };
      case '/api/inbox/ack': {
        const ids = (body.ids || []).map(String), L = kv.get('ib:' + uid) || [];
        const md = new Set(); // like the server (api 15.12): one «delivered» message per coach and kind per ack
        L.filter(x => ids.includes(x.id)).forEach(x => { const v = kv.get('mp:' + x.id.slice(1)); if (v && !v.got) v.got = now(); kv.set('rel:' + x.by + ':' + uid, 1); const mk = x.by + (x.id[0] === 'm' ? 'm' : 'p'); if (md.has(mk)) return; md.add(mk); api.bot = api.bot || []; api.bot.push({ to: x.by, k: 'got', id: x.id }); });
        kv.set('ib:' + uid, L.filter(x => !ids.includes(x.id))); return { ok: true };
      }
      case '/api/share/link': { const L = kv.get('lk:' + uid) || []; if (body.del) kv.set('lk:' + uid, L.filter(x => x !== body.tok)); else if (!L.includes(body.tok)) kv.set('lk:' + uid, L.concat(body.tok)); return { ok: true }; }
      case '/api/mplan/mine': return { list: [...kv.entries()].filter(([k, v]) => k.startsWith('mp:') && v && v.by === uid && v.plan && v.plan.k === 'w').map(([k, v]) => ({ id: k.slice(3), at: v.at, plan: v.plan })).sort((a, b) => b.at - a.at) }; // like the server: the coach's sent workout links
      case '/api/share/put': { if (api.shOff && (body.au || body.ev)) return { off: 1 }; let t = kv.get('sht-of:' + uid); if (!t) { t = 'S' + id(); kv.set('sht-of:' + uid, t); } const t0 = (kv.get('sht:' + t) || {}).t0 || now(); kv.set('sht:' + t, { uid, at: now(), t0, snap: body.snap }); return body.ev ? { tok: t, evr: api.evr ?? 1 } : { tok: t }; }
      case '/api/share/get': { const v = kv.get('sht:' + body.tok); return v ? (api.noT0 ? { snap: v.snap, at: v.at } : { snap: v.snap, at: v.at, t0: v.t0 }) : [404, { error: 'not found' }]; }
      case '/api/err': { if (api.noErr) return [404, { error: 'not found' }]; api.err = api.err || []; api.err.push(...(body.e || []).map(x => ({ ...x, _uid: uid, _init: !!body.initData }))); return { ok: true, n: (body.e || []).length }; }
      case '/api/coach/list': return { list: [] };
      case '/api/avatars': return {};
      case '/api/foods/list': return { v: 1, same: true };
      default: return { ok: true };
    }
  };
  api.handle = handle;
  return api;
}

// ---- fake Telegram.WebApp, runs in the page before the app ----
function tgInit([u, ls]) {
  if (location.pathname === '/__blank') return;
  const sp = new URLSearchParams(location.search).get('tgsp') || '';
  if (!localStorage.getItem('__init')) { for (const k in ls) localStorage.setItem(k, ls[k]); localStorage.setItem('__init', '1'); }
  localStorage.setItem('tb_spl_day', new Date().toDateString()); // no splash
  const CS = {
    getItem(k, cb) { cb(null, localStorage.getItem('cs:' + k) || ''); },
    getItems(ks, cb) { const o = {}; ks.forEach(k => o[k] = localStorage.getItem('cs:' + k) || ''); cb(null, o); },
    setItem(k, v, cb) { localStorage.setItem('cs:' + k, v); cb && cb(null, true); },
    removeItem(k, cb) { localStorage.removeItem('cs:' + k); cb && cb(null, true); },
    removeItems(ks, cb) { ks.forEach(k => localStorage.removeItem('cs:' + k)); cb && cb(null, true); },
    getKeys(cb) { cb(null, Object.keys(localStorage).filter(k => k.startsWith('cs:')).map(k => k.slice(3))); },
  };
  const BB = { _h: [], isVisible: false, show() { this.isVisible = true; }, hide() { this.isVisible = false; }, onClick(f) { this._h.push(f); }, offClick(f) { this._h = this._h.filter(x => x !== f); } };
  const noop = () => {};
  window.__opened = [];
  window.Telegram = { WebApp: {
    initData: 'user=' + encodeURIComponent(JSON.stringify(u)) + '&auth_date=1&hash=test', initDataUnsafe: { user: u, start_param: sp, auth_date: 1 },
    platform: 'ios', version: '8.0', isVersionAtLeast: () => true,
    ready: noop, expand: noop, close() { window.__closed = (window.__closed || 0) + 1; }, onEvent: noop, offEvent: noop,
    setHeaderColor: noop, setBackgroundColor: noop, setBottomBarColor: noop, enableClosingConfirmation: noop, disableClosingConfirmation: noop,
    enableVerticalSwipes: noop, disableVerticalSwipes: noop, requestFullscreen: noop, exitFullscreen: noop, isFullscreen: false,
    safeAreaInset: { top: 0, bottom: 0, left: 0, right: 0 }, contentSafeAreaInset: { top: 0, bottom: 0, left: 0, right: 0 },
    HapticFeedback: { impactOccurred: noop, notificationOccurred: noop, selectionChanged: noop }, BackButton: BB, CloudStorage: CS,
    openTelegramLink(x) { window.__opened.push(x); }, openLink(x) { window.__opened.push(x); }, openInvoice: noop,
    requestWriteAccess(cb) { cb && cb(true); }, showPopup(p, cb) { cb && cb('ok'); }, showConfirm(m, cb) { cb && cb(true); }, showAlert(m, cb) { cb && cb(); },
  } };
}

let uidSeq = 5000;
const test = base.test.extend({
  api: async ({}, use) => { await use(mockApi()); },
  // phone({first, un, lang, coach, ls, tg:false, html}) → page with helpers. tz = time zone of the phone; tg:false = plain browser (no Telegram, no server).
  // html = another app version for this phone (e.g. an older client app), as a string.
  phone: async ({ browser, api }, use) => {
    const ctxs = [];
    const make = async ({ first = 'Тест', un, lang = 'uk', coach = false, ls = {}, tg = true, html, tz = 'Europe/Kyiv' } = {}) => {
      const uid = ++uidSeq; coach && (api.bkCo = api.bkCo || new Set()).add(uid); const BODY = html ? noTg(html) : HTML;
      const ctx = await browser.newContext({ ...base.devices['iPhone 13'], locale: lang === 'en' ? 'en-GB' : lang === 'ru' ? 'ru-RU' : 'uk-UA', timezoneId: tz });
      ctxs.push(ctx);
      await ctx.route('**/*', async r => {
        const u = r.request().url();
        if (u.startsWith(ORIGIN + '/')) {
          if (new URL(u).pathname === '/__blank') return r.fulfill({ body: '<html></html>', contentType: 'text/html' });
          const kb = new URL(u).pathname.match(/^\/app\/(kbd\/[a-z]{2}\.txt)$/); // keyboard dictionaries next to index.html
          if (kb) return fs.existsSync(path.join(ROOT, kb[1])) ? r.fulfill({ body: fs.readFileSync(path.join(ROOT, kb[1]), 'utf8'), contentType: 'text/plain; charset=utf-8' }) : r.fulfill({ status: 404, body: '' });
          if (new URL(u).pathname === '/app/biomech.txt') return api.noBio ? r.abort('internetdisconnected') : r.fulfill({ body: fs.readFileSync(path.join(ROOT, 'biomech.txt'), 'utf8'), contentType: 'text/plain; charset=utf-8' }); // biomechanics page, loaded after the start
          return r.fulfill({ body: BODY, contentType: 'text/html; charset=utf-8' });
        }
        if (tg && u.includes('workers.dev')) {
          const q = r.request(); const p = new URL(u).pathname; let body = {};
          try { body = JSON.parse(q.postData() || '{}'); } catch {}
          if (api.down && (api.down === true || api.down.includes(p))) return r.abort('internetdisconnected'); // no network to the server: true = every endpoint, or a list of paths
          if (api.slow && api.slow[p]) await new Promise(f => setTimeout(f, api.slow[p])); // a slow network for one endpoint, e.g. { '/api/inbox/get': 1500 }
          if (api.late && api.late[p]) { const ms = api.late[p]; setTimeout(() => api.handle(p, body, uid), ms); return r.abort('internetdisconnected'); } // the connection is lost at once, the server finishes the request later
          let out = await api.handle(p, body, uid), st = 200;
          if (Array.isArray(out)) [st, out] = out;
          api.log.push(body.fn ? { uid, p, st, fn: body.fn } : { uid, p, st });
          if (api.lost && api.lost.includes(p)) return r.abort('internetdisconnected'); // the server has done it, its answer is lost on the way back
          return r.fulfill({ status: st, body: JSON.stringify(out), headers: { 'content-type': 'application/json', 'access-control-allow-origin': ORIGIN } });
        }
        return r.abort();
      });
      const user = { id: uid, first_name: first, username: un || ('u' + uid), language_code: lang };
      const now = String(Date.now());
      // consent (16+ and terms) already given: otherwise the first save opens the locked consent sheet
      const L = { 'cs:ok16': now, 'cs:tos1': now, tb_consent: '1', tb_onb: JSON.stringify({ fresh: 0, hide: 1 }), tb_lang: lang, ...(coach ? { tb_home: 'coach' } : {}), ...ls };
      if (tg) await ctx.addInitScript(tgInit, [user, L]);
      else await ctx.addInitScript(L2 => { if (location.pathname === '/__blank') return; if (!localStorage.getItem('__init')) { for (const k in L2) localStorage.setItem(k, L2[k]); localStorage.setItem('__init', '1'); } localStorage.setItem('tb_spl_day', new Date().toDateString()); }, L);
      const page = await ctx.newPage();
      page.errs = [];
      page.on('pageerror', e => page.errs.push(String(e.stack || e).slice(0, 400)));
      page.on('dialog', d => d.accept().catch(() => {}));
      page.uid = uid; page.lang = lang;
      page.open = async (sp = '') => { await page.goto(URL0 + (sp ? '?tgsp=' + encodeURIComponent(sp) : '')); await page.waitForFunction(() => document.querySelector('#view') && document.querySelector('#view').children.length > 0); await page.waitForTimeout(800); };
      // every click in the app goes through document → G[data-a](data-x)
      page.act = async (a, x) => { await page.evaluate(([a, x]) => { const b = document.createElement('button'); b.dataset.a = a; if (x != null) b.dataset.x = x; document.body.appendChild(b); b.click(); b.remove(); }, [a, x]); await page.waitForTimeout(250); };
      page.txt = (sel = 'body') => page.evaluate(s => { const e = document.querySelector(s); return e ? e.innerText : ''; }, sel);
      page.acts = (sel = '[data-a]') => page.evaluate(s => [...document.querySelectorAll(s)].filter(e => e.getClientRects().length).map(e => ({ a: e.dataset.a, x: e.dataset.x || '', t: (e.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 60) })), sel);
      page.opened = () => page.evaluate(() => window.__opened.slice());
      page.store = k => page.evaluate(k => { const v = localStorage.getItem('cs:' + k) || localStorage.getItem('tb_' + k); try { return JSON.parse(v); } catch { return v; } }, k);
      page.lastLink = async () => { const o = await page.opened(); const s = decodeURIComponent(o[o.length - 1] || ''); const m = s.match(/startapp=([A-Za-z0-9_.-]+)/); return m && m[1]; };
      return page;
    };
    await use(make);
    for (const c of ctxs) await c.close();
  },
});

// The visible text of the app should never show broken values.
const BAD = /\bNaN\b|\bundefined\b|\[object Object\]|\bnull\b(?! ?кг)/;
module.exports = { test, expect: base.expect, BAD, URL0 };
