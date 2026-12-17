# Zone «Тренер ↔ клиент» (department `coach-client`)

Shared nodes and the conflict check: `CLAUDE.md`. Past bugs: `.claude/agents/coach-client.md`. Full bug history: PROJECT.md (api).
Principles in `CLAUDE.md`: isolation «Для себе / Для тренера», «the app never edits a coach's program».

## Карта кода
- Режим тренера `Se()`, клиенты `We()`/`o.cl`/`tb_cl`, username `Ve`/`Lo` (кроме своего `ha()`), `_i`, карточка клиента `sn`/`Fo`, чип доступа `ClAcc`, нижняя панель `nav.clnav`.
- План клиента: `pnew("client")`/`clplan`, `clgenm`, теги весов `PeT`/`PeP`/`PeS`, веса клиента `Ir`/`tp`/`Nn` (`t.who ?? t._hw`), `PCw`, копирование `pcpgo`/`PCp`.
- Ссылки: `psend`/`wksend`/`GSP` (`s`/`x`/`w`), синхронизация `Qs` → `/api/mplan/upd` (`LkA`/`LkO`), автоповтор неотправленного `ChgR`, сверка тренера с сервером `SrvC` → карточка `SrvB` (в `NtB`) → лист `SrvV` (`srvopen`/`srvgo`/`srvno`, `tb_srvc`/`tb_srvd`), `nc` ← `/api/mplan/many` (застрявшая дата `NcSt`, полученные ссылки `RlkA`/`RlkL`/`tb_rlk`), приём сам (`RcGo`/`RcAuto`, замена своих незавершённых `ec` → «Замінено ваш план», удалённое не возвращается `RDL`/`RdAdd`/`RdHas`/`RdV`/`rdback`; `racc`/`racw` остались для старых экранов), своя ссылка = превью (`RcOwn`, `own`), `RcD`, замена `del`/`PDel`/`PDC`/`PDCo`, `gu(PV)`/`Xi` превью.
- Входящие (11.12): тренер `IbS` → `/api/inbox/put` (`tok`/`un`), клиент `IbG` ← `/api/inbox/get {m:1}` → `ack` (с 13.12 и меню `m<id>` → `MnAuto`, зона `nutrition.md`); уведомления `NTF` (`tb_ntf` + облако `ntf`), `NtB`/`NtC`/`NtS`/`ntopen`/`ntclose`, тренеру — `NtGot` из `PGt` (`got`).
- Отчёт: `Qr` (поле `a`, `j`), разбор `Yi`/`Vi`/`RpAP`, вид `Ba`/`RpCh`/`RpW`/`RpSw`, изменения `PdE`/`PdF`/`PgH`/`PgL`, «по отчёту» `sp`/`RpM`, `Qp`.
- Доступ тренеру: снимок `zc()` → `/api/share/put` (`Es`, очередь событий `tb_shq`, `ShE`/`ShP`, `evr`), получение `Hs` → `kh`, `KhA`, `MSy`, история `Al`, `Pe` (`gone`), `HSh()`/`tb_sh`/`tb_shx`.
- Своё ↔ чужое: `OwnL(un)`, `Sh`, `racR`, `Qt` (отчёты строго по клиенту), `RnS`/`RnSc` («Перейменувати всюди»), объединение упражнений клиента `pwkmv`/`AlN`/`AlR`/`o.cfx._al` (подробно — `progress.md`).
- Оценка состояния `WQ`/`WForm`/`WRecv`/`wacc`/`MetaC`/`WChart`, данные от клиента `KCf`/`KCl`.
- Кейсы `CsBox`/`CsEd`/`CsMine`/`CsView`/`CsI`/`CsFrEd`, каталог `u0`/`p0`/`Ln`, прямая ссылка на анкету `CoP`/`CoL`/`CoF`/`CoLk`, «Записатися» `CoSB`/`cdsign`, номер анкеты `CoLnk`/`cdcplnk`, оплата клиента.

