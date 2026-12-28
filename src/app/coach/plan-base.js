/* 28.12 (owner's list 3): two devices of one coach change one sent workout. The phone used to send the whole workout and nothing about where the change began, so the server had to guess
   from rv: an old copy with a later rv took back the other device's date, name and sets. Now a sent plan keeps bs = the version this phone and the server last agreed on:
   "<rv>|<date>|<name>|<exercise>|…", every part a hash (Js); exercise = hash of its name . hash of [name, sets, comment, in lb] (+ = in a superset with the one before).
   /api/mplan/upd gets it for every workout beside the pack, bs: {id: …} ("<rv>" alone = not changed here), joins exercise by exercise (api src/coach/pack.js join3, the hash there is the same as Js)
   and answers wk = the workouts that are stored with other content than was sent; MbDone puts them into the calendar. An old server ignores bs, an old app sends none: as before. */
const MbOk = b =>
    typeof b == "string" && b.length <= 600 && /^\d{1,10}(\|[a-z0-9]{1,7}){2}(\|[a-z0-9]{1,7}\.[a-z0-9]{1,7}\+?){0,20}$/.test(b),
  /* the parts of a workout Wi0 without the rv */ MbT = w =>
    "|" +
    [
      Js(String(w.d)),
      Js(String(w.n || "")),
      ...w.i.map((e, j) => {
        const lb = (w.lb || []).includes(j) ? 1 : 0;
        return Js(String(e[0])) + "." + Js(JSON.stringify([e[0], e[1], e[2] || "", lb])) + (e[3] === 1 ? "+" : "");
      }),
    ].join("|"),
  MbR = b => b.slice(0, b.indexOf("|")),
  MbH = w => Js(JSON.stringify([w.d, w.n, w.i, w.lb || []])) /* rvh, as in Wi */,
  MbSt = (p, rv, t) => {
    const b = rv + t;
    MbOk(b) ? (p.bs = b) : delete p.bs;
  };
/* a workout for /api/mplan/upd; B = the bs of this request, X.S = what was sent, by plan id (x = its links got different texts: it was changed between two of them) */
function MbW(p, X, B) {
  const w = Wi(p),
    t = MbT(w);
  const s = X.S[p.id];
  X.S[p.id] = { rv: w.rv, t, x: !!s && (s.x || s.t !== t) };
  MbOk(p.bs) && (B[p.id] = p.bs.slice(MbR(p.bs).length) === t ? MbR(p.bs) : p.bs);
  return w;
}
const MbN = () => ({ S: {}, R: {} }),
  /* the server's answer to one link */ MbA = (s, X) => {
    for (const r of s && Array.isArray(s.wk) ? s.wk : []) {
      const x = r && X.S[r.id] && Ro(Object.assign({}, r, { c: "" }));
      x && x.i.length && x.rv > 0 && !(X.R[r.id] && X.R[r.id].rv >= x.rv) && (X.R[r.id] = x);
    }
  },
  /* the plan was changed again while its older text was on the way */ MbCh = (p, X) =>
    !!X.S[p.id] && (X.S[p.id].x || MbT(Wi0(p)) !== X.S[p.id].t);
/* after all links: all(p) = every link of the plan has taken what was sent */
function MbDone(X, all) {
  let n = 0;
  for (const id in X.S) {
    const { rv, t, x: mix } = X.S[id],
      p = o.plans.find(x => x.id === id),
      r = X.R[id];
    if (!p || p.who == null) continue;
    /* one of its links has not taken the change yet: the result waits for the retry, or that link would hear «not changed here» */ if (
      r &&
      all(p) &&
      !p.done &&
      p.st !== "done" &&
      !(o.act && o.act.pid === id) &&
      !MbCh(p, X)
    ) {
      p.date !== r.d && (delete p.cmf, JPl(p) && p.pg.d && (p.pg.d = r.d));
      Object.assign(p, { date: r.d, name: r.n, items: tc(r), rv: r.rv });
      const w = Wi0(p);
      p.rvh = MbH(w);
      MbSt(p, r.rv, MbT(w));
      n++;
    } else if (!mix && all(p)) MbSt(p, r ? r.rv : rv, t);
  }
  n && (He(), o.plans.sort((x, y) => (x.date < y.date ? -1 : x.date > y.date ? 1 : 0)));
  return n;
}
/* from jt, before every save: a sent plan with nothing unsent begins to keep its bs (sent just now, or by an older version of the app); a done or an old one does not need it */
function MbI() {
  const old = q(dt(new Date(), -60)); /* as ChgR: older ones are not sent */
  for (const p of o.plans) {
    if (p.done || p.st === "done" || p.date < old) {
      p.bs && delete p.bs;
      continue;
    }
    if (p.bs || p.who == null || !p.sent || p.chg || !(p.rv > 0) || !p.rvh || !LkA(p).length) continue;
    const w = Wi0(p);
    p.rvh === MbH(w) && MbSt(p, p.rv, MbT(w));
  }
}
