/* the page as a string, one request at a time; a failure is not kept: the next call asks again. The marker (split, so that index.html itself does not have it): a site that answers with another page (login of a Wi-Fi network) is a failure */
function BioLd() {
  if (BioLd.p) return BioLd.p;
  const c = new AbortController(),
    t = setTimeout(() => c.abort(), 3e4);
  return (BioLd.p = fetch(new URL(BioF, location.href).href, { signal: c.signal })
    .then(r => (r.ok ? r.text() : Promise.reject(new Error("api " + r.status))))
    .then(s => (s.includes("Біомеханіка вправи</" + "title>") ? s : Promise.reject(new Error("api page"))))
    .catch(e => {
      BioLd.p = null;
      throw e;
    })
    .finally(() => clearTimeout(t)));
}
function li(t, e, n, s, i, l) {
  mo();
  try {
    B && B.disableVerticalSwipes && B.disableVerticalSwipes();
  } catch {}
  const r = document.createElement("div");
  ((r.id = "bioov"),
    (r.innerHTML =
      '<button class="bx" data-a="bioclose" aria-label="' +
      a("Закрыть") +
      '">×</button><iframe title="' +
      a("Million · биомеханика") +
      '" sandbox="allow-scripts allow-same-origin allow-downloads"></iframe><div class="biold" role="status"></div>'),
    document.body.appendChild(r));
  const c = r.querySelector("iframe"),
    b = r.querySelector(".biold");
  ((c.onload = () => {
    fi(c);
    try {
      c.contentWindow.postMessage({ type: "bio-init", mode: t, who: e, view: n, lock: !!s, ex: i || null, exn: l || "" }, "*");
    } catch {}
  }),
    (r.__ld = () => {
      b.innerHTML = '<span class="muted">' + a("Загружаю…") + "</span>";
      BioLd().then(
        h => {
          r.isConnected && (b.remove(), (c.srcdoc = h.replace('<html lang="uk">', '<html lang="' + Q + '">')));
        },
        () => {
          r.isConnected &&
            (b.innerHTML =
              "<p>" +
              a("Нет связи с сервером. Попробуйте ещё раз.") +
              '</p><button class="btn pri wide" data-a="biotry">' +
              a("Попробовать ещё раз") +
              '</button><button class="btn wide" data-a="bioclose">' +
              a("Закрыть") +
              "</button>");
        },
      );
    }),
    r.__ld());
  try {
    B.BackButton && (B.BackButton.show(), B.BackButton.onClick(mo));
  } catch {}
  k("light");
}
function mo() {
  const t = w("#bioov");
  t && t.remove();
  try {
    B && B.enableVerticalSwipes && B.enableVerticalSwipes();
  } catch {}
  try {
    B.BackButton && B.BackButton.offClick(mo);
  } catch {}
  Bs();
}
(window.addEventListener("message", t => {
  if ((t.data || {}).type !== "bio-coaches") return;
  const n = w("#bioov");
  !n || t.source !== n.querySelector("iframe").contentWindow || (mo(), G.coaches());
}),
  window.addEventListener("message", async t => {
    const e = t.data || {};
    if (e.type !== "bio-send") return;
    const n = w("#bioov");
    if (!n || t.source !== n.querySelector("iframe").contentWindow) return;
    if (!Ot || !ht) {
      tt(a("Отправка разбора работает в приложении в Telegram."));
      return;
    }
    const s = (Array.isArray(e.items) ? e.items : [{ data: e.data, text: e.text, thumb: e.thumb }])
      .filter(h => h && h.data && h.data.p)
      .slice(0, 5);
    if (!s.length) return;
    tt(a("Отправляю…"));
    const i = [];
    for (const h of s) {
      const m = Object.assign({}, h.data);
      if ((delete m.w, typeof h.thumb == "string" && h.thumb.length < 19500 && /^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(h.thumb))) {
        const f = await fs({ k: "r", r: "J" + h.thumb.slice(23) });
        f && (m.im = f);
      }
      i.push(m);
    }
    const l = s[0].data.w,
      r =
        i.length === 1
          ? Object.assign({}, i[0], { v: 1, w: l, n: Y(we(), 30), un: ha() })
          : { v: 2, w: l, n: Y(we(), 30), un: ha(), list: i },
      c = "V" + (await Zn(r)),
      p = await fs({ k: "r", r: c });
    if (!p) {
      tt(a("Сервер недоступен. Попробуйте ещё раз через минуту."));
      return;
    }
    const d = a(l === "coach" ? "Разбор техники от тренера" : "Разбор моей техники — посмотри, пожалуйста"),
      u =
        i.length === 1
          ? String(s[0].text || "")
              .slice(0, 900)
              .split(
                `
`,
              )
              .slice(0, 4).join(`
`)
          : a("Видео: ") +
            i.length +
            `
` +
            s.map(
              (h, m) =>
                m +
                1 +
                ". " +
                String(h.text || "")
                  .split(
                    `
`,
                  )[0]
                  .replace(/^[^·]*·\s*/, ""),
            ).join(`
`);
    $e(
      Ye("u" + p),
      "📹 " +
        d +
        `
` +
        u,
    );
  }));