## Isolation details (audits 01.12)
- «Для себе» and «Для тренера» are two separate apps (owner 01.12): nothing moves between them. Plan editor has no «Для кого» switch: `pnew()` = own plan, `pnew("client")` / `clplan` = client plan.
  `PeT` tags sets (`_af`, person key `_pk`); `PeP` (end of `Et`, `pwhopick`) on a client change sets EVERY weight to the new client's last result (`PCw`, none = 0); from a blank client draft (`c:`) only weights still 0.
  `PeS` strips the tags in `psave`. `mpcreatec` does not copy the own menu.
- «Перейменувати всюди» (`rnsaveAll` → `RnS`, scope `RnSc`) renames only in its section; if the other section uses the exercise, a new catalog entry is made. Shared on purpose: name catalogs (`o.ex`, my foods, recent foods).
- A client without a name is a client: profile key `c:` (not saved, `GPK`/`ae`); `Ec`/`NcL`/`AutoW` use `who != null`; `PvT` and «Минулий тиждень» (`LWk`/`lwuse`) show nothing; `gmed` sets `_hw=""`; new client profile in `GPK` drops `ovr`/`swap`.
- Reports matched only within the same client (`Qt`): `racR`, `kh`, `Ml`; `Ir`/`PvT` read reports by `Qt` only (not `p.c`). Own body-weight series `Cr()` uses `yt` (not `zl()`).
- Workout with a client (`cloffgo`): `o.act.bw` = client's weight; report gets no coach `un`/`bw`. Own access link (`Sh`, `snap.un === ha()`) refused. Client analytics (`Mc`/`ul`) use the client's MET.
- Chain A → B → B's clients: copying plans (`pcpgo` → `PCp`) and `raccc` go through `PCw` (target client's last result via `tp({who})`, none = 0; `raccc` keeps weights only when author `c` is that client).
  Own links refused (`OwnL(un)`): measurements `b` (`S0`), wellbeing `e` (`E1`), menu `y` (`Uu`), own report `r`/`q` in `racR` («Это ваш отчёт»). Blank client name never matches own plans (`I(undefined,"")` is true): guards in `gcurbase`, `GSP`, `wksend`.
  B's snapshot to A (`zc` → `/api/share/put`) holds only B's own data.
- Own username is never a client's (bug 28.11, client «Ліля» vanished): `_i(name)` treats a client with my username (`ha()`) as me, `We()` hides it and drops it from clients that aren't me (repairs old data);
  `Lo(name, un)` (macc/wacc/mchkacc/report accept) ignores my username, `clunsave` refuses it.
- Data received from a client (owner 28.11): wellbeing (`WRecv`), measurements (`T0`), menu (`Ku`): sender matching a client (`KCf`: name case-insensitive or username via `Ve`) → `KCl` row + «Другой клиент» (`kcledit`, `<template>`); unknown → name field.

## Coach plans arrive by themselves; notices until «Закрити» (owner 11.12)
Owner: «план автоматически принимается клиентом без подтверждения … уведомления висят, пока их не закроют».
- Link (`s`, `x`, old inline codes): `fu` → `RcGo` → `RcAuto` saves at once with the old «Додати» rules (`RcD`/`del`, `ec`, `sid`/`wsid`, `seen`, `EmX`), no «Додати / Не зараз» screen. Same link again: plans still there → notice sheet;
  plans the client deleted or already did are NOT added again (below). Coach's own link (`RcOwn`: his client plan carries that `sid`/`wsid`, or `/api/mplan/get` says `own`) = preview only (`Xi(…,1)`, `gu(1)`). No «Зберегти як план клієнта» on a received single plan.
