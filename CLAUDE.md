# Million — notes for Claude

**Before any work, read `PROJECT.md` in the private repository `million-tracker/api`** (project context: state, decisions, open tasks). **At the end of every task, update it there** (a PR in api; a change to `.md` only does not trigger the Worker deploy).

This file = what every agent needs. **Zone details: `docs/zones/<department>.md` — read the file of your zone and of every zone whose shared nodes you touch** (table «Общие узлы»). Old section → new place: `docs/zones/README.md`.

## Sources and build (22.12, owner «по очереди», review item 5)
**Never edit `index.html` by hand: it is built from `src/`.** Edit `src/`, run `node tools/build/build.js --stamp` (sets the version stamp and builds, 2 s; once before: `cd tools/build && npm ci`), commit `src/`, `index.html` and `biomech.txt` together.
`biomech.txt` = the biomechanics page with the 3D scenes, built too (22.12): the app loads it 4 s after the start or when the screen is opened (`BioLd`). Also never edited by hand.
The files of `src/app/` share one scope and run in the order of `src/app/main.js`; names are the same as in `index.html`. File map, rules, merge conflicts: `tools/build/README.md`. The job «build» on every PR fails when `index.html` differs from `src/`.
Where this file, a zone file or an agent file says «search in `index.html`», search in `src/` (`grep -rn "function X" src/app`). Run `node tools/build/format.js` before the commit. `src/` is public on GitHub: no personal data, no secrets.

## Departments («Отделы», owner 09.12)
The project is split into 10 departments, each with its own agent in `.claude/agents/<name>.md` (server: `million-tracker/api/.claude/agents/server.md`).
Agent file = owner's rules of the zone, past bugs («Прошлые ошибки»), checks; code map and details = `docs/zones/<name>.md`.

| # | Department | Agent | Zone file | Take it for |
|---|---|---|---|---|
| 1 | Генератор программ | `generator` | `generator.md` | «Million складе», «Складу сам», levels, formulas, rest, health limits, SEO program page |
| 2 | Тренировка | `workout` | `workout.md` | active workout, sets, superset/tri/quad, swap, rest timer, short version, lock screen plan, own history, Million keyboard, field observers |
| 3 | Тренер ↔ клиент | `coach-client` | `coach-client.md` | client card, client plan editor, links, report, coach access snapshot, notifications, wellbeing, cases, catalog, isolation |
| 4 | Питание | `nutrition` | `nutrition.md` | «Харчування», menu, КБЖВ, products, label photo, exclusions |
| 5 | Анализы | `labs` | `labs.md` | «Аналізи»: upload, PDF text, markers, units, ranges, review, search |
| 6 | Прогресс и замеры | `progress` | `progress.md` | Progress charts, 1RM, records, measurements, body weight, meta analysis, odometer 1 000 000, free tier, data export |
| 7 | Дизайн и переводы | `design-i18n` | `design-i18n.md` | look, themes, splash, home layout, mockups, texts and hints, uk/ru/en, exercise names, figures, technique review |
| 8 | Сервер, бот и подписка | `server` (api) | api `CLAUDE.md` | Worker, `/api/*`, KV, cron, bot, Stars subscription, Workers AI, deploy |
| 9 | Контроль качества | `qa` | — | mandatory check of every PR before «сливай», post-merge deploy check, report to the owner |
| 10 | Промо-ролики | `promo` | — | promo videos, covers, store screenshots, user instructions |

How to work with departments:
- Run a task in a department's zone through its agent (Agent tool, `subagent_type` = the agent name). The thread itself only splits the task, hands it over and reports.
- No double work: before starting, check open PRs (`gh api repos/million-tracker/<repo>/pulls?state=open`) and the project doc for the same zone; one zone = one agent at a time.
  A task across zones gets ONE lead department; the others are asked in turn (e.g. `labs` app change + `server` endpoint, texts by `design-i18n`), never in parallel on the same file part.
- **QA is mandatory:** `qa` checks the branch before merging.
- **Merge when green (owner 21.12: «если все тесты показали зеленое, сливать без моего подтверждения»):** when every check of the PR is green (e2e + audit uk/ru/en) and `main` has not moved ahead, merge it yourself without asking; then report to the owner. A red or unfinished run is never merged.
- A department that fixes a new bug adds one line to «Прошлые ошибки» of its agent file in the same PR.
- New rule or changed behaviour of a zone → its `docs/zones/<name>.md` in the same PR (not this file, unless it is a rule for everyone). New zone or changed map → agent file, zone file and this table.
  `.claude/` and `docs/` are internal (excluded in `pages.yml`) and hold no personal data.

