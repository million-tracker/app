function T0() {
  const t = o._recvB,
    e = t.list[0],
    n = t.list[t.list.length - 1],
    s = je(),
    kn = KCf(t.c, t.un, t.ci),
    i = kn || t.c || "";
  let l = Qe.map(([r, c], p) => {
    if (!(n[p + 1] > 0)) return "";
    const d = t.list.find(h => h[p + 1] > 0)[p + 1],
      u = Math.round((n[p + 1] - d) * 10) / 10;
    return (
      '<div class="row"><span>' +
      a(c) +
      '</span><span class="num">' +
      Ya(r, n[p + 1]) +
      " " +
      Va(r) +
      '</span><span class="mdelta ' +
      Mdc(r, u, t.c) +
      '" style="margin:0">' +
      (u > 0 ? "+" : "") +
      On(r === "bw" ? BwR(u) : u) +
      "</span></div>"
    );
  }).join("");
  return (
    '<div class="eyebrow">' +
    a("Замеры тела") +
    (t.c ? " · " + y(t.c) : "") +
    '</div><h3 style="margin:4px 0 2px">' +
    R(n[0]) +
    '</h3><p class="muted" style="margin:0 0 12px;font-size:13px">' +
    (t.list.length > 1 ? a("Изменение с ") + R(e[0]) + " · " + t.list.length + " " + a("замеров") : a("Первые замеры")) +
    '</p><div class="rows">' +
    l +
    "</div>" +
    KCl(
      "mwname",
      kn,
      '<label style="display:block;margin-top:14px"><span class="flabel">' +
        a("Имя клиента") +
        '</span><input class="field" id="mwname" maxlength="30" value="' +
        y(i) +
        '" style="font:600 16px var(--body)"></label>' +
        (s.length
          ? '<div class="addpills" style="margin-top:8px">' +
            s.map(r => '<button data-a="mwpick" data-x="' + y(r) + '">' + Ma + y(r) + "</button>").join("") +
            "</div>"
          : ""),
    ) +
    '<button class="btn primary wide" style="margin-top:14px" data-a="macc">' +
    a("Сохранить замеры клиента") +
    '</button><button class="btn wide" style="margin-top:8px" data-a="close">' +
    a("Не сейчас") +
    "</button>"
  );
}
const oi = {
  chest: "по самым выступающим точкам груди, под мышками, на спокойном выдохе.",
  neck: "в самом узком месте, сразу под кадыком.",
  bic: "рука согнута и напряжена, лента — по самой высокой точке бицепса (на пике).",
  waistn: "в самом узком месте туловища (обычно чуть выше пупка), на спокойном выдохе, не втягивая.",
  waist: "по самой выступающей части живота (часто чуть ниже пупка), лента горизонтально, на спокойном выдохе, не втягивая.",
  glu: "по самым выступающим точкам ягодиц, стопы вместе.",
  thigh: "в самом широком месте, под ягодичной складкой. Стойте ровно, вес тела поровну на обеих ногах — мышца бедра не напряжена.",
  calf: "в самом широком месте икры, стоя.",
};
function Ul() {
  const t = e => '<ul class="mgl">' + e.map(n => "<li>" + a(n) + "</li>").join("") + "</ul>";
  return (
    '<p class="muted" style="margin:0 0 10px;font-size:13px">' +
    a("Одинаковые условия — главное правило. Тогда изменения покажут реальный прогресс, а не случайность.") +
    '</p><div class="mgh">📋 ' +
    a("Общие правила") +
    "</div>" +
    t([
      "Утром, после туалета, до еды и воды.",
      "Раз в 1–2 недели, в один и тот же день недели.",
      "Мягкая нерастяжимая сантиметровая лента. Прилегает плотно, но не сдавливает кожу, идёт параллельно полу.",
      "По голому телу, стоя ровно, мышцы расслаблены (кроме бицепса), обычное дыхание. Живот не втягивать.",
      "Каждую точку мерьте 2 раза и записывайте среднее. Руку и ногу — всегда с одной стороны.",
      "Не мерьте после тренировки, сауны или солёного ужина — тело задерживает воду.",
    ]) +
    '<div class="mgh">📏 ' +
    a("Точки замеров") +
    '</div><ul class="mgl">' +
    QeO.filter(e => oi[e[0]])
      .map(([e, n]) => "<li><b>" + a(n) + "</b> — " + a(oi[e]) + "</li>")
      .join("") +
    '</ul><div class="mgh">⚖️ ' +
    a("Как фиксировать вес") +
    "</div>" +
    t([
      "Утром после туалета, до еды и воды, без одежды или в одном белье.",
      "Одни и те же весы на ровном твёрдом полу (не на ковре).",
      "Взвешивайтесь 1 раз в неделю — в один и тот же день недели, в одних и тех же условиях.",
      "Вес колеблется на 0,5–2 кг за день из-за воды, соли, углеводов и цикла. Смотрите на тренд за 2–3 недели, а не на одно число.",
      "Женщинам: в дни перед менструацией вес и объёмы часто выше — это вода, не жир.",
    ])
  );
}
function _0() {
  return (
    "<h3>" +
    a("Как правильно делать замеры и взвешиваться") +
    '</h3><div style="margin-top:8px">' +
    Ul() +
    '</div><button class="btn primary wide" style="margin-top:12px" data-a="close">' +
    a("Понятно") +
    "</button>"
  );
}
function ii() {
  const t = o._mFor || null,
    e = t ? (rt && rt[t]) || [] : yt,
    n = e && !e._demo && e.length ? e[e.length - 1] : null,
    s = q(new Date());
  return (
    "<h3>" +
    a("Замеры тела") +
    (t ? " · " + y(t) : "") +
    '</h3><p class="muted" style="margin:6px 0 12px">' +
    a("Измеряйте утром, натощак, в одних и тех же точках. Можно заполнить только часть полей.") +
    '</p><details class="mguide"><summary>💡 ' +
    a("Как правильно мерить") +
    '</summary><div class="mgbody">' +
    Ul() +
    '</div></details><label><span class="flabel">' +
    a("Дата") +
    '</span><input class="field" type="date" id="mdate" value="' +
    s +
    '" max="' +
    s +
    '"></label><div class="mform">' +
    QeO.map(([i, l, r]) => {
      if (i === "bw") {
        const p = "kg",
          d = n && n[r + 1] ? at(p === "lb" ? Math.round((n[r + 1] / 0.45359237) * 10) / 10 : n[r + 1]) : "";
        return (
          '<label><span class="flabel">' +
          a(l) +
          ", " +
          a("кг") +
          '</span><input class="field" id="m_bw" inputmode="decimal" placeholder="' +
          (d || (!o._mFor && !o.mwho && PrG().w ? at(+PrG().w) : "") || "—") +
          '"></label>'
        );
      }
      const c =
        n && n[r + 1] ? Ya(i, n[r + 1]) : !o._mFor && !o.mwho && (i === "hgt" || i === "age") ? PrG()[i === "hgt" ? "h" : "age"] || "" : "";
      return (
        '<label><span class="flabel">' +
        a(l) +
        ", " +
        Va(i) +
        '</span><input class="field" id="m_' +
        i +
        '" inputmode="decimal" placeholder="' +
        (c || "—") +
        '"></label>'
      );
    }).join("") +
    '</div><div class="err" id="merr"></div><button class="btn primary wide" style="margin-top:8px" data-a="msave">' +
    a("Сохранить") +
    "</button>"
  );
}
function C0(t, e) {
  if (t.length < 2) return "";
  const n = 320,
    s = 120,
    i = t.map(d => d.v),
    l = Math.min(...i),
    r = Math.max(...i),
    c = r - l || 1,
    p = t.map((d, u) => [12 + (u * (n - 24)) / (t.length - 1), s - 14 - ((d.v - l) / c) * (s - 34)]);
  return (
    '<svg viewBox="0 0 ' +
    n +
    " " +
    s +
    '" style="width:100%;height:auto;margin:6px 0 4px"><polyline points="' +
    p.map(d => d.join(",")).join(" ") +
    '" fill="none" stroke="var(--accent)" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>' +
    p
      .map(
        (d, u) =>
          '<circle cx="' +
          d[0] +
          '" cy="' +
          d[1] +
          '" r="3.5" fill="var(--accent)"/>' +
          (u === 0 || u === p.length - 1
            ? '<text x="' +
              d[0] +
              '" y="' +
              (d[1] - 9) +
              '" text-anchor="' +
              (u ? "end" : "start") +
              '" font-size="11" fill="var(--fg)">' +
              Ya(e, t[u].v) +
              "</text>"
            : ""),
      )
      .join("") +
    "</svg>"
  );
}
function Kl(t) {
  const e = si(t);
  let s =
    "<h3>" +
    a(Qe.find(i => i[0] === t)[1]) +
    "</h3>" +
    (oi[t] ? '<p class="muted" style="margin:4px 0 6px;font-size:13px">📏 ' + a("Как мерить: ") + a(oi[t]) + "</p>" : "") +
    C0(e, t) +
    '<div class="rows">';
  return (
    [...e].reverse().forEach((i, l, r) => {
      const c = r[l + 1],
        p = c ? Math.round((i.v - c.v) * 10) / 10 : 0;
      s +=
        '<div class="row"><span>' +
        R(i.d) +
        '</span><span class="num">' +
        Ya(t, i.v) +
        " " +
        Va(t) +
        '</span><span class="mdelta ' +
        Mdc(t, p, o.mwho) +
        '" style="margin:0">' +
        (c ? (p > 0 ? "+" : "") + On(t === "bw" ? BwR(p) : p) : "—") +
        "</span>" +
        (yt && yt._demo
          ? ""
          : (() => {
              const d = t + "|" + i.d,
                u = o._mvd === d;
              return (
                '<button class="mvdel' +
                (u ? " on" : "") +
                '" data-a="mvdel" data-x="' +
                y(d) +
                '" aria-label="' +
                a("Удалить") +
                '">' +
                (u ? a("Удалить?") : "✕") +
                "</button>"
              );
            })()) +
        "</div>";
    }),
    s +
      (e.length ? "" : '<p class="muted">' + a("Пока нет замеров.") + "</p>") +
      '</div><button class="btn wide" style="margin-top:12px" data-a="madd">' +
      a("+ Добавить замеры") +
      "</button>"
  );
}
const L0 = {
    mvdel(t) {
      const [e, n] = String(t).split("|");
      if (o._mvd !== t) {
        ((o._mvd = t), k("light"));
        const c = w("#sheetBody");
        c && (c.innerHTML = Kl(e));
        return;
      }
      o._mvd = null;
      const s = zl(),
        i = aa(e),
        l = s && s.find(c => c[0] === n);
      if (!l) return;
      const v0 = s === yt && e === "bw" ? l[i] : 0;
      ((l[i] = 0), l.slice(1).some(c => c > 0) || s.splice(s.indexOf(l), 1), s === yt ? yd() : js(), v0 && CwDl(n, v0), k("ok"));
      const r = w("#sheetBody");
      (r && (r.innerHTML = Kl(e)), A());
    },
    ptab(t) {
      ((o.ptab = t), A());
    },
    mgcfg() {
      ((o.mgcfgOpen = !o.mgcfgOpen), k("light"), A());
    },
    mgcol(t) {
      const e = Object.values(re.cols).filter(Boolean).length;
      (re.cols[t] && e <= 1) || ((re.cols[t] = re.cols[t] ? 0 : 1), Oi(), k("light"), A());
    },
    mgmus(t) {
      const e = re.off.indexOf(t);
      (e >= 0 ? re.off.splice(e, 1) : re.off.push(t), re.off.length || (o.mgaddOpen = !1), Oi(), k("light"), A());
    },
    mgallon() {
      ((re.off = []), Oi(), k("ok"), A());
    },
    mgsrc(t) {
      ((o.mgsrc = t), k("light"), A());
    },
    mgw(t) {
      ((o.mgw = (o.mgw || 0) + +t), k("light"), A());
    },
    gper(t) {
      ((o.gper = t), k("light"), A());
    },
    gex(t) {
      ((o.gex = t), k("light"), A());
    },
    pwho(t) {
      ((o.pwho = t || ""), (o.gex = null), (o.mgw = null), (o.mwho = o.pwho || null), k("light"), A(), window.scrollTo(0, 0));
    },
    gbwadd() {
      const w0 = o.pwho || null;
      ((o.ptab = "meas"), (o.mwho = w0), A(), window.scrollTo(0, 0), G.madd());
    },
    mwho(t) {
      ((o.mwho = t || null), (o.confirm = null), A());
    },
    mwpick(t) {
      const e = w("#mwname");
      (e && (e.value = t), Ps());
    },
    macc() {
      const t = o._recvB;
      if (!t) return;
      if (!Be(Y((w("#mwname") || {}).value, 30) || t.c))
        return $t("coach", a("Сохранять замеры клиентов можно в тарифе «Коуч»."), () => {});
      let e = Y((w("#mwname") || {}).value, 30) || t.c || a("Клиент");
      ((e = je().find(s => I(s, e)) || e), (rt = rt || {}));
      const n = rt[e] || [];
      for (const s of t.list) {
        const i = n.findIndex(l => l[0] === s[0]);
        i >= 0 ? (n[i] = s) : n.push(s);
      }
      (n.sort((s, i) => (s[0] < i[0] ? -1 : 1)),
        (rt[e] = n.slice(-60)),
        js(),
        CiAx(e, t.ci),
        Lo(e, t.un),
        (o.seen = [t.h, ...o.seen].slice(0, 30)),
        nt.set("seen", JSON.stringify(o.seen)),
        (o._recvB = null),
        k("ok"),
        W(),
        (o.tab = "prog"),
        (o.ptab = "meas"),
        (o.mwho = e),
        (o.pwho = e),
        A(),
        window.scrollTo(0, 0));
    },
    mcdel() {
      if (o.confirm !== "mcdel") {
        ((o.confirm = "mcdel"), A());
        return;
      }
      ((o.confirm = null), delete rt[o.mwho], js(), (o.mwho = null), A());
    },
    async msend() {
      if (!yt || !yt.length || yt._demo) return;
      let t = Math.min(10, yt.length),
        e = "";
      for (
        ;
        t > 0 &&
        ((e = "b" + (await Zn({ v: 1, c: (go() || {}).n || we(), un: ha(), e: yt.slice(-t), ci: CcE((go() || {}).ci) }))),
        !(e.length <= 512));
      )
        t--;
      const n = Ye(e),
        s = yt[yt.length - 1],
        i =
          a("Мои замеры тела на ") +
          R(s[0]) +
          ": " +
          k0(s) +
          a(`.

Нажмите на ссылку, чтобы открыть замеры в приложении.`);
      try {
        localStorage.removeItem("tb_mreq");
      } catch {}
      if ((W(), ht)) {
        ($e(n, i), A());
        return;
      }
      (H(
        "<h3>" +
          a("Замеры для тренера") +
          '</h3><textarea class="linkbox" id="mbox" rows="7" readonly style="font-family:var(--body);font-size:13px;margin-top:12px">' +
          y(
            i +
              `
` +
              n,
          ) +
          '</textarea><button class="btn primary wide" style="margin-top:10px" data-a="mcopy">' +
          a("Скопировать") +
          '</button><p class="note">' +
          a("В Telegram эта кнопка сразу откроет выбор чата с тренером.") +
          "</p>",
        "msend",
      ),
        (o._mtext =
          i +
          `
` +
          n));
    },
    mcopy(t, e) {
      ms(o._mtext || "", "#mbox", e);
    },
    async mcadd(t) {
      if (!Be(t)) return $t("coach", a("Замеры клиентов доступны в тарифе «Коуч»."), () => {});
      (await Gn(), (o._mFor = t || o.pwho || o.mwho), H(ii(), "meas"));
    },
    gch(t) {
      ((o.gch = t), k("light"), A());
    },
    async mywell() {
      (await MWg(), k("light"), H(MWv(), "mywell"));
    },
    mwgo() {
      ((o._wa = []), (o._wmiss = 0), H(WForm(1), "mwform"));
    },
    async mwsave() {
      if (WMiss()) return;
      await MWg();
      const d = mt(),
        A_ = (o._wa || []).slice(0, 10),
        i = MWL.findIndex(x => x.d === d);
      (i >= 0 ? (MWL[i] = { d, a: A_ }) : MWL.push({ d, a: A_ }), MWL.sort((x, z) => (x.d < z.d ? -1 : 1)), (MWL = MWL.slice(-60)), MWs());
      if (LK()) {
        (k("light"), H(to(a("Ответы сохранены. Результат, динамика и подсказки откроются после оформления подписки.")), "tiers"), A());
        return;
      }
      (k("ok"), tt(a("Сохранено")), H(MWv(), "mywell"), A());
    },
    async clwell(t) {
      t = t || o._cln;
      if (!t) return;
      (await WLg(), k("light"), H(WLv(t), "clwell"));
    },
    async wreq(t) {
      if (!Be(t)) return $t("coach", a("Оценка состояния клиентов доступна в тарифе «Коуч»."), () => {});
      if (((t = t || o._cln), !t)) return;
      let e = "";
      try {
        e = (B.initDataUnsafe.user || {}).username || "";
      } catch {}
      const n = "w" + (await Zn({ v: 1, n: t, c: we(), u: e, ci: CiOf(t) || void 0 })),
        s = Ye(n),
        i =
          (we() || a("Тренер")) +
          a(
            ": привет! Оцени, пожалуйста, своё состояние за последнее время — 10 коротких вопросов, шкала от 1 до 10. Открой ссылку, отметь цифры и нажми «Отправить тренеру».",
          );
      if ((k("light"), ht)) {
        $e(s, i);
        return;
      }
      ((o._mtext =
        i +
        `
` +
        s),
        H(
          "<h3>" +
            a("Анкета для клиента") +
            " · " +
            y(t) +
            '</h3><textarea class="linkbox" id="mbox" rows="7" readonly style="font-family:var(--body);font-size:13px;margin-top:12px">' +
            y(o._mtext) +
            '</textarea><button class="btn primary wide" style="margin-top:10px" data-a="mcopy">' +
            a("Скопировать") +
            '</button><p class="note">' +
            a("В Telegram эта кнопка сразу откроет выбор чата с клиентом.") +
            "</p>",
          "wreqs",
        ));
    },
    wpick(t, e) {
      const [i, v] = String(t).split(":").map(Number);
      if (!(i >= 0 && i < 10 && v >= 1 && v <= 10)) return;
      ((o._wa = o._wa || []), (o._wa[i] = v), k("light"));
      const q = w("#wq" + i);
      q &&
        (q.classList.remove("miss"), q.querySelectorAll("button").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.x === t))));
    },
    async wsend() {
      if (WMiss()) return;
      const A_ = o._wa || [];
      const r = wgo() || {},
        d = mt(),
        n = "e" + (await Zn({ v: 1, c: r.n || we(), un: ha(), d, a: A_.slice(0, 10), ci: CcE(r.ci) })),
        s = Ye(n),
        ix = WIx(A_),
        i =
          a("Моя оценка состояния: ") +
          E(d) +
          " · " +
          WF1(ix) +
          `/10.

` +
          a("Нажмите на ссылку, чтобы открыть ответы в приложении.");
      try {
        localStorage.removeItem("tb_wreq");
      } catch {}
      if ((k("ok"), ht)) {
        ($e(s, i), W(), tt(a("Спасибо! Ответы отправлены тренеру.")));
        return;
      }
      ((o._mtext =
        i +
        `
` +
        s),
        H(
          "<h3>" +
            a("Ответы для тренера") +
            '</h3><textarea class="linkbox" id="mbox" rows="7" readonly style="font-family:var(--body);font-size:13px;margin-top:12px">' +
            y(o._mtext) +
            '</textarea><button class="btn primary wide" style="margin-top:10px" data-a="mcopy">' +
            a("Скопировать") +
            '</button><p class="note">' +
            a("В Telegram эта кнопка сразу откроет выбор чата с тренером.") +
            "</p>",
          "wsent",
        ));
    },
    kcledit(t) {
      const W_ = document.querySelector('.kclw[data-k="' + t + '"]');
      if (!W_) return;
      const tp = W_.querySelector("template");
      W_.outerHTML = tp ? tp.innerHTML : "";
      k("light");
    },
    wwpick(t) {
      const e = w("#wwname");
      (e && (e.value = t), k("light"));
    },
    async wacc() {
      const t = o._recvW;
      if (!t) return;
      const nm = Y((w("#wwname") || {}).value, 30) || t.c;
      if (!Be(nm)) return $t("coach", a("Сохранять оценки клиентов можно в тарифе «Коуч»."), () => {});
      let e = nm || a("Клиент");
      ((e = je().find(s => I(s, e)) || e), await WLg());
      const k_ = Object.keys(WL).find(s => I(s, e)) || e,
        L = WL[k_] || [],
        ix = L.findIndex(x => x.d === t.d);
      (ix >= 0 ? (L[ix] = { d: t.d, a: t.a }) : L.push({ d: t.d, a: t.a }),
        L.sort((x, z) => (x.d < z.d ? -1 : 1)),
        (WL[k_] = L.slice(-60)),
        WLs(),
        CiAx(e, t.ci),
        Lo(e, t.un),
        (o.seen = [t.h, ...o.seen].slice(0, 30)),
        nt.set("seen", JSON.stringify(o.seen)),
        (o._recvW = null),
        k("ok"),
        tt(a("Сохранено")),
        (o._cln = e),
        H(WLv(e), "clwell"));
    },
    mreqgo() {
      ((o._mFor = null),
        (o._mReqFlow = 1),
        Os().then(() => {
          (yt && yt._demo && (yt = []), H(ii(), "meas"));
        }));
    },
    async mreq(t) {
      if (!Be(t)) return $t("coach", a("Замеры клиентов доступны в тарифе «Коуч»."), () => {});
      if (((t = t || o.mwho || o.pwho), !t)) return;
      let e = "";
      try {
        e = (B.initDataUnsafe.user || {}).username || "";
      } catch {}
      const n = "k" + (await Zn({ v: 1, n: t, c: we(), u: e, ci: CiOf(t) || void 0 })),
        s = Ye(n),
        i =
          (we() || a("Тренер")) +
          a(
            ": сделай, пожалуйста, замеры тела и взвешивание. Открой ссылку — там подсказки, как правильно мерить, и форма. После сохранения нажми «Отправить тренеру».",
          );
      if ((k("light"), ht)) {
        $e(s, i);
        return;
      }
      ((o._mtext =
        i +
        `
` +
        s),
        H(
          "<h3>" +
            a("Запрос замеров") +
            " · " +
            y(t) +
            '</h3><textarea class="linkbox" id="mbox" rows="7" readonly style="font-family:var(--body);font-size:13px;margin-top:12px">' +
            y(o._mtext) +
            '</textarea><button class="btn primary wide" style="margin-top:10px" data-a="mcopy">' +
            a("Скопировать") +
            '</button><p class="note">' +
            a("В Telegram эта кнопка сразу откроет выбор чата с клиентом.") +
            "</p>",
          "mreqs",
        ));
    },
    async madd() {
      if (o.mwho && o.ptab === "meas") return G.mcadd(o.mwho);
      if (((o._mFor = null), !de("lite") && !Rs())) return $t("lite", a("Замеры тела доступны в тарифе «Лайт» или «Коуч»."), () => {});
      (await Os(), H(ii(), "meas"));
    },
    mhist(t) {
      H(Kl(t), "mhist");
    },
    msex(t) {
      try {
        if (o.mwho) {
          const e = JSON.parse(localStorage.getItem("tb_msexc") || "{}");
          ((e[o.mwho] = t), localStorage.setItem("tb_msexc", JSON.stringify(e)));
        } else (localStorage.setItem("tb_msex", t), PrS({ sex: t }, "meas"));
      } catch {}
      (k("light"), A());
    },
    mbwu(t) {
      o._mbwU = "kg";
      const e = {};
      for (const [i] of Qe) {
        const l = w("#m_" + i);
        l && (e[i] = l.value);
      }
      const n = (w("#mdate") || {}).value,
        s = w("#sheetBody");
      if (s) {
        s.innerHTML = ii();
        for (const i in e) {
          const l = w("#m_" + i);
          l && (l.value = e[i]);
        }
        n && w("#mdate") && (w("#mdate").value = n);
      }
      k("light");
    },
    mguide() {
      (k("light"), H(_0(), "mguide"));
    },
    async msave() {
      const t = (w("#mdate") || {}).value || q(new Date()),
        e = [t, ...Qe.map(() => 0)];
      let n = 0,
        s = "";
      if (
        (Qe.forEach(([r, c], p) => {
          const d = String((w("#m_" + r) || {}).value || "")
            .replace(",", ".")
            .trim();
          if (!d) return;
          let u = parseFloat(d);
          r === "bw" && (u = (o._mbwU || o.unit || "kg") === "lb" ? u * 0.45359237 : u);
          const h =
            r === "bw" ? u >= 30 && u <= 300 : r === "hgt" ? u >= 100 && u <= 230 : r === "age" ? u >= 10 && u <= 99 : u >= 10 && u <= 250;
          if ((r === "age" && (u = Math.round(u)), !h)) {
            s = a(c);
            return;
          }
          ((e[p + 1] = Math.round(u * 10) / 10), (n = 1));
        }),
        s)
      ) {
        const r = parseFloat(String((w("#m_bw") || {}).value || "").replace(",", "."));
        if (s === a("Вес тела") && (o._mbwU || o.unit) === "lb" && r >= 30 && r <= 300) {
          w("#merr").innerHTML =
            y(a("Вес в lb слишком мал. Похоже, вы ввели килограммы.")) +
            '<button class="btn wide" style="margin-top:8px" data-a="mbwu" data-x="kg">⇄ ' +
            a("Это кг — сохранить в кг") +
            "</button>";
          return;
        }
        w("#merr").textContent = a("Проверьте значение: ") + s;
        return;
      }
      if (!n) {
        w("#merr").textContent = a("Заполните хотя бы одно поле.");
        return;
      }
      const i = o._mFor || null;
      if (i) {
        await Gn();
        const r = (rt[i] = Array.isArray(rt[i]) ? rt[i] : []),
          c = r.find(p => p[0] === t);
        if (c) for (let p = 1; p <= Qe.length; p++) e[p] && (c[p] = e[p]);
        else r.push(e);
        (r.sort((p, d) => (p[0] < d[0] ? -1 : 1)),
          js(),
          (o._mFor = null),
          k("ok"),
          W(),
          (o.tab = "prog"),
          (o.ptab = "meas"),
          (o.pwho = i),
          (o.mwho = i),
          A());
        return;
      }
      (yt && yt._demo && (yt = []), (yt = yt || []));
      const l = yt.find(r => r[0] === t),
        b0 = o.bw;
      if (l) for (let r = 1; r <= Qe.length; r++) e[r] && (l[r] = e[r]);
      else yt.push(e);
      (yd(),
        setTimeout(() => {
          try {
            Es(!0);
          } catch {}
        }, 800),
        yt
          .map(c => c[0])
          .sort()
          .pop() === t && PrS({ w: e[8] || "", h: e[9] || "", age: e[10] || "" }, "meas"),
        e[8] &&
          yt
            .filter(c => c[8] > 0)
            .map(c => c[0])
            .sort()
            .pop() === t &&
          (CwPv(t, e[8], b0), (o.bw = e[8]), In()),
        k("ok"),
        W(),
        (o.ptab = "meas"),
        A(),
        (o._mReqFlow || go()) && ((o._mReqFlow = 0), H(H0(), "msent")));
    },
  },
  O0 = (() => {
    try {
      return new URL("privacy.html", location.href).href;
    } catch {
      return "https://million-tracker.github.io/app/privacy.html";
    }
  })();
