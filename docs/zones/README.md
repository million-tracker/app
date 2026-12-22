# Zone files: old CLAUDE.md section → new place (12.12)

Until 12.12 everything lived in one `CLAUDE.md` (124 KB, 76 sections), and every agent read it whole. Now `CLAUDE.md` keeps only the rules for everyone
(departments, version, work rules and checklist, «Проверка на конфликты», «Общие узлы», tests, buttons, screenshots, privacy, general code rules),
and each zone has its file here. The code map of a zone lives ONLY in its zone file (agent files `.claude/agents/<name>.md` keep the owner's rules, past bugs and checks).

Zone files: `data.md` (shapes of stored records and the data check on load, for every department), `labs.md`, `coach-client.md`, `workout.md` (with the Million keyboard and field observers), `nutrition.md`, `generator.md`, `progress.md`, `design-i18n.md` (splash, home, simulator, technique review, hints).
Server: api `CLAUDE.md` and `.claude/agents/server.md`. These files are internal: `pages.yml` does not publish `docs/` (and no `*.md`).

How to keep them: a new rule or changed behaviour of a zone goes into its zone file in the same PR; a rule for everyone goes into `CLAUDE.md`. Bug history in one line or into PROJECT.md (api).

| Old section (CLAUDE.md before 12.12) | New place (`docs/zones/…` unless CLAUDE.md) |
|---|---|
| Departments («Отделы», owner 09.12) | CLAUDE.md «Departments» (+ column «Zone file») |
| Version stamp (always update) | CLAUDE.md «Version stamp» |
| Work rules and the pre-merge checklist (owner 06.12) | CLAUDE.md «Work rules…» (+ checklist item «Что может сломаться») |
| No DOM mutation loops (bug 06.12, screen scrolled by itself) | CLAUDE.md «General code rules» (rule) + `workout.md` «Field observers» (details) |
| Product policy (owner, 20.11) | CLAUDE.md «Product policy» |
| New home screen (owner 30.11, assembled from Claude Design pieces) | `design-i18n.md` «Home screen» + odometer → `progress.md` «Odometer» |
| Active workout survives a Telegram restart (owner 30.11) | `workout.md` «Active workout survives…» |
| Workout plan on the lock screen (owner 02.12) | `workout.md` «Workout plan on the lock screen» |
| Workout reminders and the short version (owner 04.12, behaviour research: implementation intentions, Milkman 2021 megastudy) | `workout.md` «Reminders and the short version» |
| Tip of the day / praise (Telegram) | `workout.md` «Tip of the day» |
| Splash (intro animation, `src/app/home/splash.js`, rewritten 29.11) | `design-i18n.md` «Splash» |
| Technique review (main feature, owner 30.11) | `design-i18n.md` «Technique review» |
| Camera angle in the technique review (owner 30.11) | `design-i18n.md` «Technique review» |
| Languages | CLAUDE.md «Languages» + `design-i18n.md` «Languages» |
| Health limits in the program generator (evidence, owner 27.11) | `generator.md` «Health limits» |
| Generator progression and start weights (owner 07.12, formulas review `reports/generator-formuly-07-12.md`) | `generator.md` «Progression and start weights» |
| Level programs in «Million складе» (owner 08.12: «сильнее развести уровни», 10 programs per level) | `generator.md` «Level programs…» |
| «Запланувати» in a client card opens the last program (owner 08.12) | `generator.md` ««Складу сам» always opens the current program» |
| «Створити програму» in the generator (owner 03.12) | `generator.md` ««Створити програму»…» |
| «Складу сам» always opens the current program (bug 06.12, owner: «показує стару програму») | `generator.md` ««Складу сам» always opens the current program» |
| The app never edits a coach's program for a client (owner 06.12) | CLAUDE.md «General code rules» + `generator.md` «The app never edits a coach's program» |
| Food exclusions and digestive problems in the menu builder (evidence, owner 27.11) | `nutrition.md` «Food exclusions…» |
| Client wellbeing check («Оценка состояния», owner 28.11) | `coach-client.md` «Wellbeing check» |
| Free tier (no subscription, `LK()`; owner 28.11) | `progress.md` «Free tier» |
| Million keyboard caret (owner 28.11) | `workout.md` «Million keyboard» |
| QuickType strip and autocorrect of the Million keyboard (owner 11.12) | `workout.md` «Million keyboard» |
| Emoji panel of the Million keyboard like iOS (owner 11.12) | `workout.md` «Million keyboard» |
| Data received from a client (owner 28.11) | `coach-client.md` «Isolation details» |
| Own username is never a client's (bug 28.11, client «Ліля» vanished) | `coach-client.md` «Isolation details» |
| Sources of the algorithms (owner 28.11) | CLAUDE.md «Product policy» (rule) + `generator.md` «Sources of the algorithms» |
| Simulator figures (biomechanics screen) | `design-i18n.md` «Simulator figures» |
| Screenshots of every change (mandatory) | CLAUDE.md «Screenshots…» |
| Automated tests on every PR (owner 08.12) | CLAUDE.md «Automated tests…» |
| Before every push: test every button you touched (mandatory) | CLAUDE.md «Before every push…» |
| Privacy policy and the public sources page (owner 28.11) | CLAUDE.md «Privacy policy…» |
| Coach access chip next to the client name (owner 06.12) | `coach-client.md` «Access chip, notifications…» |
| Coach ↔ client data isolation (audit 01.12) | CLAUDE.md «General code rules» (principle) + `coach-client.md` «Isolation details» |
| Coach plans arrive by themselves; notices until «Закрити» (owner 11.12) | `coach-client.md` «Coach plans arrive by themselves…» |
| Coach program for a client: replace, sync, client edits (meta check 01.12) | `coach-client.md` «Coach program for a client…» |
| Weights in the coach's day editor of a client program (bug 30.11) | `coach-client.md` «Weights in the coach's day editor» |
| Body weight to 0.1 kg (bug 06.12, owner: «100 кг 100 г») | `progress.md` «Charts and body weight» |
| Dumbbells: weight of one dumbbell, step 1 kg (owner 02.12) | `workout.md` «Dumbbells and pounds» |
| Empty workout never blocks a plan (bug 03.12) | `workout.md` «Empty workout never blocks a plan» |
| Tap mark and typing animation (owner 03.12, from his promo video) | `design-i18n.md` «Tap mark and typing animation» |
| Product from a photo of the nutrition label (owner 03.12) | `nutrition.md` «Product from a label photo» |
| One main button above the Million keyboard in food sheets (owner 11.12, «Убрать кнопку готово. Оставить 1 кнопку добавить в меню») | `nutrition.md` «One main button…» + mechanism in `workout.md` «Million keyboard» |
| «Харчування» layout B «Тиждень зверху» (owner 04.12, picked from 3 mockups, `screens/kharchuvannia-makety/`) | `nutrition.md` «Screen «Харчування»» |
| Recipe line of a meal only while the meal is still that dish (owner 11.12, «Продукты которые вписываются пользователем должны отображаться») | `nutrition.md` «Recipe line…» |
| «Харчування» layout (owner 03.12, after the top-5 comparison) | `nutrition.md` «Screen «Харчування»» |
| Merge a client's exercise into another (owner 03.12) | `progress.md` «Merge a client's exercise» |
| Exercise names that differ only in spelling are one exercise in the stats (bug 07.12) | `progress.md` «Stats: one exercise under different spellings» |
| «Вивантажити мої дані» — export of all own data (owner 07.12) | `progress.md` ««Вивантажити мої дані»» |
| Glowing peaks and dips on the 1RM chart (owner 03.12) | `progress.md` «Charts and body weight» |
| Names of any length: auto-growing name fields (owner 03.12) | `workout.md` «Field observers» |
| Coach notification about a client's workout (bug 03.12) | `coach-client.md` «Access chip, notifications, history without subscription» |
| Hint texts rewritten (owner 05.12, «понятная версия для пользователей») | `design-i18n.md` «Languages» |
| Coach cases «Результати клієнтів» (owner 05.12) | `coach-client.md` «Coach cases» |
| «Аналізи» — lab results tab (owner 06.12, free for everyone) | `labs.md` «Tab and data», «Adding…», «Coach side and isolation» |
| Lab markers and units (owner 07.12) | `labs.md` «Units and marker rules» |
| One sheet = one study (bug 10.12, Esculab order sent as 4 screenshots became «Аналіз 1 з 4» dated by the birth date) | `labs.md` «Adding…» (one sheet = one study) |
| Stored studies are never overwritten by a failed read; one order number ≠ one study (bug 10.12, owner: «one result left of ~100 pages») | `labs.md` «Stored studies are never lost» + «Adding…» |
| PDF text layer: reference columns, patient privacy, more markers (owner 09.12, 10 Esculab sheets of a client) | `labs.md` «Adding…» (PDF text layer) + «Units and marker rules» |
| Search in «Аналізи» (owner 08.12) | `labs.md` «Search» |
| «Розбір аналізів» — review of lab results by rules (owner 06.12) | `labs.md` ««Розбір аналізів»» |
| «Аналізи» redesign (owner 06.12, from the Claude Design mockup «Million — Аналізи: новий інтерфейс») | `labs.md` «Tab layout» |
| Removed exercises: overhead press and push press (owner 08.12) | `generator.md` «Removed exercises» + CLAUDE.md removed list |
| Coach sees every ticked set of a client workout (owner 08.12) | `coach-client.md` «Report» |
| The workout never fills a planned weight by itself (owner 08.12) | `workout.md` «The workout never fills a planned weight» |
| Exercise comment: swap removes it, comment text never changed by the app (owner 15.12; «N кг с боку» recalculation removed) | `workout.md` «Exercise comment and exercise card» |
| «Що працює · Де найважче · Кому обережно» in the exercise card (owner 09.12, for all users) | `workout.md` «Exercise comment and exercise card» |
| Coach report: what counts as «Клієнт змінив ваш план», cardio as cardio (owner 09.12, Н3/Н4) | `coach-client.md` «Report» |
| Shared-access report gets the coach plan only when it was trained from it (bug 09.12) | `coach-client.md` «Shared-access report…» |
| «Аналізи» list and sheet after Діла, steps 1–2 (owner 11.12) | `labs.md` «Tab layout» |
| Superset → tri-set → quad set (owner 04.12) | `workout.md` «Superset → tri-set → quad set» |
| Pounds next to kilograms in reports and the workout (owner 08.12) | `workout.md` «Dumbbells and pounds» |
| «×» on home notice tiles (owner 08.12) | `design-i18n.md` «Home screen» |
| Coach's tips in the program generator (owner 03.12; was glued to the end of «The app never edits…») | `generator.md` «Coach's tips» |

## Источник и шаги воронки (владелец 16.12, api `/stats`)
- `?startapp=<метка канала>` (`ig_…`, `collab_…`, `olx`, `seo`, `tt_…`, `tg_…`) — не ссылка приложения: обработчик `start_param` выходит сразу (иначе `seo` открывался как план `s…`, `collab_…` как ссылка тренера `c…`). Метку сохраняет сервер из `initData` при `/api/status` (первая метка, не перезаписывается). Новые префиксы ссылок приложения не должны совпадать с этими метками.
- `FnS()` (через 5 с после запуска и раз в минуту): шаги карточек «Ваш старт» `X0()` (биты 1–16) и «Первые 14 дней тренера» `rg()` (биты 32–1024) одним числом `fn` в `/api/status`, только когда появился новый шаг (`localStorage.tb_fn`). Только «да/нет», без содержимого; не в демо и не у владельца. Меняешь шаги `X0`/`rg` — порядок битов не трогать, новые шаги только в конец (сервер `FN_MAX`, тексты `/stats`).

Code: since 22.12 the code is in `src/` by department (file map in `tools/build/README.md`); «`index.html`» in older text of these files = the built file, search in `src/`.