## Version stamp (always update)
Footer `APF()` on every page: `Million · версия DD.MM · HH:MM`. Lives in `src/app/home/footer.js`, currently `const Hi="02.01 · 16:22"` (`node tools/build/build.js --stamp` updates it here and there).
**On every change pushed to the repository, update this stamp** to the current Kyiv time, format `DD.MM · HH:MM` (`TZ=Europe/Kyiv date`; `Europe/Kiev` silently gives UTC in the container). The owner uses it to tell which version is live.

## Work rules and the pre-merge checklist (owner 06.12)
1. **Saved data stays compatible.** When the shape of stored data (`tb_*`, CloudStorage, snapshot, server KV) or a calculation changes, old data must still open and give the same numbers: read the old shape, migrate on load,
   never reset counters or drop fields silently. Test with data saved by the previous version.
2. **One source of truth for calculations and terms.** Tonnage, 1RM, unit conversion (`LBC`, dumbbells `Dn`), set types, statuses and marker names live in shared functions — reuse them.
3. **No untranslated strings.** Every new or changed text exists in uk, ru and en (main app `a()` + `g.uk`/`g.en`, `LT([ru,uk,en])`, biomechanics `__LD`). The longest language fits buttons, tabs and badges on iPhone 13 width.
4. **Focused PRs.** One task per PR (logic separate from big layout/text changes). When architecture, commands or rules change, update this file / the zone file in the same PR and the project doc «Million-проект.md» right after.
5. **Pre-merge checklist** (all of it, then merge as soon as every test is green — no owner's word needed since 21.12 — after `git merge-base --is-ancestor origin/main origin/<branch>`):
   - the PR has the block «Что может сломаться» (section «Проверка на конфликты») and every department named there checked its zone;
   - `tools/button-audit.js` on every affected tab/sheet in uk, ru, en + manual clicks; zero `pageerror`;
   - Telegram «Back» on every new or changed screen and sheet: one step back, never closes the mini app;
   - screens with inputs checked with the keyboard open (Million keyboard and native): fields and bottom bars are not covered;
   - old saved data opens (rule 1); texts fit in all three languages (rule 3);
   - version stamp = current Kyiv time; no temp files, tokens or secrets in the diff;
   - after the merge: GitHub Pages workflow finished and the live page shows the new stamp.
6. **Report at the end of every task:** what changed, which screens and languages were checked, the final stamp (DD.MM · HH:MM Kyiv), known limits/risks, and «if the old version still shows, close and reopen the mini app» (Telegram WebView caches pages).
7. **The owner cannot open claude.ai artifacts on his iPhone** («This browser isn't supported»): designs, docs and canvases go to the chat as PNG pictures (long screens cut to phone height) or plain text as well as the link.

## Проверка на конфликты (обязательно, владелец 12.12)
Владелец: «если мы вводим изменение, оно влечёт последствия, например подёргивание экрана».
1. **Перед кодом** агент читает `docs/zones/<своя>.md`, таблицу «Общие узлы» ниже и файлы зон, чьи узлы задевает.
2. **В каждом PR (app и api) — блок «Что может сломаться»:**
   - какие общие узлы меняются (функции, ключи хранения, поля ссылок/снимка/API, CSS-классы, наблюдатели);
   - какие экраны и отделы ими пользуются (по таблице + `grep` вызовов в `src/app`);
   - старые данные: какие ключи/формы читаются, что будет со старым сохранённым;
   - старая версия приложения у другой стороны (тренер ↔ клиент, приложение ↔ сервер): что увидит телефон без обновления;
   - побочные эффекты: перерисовка, прокрутка, фокус, клавиатура, наблюдатели DOM, таймеры. «Ничего» — явно, с причиной.
3. **Задета чужая зона** → её отдел (агент) проверяет свою зону на этой ветке ДО QA и пишет в PR «<отдел>: проверено …».
4. **QA сверяет блок с diff:** каждый изменённый общий узел из diff должен быть в блоке; не хватает — PR возвращается.

## Общие узлы и кто от них зависит
Сверено с `index.html` 12.12 (`grep`). Меняешь узел → проверяешь все зоны строки.

| Узел | Что это | Кто зависит |
|---|---|---|
| `A()` (~790 мест), `H()`, `bg()`, `Jt`, `#sheetBody`, `G.__pvR` | перерисовка главного экрана; открытие листа / шаг «Назад»; ключ открытого листа | все отделы: лист с живыми данными перерисовывается сам после `A()` (как `pview`); «Назад» = `bg()` (labs `lbback`, кейсы `CsEd`); закрытый лист (`fe`) попадает в историю «Назад», только если его закрыл и следующий открыл один и тот же тап (`FeC`, 19.12) |
| клавиатура `gi`: `U()`, `Ht`, `vt()`, `kbM()`/`data-kbmain`, `SgUpd`/QuickType, `CarPos`/`TaL`/`TaHit`, `TypFx`, `#mkp` | ввод во все поля | тренировка (`wsv/win/rin`), генератор, питание (`fsave`, `mycsave`, `mpcreatec`), анализы (поиск `#lbq`, обзор), тренер (имена, кейсы), дизайн (анимация ввода) |
| MutationObserver: `NmF`/`NMS`, `jd`/`G0`, `miFit`/`miAll`/`#misp` | поля имён → `textarea.nmf`, авто-высота, ширина полей подходов | все экраны с полями имён и подходов (редактор плана, генератор, продукты, клиенты, анализы); риск — петли и самопрокрутка |
| подсказки кнопок `Hd`/`_d`/`.uhint` (`data-h`), вызов `Hd` прямо в `A()`; `o._keep` (карточка на месте после ✓) | подсказки под кнопками на всех экранах и листах | все отделы с кнопками из `Sd`; тренировка (прокрутка после ✓); риск — петля с MutationObserver (`Vl`), лишние/потерянные подсказки |
| `o.plans` (~200 мест), `ec()`, `RcAuto`, `RcD`, `EmA`/`EmX`, `nc` | планы календаря; приём плана тренера; пустая тренировка | тренировка, тренер ↔ клиент, генератор (`gmake`/`gman`/`ml`), главная («Заплановано», `NtB`), напоминания `RemS` |
| `To()` = `NmC(To0())`, `NmK`, `AlN`/`AlR`, `Qt` | единственный источник статистики, ключ названия, алиасы тренера | прогресс (`Hl`, графики), `MetaC`, кейсы `CsData`, `CfxW`, отчёты; генератор берёт историю через `ExK`/`QuB` |
| снимок `zc()` → `kh`/`Hs`, `Wc`/`WcS`/`WcOk`, `Es`/`ShE`/`ShP`, поля `h[5..7]`, `x[4]`, `pp`, `lb` | доступ тренеру и события | тренер ↔ клиент, анализы (`lb`), прогресс (замеры клиента), сервер (`/api/share/put`); у другой стороны может быть старая версия — поля только добавлять |
| ссылки/отчёт `Qr`/`Yi`/`Ba`/`Vi`, `GSP`/`wksend`/`psend`, `/api/mplan/*`, `/api/inbox/*`, журнал программ `/api/pg/*` (`JP…`, поле `pg` плана и элемента `Wi`, 19.12; клиент `JK…`, поле копии `pgk`, 20.12 — `nc` не трогает дату копии, которую ведёт журнал, `JKon`, и ждёт ответа журнала `JKwt`; тренер `JC…` читает журнал, `PMc` пропускает планы, которые ведёт журнал, `JCpm`, 20.12) | формат ссылок и отчётов | тренер ↔ клиент, тренировка (`sw`, `rj`, `p0`, `a`), сервер |
| `nt` (`nt.set` ~60 мест) / CloudStorage, `tb_bk_*`, `Ca`, `localStorage.tb_*`, журнал «сначала на телефон» `tb_q_*` (`Cq…`, 22.12, `docs/zones/data.md`: писать только `nt.set`/`nt.del`, читать `nt.get`); объединение списков двух устройств `Sy…` (24.12, `merge.js`) | хранилище | все; правило 1 (совместимость); выгрузка `DxC` читает ВСЕ ключи |
| запись клиентов `Zap…` (`booking.js`, 24.12): `ZapS()`/`tb_zaps`, очередь `tb_zapq`, `cl[].bk` (`ZapL`), `pay.bk`, `fa(имя)`, `/api/bk/*`, ссылка `book_…` | остаток занятий привязанного клиента — только с сервера | тренер ↔ клиент (`Po`/`du`/`clpaysave`/`clpaydel`/`cldel`/`clmergego`), тренировка (списание в `finish`), прогресс (`_p`, календарь истории), главная (`kp`, `I0`), сервер |
| проверка данных `Dv…` (`DvPl` в `jt`, `DvR1` в `An`, `DvCl` в `an`, `DvW`/`DvR`/`DvAct` в `mp`, `DvFood` в `Mu`, `DvMs`/`DvCm`, `DvLb`/`DvCLb`, `DvGen`), карантин `tb_quar`/`quar`, `z` | форма записей при загрузке и сохранении (`docs/zones/data.md`) | все отделы: новая форма записи → правило в `Dv…` и пример в `fixtures/dirty-data.json` |
| первый вход `Ob…` (`tb_ob`, лист `onb`), `GmPut`, `tb_food.pace` (`PcV` → `sd`/`od`), имя `tb_prof.nm` | переписка с тренером Million: профиль, норма, первая программа | дизайн (ведёт), генератор (`gmake` и вход пишут планы через `GmPut`), питание (`Ih`, `mpcalc`), «Назад» `bg()`, карточка «Ваш старт» `X0`/`Z0`, приветствие `HHd` |
| `LK()`, `LkB`, `Rs()`, `HSh()`, `RmOk` | тариф, «есть тренер», доступ открыт | прогресс (замок), история (`hday`), замеры `madd`, `MetaC`, своё самочувствие `MWv`, напоминания |
| `a()` (~3 100 вызовов `a("…")`), `g.uk`/`g.en`, `LT()`, `__T`/`__LD`, `Q` | переводы | все тексты; анализы (`LBU2`/`LBU3`/`LBK` через `LT`), биомеханика (`__LD`) |
| `Se()`, `We()`, `_i`, `ha()`, `Ve`/`Lo`, `I()`, `who`/`_hw`, `GPK` | режим тренера, клиенты, «я» | все экраны с данными клиента; изоляция «Для себе / Для тренера» |
| `ce()` (кардио), `SsN`/`SsJ`, `Dn`/`DBK`, `bt`/`WR` vs `BwR`, `CwL`/`WLb`, `tn` (Epley) | термины и формулы | тренировка, отчёт, история, генератор, прогресс, главная `HUr` |
| `It()`/`mp()`/`tb_actm`, `fu()` (`?go=`, ссылки) | старт приложения | тренировка, тренер (приём ссылок), напоминания, кейсы (ссылки `f`) |
| `.tpx`/`TypFx`/`mkfin`, темы `__tc`/`__tr`, `body.hnew`/`body.fnew` | общий вид | все экраны |

## General code rules
- **Saved data is checked on load** (owner 17.12, `docs/zones/data.md`): plans, history, reports, clients, active workout, menus, measurements, labs and generator profiles go through `Dv…` before the first render and plans / reports / clients again on every save (`jt`, `An`, `an`). Repaired only when unambiguous, otherwise moved to the quarantine `tb_quar` (30 days, in the export, «Відкладено записів: N» in Settings) — never dropped silently; correct records untouched. A new stored shape → its `Dv…` check + a broken example in `tools/e2e/fixtures/dirty-data.json`.
- **Uncaught errors are reported to the server by themselves** (16.12): `ErR(m, s)` at the start of the main script (window `error` + `unhandledrejection`, boot failure) → `/api/err` after 3 s, text cleaned on the phone by `ErC` (links, non-Latin text, long numbers, e-mails, long quotes removed), plus `Hi`, screen `o.tab/Jt`, last button `__PD.a`, `Q`, platform; network errors (`cloud-read`, `api N`, fetch) are skipped; one error once a day per phone, ≤10 a day (`tb_errd`). Owner reads them with `/errors` in the bot. Want a caught error reported too → call `ErR(e.message, e.stack)` in its `catch`. Never put user data into an error message.
- **No empty `catch {}` around more than one localStorage / Telegram / animation call** (owner 23.12): a background task → `catch (e) { ErB(e); }` or `.catch(ErB)` (code errors go to `/errors`, no network is skipped);
  an action of the person that needs the server («close access», «delete») never says «done» after a failure: say «Не удалось. Проверьте связь.» or queue it; a failed read is never «there is no data» (the next save would replace what is stored).
- **Never reuse a top-level function name.** A second `function X` silently overrides the first (06.12: sheet `ShP` overrode the snapshot sender, now `ShPv`). The build stops on a duplicate.
- **No DOM mutation loops.** A MutationObserver ignores its own writes and writes only on change (06.12: the plan editor scrolled by itself on iOS; `workout.md`).
- **The app never edits a coach's program for a client** (owner 06.12: «Приложение не должно само вносить никаких правок в программу клиента, которую написал тренер. Приложение не участвует в процессах между тренером и клиентом»):
  `AutoW` only for own programs, a 0 / «власна вага» stays 0 in the workout, client edits stay on the client (`generator.md`, `workout.md`, `coach-client.md`).
- **Isolation «Для себе / Для тренера»** (owner 01.12, two separate apps): the coach's weights never reach a client's program, a client's data never reaches the coach's own program or another client; programs, plans, menus,
  labs never move between the sections; a client without a name is a client (`who != null`); shared only the name catalogs (`coach-client.md`).
- **Removed by the owner — don't bring back unasked:** barbell of the week, «Вісник тренера» (`VIS()`), corridor (postponed), orbit rings in the splash, pigtails on figures (#178), new menu AI-glass/HUD (#208), technique card on the home screen,
  КБЖВ right-hand column in meals, barcode scanner, overhead press `ohp` / push press `pp`, «Додати / Не зараз» screen for coach plans, auto-recalculated weight «N кг з боку» in exercise comments (15.12).

## Product policy (owner, 20.11)
Million is (1) a smart, evidence-based navigator for the first workouts — it helps a beginner start safely and collect real statistics; it does not replace the person's own judgment or proper technique; and
(2) a full coach ↔ client ecosystem with gym geolocation and deep analytics; it logs workouts and nutrition and shows by itself where a deviation is.
Design every feature and hint in this spirit: guide, measure, explain — never overpromise. New rules name the source in the hint or say it is a Million estimate (sources: project doc «Научная-база-алгоритмов», `docs/zones/generator.md`).

## Languages
The app supports Russian, Ukrainian and English: main app `a()` (ru keys + `g.uk`/`g.en`), `LT([ru,uk,en])`; the biomechanics screen is written in Ukrainian and translated by `__T()` (`__LD.ru` / `__LD.en`). Details `design-i18n.md`.

**Texts of the interface** follow the owner’s rules of 02.01.2027: `docs/zones/design-i18n.md` «Rules for texts».

## Privacy policy and the public sources page (owner 28.11)
`privacy.html` (uk + en) must match what the app and the Worker really store and send. A new `/api/*` payload, KV key, longer TTL or a new kind of bot message → update sections 2–5 and 7 and the edition date.
As of 28.11 (+16.12 error reports `/api/err`, 14 days, no ID): coach access copy (`/api/share/put`, 120 days), tip line (`/api/tip`, ≤10 days), profile photos (`un:` 1 year, `avimg:` 3 days), shared food catalog (`/api/foods/add`), feedback, link plans/reports/menus (`/api/mplan/put`, 180 days).
Health marks and wellbeing answers stay on the device. `nauka.html` — public list of sources (uk + en, no code names), linked from privacy section 5; a new source goes into both #uk and #en.

## Screenshots of every change (mandatory)
After each change, screenshots of every affected screen in Playwright `devices["iPhone 13"]` (touch on, so the Million keyboard and press-and-drag work), in uk unless asked otherwise, sent to the owner with the summary —
including intermediate states (drag in progress, open keyboard).

## Automated tests on every PR (owner 08.12)
GitHub Actions «Tests» (`.github/workflows/e2e.yml`): Playwright scenarios in `tools/e2e/specs` and the button audit uk/ru/en × own/coach (`tools/e2e/audit.sh`, fails on any JS error). Wait for green, then merge without asking (owner 21.12); a red run has the report in its artifacts.
How it works and how to run locally: `tools/e2e/README.md` (fake Telegram + in-memory server, `page.act(...)`, keyboard helpers). Known unfixed bugs are `test.fail` tests: after fixing one, remove its `test.fail` in the same PR.
A changed covered flow may need its spec updated. api: `tools/test/smoke.mjs`.

## Before every push: test every button you touched (mandatory)
- Run locally: Playwright (`/home/claude/.npm-global/lib/node_modules/playwright` or `npm root -g`); route `https://million-tracker.github.io/**` to the local `index.html` with `context.route(...)` → `fulfill`, abort every other host, `goto` that URL.
  Demo data loads on first start (`tb_*`). Client plan: copy an item of `tb_plans`, set `who:"<name>"` and a date, save, reload. Open screens by a button with `data-a="<action>" data-x="<arg>"` (clicks go through `document` → `G[data-a](data-x, el)`).
- Audit: `node tools/button-audit.js index.html en out.json 3` — clicks every button on every tab and in every sheet; prints ERR and NOCHANGE. Coach mode: `tools/seed-coach.js` as 5th argument. Long tabs: `TAB=train R=0-12`.
  State restored on `/__blank`; changed inputs/focus count as an effect. Expected NOCHANGE: selected options, rest-timer buttons without a timer, current tab, «Add» with an empty field, Telegram-only actions.
- Per affected screen: click every `[data-a]` in every state (today / past / future plan, sent / changed, collapsed / open); the result is visible **immediately** (the open sheet updates itself); zero `pageerror`; uk, ru, en (`localStorage.tb_lang`).
- Known trap: most actions only call `A()`, which re-renders the main screen, not the open sheet (`#sheetBody`, key in `Jt`). A sheet with live data re-renders itself after `A()` — see `pview` (`G.__pvR`, called from `A()`).