async function R0(t, e) {
  const n = () =>
    H(
      "<h3>" +
        a("Не удалось открыть разбор") +
        '</h3><p class="muted">' +
        a("Ссылка устарела или сервер недоступен. Попросите отправить разбор ещё раз.") +
        '</p><button class="btn wide" data-a="close">' +
        a("Понятно") +
        "</button>",
      "err",
    );
  if (!Ot) return n();
  try {
    const s = await _t("/api/mplan/get", { id: t.slice(1) }),
      i = s && s.plan && s.plan.r;
    if (typeof i != "string" || i[0] !== "V") return n();
    const l = await Hn(i.slice(1));
    if (!l || typeof l != "object" || !(l.p || Array.isArray(l.list))) return n();
    const r = async c => {
      if (!(typeof c.im != "string" || !/^[A-Za-z0-9]{4,24}$/.test(c.im)))
        try {
          const p = await _t("/api/mplan/get", { id: c.im }),
            d = p && p.plan && p.plan.r;
          typeof d == "string" && d[0] === "J" && /^[A-Za-z0-9+/=]+$/.test(d.slice(1)) && (c.img = "data:image/jpeg;base64," + d.slice(1));
        } catch {}
    };
    if (Array.isArray(l.list)) {
      if (((l.list = l.list.filter(c => c && typeof c == "object" && c.p).slice(0, 5)), !l.list.length)) return n();
      (await Promise.all(l.list.map(r)), (l.k = l.list[0].k));
    } else await r(l);
    ((o.seen = [e, ...o.seen].slice(0, 30)),
      nt.set("seen", JSON.stringify(o.seen)),
      li("an", l.w === "coach" ? "self" : "coach", l, l.w === "coach"));
  } catch {
    n();
  }
}
const D0 = [
  [null, /жим[а-яёіїєґa-z’']*\s+(штанги\s+)?(стоя|стоячи)|швунг|армейск|армійськ|military|overhead press|push press|\bohp\b/i],
  ["calf", /(подъ[её]м|підйом)[а-яёіїєґ’']*\s+на\s+носк|calf raise/i],
  ["lat", /мах[а-яёіїєґ’']*\s+в\s+сторон/i],
  ["press", /incline (chest )?press|chest press|shoulder press/i],
  ["crow", /рычажн|важільн|упором груд|chest.?supported/i],
  ["scott", /скотт|scott|preacher/i],
  ["legraise", /жук|dead ?bug/i],
  ["hyper", /супермен|superman/i],
  ["facepull", /y-t-w/i],
  ["row", /под\s+стол|під\s+стол|inverted row/i],
  ["thrust", /сідничн[а-яіїєґ’']*\s+міст\s+на\s+(одній|підлоз)/i],
  ["shrug", /шраг|shrug/i],
  ["uprow", /подбород|підборід|upright/i],
  [
    "frontraise",
    /(подъ[её]м|підйом|мах)[а-яёіїєґa-z’']*\s+([а-яёіїєґa-z’']*\s+)?(перед\s+собой|перед\s+собою|вперед|впереди)|front raise/i,
  ],
  ["pullover", /пуловер|pullover|прямыми руками|прямими руками|straight.?arm/i],
  ["nordic", /нордич|nordic/i],
  ["rdl", /гуд\s*морн|good morning|свинг|свінг|swing|pull.?through|сумо|sumo/i],
  [
    "abdmach",
    /(развед|розвед|отвед|відвед)[а-яёіїєґa-z’']*\s+(ног|ніг)[а-яёіїєґa-z’']*\s+(в|у)\s+тренаж|абдуктор|abduct[а-яёіїєґa-z’']*\s+machine|hip abduction/i,
  ],
  ["dips", /брус|бруси|dips?(?![a-z])|обратн[а-яё]*\s+отжим|зворотн[а-яіїєґ’']*\s+віджим/i],
  ["pushup", /отжим|віджим|push.?up/i],
  ["legpress", /жим[а-яёіїєґa-z’']*\s+(ног|ніг)|leg press/i],
  [
    "facepull",
    /канат[а-яёіїєґa-z’']*\s+(к|до)\s+(лиц|облич)|face ?pull|задн[а-яёіїєґa-z’']*\s+дельт|reverse fly|rear delt|разведен[а-яёіїєґa-z’']*\s+в\s+наклон|розведен[а-яёіїєґa-z’']*\s+в\s+нахил/i,
  ],
  ["legcurl", /(сгибан|згинан)[а-яёіїєґa-z’']*\s+(ног|ніг)|leg curl|hamstring curl/i],
  ["legext", /(разгибан|розгинан)[а-яёіїєґa-z’']*\s+(ног|ніг)|leg extension/i],
  ["calf", /носк|носоч|икр|литк|гомілк|calf/i],
  ["legraise", /(подъ[её]м|підйом)[а-яёіїєґa-z’']*\s+(ног|ніг)|leg raise/i],
  ["crunch", /скручив|скручуван|crunch|^\s*пресс?(?![а-яёіїєґa-z])|^\s*прес(?![а-яёіїєґa-z])|sit.?up/i],
  ["hyper", /гиперэкст|гиперэкст|гіперекст|hyperext|back extension/i],
  ["stepup", /зашаг|step.?up/i],
  ["triext", /из-за головы|з-за голови|overhead (tri|ext)/i],
  [
    "kick",
    /(отвед|відвед)[а-яёіїєґa-z’']*\s+ног[а-яёіїєґa-z’']*\s+назад|kick ?back|кикбек|мах[а-яёіїєґa-z’']*\s+ног[а-яёіїєґa-z’']*\s+назад/i,
  ],
  ["hipab", /(отвед|відвед|развед|розвед)[а-яёіїєґa-z’']*\s+(ног|ніг|бедр|стегн)|abduct/i],
  ["hipad", /(свед|звед|привед)[а-яёіїєґa-z’']*\s+(ног|ніг|бедр|стегн)|adduct/i],
  ["squat", /жим\s+ног|leg press/i],
  ["thrust", /(яго?дичн|сідничн)[а-яёіїєґa-z’']*\s+(мост|міст)|hip ?thrust|мостик|glute ?bridge/i],
  ["lunge", /выпад|випад|lunge|болгар|сплит|спліт|split squat/i],
  ["squat", /присед|присід|squat|гакк|hack/i],
  ["rdl", /румын|румун|rdl|romanian|станов|deadlift|мертв|тяга на прям/i],
  ["dbrow", /тяга\s+гантел|dumbbell row|one.?arm row/i],
  [
    "crow",
    /горизонтальн[а-яёіїєґa-z’']*\s+(тяг|блок)|тяга\s+(нижн[а-яёіїєґa-z’']*\s+)?блока?\s+(сидя|сидячи)|seated (cable )?row|нижн[а-яёіїєґa-z’']* блок/i,
  ],
  ["pulldown", /верхн[а-яёіїєґa-z’']*\s+блок|подтяг|підтяг|pull.?down|pull.?up|вертикальн[а-яёіїєґa-z’']*\s+тяг/i],
  ["row", /тяга.*(наклон|нахил)|bent.?over|тяга штанги|row/i],
  ["fly", /кроссовер|кросовер|crossover|бабочк|метелик|(свед|звед)[а-яёіїєґa-z’']*\s+рук|\bfly|пек.?дек|pec.?deck/i],
  ["lat", /мах[а-яёіїєґa-z’']*.*(сторон|сторін)|lateral raise|развод[а-яёіїєґa-z’']*\s+гантел|розвод[а-яёіїєґa-z’']*\s+гантел/i],
  ["triext", /трицепс|french|француз|(разгибан|розгинан)[а-яёіїєґa-z’']*\s+рук|pushdown|extension/i],
  ["benchgrip", /жим\s+(штанги\s+|гантел[а-яёіїєґa-z’']*\s+)?(лежа|лёжа|лежачи)|bench press|отжим|віджим|push.?up/i],
  ["press", /жим/i],
  ["curl", /бицепс|біцепс|(сгибан|згинан)[а-яёіїєґa-z’']*\s+рук|curl|молот/i],
  ["rot", /вращен|обертан|ротатор|rotation/i],
];
function ql(t) {
  if (((t = String(t || "")), ce(t))) return null;
  for (const [e, n] of D0) if (n.test(t)) return e;
  return null;
}
function ri(t) {
  const e = ql(t);
  return e
    ? '<button class="biob" data-a="biofor" data-x="' +
        e +
        "|" +
        y(String(t).slice(0, 80)) +
        '" aria-label="' +
        a("Техника в симуляторе") +
        '">🧬 ' +
        a("Техника") +
        "</button>"
    : "";
}
const Ma =
    '<svg class="pic" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="12" cy="8" r="4"/><path d="M4 21c.9-4 4-6.5 8-6.5s7.1 2.5 8 6.5"/></svg>',
  Rt = {
    swap: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 8h13l-3.5-3.5M20 16H7l3.5 3.5"/></svg>',
    c_wk: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6.5 7v10M17.5 7v10M3.5 9.5v5M20.5 9.5v5M6.5 12h11"/></svg>',
    c_spark:
      '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/><path d="M19 15.5l.7 1.8 1.8.7-1.8.7-.7 1.8-.7-1.8-1.8-.7 1.8-.7z"/></svg>',
    c_pie:
      '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3a9 9 0 1 0 9 9h-9z"/><path d="M15 3.5A9 9 0 0 1 20.5 9H15z"/></svg>',
    c_bars:
      '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20h16"/><rect x="5" y="11" width="3" height="6" rx="1"/><rect x="10.5" y="6" width="3" height="11" rx="1"/><rect x="16" y="13" width="3" height="4" rx="1"/></svg>',
    c_cal:
      '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/><path d="M8 14h2M14 14h2M8 17h2"/></svg>',
    c_prog:
      '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3.5 17l5.5-5.5 4 4L20.5 8"/><path d="M15 8h5.5v5.5"/></svg>',
    c_ruler:
      '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2.5" y="8.5" width="19" height="7" rx="1.5" transform="rotate(-35 12 12)"/><path d="M8.3 10.6l1.2 1.7M11 8.7l1.2 1.7M13.7 6.8l1.2 1.7"/></svg>',
    c_clip:
      '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="4.5" width="14" height="16.5" rx="2"/><path d="M9 4.5V3h6v1.5"/><path d="M8.5 10h7M8.5 13.5h7M8.5 17h4"/></svg>',
    c_note:
      '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15.5 4.5l4 4L9 19H5v-4z"/><path d="M13.5 6.5l4 4"/></svg>',
    share:
      '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="18" cy="5" r="2.6"/><circle cx="6" cy="12" r="2.6"/><circle cx="18" cy="19" r="2.6"/><path d="M8.3 10.8l7.4-4.3M8.3 13.2l7.4 4.3"/></svg>',
    paint:
      '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3a9 9 0 1 0 0 18c1.4 0 2-.9 2-1.9 0-1.3-1-1.6-1-2.8 0-1 .8-1.6 1.9-1.6H17a4 4 0 0 0 4-4C21 6.4 17 3 12 3z"/><circle cx="7.5" cy="11" r="1.2"/><circle cx="10.5" cy="7" r="1.2"/><circle cx="15" cy="7.5" r="1.2"/></svg>',
    plan: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"><path d="M3 8l4.5 4L12 5l4.5 7L21 8l-2 11H5L3 8z"/><path d="M5 19h14"/></svg>',
    lang: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.6 2.6 3.9 5.6 3.9 9s-1.3 6.4-3.9 9M12 3C9.4 5.6 8.1 8.6 8.1 12s1.3 6.4 3.9 9"/></svg>',
    chat: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"><path d="M4 5h16v11H9l-5 4V5z"/><path d="M8 9.5h8M8 12.5h5"/></svg>',
    link: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M10 14a4.5 4.5 0 0 0 6.4 0l3-3a4.5 4.5 0 0 0-6.4-6.4l-1.2 1.2"/><path d="M14 10a4.5 4.5 0 0 0-6.4 0l-3 3a4.5 4.5 0 0 0 6.4 6.4l1.2-1.2"/></svg>',
    cam: '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><rect x="2.5" y="6" width="13" height="12" rx="2.5"/><path d="M15.5 10.5l6-3.5v10l-6-3.5z"/><circle cx="9" cy="12" r="2.6"/></svg>',
    card: '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2.5" y="4.5" width="19" height="15" rx="2.5"/><circle cx="8.5" cy="10.5" r="2.3"/><path d="M5 16c.8-1.7 2-2.5 3.5-2.5S11.2 14.3 12 16M14.5 9.5h4.5M14.5 13h3"/></svg>',
    logo: '<svg viewBox="0 0 32 24" width="30" height="24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M10 11V1.8l6 5.4 6-5.4V11" stroke-width="2.6"/><path d="M1.2 18.5h8.4M22.4 18.5h8.4" stroke-width="1.5"/><path d="M10 14.8L22 22.2" stroke-width="2"/><path d="M9.6 14.4v8.2M22.4 14.4v8.2" stroke-width="2.2"/><path d="M6.9 15.6v5.8M25.1 15.6v5.8" stroke-width="1.9"/><path d="M4.4 16.7v3.6M27.6 16.7v3.6" stroke-width="1.6"/></svg>',
    food: '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 3v8M4.5 3v5a2.5 2.5 0 0 0 5 0V3M7 11v10"/><path d="M17 21V3c-2.2 1.2-3.5 3.8-3.5 7v3H17"/></svg>',
    dna: '<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-linecap="round"><path d="M6 1.5C6 6 18 6 18 12S6 18 6 22.5" stroke-width="2.2"/><path d="M18 1.5C18 6 6 6 6 12s12 6 12 10.5" stroke-width="2.2"/><path d="M7.2 3.8h9.6M9.5 6.7h5M9.5 17.3h5M7.2 20.2h9.6" stroke-width="1.7"/><path d="M8.6 9.4l6.8 0M8.6 14.6h6.8" stroke-width="1.7" opacity=".55"/></svg>',
    gear: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 0 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 0 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 0 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 0 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>',
    find: '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.4 15.4L21 21" stroke-width="3"/><path d="M7.6 8.6a3.4 3.4 0 0 1 2.4-1.9" stroke-width="1.6" opacity=".7"/></svg>',
  };