- Inbox: after `GSP`/`wksend`/`psend` → `IbS(who, code)` → `/api/inbox/put {id, tok (cl[].sh), un (Ve / cl[].u), c, lk}`; `to:1` → `IbOk` «✅ План надіслано — з’явиться в клієнта, щойно клієнт відкриє Million.» + «Надіслати також посилання» (`ibshare`), else share dialog.
- Program to a client (owner 16.12 «Одна ссылка с программой»): `GSP` sends the whole «Million складе» program as ONE `x` link (`W` pack with all workouts, `PDCo`) + one `IbS`; wait sheet «Готуємо посилання… · <N трен. · dates>».
  15.12–16.12 it went workout by workout (`GSPx`, removed): the client's chat filled with identical «Million» previews. Kept for series already received: client `NtSer` joins workouts with the same `g` into one card, coach `NtGot` makes one «План доставлено» card per `gs`.
  Button hints (owner 12.12): `Sd.psend` «Доставка сама: план з’явиться в календарі клієнта — натискати нічого не треба.», `Sd.wksend` «Увесь тиждень разом: …»; client help `ci.client` «План з’явиться сам: …» (no «Додати до моїх планів»).
  Client: `IbG()` 3 s after start, on visible, every 2 min → `/api/inbox/get` → `/api/mplan/get` → `RcAuto` → `/api/inbox/ack`. 404 = old server: inbox off 6 h (put: 1 h).
- Notices `NTF` = `localStorage.tb_ntf` + CloudStorage `ntf` (merged on start, closed wins) `[{k, t:"p"|"g", at, c|n, ids, m, d0, d1, rp, x}]`, closed kept 60 days, ≤40. Home (train, no workout) shows `NtB()` above everything — the screen help / «client» help (`HbI`) goes after `.ntl`, the start guide `Z0` comes after it in `s` (owner 12.12: the notice is always first, also for a new user):
  `t:"p"` «Новий план від тренера: <ім’я>. / Натисніть, щоб ознайомитися. Приймати нічого не потрібно.» (en «Your coach <name> sent a plan.») + range + «Замінено ваш план: …» (plans `ec` replaced); `t:"g"` «План доставлено: <Клієнт>» (ru «План доставлен: …», en «Plan delivered: …»).
  Texts are neutral by gender (owner 12.12): the name is a label after «:», never the subject of a past-tense verb («отримав», «надіслав йому», «відкрив вам доступ»).
  Client card / plan rows: «✓ План доставлено <дата>», pview «План доставлено {d}, чекаємо звіт» / «Посилання створено {d} — план ще не доставлено»; link preview `gu` «Програма тренувань від тренера: <ім’я>»;
  access: «Доступ відкрито: <ім’я>», `Jc` «Доступ ще не відкрито: <ім’я>. Надішліть запит…», client's message `Xc` «<ім’я>: відкриваю тобі доступ…». Bot (api 12.12): «✅ План доставлено: <ім’я>», «🏋️ Новий план від тренера: <ім’я>.».
  `ntopen`: one plan → `pview`, several → `NtS`, coach → `clcard`. «Закрити / Закрыть / Close» (`ntclose`) — a word, not ×.
- Coach «План доставлено» from `got` (`PGt` → `/api/mplan/got`, also start / visible / 2 min) → `NtGot`, only for plans sent after `tb_ntf0`, one per link.
- A coach plan replaces the client's plans of its day (owner 12.12, «План тренера заменяет все свои планы»): `ec(d, extra, KP)` removes the plans of that date
  without `who` that are NOT done (`done`, `st:"done"` stay), not the plan of the running workout (`o.act.pid`) and not a plan of the same delivery (`KP`: two coach plans
  on one day both stay); it returns the removed plans, and `RcAuto` lists ALL of them (except copies of the same link) in the notice `rp` (≤20): card «Замінено ваш план:
  «A» · date, «B» · date, «C» · date та ще N», sheet `NtS` the full list.
- Deleted stays deleted (owner 12.12): the client deleting a received plan (`pdel`, `pconfrep`) → `RdAdd` tombstone in `RDL` = `localStorage.tb_rdl` + CloudStorage `rdl`
  (merged on start / before a link or the inbox is handled: `RdLd`), `[code s…|w…|"", cpid, version hash, link at, deleted at, date+name hash]`, 180 days, ≤200.
  Version hash = `rh` (= `RcH(d)` of the received coach version, stored by `ec` and refreshed by `nc` on a coach update); a plan received before 12.12 uses
  «c»+hash of name + sets `co` (`RdK`), with neither the link `at`. `RcAuto` skips items with a tombstone of the same link + id + version (`RdHas`) and items already in
  the history (`o.hist` `cpid`). A changed plan (new version of the same link) or a new link adds as usual. Nothing left → no notice; opened by hand → sheet `RdV`
  «Ці тренування ви видалили» + «Повернути в календар» (`rdback` drops the tombstones of that link and adds them) / «Ці тренування вже виконано».
  Test: `tools/e2e/specs/coach-replace-own.spec.js`.
