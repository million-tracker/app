o.cd = o.cd || {};
const P0 = {
  consent() {
    const t = String(Date.now());
    (nt.set("ok16", t), nt.set("tos1", t), (o.lock = !1), w("#sheet").classList.remove("lock"), W(), k("ok"));
    const e = Gl;
    ((Gl = null), e && e());
  },
  under16() {
    H(
      "<h3>" +
        a("Million пока недоступен") +
        '</h3><p class="muted" style="margin:8px 0 16px;line-height:1.5">' +
        a("Сервис предназначен для пользователей от 16 лет. Тренироваться безопаснее под присмотром тренера в зале или школьной секции.") +
        '</p><button class="btn wide" data-a="consentback">' +
        a("Назад") +
        "</button>" +
        (ht && B.close ? '<button class="btn wide" style="margin-top:8px" data-a="appclose">' + a("Закрыть приложение") + "</button>" : ""),
      "consent",
    );
  },
  consentback() {
    H(vd(), "consent");
  },
  appclose() {
    try {
      B.close();
    } catch {}
  },
  privacy() {
    const t = O0;
    ht && B.openLink ? B.openLink(t) : window.open(t);
  },
};
/* 22.12: the biomechanics page with the 3D scenes (600 KB, a fifth of the download) is a file next to index.html, not a part of it: BioLd() takes it quietly 4 s after the start (start.js) or when the screen is opened */
const BioF = __FILE__("biomech/page.html", "biomech.txt");
