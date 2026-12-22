(() => {
  const P = {
      "⚖": '<path d="M12 4v16M8 20h8M5 7h14"/><path d="M5 7l-3 6a3 3 0 0 0 6 0z"/><path d="M19 7l-3 6a3 3 0 0 0 6 0z"/><circle cx="12" cy="4" r="1.2"/>',
      "🔧": '<path d="M14.5 5.5a4 4 0 0 0-5 5L3.5 16.5a2.1 2.1 0 0 0 3 3l6-6a4 4 0 0 0 5-5l-2.6 2.6-2.4-.6-.6-2.4z"/>',
      "❤": '<path d="M12 20s-7.5-4.6-7.5-10.2A4.2 4.2 0 0 1 12 7.3a4.2 4.2 0 0 1 7.5 2.5C19.5 15.4 12 20 12 20z"/>',
      "📅": '<rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/><path d="M8 14h2M14 14h2M8 17.2h2"/>',
      "📊": '<path d="M4 20h16"/><rect x="5.5" y="11" width="3" height="7" rx=".8"/><rect x="10.5" y="5" width="3" height="13" rx=".8"/><rect x="15.5" y="8.5" width="3" height="9.5" rx=".8"/>',
      "😴": '<path d="M19 14.5A7.5 7.5 0 1 1 9.5 5a6 6 0 0 0 9.5 9.5z"/><path d="M15 3h4l-4 4h4"/>',
      "🔄": '<path d="M4.5 11a7.5 7.5 0 0 1 13.2-4.3L19.5 8.5"/><path d="M19.5 4v4.5H15"/><path d="M19.5 13a7.5 7.5 0 0 1-13.2 4.3L4.5 15.5"/><path d="M4.5 20v-4.5H9"/>',
      "✏": '<path d="M4 20h4L19 9a2.1 2.1 0 0 0-3-3L5 17z"/><path d="M14.5 7.5l3 3"/>',
      "✎": '<path d="M4 20h4L19 9a2.1 2.1 0 0 0-3-3L5 17z"/><path d="M14.5 7.5l3 3"/>',
    },
    RX = /(⚖|🔧|❤|📅|📊|😴|🔄|✏|✎)️?/g,
    SK = new Set(["SCRIPT", "STYLE", "TEXTAREA", "OPTION", "TITLE", "INPUT", "svg", "SVG"]);
  const mk = k => {
    const s = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    s.setAttribute("viewBox", "0 0 24 24");
    s.setAttribute(
      "class",
      "ei ei-" + { "⚖": "w", "🔧": "k", "❤": "h", "📅": "c", "📊": "v", "😴": "r", "🔄": "l", "✏": "e", "✎": "e" }[k],
    );
    s.setAttribute("aria-hidden", "true");
    s.innerHTML = P[k];
    return s;
  };
  const fix = n => {
    const t = n.nodeValue;
    if (!t || !RX.test(t)) return;
    RX.lastIndex = 0;
    const p = n.parentNode;
    if (!p || SK.has(p.nodeName) || (p.closest && p.closest("svg,textarea,[contenteditable]"))) return;
    const f = document.createDocumentFragment();
    let i = 0,
      m;
    while ((m = RX.exec(t))) {
      m.index > i && f.appendChild(document.createTextNode(t.slice(i, m.index)));
      f.appendChild(mk(m[1]));
      i = m.index + m[0].length;
      const nx = t.slice(i);
      nx.startsWith(" ") || nx === "" || (f.lastChild.classList && f.lastChild.classList.add("ei-sp"));
    }
    i < t.length && f.appendChild(document.createTextNode(t.slice(i)));
    p.replaceChild(f, n);
  };
  const walk = r => {
    if (r.nodeType === 3) return fix(r);
    if (r.nodeType !== 1 || SK.has(r.nodeName)) return;
    const w = document.createTreeWalker(r, NodeFilter.SHOW_TEXT),
      a = [];
    let n;
    while ((n = w.nextNode())) a.push(n);
    a.forEach(fix);
  };
  let q = new Set(),
    pend = !1;
  const run = () => {
    pend = !1;
    const s = q;
    q = new Set();
    s.forEach(n => n.isConnected && walk(n));
  };
  new MutationObserver(ms => {
    for (const m of ms) {
      if (m.type === "characterData") q.add(m.target);
      else m.addedNodes.forEach(n => q.add(n));
    }
    pend || ((pend = !0), queueMicrotask(run));
  }).observe(document.body, { childList: !0, subtree: !0, characterData: !0 });
  walk(document.body);
})();