function vd() {
  return (
    "<h3>" +
    a("Перед началом") +
    '</h3><div class="stack" style="gap:10px;margin-top:12px"><div class="pct"><b>🔞 ' +
    a("Million — для пользователей от 16 лет") +
    '</b><span class="muted" style="font-size:14px">' +
    a("Расчёт калорий и программы тренировок рассчитаны на взрослых и подростков от 16 лет.") +
    '</span></div><div class="pct"><b>🩺 ' +
    a("Это не медицинский сервис") +
    '</b><span class="muted" style="font-size:14px">' +
    a(
      "Программы, расчёт КБЖУ и советы носят общий информационный характер и не заменяют консультацию врача. Если у вас есть заболевания, травмы, беременность или вы принимаете лекарства — перед началом тренировок и диеты посоветуйтесь с врачом. Прекратите упражнение при боли, головокружении или плохом самочувствии.",
    ) +
    '</span></div><div class="pct"><b>🔒 ' +
    a("Ваши данные") +
    '</b><span class="muted" style="font-size:14px">' +
    a(
      "Тренировки, питание и замеры хранятся в вашем аккаунте Telegram. Мы не продаём и не передаём ваши данные. Подробнее — в политике конфиденциальности.",
    ) +
    '</span><button class="link" style="align-self:flex-start" data-a="privacy">' +
    a("Политика конфиденциальности") +
    ' →</button></div><div class="pct"><b>©️ ' +
    a("Авторские права") +
    '</b><span class="muted" style="font-size:14px">' +
    a(
      "Все права защищены. Запрещено копировать или использовать материалы, код и логотипы Million в коммерческих целях без письменного разрешения правообладателя.",
    ) +
    '</span></div></div><button class="btn primary wide" style="margin-top:16px" data-a="consent">' +
    a("Мне есть 16 лет, я принимаю условия") +
    '</button><button class="btn wide" style="margin-top:8px" data-a="under16">' +
    a("Мне меньше 16 лет") +
    "</button>"
  );
}
let Gl = null;
async function j0(t) {
  if (!ht) {
    t();
    return;
  }
  const e = await nt.get(["ok16", "tos1"]);
  if (e.ok16 && e.tos1) {
    t();
    return;
  }
  ((Gl = t), (o.lock = !0), H(vd(), "consent"), w("#sheet").classList.add("lock"));
}