- Test `tools/e2e/specs/coach-inbox.spec.js`; mock server `/api/inbox/*` (`api.noInbox = true` = old server); older client apps (`phone({html})`) still press «Додати».

## Coach program for a client: replace, sync, client edits (01.12)
- Moves survive a minimize (16.12): `nt.set("plans")` marks an unfinished CloudStorage write in `tb_bk_pt` ({u, at, h = hashes of the confirmed list and of earlier unfinished writes, n = hash of this write}, `PlW`); the next start of the same Telegram user within 3 days takes `tb_bk_plans` (`PlB`) and writes it again — only if CloudStorage still holds the last confirmed list (hash `h`) or is broken; a newer list from another device stays. The client's `nc` asks about not-done coach plans from the last 60 days (17.12; 14 days on 16.12: a workout missed 20 days ago and moved forward never came). Test `coach-drag-reload.spec.js`.
- New generator program (`gmake` / `gman`) removes future undone plans of earlier programs (`gen`) of the same client (case-insensitive, name from `CLn`).
- Replaced sent plans: `PDel` adds ids to `del` of old links (client's `nc` removes them), `PDC` remembers per client (`tb_pdc`); next link (`GSP`, `wksend`) carries `del` (`PDCo`); `racw` → `RcD` removes them; `gu()` says how many. «Поиск планов» (`Ag`) skips them (`DXg`).
- Client edits stay on the client: received plans have no `who`, so `Qs`/`/api/mplan/upd` never run; server accepts `upd` only from the author. Snapshot carries only date moves (`pm` → `PMc`, «Клієнт переніс з …»).
  A coach update replaces the client's copy (`nc`); else the client's edits are kept. «Unchanged» = same `rh` (whole coach version: date, name, sets, comments); plans without `rh` (before 12.12) use `ck`, then `co` (sets only).
  A coach move onto a day that another workout of the SAME update leaves is not a conflict (`NW` in `nc`: new coach dates of this link; bug 16.12 Mon→Wed + Wed→Thu kept Mon at the client, test `coach-move-two.spec.js`).
  Coach revision (16.12, review 4a, test `coach-plan-rv.spec.js`): `Wi` (the one serializer of every sent workout: `GSP`, `wksend`, `psend`, `Qs`/`/api/mplan/upd`, `PDel`) gives the plan a permanent `id` if missing and keeps `rv` = revision: when the hash of date, name, sets, comments, units (`rvh`) changes, `rv` = max(rv + 1, seconds since 11.2023); the pack item carries `rv` (older clients drop it in `Ro`).
  Client: `Ro` keeps `rv`, `ec` stores it as `crv`; `nc` matches a plan with `cpid` only by that id (an old plan without `cpid` takes the single link `sid` once and stores `cpid`); `RvN`: both `rv` and `crv` known → apply only when `rv` > `crv` (equal = the client's edits stay); else the old `rh` / `ck` / `co` check (pack of an older coach app, plan received before 16.12 — it then stores `crv`). Order: `del` (RM) → id → version → day taken (`NW`, `CF`; a move blocked by her own plan keeps `crv` old so it is retried).
  Bug 16.12: the check by `co` alone took a comment-only change as unchanged and remembered it (`ck`), so the client kept the old comments (test `coach-edit-after-send.spec.js`).
- «Запланувати» in the client card → `clgenm` (generator side: `generator.md`).

## Weights in the coach's day editor (30.11)
`gmed` (`o.pe._tpl`) marks the client with `o.pe._hw`; `Ir`, `tp`, `Nn` take `t.who ?? t._hw`. Replacing an exercise (`prep` → `Zd`) takes the person's last result for the new exercise, else keeps sets; `paddnew` uses `tp`.
No trial weights for a coach's client (owner 01.12): `Ec` (`lr=lq||(t.who?0:gTW…)`), `NcL`, `AutoW` skip `BwS`/`gTW` when `who` is set.

## Access chip, notifications, history without subscription
- Client card header (`sn`) `ClAcc(t)` (owner 06.12): green «● Доступ відкрито з <дата>» (tap = «Оплата/Інше»): the date is `t0` from `/api/share/get` (first opening, seconds; kept in `Pe[..].t0`), without `t0` (older server, unknown) just «Доступ відкрито»; never the snapshot time `snap.at` (owner 14.12: «19 ч назад» looked like the opening time; the update time stays in «Інше» → «оновлено …»); amber «● Немає доступу» + «📩 Запросити» (`shask`); `Pe[..].gone` → «Доступ закрито» + «Запросити».
- Finished-workout event (`Kc`) and meals event go through queue `localStorage.tb_shq` (≤10, 3 days): `ShE(w)` on «Завершити» / plan done, sends after 0.6 s; `Es` sends with the snapshot (`ShP`: `text/plain`, `keepalive` while hidden),
  removes only after the server answers (`evr`); retried on hide / visible / load; server dedupes by workout id. `tb_sh` restored from `/api/status` `sh` unless closed (`tb_shx`). Subscription never blocks this.
- History without subscription (owner 03.12): fully open when coach access is on (`HSh()` = `tb_sh.on`); otherwise `LK()` still shows workouts from a coach plan (`from`) to send «Надіслати звіт тренеру».
  History tab and `hday` open when `HSh()` or `HCo()`, even if `Rs()` is false.

## Wellbeing check («Оценка состояния», owner 28.11)
Coach: client card → tile `clwell` → `WLv` → `wreq` sends link `w…`; client `WRQ0` → `WForm` (10 questions `WQ`, 1–10, `wpick`) → `wsend` link `e…` → coach `E1` → `WRecv` → `wacc` → storage `cwell`.
`r=1` items (soreness, stress) reversed; hints `WQ[i][4]` when normalized ≤5; guide, not a diagnosis. Meta-analysis (`clan`): `MetaC(t)` in `Hh` — 4 weeks vs previous 4 (workouts, adherence `PFx`, tonnage, weight,
wellbeing + `WChart`, reports). Self check: «Для себе» tile `mywell` (bottom row left, next to «Знайти тренера»; «Техніка вправ» in the top row of 3, `.qg5`) → `MWv` → `mwgo` (`WForm(1)`) → `mwsave` → `mwell` (`MWL`); self wording `WRes(…,1)`.

## Report (owner 08.12–09.12)
- Coach sees every ticked set (owner: builds the next plan from the report). `Qr`: `a` = per exercise ticked sets in order `[[w, r, t]]` (t 0 working / 1 warm-up / 2 ramp-up), `0` without warm-ups; `e[i][1]` stays working-only. `Yi` parses with `RpAP`.
  Snapshot `zc`: `x[4]` = same list (x[3] count kept); `KhA` copies into reports (`kh`, `clhrep`), «История» (`Al`) «Р 20×12 · П 35×8 · 50×8». `Ba` «Сделано»: warm-up (Р, green), ramp-up (П, amber) chips before working (`RpCh`; supersets `RpW`);
  «+ N разминочных…» only for old reports. «Результат клиента в прошлый раз» (`Qp`) shows them. «Составить следующий план по отчёту» («Скласти наступний план за звітом») / «Перенести на следующую неделю» (`sp`): `RpM` puts done sets in their slots. Both phones need this version.
- «Клієнт змінив ваш план» (Н3/Н4): `PdE(plan, done)` = same count, reps, types, weight equal unless plan weight 0; a weight typed where the coach left 0 / «власна вага» is NOT a change (`PdF`, `PgH`, `PgL`).
  Cardio (`ce()`) in `Ba`: «❤️ name» + «✓ Кардіо виконано» / «Не виконано» (+ «Поза планом», note), never «— кг · 1 повторення»; never a change; bot line «❤️ name ✓»; own history the same.
- Swap rows: `act.sw` → «- old» + «+ new» of «Під час тренування» merged (`RpSw`, 5th field = old name, kept by `Pch`): «<old> (за планом: …) — замінив на <new>: зробив …»; older apps «<new> — за планом … → зробив …». Groups parsed up to 8 (`Vi`).
- Cardio in link previews (`gu` week, `Xi` single plan) like own plans: ❤️, note, no «Робочий підхід — кг».

## Shared-access report gets the coach plan only when trained from it (09.12–11.12)
- Snapshot `zc` sends `h[7]`: coach plan id (`cpid`), `1` = coach plan without id, `0` = own workout (`h[5]`/`h[6]` 0 when empty); `pp` = cpids of the client's pending coach plans.
- `Wc(t, client, K)`: id → exactly that plan (any date); 0 → none; 1 / missing / id gone → undone plan with the same name (first 40 chars), nearest date within 14 days; exercise guess only for an unnamed workout of the same day.
  Never match a report by date when the id is known (owner 10.12: plan sent twice, Tue/Thu/Sat then Mon/Wed/Fri). `kh` sets `WcPP`; a guess (`WcOk`) never takes a plan in `pp` or made after the workout (`PcT` = creation date from «p<base36 time>»).
- `WcS` re-checks attached reports on each sync, gives back a wrong plan (`WcX`: plan-only rows go, `k`/`a` recomputed, plan not «done»). «На наступний тиждень» = report date + 7 days (`ap`).
  A report without any plan does not label everything «Вне плана» (`Ba`).
- Bug 11.12 (coach «Марія» → client «Аня»: the next-week plan showed «у плані 0» at the coach) led to `pp`/`WcOk`/`PcT`.
- Tests: `tools/e2e/specs/report-plan-other-day.spec.js` (also an older client app), `tools/e2e/specs/coach-calendar-next.spec.js`, `tools/e2e/specs/report-own-workout.spec.js`, `report-diff-cardio.spec.js`.

## Coach cases «Результати клієнтів» (owner 05.12)
- Catalog profile (`u0`): `CsBox(t)` after «about» — «Результати клієнтів · N», cards `CsCard` (before/after, name, `CsChips`), tap `csview` → `CsView` (photos, «📊 Дані Million» rows `CsRows`, text). List card `p0`: count `CsNw`; badge (owner 05.12 «выразительнее, иконка в стиле темы») `.cdcs` (icon `.cdcsi`/`CsIc`, stroke `var(--bg)`, «N кейси» + «Результати до і після» + ›, shine `cdsh`), card `.cdhas`; `.cdcsi.sm` in the profile heading; no 📈. Count `idx[uid].cs`; demo d1 `CSDEMO`; no limit on cases.
- Only the result (owner «только результат»): period, body weight, waist — no workouts or strength numbers.
- Coach: «Моя анкета в каталозі» (`Ln`) → `CsMine()` (`/api/case/mine`: ✅ / ⏳ / ✕; «Посилання», «Відкрити», «Видалити») → «＋ Додати кейс» (`csnew`) → `CsEd()` (`o.cse`): client chips (`We()`) or «Без даних Million», numbers `CsData(name)` (`rt` + snapshot `me(n).m`), rows hideable (`csoff`),
  photos `input.csfi` → `CsImg` (owner «сильно сжимает»: 1600 px ≤1.3 MB at .9, thumb 640 px ≤190 KB at .86; server ≤1.4 MB / 200 KB, request ≤3.2 MB) → `cssend` → `/api/case/put` → link `startapp=f<id>` (`CsShare`).
- Photos never cropped: `CsI(src, fr)` = blurred `img.csbg` (cover) + `img.csim` (contain) with framing `fr[k] = {s, x, y}` (`CsT`, scale 1–4, 3:4 frame); used in `CsPh`. «✥ Налаштувати кадр» (`csfr` → `CsFrEd`): drag, pinch, wheel (`CsP`/`CsGs`/`CsFS`, clamped),
  «Вмістити повністю» (`csfrfit`), «Заповнити рамку» (`csfrfill`), «Готово» / «← Новий кейс» (`csfrok`); Telegram «Back» re-renders `CsEd` (`bg`); `cssend` sends changed framings (`CsFo`) as `c.fr`.
- After sending: toast «✅ Надіслано на перевірку. Кейс з’явиться в анкеті після підтвердження.» + sheet `cssent` (`CsSent`). Waiting: «🕓 На перевірці · Чекає згоди клієнта» (`.csmr.csp`), own view badge «Цей кейс бачите лише ви» (`CsPh` `pend`).
- Trust (owner «подпись о достоверности»): published only after `/api/case/ok` from another account (coach gets «own» 403). `.cstrust` (`CsSh`) «Підтверджено клієнтами», «✓ Підтверджено клієнтом» (`.csok`), `CsView` «… · date» (`CsDt(c.ok)`) +
  «Фото, цифри й текст додав тренер. Million перевіряє згоду клієнта, але не самі фото.» (keep this honest line). Consent screen: «Погоджуючись, ви підтверджуєте, що на фото — ви, а результат справжній.» + «✅ Це я — погоджуюсь на публікацію».
- Consent flow: `CsF0` → `CsOkV`: «✅ Погоджуюсь на публікацію» (`csyes`) / «Не погоджуюсь» (`csno`); then «Зняти з публікації». Server `cs:<id>` (pending 30 days), `csl:<coach>`, `/api/case/put|mine|list|get|ok|del`, bot `cs_ok`/`cs_no`/`cs_off`.
- Views: distinct Telegram users (not coach/client): `CsHit(id, me)` → `/api/case/hit` once per device (`localStorage.tb_csv_<id>`); server `csvu:<id>:<uid>` (1 year), `csv:<id>`, `vw`. Eye `CsEye` + `CsVwT(n)`: `.csvw`, `#csvwn`, `CsMine`.
- Editing: «Змінити» (`csed` → `/api/case/get` → `CsEd()` with `o.cse.edit`) → `/api/case/edit`; a new photo (`o.cse.phc`) in a published case goes to `v.np`, waits for the client («Переглянути й підтвердити», `CsNpV`:
  «✅ Це я — підтверджую нові фото» `csnpy` / «Залишити попередні» `csnpn` → `/api/case/ok {np}`); list «📸 Нові фото чекають згоди клієнта».
- Questions (owner 05.12 «живий відгук»): only through the bot, contact hidden, only if the client ticked «Можна писати мені з питаннями про тренера» (`#csqa` → `/api/case/ok {qa}`; `csqat` → `/api/case/qa`; bot «🔕 Не отримувати питання» `csqoff:<id>`).
  «Можна запитати клієнта» / «Запитати клієнта про тренера» → `csask` → `CsAskV` → `/api/case/ask {id, q}` (5–500 chars, asker needs @username, one per case per 7 days `csq:<id>:<uid>`), bot «Відповісти». Privacy section 3.

## Moves that did not arrive (17.12, owner «Перенесённые ранее … не появились в моём календаре»; test `coach-restore-moves.spec.js`)
- Coach, unsent change: a plan with `who` + `sent` + `chg` (upload failed: no network, server error) is sent again quietly by `ChgR` → `Qs(p, 1, L)` (one `upd` per link): 3 s after start, on return to the app (`visibilitychange`), on `online`, every 2 min; ≤6 tries per plan until the next return / `online`; no toast. A quiet `Qs` that changed nothing does not save (`jt`) or re-render (`A`).
- Coach, calendar older than the server (a plans-list save cut off before 16.12): `SrvC` 5 s after start asks `/api/mplan/many` (the author gets his own versions, nothing is written) about the current link of every sent undone client plan, once per 6 h per link or when its plans change (`tb_srvc` {link: [time, hash of id+date+rv]}; a successful `Qs` drops the link from it). Links with `chg` are skipped (local is newer → `ChgR`).
  Server newer = some workout has `rv` > local `rv` (both known), else `at` > max(`sent`, `auto`) + 2 min. Newer and some dates differ → in-memory card on the coach home (`NtB` → `SrvB`): «На сервері новіші дати: N трен. · <ім’я> · Натисніть, щоб переглянути» → sheet `SrvV` (rows «name · old date → server date»; «Відновити» `srvgo` / «Залишити як є» `srvno`; Telegram «Назад» = closes the sheet, card stays).
  «Відновити» sets ONLY the dates of those plans (same id, same client `I(who)`, same link, not done), saves; nothing is uploaded (the server already has them). «Залишити як є» / «Закрити» remember the server version (`tb_srvd` {link: at}): the card never comes back for it. Never applied by itself.
- Client, stuck date: when the coach version is already known to the copy (`rv` = `crv`, or same `rh` / `ck` / `co`) but the coach date differs and the client did not move it herself (`NcSt`: no `mv`, or a coach update after her move `upd` > `mv`; received by an app that keeps `mv` = has `rcv`, 08.12+; not the running workout), `nc` applies only the coach date (day taken by her own plan → `cfd` + CF toast once, as for a move). Her other edits stay. A plan received before 08.12 (no `rcv`) is never touched. A stale own link (its `rv` < the copy's `crv`: the copy already got a newer coach version by another link) never applies its date, never frees a day in `NW` and does not overwrite `ck` (QA 17.12, app#344).
- Client, window: `nc` checks copies dated within 60 days and also asks every link received in the last 60 days (`RcAuto` → `RlkA` → `localStorage.tb_rlk` `[[id, received ms, server at seen]]` ≤80, + notices `p:w…`/`p:s…`; ≤60 ids per request; those extra links use `since` = last seen `at`, `RlkS`). A pack of another link updates a copy only by its coach id and only when `rv` > `crv` (strict); `del`, `sat` only from the copy's own link. Nothing is added: copies the client does not have (deleted, never received) are not re-sent (owner 17.12, option without item 5).

## Direct link to a coach profile (owner 17.12; test `coach-link.spec.js`, api smoke «coach link»)
- Link: `https://t.me/set_tracker_bot/train?startapp=coach_<№>__<label>` (e.g. `coach_12__ig_profile`). `/train` = the Web App short name every bot message already uses; `/million` does not exist unless the owner adds it in @BotFather.
- `<№>` = public profile number `pid` (server, api 17.12): counter `cpidn`, never reused; old profiles numbered once by publish time (`idxPid` in `/api/coach/list|me|put`, `/coaches`); the same coach gets the number back after delete + publish (`rec.cpid`). The Telegram ID is not in the link (the old `c<uid>` share link still works). `CoF` also accepts the catalog id (Telegram id) for robustness.
- App: `fu` sends every `start_param` starting with `coach` to `CoL` (before `t[0]==="c"` → `b0`, so «coach…» never opens the catalog list). `CoP` parses (`null` for garbage), `CoL` shows the card sheet `cdp` with «Завантажуємо…», loads `/api/coach/list` (`Il`) and opens `cdopen`; nothing under it, so Telegram «Back» closes the sheet → home. Unknown / hidden / no network → the sheet closes, no toast.
- Label: only the server writes it, from the signed initData (`srcOk`: the part after `__`, same `SRC_APP` channel rule, first label only; `/start coach_…` too). The app sends nothing extra.
- «Записатися» (`CoSB` in `u0`, not on the own profile; «Написати в Telegram» stays as a secondary button): `cdsign` → `/api/coach/sign {id}` → green box «Дякую! Тренер напише вам найближчим часом» + toast; 429 = «Заявку вже надіслано сьогодні»; no own username → hint to set one or write first; error → toast «Не вдалося надіслати…», button back; 403/404 (old server, profile gone) → opens the chat like «Написати» when the coach has a username.
- Server: bot message to the coach in the coach's language (name, @username or «без username», source = label / «посилання на вашу анкету» / «каталог тренерів»), button `https://t.me/<username>` or `tg://user?id=` (resent without it on BUTTON_USER_PRIVACY_RESTRICTED); one person → one coach once a day (`csg:<coach>:<uid>`, 1 day), own 403, hidden 404. Privacy sections 2–4 (17.12).
- «Моя анкета» (`Ln`) shows «Номер анкети №N», the ready link and «Скопіювати посилання» (`cdcplnk`); the owner bot command `/coaches` lists the number and the link of every profile.
