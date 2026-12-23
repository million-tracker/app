"use strict";
/* error reports (16.12, owner «по очереди», review item 1): uncaught errors go to the server by themselves; only the error text, place in the code, version, screen, last button, language and platform: no Telegram ID, names or data (ErC strips links, non-Latin text, long numbers, e-mails, long quotes). One error once a day per phone, at most 10 a day */ var ErQ =
    [],
  ErT = 0,
  ErS = {};
function ErC(t, n) {
  return String(t || "")
    .replace(
      /(?:https?|file|blob):\/\/[^\s)'"]*/g,
      u => (u.split(/[?#]/)[0].split("/").filter(Boolean).pop() || "page") + (u.match(/(:\d+){1,2}$/) || [""])[0],
    )
    .replace(/\S+@\S+\.\S+/g, "@")
    .replace(/(["'`])([^"'`]{25,}?)\1/g, "$1…$1")
    .replace(/[^\x20-\x7e\n]+/g, "…")
    .replace(/\d{6,}/g, "#")
    .replace(/[ \t]+/g, " ")
    .trim()
    .slice(0, n);
}
function ErR(m, s) {
  try {
    m = ErC(m, 200);
    if (
      !m ||
      /^(Script error|ResizeObserver loop|cloud-read|api \d|AbortError)/i.test(m.replace(/^(boot: )?(Uncaught )?(Error: )?/, "")) ||
      /Failed to fetch|Load failed|NetworkError|network connection was lost|operation was aborted|appears to be offline|request timed out|^timeout$/i.test(
        m,
      )
    )
      return;
    s = ErC(
      String(s || "")
        .split("\n")
        .slice(0, 5)
        .join("\n"),
      500,
    );
    const k = m + "|" + s.split("\n")[0];
    if (ErS[k] || ErQ.length >= 5) return;
    ErS[k] = 1;
    let h = 0;
    for (let i = 0; i < k.length; i++) h = (h * 31 + k.charCodeAt(i)) | 0;
    const d = new Date().toISOString().slice(0, 10);
    let L = null;
    try {
      L = JSON.parse(localStorage.getItem("tb_errd") || "null");
    } catch {}
    (!L || L.d !== d || !Array.isArray(L.k)) && (L = { d, k: [] });
    if (L.k.includes(h) || L.k.length >= 10) return;
    L.k.push(h);
    try {
      localStorage.setItem("tb_errd", JSON.stringify(L));
    } catch {}
    let sc = "",
      ac = "";
    try {
      sc = (o.tab || "") + (Jt ? "/" + Jt : "");
    } catch {}
    try {
      ac = (window.__PD && window.__PD.a) || "";
    } catch {}
    ErQ.push({ m, s, sc, a: ac });
    clearTimeout(ErT);
    ErT = setTimeout(ErF, 3e3);
  } catch {}
}
/* 23.12 (owner: «проверь пустые catch {}»): a background task (sync, inbox, reminders) that fails stays silent for the person, but an error in the code itself goes to /errors;
   no network, server answers «api N» and timeouts are skipped by ErR. Use it instead of an empty catch around anything bigger than one localStorage / Telegram call */
function ErB(e) {
  e && ErR((e.name === "AbortError" ? "AbortError " : "") + (e.message || String(e)), e.stack);
}
function ErF() {
  try {
    if (!ErQ.length) return;
    let u, v, l, p;
    try {
      ((u = Ot), (v = Hi), (l = Q), (p = (B && B.platform) || ""));
    } catch {
      ErT = setTimeout(ErF, 5e3);
      return;
    }
    if (!B || !B.initData || !u) {
      ErQ = [];
      return;
    }
    const e = ErQ.splice(0, 5).map(x => Object.assign(x, { v, l, p }));
    fetch(u.replace(/\/$/, "") + "/api/err", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ initData: B.initData, e }),
      keepalive: !0,
    }).catch(() => {});
  } catch {}
}
window.addEventListener("error", t => {
  t && t.message && ErR(t.message, (t.error && t.error.stack) || (t.filename ? t.filename + ":" + t.lineno + ":" + t.colno : ""));
});
window.addEventListener("unhandledrejection", t => {
  const r = t && t.reason;
  r != null && ErR((r && r.message) || String(r), r && r.stack);
});
