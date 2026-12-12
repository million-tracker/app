# Million — notes for Claude

**Before any work, read `PROJECT.md` in the private repository `million-tracker/api`** (project context: state, decisions, open tasks). **At the end of every task, update it there** (a PR in api; a change to `.md` only does not trigger the Worker deploy).

## Departments («Отделы», owner 09.12)
The project is split into 10 departments, each with its own agent in `.claude/agents/<name>.md` (server: `million-tracker/api/.claude/agents/server.md`).
Every agent file holds: its zone, a code map, the owner's rules for the zone, past bugs of the zone and the checks it must run.

| # | Department | Agent | Take it for |
|---|---|---|---|
| 1 | Генератор программ | `generator` | «Million складе», «Складу сам», levels, formulas, rest, health limits, SEO program page |
| 2 | Тренировка | `workout` | active workout, sets, superset/tri/quad, swap, rest timer, short version, lock screen plan, own history, Million keyboard |
| 3 | Тренер ↔ клиент | `coach-client` | client card, client plan editor, links, report, coach access snapshot, notifications, wellbeing, cases, catalog, isolation |
| 4 | Питание | `nutrition` | «Харчування», menu, КБЖВ, products, label photo, exclusions |
| 5 | Анализы | `labs` | «Аналізи»: upload, PDF text, markers, units, ranges, review, search |
| 6 | Прогресс и замеры | `progress` | Progress charts, 1RM, records, measurements, body weight, meta analysis, odometer 1 000 000 |
| 7 | Дизайн и переводы | `design-i18n` | look, themes, splash, home layout, mockups, texts and hints, uk/ru/en, exercise names, figures |
| 8 | Сервер, бот и подписка | `server` (api) | Worker, `/api/*`, KV, cron, bot, Stars subscription, Workers AI, deploy |
| 9 | Контроль качества | `qa` | mandatory check of every PR before «сливай», post-merge deploy check, report to the owner |
| 10 | Промо-ролики | `promo` | promo videos, covers, store screenshots, user instructions |

How to work with departments:
- Run a task in a department's zone through its agent (Agent tool, `subagent_type` = the agent name). The thread itself only splits the task, hands it over and reports.
- No double work: before starting, check open PRs (`gh api repos/million-tracker/<repo>/pulls?state=open`) and the project doc for the same zone; one zone = one agent at a time.
  A task across zones gets ONE lead department (where the main logic lives); the others are asked in turn (e.g. `labs` app change + `server` endpoint, texts by `design-i18n`), never in parallel on the same file part.
- **QA is mandatory:** before asking the owner for «сливай» the `qa` agent checks the branch (its full list); merge only after QA said «готово» and the owner gave the word.
- When a department finds and fixes a new bug, it adds one line to «Прошлые ошибки» of its agent file in the same PR, so the next task does not repeat it.
- New zone or a changed map: update the agent file and this table in the same PR. Agent files are internal (`.claude/` is excluded in `pages.yml`) and hold no personal data.

## Version stamp (always update)
The app shows a version label at the bottom of every page (footer `APF()`, with © and the privacy policy): `Million · версия DD.MM · HH:MM`.
It is a hardcoded constant in `index.html`, currently `const Hi="12.12 · 11:58"`
(the variable name may change after a rebuild — search for `a("версия")` to find it).

**On every change pushed to the repository, update this stamp** to the current date
and time in Kyiv (Europe/Kiev), format `DD.MM · HH:MM`. The owner uses it to tell
which version is live.

## Work rules and the pre-merge checklist (owner 06.12)
1. **Saved data stays compatible.** When the shape of stored data (`tb_*`, CloudStorage, snapshot, server KV) or a calculation changes,
   old data must still open and give the same numbers: read the old shape, migrate on load if needed, never reset counters or drop fields
   silently. Test with data saved by the previous version.
2. **One source of truth for calculations and terms.** Tonnage, 1RM, unit conversion (`LBC`, dumbbells `Dn`), set types, statuses and
   marker names live in shared functions — reuse them, never re-implement a formula on a new screen.
3. **No untranslated strings.** Every new or changed text exists in uk, ru and en (main app `a()` + `g.uk`/`g.en`, `LT([ru,uk,en])`,
   biomechanics `__LD`). Check that the longest language still fits buttons, tabs and badges (no wraps or cut words on iPhone 13 width).
4. **Focused PRs.** One task per PR (logic separate from layout/texts when they are big), so a regression can be found and reverted fast.
   When architecture, commands or rules change, update `CLAUDE.md` in the same PR and the project doc «Million-проект.md» right after.
5. **Pre-merge checklist** (all of it, then merge only on the owner's word «сливай» and after `git merge-base --is-ancestor origin/main origin/<branch>`):
   - `tools/button-audit.js` on every affected tab/sheet in uk, ru, en + manual clicks; zero `pageerror`;
   - Telegram «Back» on every new or changed screen and sheet: it returns one step, never closes the mini app by accident;
   - screens with inputs checked with the keyboard open (Million keyboard and native): fields and bottom bars are not covered;
   - old saved data opens (rule 1); texts fit in all three languages (rule 3);
   - version stamp set to the current Kyiv time; no temp files, tokens or secrets in the diff;
   - after the merge: GitHub Pages workflow finished and the live page shows the new stamp.
6. **Report at the end of every task:** what changed, which screens and languages were checked, the final version stamp (DD.MM · HH:MM Kyiv),
   known limits/risks, and the note «if the old version still shows, close and reopen the mini app» (Telegram WebView caches pages).
7. **The owner cannot open claude.ai artifacts on his iPhone** («This browser isn't supported»): designs, docs and canvases always go to the chat
   as PNG pictures (long screens cut to phone height) or plain text as well as the link.

## No DOM mutation loops (bug 06.12, screen scrolled by itself)
The width fitter of set inputs (`miFit`/`miAll`, hidden measuring span `#misp` in `body`) is driven by a MutationObserver on `body`; writing the span's text
used to trigger that observer again → `miAll` + the textarea auto-grow `G0`/`jd` (height auto → px on every `textarea.cin`/`.nmf`) ran on EVERY frame.
On iOS this made the plan editor scroll by itself (owner video 06.12). Now both observers ignore mutations of `#misp`, `miFit` writes text/width only when
they change, and `jd` skips a textarea whose value and width did not change (`t._jv`). Any new MutationObserver must not react to its own writes.

## Product policy (owner, 20.11)
Million is (1) a smart, evidence-based navigator for the first workouts — it helps a beginner start safely
and collect real statistics; it does not replace the person's own judgment or proper technique; and
(2) a full coach ↔ client ecosystem with gym geolocation and deep analytics.
Smart analytics and deviation control: the app logs workouts and nutrition, tracks progress, volume and
calories, and highlights lapses by itself — if someone drops out of the schedule or drifts off their
calories, it pulls the last week and previous periods and shows exactly where the deviation is.
Design every feature and hint in this spirit: guide, measure, explain — never overpromise.

## New home screen (owner 30.11, assembled from Claude Design pieces)
Home = tab train without a workout (`o.tab==="train"&&!o.act`): the brand bar is hidden (`body.hnew`) and `#view` starts with
`HHd()` (avatar with the first letter or Telegram photo, date, «Привіт, <name>» — uk vocative `HVoc`, round `?` = `help` and gear = `setopen`)
and `xr()` — capsule switch «Я / Тренер» (`.hsw`, knob `.hswk` slides; can be dragged, pointer handlers right after `HnG`; `homeseg` animates from the old side).
Only one block is shown. «Я»: `ODO()` — drum counter of ALL sets — warm-up, ramp-up and working (owner 05.12; was working only; header «Кожен підхід рахується» (owner 05.12: motivating texts, drums unchanged); bottom line «Ще N — і рубіж G ваш», from 80 % of the step «Майже! Ще N до G»; week «🔥 +N цього тижня», with no sets this week «Тиждень чекає 💪»; no reset: after the update the drums count up from the old working-only total, owner 05.12 «пусть идёт»), bar to the nearest step `OSt`
(100, 500, 1 000, 2 500 … 1 000 000; owner: count sets, not kg). Goal in the header right (owner 03.12, brand accent): `.odog` = small «МЕТА» + large «1 000 000» in the gold fill with glow and a slow shine sweep (`odgs`, off with reduced motion); light themes use a darker fill, after a new workout the drums count up from the last shown total (`tb_odo`) by 1 set per second (owner 02.12): `OdS` = value on screen
(no `tb_odo` yet = no count), `HnG()` after render starts `OdoK` (setInterval 1 s, saves `tb_odo` every step, pauses while `.odo` is off screen/app hidden,
so the next open continues), `OdoU` updates drums, bar and «ще N до …»; drums have 11 cells (0–9,0) so 9→0 rolls forward; reduced motion = no count.
The barbell of the week (plates per workout) was built and then removed by the owner 30.11 — don't bring it back unasked.
Then the old blocks (plan of the day, tiles, week, start). «Заплановано · N» (owner 02.12): card `.hup`, rows `HUr()` — date badge (weekday + day), plan name with the «Тиж. N ·» prefix moved to the second line with the exercise count; tap = `ptog` opens the exercise list + «⇄ Поміняти місцями» / «Змінити →»; 3 rows max, the rest = «Ще N — у календарі →» (`calopen`). No «Показати»/«Календар» in the header (the old `uphide` fold is gone). «Тренер»: the old coach blocks right under the switch. The «Вісник тренера» (`VIS()`: client who needs attention, «Написати», records, new reports) was built and removed by the owner 30.11 — don't bring it back unasked. Gear moved to the top right — hint texts say so.
The corridor (deviation block, direction B) is postponed by the owner.

## Active workout survives a Telegram restart (owner 30.11)
iOS may unload Telegram while the phone is locked mid-workout; the mini app then starts cold. `It()` saves `o.act` with a save time
`_sv` to Telegram CloudStorage and also to `localStorage.tb_actm` (a CloudStorage write can be lost when Telegram is killed).
`mp()` takes the local copy when it is the same workout (`id`) and newer; cloud without a workout clears the local copy.
The splash is skipped while `tb_actm` exists, so a reopened app goes straight to the workout.

## Workout plan on the lock screen (owner 02.12)
The owner does not want to keep the phone on during a workout. During a workout the bot keeps ONE message
(normal notification: silent `disable_notification` messages did not reach the iPhone lock screen, owner 02.12) with the sets still to do, current exercise first (`LsPt`, owner 03.12: every exercise is «1️⃣Name:» (keycap number in order, `Nk`: 10 = 🔟, 11+ = digit keycaps; owner 03.12, was 💪) + a line of sets «50×20 • 90×15 • 150×12» — no Р/П marks, no ⏱ timer (it does not tick on the lock screen); equal sets «45×12 — 3» (owner 03.12; the Telegram push preview cuts the text at ~250 chars, the word «підходи» got cut); iOS shows 4 body lines = current + next exercise; the server adds «🏋️ » unless the text starts with 💪 (app since 03.12 00:20) or a keycap digit; one block per remaining
exercise), so the plan shows on the lock screen. `LsPs` → `POST /api/wplan {t, m, l}` (server deletes the old message `m`, sends the new
one, returns its id). Sent ONLY when the app is hidden (phone locked, `LsPs(0,1)` from visibilitychange): Telegram shows no
notification for a message that arrives while the app is open (owner tested 02.12: message in the chat, nothing on the lock screen), so the
app passes `d:10` and the server waits 10 s (25 s worked, owner 02.12 «через минуту»; 10 s is a test to make it faster) before sending (`ctx.waitUntil` keeps it alive if the connection drops). Every lock sends a fresh
message. The answer (message id) is usually lost while the phone is locked, so the SERVER keeps the ids (KV `wpm:<uid>`) and deletes old copies
itself (owner test 02.12: copies piled up). `{del}` when the app becomes visible again and when the workout ends (also retried on the next visible / 6 s after load). Message id + last text in `localStorage.tb_wlm`
(`LsP0`). Body as `text/plain` (no CORS preflight; `keepalive` only while hidden). Only inside Telegram (`ht`). Sets are still ticked one by one in the app afterwards (owner: each set
separately, not all at once); the rest timer is unchanged (counts from the last ✓). Help line in the workout «?» (uk/ru/en).
The message footer (server, `WPL`) says how to show notification text (iPhone: Show Previews → Always; Telegram: Message Preview).

## Workout reminders and the short version (owner 04.12, behaviour research: implementation intentions, Milkman 2021 megastudy)
Time: block `RmB()` («⏰ Коли тренуєтесь?», chips 07:00 / 13:00 / 19:00 + «Свій час» `#rmtime`, optional anchor `RMA` «Після роботи» …, «Не нагадувати»)
in the «Програма готова» sheet of an own program (`gmake`/`gman`, not for clients) and in Settings (`RmS0` row → sheet `rmset`). Only for people who train WITHOUT a coach on their own subscription (owner 05.12): `RmOk()` = `ht && de("lite") && !Rs()`; otherwise no block,
no Settings row, the schedule is cancelled, coach plans (`from`) never get reminders, `?go=…s` opens the plan instead. Icon `RmIc` (theme stroke icon, alarm clock).
State `RM` = `localStorage.tb_rem` {t, a, off, h (last sent body), ms (scheduled come-back line), mx (plans whose come-back line already went)}.
`RemS()` (7 s after every `A()`, on hide, on every change) builds from own undone plans: a reminder 45 min before each planned workout in the next
11 days (≤8) and ONE come-back line («🙂 Учора тренування … не вийшло», button `?go=<id>.s`) — the day after a missed plan at the same time
(yesterday's plan if it was missed, otherwise the day after the next plan; a plan gets it once). Sends `POST /api/remind {r:[[at,text,go,kind]], l}`
or `{cancel:1}`; identical bodies are not re-sent. Server (`sendRems`, cron) sends due lines with «▶️ Відкрити тренування» / «▶️ Коротка версія»
(web_app `?go=`) and «🔕 Не нагадувати» (`remoff`/`remon`, `rec.remOff`, returned by `/api/status` as `remOff`; then the block says so).
`fu()` handles `?go=<id>` → `pview`, `?go=<id>.s` → `pshort`: the plan's first 3 non-cardio exercises × 2 working sets (`ShPk`), `o.act.short`
{r: remaining exercises, b: last workout ≤14 days ago}. After the last exercise (`exdone`, `n==null`) a short version shows `ShD` («Коротку версію
виконано!», «Завершити тренування», and only when `b` «Є сили? Ще 1–2 вправи (~10 хв)» → `shmore` adds the next 2 plan exercises). Finished sheet:
`ShP` «Повернення зараховано!» (+ bonus count). The plan is marked done as usual. Privacy section 2 lists the reminder texts (≤14 days).

## Tip of the day / praise (Telegram)
The app picks at most one reason a day on the phone (`TipL`: new working weight or more reps at the same
weight in a workout of the last 36 h, a week of planned workouts with no misses, calories within ±10% on
5 of 7 days, weight/waist moving toward the goal) and `TipS` sends one ready line to `/api/tip` for 19:00
local time; with no reason it schedules "N days without a workout" for 3 days after the last workout.
Repeats: the same kind at most once in 7 days (`tb_tip` in localStorage). Opt-out only in the bot: the button under a tip («🔕» / «🔔 back on») or `/tips`; the server keeps `tipOff`
(returned by `/api/status`; the app then stops sending lines). Server side: `million-tracker/api` (cron sends).

## Splash (intro animation, first IIFE in `index.html`, rewritten 29.11)
Vector, realtime canvas (`#splash` > `canvas`, `draw(t)` on rAF, design space 1080×1920 scaled by `Lt`), colours from the theme via `__tc`/`__tr`
(10 styles, `IVS` = ivory light). Order (owner 29.11): laser traces the outline of «M» (`MP`, the logo path) with sparks → bright flash and fade →
barbell parts appear (sleeves, diagonal; `DIAG`/`SLEEVE`) → plates slide on pair by pair, large→small (`PL`, `plate()`) — no orbit rings around the bar (removed by the owner 30.11) → MILLION letter by letter with a bounce
→ SET TRACKER → FITNESS ASSISTANT → «AI» behind the two lower lines (dim backlight `AIL`, then it shrinks ⅓ into a thin outline). No `ctx.filter` (WebKit). «AI» is drawn from Inter Display Black glyph paths (`AGA`/`AGI`, not `fillText`) so the «A» looks the same on every phone (the system font gave a different «A» on iOS).
Timeline constants `MD0 TE C0 P0 M0 S0 F0 A0 D0 END` (seconds); first launch of the day full speed, repeats `SP=3.2×`; tap skips; reduced-motion shows the final frame.
Haptics: heavy at the flash, medium on each plate. Test: `localStorage.tb_splash_force=1`; with Playwright `page.clock.install()` + `clock.runFor()` gives exact frames.

## Technique review (main feature, owner 30.11)
Entry points stay where they were (owner 30.11: no card on the main screen): «Техніка вправ» tile (`bioopen`) and the coach tile
«Розбір техніки клієнта» (`biocoach`). Analysis screen (bio page `#anv`): one lead line + 3 steps `.rvsteps`. Result (`anResults`): card `rvCard` on top —
level in words and colour (`Стабільно` / `Є що поправити` / `Спершу — техніка`, no bare score), verdict 1–2 sentences, at most 2 fixes
(title, «Чому це важливо», «Наступний підхід →»), «Вже добре» (praise first), capture notes (no sources line — removed by the owner 30.11; sources live in `nauka.html`); everything else (auto block with the
0–100 score, «Що перевірено», muscles, vectors) is inside `<details class="rvdet">` (open for coaches). Texts: `RV` (per exercise → uk metric
key → `lo`/`hi`/value fix + `ok`; `g` groups metrics so praise and a fix for the same thing never both show), aliases `RVA`, auto flags `RVAU`
(matched by the translated uk prefix), ru/en in `__LD` (added before `__LR`). `mxEval` returns `uk` and `dr`. `anText` starts with `rvText`.
Cues are outcome/landmark based (Chua & Wulf 2021), praise first (Chiviacowsky & Wulf 2007), tempo — Schoenfeld 2015; listed in `nauka.html`.
Edit `RV` in place (JSON inside the bio template string: no backslashes, backticks or `${`).

## Camera angle in the technique review (owner 30.11)
Upload card of side-view exercises with a knee point shows `camEx()` (scheme `CAMS()`: camera at hip height, side figure, 2–3 m).
While the hip point is placed the prompt says it goes on the hip joint, not the edge of the buttocks (`HIPT`). Warning `rvcam`
(right under the verdict in `rvCard`, with the scheme): manual `camOff()` — thigh/shin on the frame < 0.78 or > 1.28;
auto — left/right shoulders and hips spread > 0.3 of torso length → flag `CAMA` (in `RVCAP`). Subtitle of «Аналіз техніки»:
«Розбір техніки за відео: кути, амплітуда й темп.»

## Languages
The app supports Russian, Ukrainian and English. The biomechanics screen (template
string containing `<title>Біомеханіка вправи</title>`, plus its nested 3D pages) is
written in Ukrainian and translated at runtime through the `__T()` dictionary
(`__LD.ru` / `__LD.en`). New Ukrainian strings there need ru/en entries added.

## Health limits in the program generator (evidence, owner 27.11)
Chips `Xu` (back, knee, shoulder, heart, vein, diab) change the plan in `Ec` and the hints in `sh`.
Swaps in «Million складе» (owner 09.12, knowledge base «Тренер Million», project file `baza-znan/baza-znan-trener-million-09-12.md`, sections 5–8):
table `JuB[place][chip][id]`, place `g` gym / `d` home dumbbells / `b` home bodyweight. `L` in `Ec` first converts the template exercise to the place
(`fc`; `bwbar`/`bwc` + `BEZ`/`AHZ`), THEN `JuP(place, chips, id)` applies `JuB` (repeated while something changes, ≤3 passes); chips never delete an
exercise. Cardio (`Ac`) goes through `JuP` too (diab: step/jump rope → walk). Bug 09.12: the swap ran before the home conversion, so «Коліна» at home
with dumbbells made every squat/lunge a Romanian deadlift (Ju → lp → lc → fc.lc = drdl) and leg extensions vanished. Knee no longer removes `wsit`
(wall sit 45–60°, Rio 2015). `Ju` (gym map, old) / `JuK0` (knee) stay only for the swap after a pain report (`ar`).
«Як адаптувати»: `HMT` ([ru, uk, en] texts) + `HMD[id][chip]` → `sh(t, e, D)` adds «<exercise>: <text>» to section 3 «Здоров’я» for exercises of the
built week (`D`, unique, in order, ≤6). New swap or text → `JuB`/`HMT` (and the base), source in `nauka.html`.
Extra exercises after the compounds (`HX` in `Ec`): back → plank every day; knee → leg extension + hip abduction
on leg days; shoulder → face pull + cable row on upper days; vein → calf raises; heart → wall sit `wsit`
(4 sets, 60→120 s). A day never holds the same exercise twice (`ut` skips it, `be` fills the gap). Diabetes → after-cardio ≥20 min and up to 2 cardio days a week.
Sources and the rules behind them: PROJECT.md in `million-tracker/api` («Здоровье: доказательная база»).
Keep hints short, name the source, never promise treatment; always "check with your doctor" for heart/diabetes.

## Generator progression and start weights (owner 07.12, formulas review `reports/generator-formuly-07-12.md`)
- Double progression in `Ec` (`ut`): weekly weight = `WkM(multiplier)` (round to the step: dumbbells 1 kg, else 2.5). When the rounded weight of week C equals
  the previous week, the working sets get +1 rep per such week in a row (`DP`, max +3); the reps go back to base when the weight grows. Not for the deload week,
  not when the coach set reps (`ovr.r`). `why.pr` = extra reps («Прибавка недели меньше шага веса…» in `WhyA`).
- +1 main set for intermediate/advanced only at 1–2 training days (was 1–3): at 3 days full body each muscle already gets 3 × 4 sets a week.
- Start weight from history (`QuB` own, `QuW` client reports): best set (≤15 reps, Epley) of the last 8 weeks; only older history → that best ×0.9 (`QuR`,
  `h.old`, why line «подходу больше 8 недель…»). `QuB` matches exercise names across languages by `ExK` (demo/catalog names stored in en were missed in uk/ru).
- `ll`: the unreachable 3-day branch (PPL for mass) is removed; 3 days stay full body A/B/C.
- Weight loss intervals: on the LAST workout of each week of the schedule (`zi===za.length-1` in `Ec`), not by the split cycle position.
- «Розклад» for a beginner: the «По дням недели / По кругу» switch stays hidden unless the schedule already runs in a loop (coach picked a floating split);
  then «По дням недели» (`gsch wd`) puts the split back to auto (`Hc`, `sa=1`).
- SEO «Програма тренувань» is regenerated (`tools/seo/extract_prog.js` now taps `gshow` and drops weights/warm-up from the set text).

## Level programs in «Million складе» (owner 08.12: «сильнее развести уровни», 10 programs per level)
- `PRG[lvl]` = 10 programs per level (5 day buckets 1–2 / 3 / 4 / 5 / 6–7 × sex), each `{s, a, b, k, k6?, n[3], d[3]}`; `LvP(t)` picks one, `ll(t)` returns its days
  (`n0K`: 1–2 days → A/B, else first `days` keys; `k6` = 6-day list). Auto split: `ll` ignores `t.split` while `t.sa` is set (the stored `Hc` id is only a label).
  `llO` = the old mapping, still used by `Hc` (manual mode «Складу сам», `Rc`) and «Мій спліт» / named splits (`sa=0`) are unchanged. `bl` shows the program name + description.
- New day templates in `Ua` have a 4th field `2` = exact mode (`X2` in `Ec`): the main and accessory lists are used as written (no level counts, no GCP filter), health extras `HX`
  still replace the last accessories, `be` fills gaps after health swaps. 5th field = advanced day type `H` (heavy: mains 5 reps, loss 6, +1 set up to 5, rest 3–4 min) or
  `V` (volume: mains ≥10, accessories ≥12, rest 90–120 s); off in the gentle mode, heart, age <16. `Yu[5]=.82`.
- Beginner (`bm*`, `bf*`, `bU/bL*`, `bs*`, `bw*`): `Ua` = simple free-weight version (home, mapped by `fc`/`bwc`), `GBG` = machines (gym). Intermediate = the old templates;
  6–7 days use second-round variants `push2/pll2/legs2/wA2/wB2` (same main lifts, other accessories). Advanced (`a*`, `aw*`): barbell variations, heavy/volume days,
  deload from 5 weeks (`$`). New exercises: `fsq psq bbi cgbp dip pndl gm tbar bbc` (in `GTR`, `GCP`, `GBB`, `GLW`, `Ju`, `JuK0`, `fc`, `bwc`, `bwbar`; `dip` is reps-only like `pull`;
  advanced gym `pull`/`dip` hint «легко 10+ — добавьте вес на поясе»). Muscle regex: «гуд-морнинг/good morning» → hamstrings.
- Bodyweight home (`home==2`): beginner easier variants `BEZ` (push-ups → incline, split squat → reverse lunge …), advanced harder `AHZ` (not in the gentle mode); the health map runs again on the result.
- Coach tip (lvl 2) «Важкі й об’ємні дні» (Harries 2015, also in `nauka.html`). Plan doc: project file `plans/urovni-generatora-plan-08-12.md`.

## «Запланувати» in a client card opens the last program (owner 08.12)
The client card note «У клієнта немає запланованих тренувань» has «Запланувати» → `clgenm` (= «Складу сам» of `clqtrain`), so the editor opens the coach's
last program for this client (`vl` → `ml`, also when all of it is in the past), not an empty one-day plan with «Минулий тиждень». The tile «Тренування на день»
still opens the one-day editor (`clplan`). The «✨ Скласти програму» link of the weekly volume card in a client's Progress opens `clqtrain` for that client
(was `hgenc` with an empty name). Own side: «Складу сам» (`qtrain` → `gopen2 man`) already opens the last own program the same way.

## «Створити програму» in the generator (owner 03.12)
Auto mode (`on()`): after the form (and the «Пульс для кардіо» card) the plan is NOT shown until the user taps «✨ Створити програму»
(`gshow` → `o._gok=1`, haptic ok, toast «✅ Програма готова», scroll to the card `.gok` «✅ Програма готова — Перевірте тренування нижче й додайте
їх у календар кнопкою внизу»), then «Тиждень 1» and «Додати в календар» as before. `genopen` resets `o._gok`, so every open starts with the form.
«Складу сам» (`uh`) is unchanged: the plan there is the form itself.
One training day a week is allowed in both generator modes (owner 06.12; bug: picking 1 day set `days=2` and the check «Оберіть стільки днів…: 2» blocked saving): `gwd` keeps `days = max(1, wd.length)`, `uh`/`gman` set `days = wd.length`. With 1 day the auto split is Full body A/B alternating week by week (`ll`: `n<=2`), the weekly volume card shows the honest lower range.

## «Складу сам» always opens the current program (bug 06.12, owner: «показує стару програму»)
«Складу сам» builds its template from the person's current plans (`vl` → `ml`), then keeps the draft in the generator profile (`based`).
Before 06.12 it never re-read the plans once `based` was set, so after a new program («Million складе», a calendar edit or another save) the editor
showed the old template while the hub tile already counted the new one. Now `vl` remembers a signature of the plans it used (`bsig` = `BSg(ml())`:
ids, names, items; saved in `tb_gen` and the client profile) and reloads when the plans changed; an unsaved draft is kept while the plans are the same.
`gman` sets `based`/`bsig` to the plans it just wrote. `ml` dedupes template days by the generator day `gd` (else by name without «Тиж. N ·»):
two days with the same auto name («Квадрицепс») no longer merge, and a 4-week auto program gives its 3 days, not 10 week copies.
Weekly plans (owner 06.12: the coach writes one week, the client does it, next week a new week): with no running program `ml` takes the most recent
source — the plans of the last 28 days without `gen` or the last generator program, whichever ends later — and every template day is its LATEST
version (nearest future undone if planned, else the most recent past). Before 06.12 it kept the OLDEST plan of each name in the 28 days, so «Складу сам»
showed an exercise from 2–3 weeks ago (owner: «Жим сидячи» became «Жим … на плечі 80×5»). Weekdays come from the chosen days.

## The app never edits a coach's program for a client (owner 06.12)
Owner rule: «Приложение не должно само вносить никаких правок в программу клиента, которую написал тренер. Приложение не участвует в процессах между
тренером и клиентом». `AutoW` (runs on every render of the generator) used to fill exercises with weight 0 from the client's last workout (`HWs` — it
replaced the sets, so «Прес 3×0» became «1 × 50×28 · вага з тренування …») and to rename auto-named days after their muscles. For a client program
(`who != null`) it now does neither; the «Клієнт минулого разу» line stays as information only. Own programs keep both helpers.
Sets already auto-filled before 06.12 cannot be restored automatically (they carry `src` and the label «вага з тренування …»).## Coach's tips in the program generator (owner 03.12)
`sh(t,e)` returns items `{g, s}`: `g` = section (0 «Тренування та навантаження», 1 «Відновлення та щоденна активність», 2 «Контроль прогресу», 3 «Здоров’я» — health chips),
`s` = «Label: text»; the renderer in `on()` groups by section (`.ctg`, heading `.ctgh`, empty sections hidden) and makes the part before the first «: » bold.
One item per topic (no repeats of steps/water/sleep): water for all, sleep for all (loss text differs), steps only for loss (8–10k) and dry (10–12k);
loss: «Робочі ваги на схудненні» + BMI≥30 trial-weights sentence, «Кардіо» after lifting + low-impact sentence when BMI≥30; intensity «1–2 в запасі» for lvl≠0 and not home==2.

## Food exclusions and digestive problems in the menu builder (evidence, owner 27.11)
`ed` (don't eat: dairy, gluten, eggs, fish, red, pork, nuts, sweet, legume) and `nd` (gastr, ibs, panc, const) list
indices of `pe` — keep them complete when products are added to `pe` (Ol() drives the generator, meal swap and «my foods»).
gastr = ACG 2022 reflux triggers + alcohol; ibs = low-FODMAP elimination (Monash); panc = very fatty foods + alcohol;
const = no exclusions, `FVd` adds 2 kiwi a day (Gearry 2023) and trims a carb to keep calories.
Any chip except const sets 5 meals (`cgi`).
Products `pe` (352) are only appended at the end (indices are stable); dishes `Qo` (148) — name ≤30 chars, recipe ≤160 per language,
items `[pe index, grams or "pieces", role p/c/f/v]`. Portion caps for all generators: `CAPF(n)` (cooked grains 300 g, yogurt/kefir 300 g, fruit 250 g). Hints with sources in `qh()`; details in the project doc «Здоровье-доказательная-база».

## Client wellbeing check («Оценка состояния», owner 28.11)
Coach: client card → Training → tile `clwell` → sheet `WLv` → `wreq` sends a link `w…` (request). Client opens it
(`WRQ0` → form `WForm`, 10 questions `WQ`, scale 1–10, `wpick`) → `wsend` shares a link `e…` with the answers →
coach opens it (`E1` → `WRecv`) → `wacc` saves to storage `cwell` (per client, by date). Items with `r=1`
(soreness, stress) are reversed: high = bad. Hints `WQ[i][4]` show when the normalized score ≤5. Score = guide, not a diagnosis.
Meta-analysis (tile «Мета-аналіз» = `clan` → Progress → Analysis): `MetaC(t)` below the weekly card in `Hh` — 4 weeks vs the previous 4:
workouts/week, plan adherence (`PFx`), tonnage, weight, wellbeing index + trend chart `WChart` (also in `WLv` and Progress → Charts),
reports; cross-data advice (wellbeing × load × sleep × adherence). For the user's own analysis it uses the user's own checks.
Self check: main screen «Для себе» → tile `mywell` (bottom row, left, next to «Знайти тренера»; «Техніка вправ» moved to the top row of 3 — owner 30.11, `.qg5`) → sheet `MWv`
→ `mwgo` (form `WForm(1)`) → `mwsave` stores locally in `mwell` (`MWL`). Coach-only wording is swapped for self wording (`WRes(…,1)`).

## Free tier (no subscription, `LK()`; owner 28.11)
Gate: `LkB` (global click filter). Locked: History tab + `hday`/`calopen`/`clreps` (render guard sends `o.tab` back to train),
Progress tab unless the user has a coach (`Rs()`). Measurements («Замеры», `madd`) are free for a user who has a coach AND opened coach access (`Rs() && HSh()`, owner 06.12); otherwise `madd` opens the tariffs. With a coach: own charts and analysis open, but meta-analysis
recommendations are hidden (lock note in `MetaC`) and own wellbeing is not shown in charts/meta.
Self wellbeing check: the form is free; «Узнать результат» (`mwsave`) saves the answers and opens the tariffs sheet;
`MWv` shows a lock note instead of the result.

## Million keyboard caret (owner 28.11)
iOS hides the native caret when the value/selection is changed by script (every Million keyboard key does that), so the
keyboard (`gi`) draws its own caret `#mkcar` (blinking, `var(--accent)`): `CarTick` runs on rAF while a field is active,
`CarPos` measures inputs with canvas (respects text-align) and textareas with a mirror div; the native caret of the active
field is hidden with `.mkcf`. Hidden in select-all mode (`mkpAll`), with a selection, outside the field or behind the keyboard.
Textarea map (owner 11.12, bug: the caret sat on the line above while the word wrapped): `TaL(P)` lays the WHOLE text into one mirror (same font,
padding, width = `clientWidth`) and takes a Range rect per offset → `X/Y/ln` (caret point and line of every offset, cached by text + width + font);
`CarPos(P, at)` uses it (+ field scroll), `TaHit(P, x, y)` is the reverse (point → offset: nearest line, nearest x). Checked against the browser's own
hit test on every offset (`caretPositionFromPoint`), with wraps inside words, empty lines, emoji and an inner scroll.
Trackpad (owner 11.12, «как на iPhone»): hold the space bar 380 ms (or slide > 18 px on it) → `TpGo` (keys go blank, `.ktrack`), the caret follows the
finger in 2D (`TpMv`: start point + whole move × 1.15, clamped to the text, scrolls the line into view `CarVis`); release keeps it (`TpEnd` re-applies
the selection for 600 ms — the iOS video showed it jumping back). Tap inside the focused field: the app places the caret itself (`touchend`
preventDefault + `TaHit`), so iOS shows no «Вставити / Вибрати» menu on a tap at the caret; fields of the Million keyboard get `spellcheck=false`,
`autocorrect=off`, `autocomplete=off` and `.mkfld` (`-webkit-touch-callout:none`) in `Ht` (removed again when the person switches to the system keyboard).

## QuickType strip and autocorrect of the Million keyboard (owner 11.12)
The bar above the keys has no field label and no «N / M» counter any more (owner): between «‹ ›» and «Готово» there is `.ksug` with up to 3 suggestions
(`SgH`, updated by `SgUpd` after every key, ⌫, caret move): the typed word «in quotes» (keep = learn it, `tb_kbw` ≤300), the correction (highlighted
`.ksgh`) and completions (most frequent first, best in the middle). Space or . , ! ? ; : applies the highlighted correction (`AcFix`); ⌫ right after it gives
the typed word back and learns it (`AcRv`); a tap inserts the suggestion + space (`SgGo`). Correction = weighted Damerau–Levenshtein (`AcDist`: neighbour
keys of the layout 0.6, doubled letter 0.6, swap 0.8, other first letter +0.5; ≤1 up to 4 letters, ≤1.6 up to 6, ≤2.2 longer) + frequency; auto only when
the word is not a prefix of a dictionary word (or the correction is far more frequent, «teh» → «the»). Never corrected: words of exercise names
(catalog `o.ex` + `xs` in all languages), words with digits/@/#// before them, capitals inside a word, words under 3 letters, client name fields.
Not in number fields, search fields, the emoji panel. Hint/recording messages still show in the bar (`.klbl`).
Dictionaries: `kbd/uk.txt`, `kbd/ru.txt`, `kbd/en.txt` (25 000 words each, one per line, most frequent first, ~190–390 KB, loaded lazily by `AcLd` on the
first text field; `?v=AcV` — raise `AcV` when the files change). Obscene words and slurs are removed (`BAD` in `tools/kbdict-build.js`, `--clean` filters the files in place; QA 11.12: subtitles gave «fucking» for «fu», «хуй» for «ху»). Source: Hermit Dave, FrequencyWords — OpenSubtitles 2018 frequency lists
(https://github.com/hermitdave/FrequencyWords, content licence CC BY-SA 4.0) + words of the app's own texts (exercise names, hints); built by
`node tools/kbdict-build.js <dir with uk_50k.txt ru_50k.txt en_50k.txt>` (uk drops Russian words of the uk subtitles: relative frequency < 0.6 of ru).
Test: `tools/e2e/specs/keyboard-caret-autocorrect.spec.js` (the e2e fixture serves `/app/kbd/*.txt` from the repository).

## Emoji panel of the Million keyboard like iOS (owner 11.12)
Key `emoji` (`ly=3` in `gi`) opens a panel as tall as the letter layout (the grid `.kesc` is resized to the measured letter height `d._lh`).
Categories in iOS order: Frequently used (`emR` = recent `localStorage.tb_emr` ≤32 + the old fitness set `EMO` to fill; snapshot taken when the panel opens,
so it does not reorder while typing), Smileys & People, Animals & Nature, Food & Drink, Activity (sports first, then sport people, awards, arts/music, games),
Travel & Places, Objects, Symbols, Flags. Data = space-separated strings `EMC` (7 categories), flags `EMF` + country codes `EMFC` (2 letters → regional
indicators) + `EMF2`; only Emoji ≤ 14.0 (iOS 16.0+ shows all); generator `tools/emoji-gen.js` (unicode-emoji-json data-by-group).
Grid: 4 rows (`minmax(0,1fr)`, buttons `nowrap`: a ZWJ sequence that a font draws as several glyphs must not stretch the rows of its category), column-major, scrolled sideways by our own drag + inertia (`ES`, `EsIn`; `#mkp` prevents native touch), wheel on desktop; label `.kelb`
(`EMN` uk/ru/en) and the active icon of the bar `.kecat` follow the scroll (`EsUpd`); icon tap = `ecat:<i>` jumps. Bar: «АБВ» left, 9 icons (`ECI`), «⌫» right.
Skin tones: emoji with `data-e` (`EmOk`: Emoji_Modifier_Base, not families/👯/🤼) — long press (420 ms) shows 6 variants in `#mkpop` (`popAlts(B,list,ai)`),
slide + release inserts; the tone is remembered per emoji (`tb_emt` {base without FE0F/tones: 0–5}, `EmTo` puts the modifier after every base code point).
Insertion goes through `U()` (maxlength, `#mkcar`, `TypFx`); ⌫ (both layouts) deletes one grapheme (`lastG`: `Intl.Segmenter`, fallback joins ZWJ/VS16/
tone/tag sequences and flag pairs). No emoji search: keywords in 3 languages would add tens of KB and need a second text field inside the keyboard.
Test: `tools/e2e/specs/emoji-keyboard.spec.js`.

## Data received from a client (owner 28.11)
Wellbeing answers (`WRecv`), measurements (`T0`) and a menu for review (`Ku`): if the sender matches an existing client
(`KCf`: name, case-insensitive, or Telegram username via `Ve`), the coach is not asked for a name — `KCl` shows the client
row with «Другой клиент» (`kcledit` swaps in the name field + pills from a `<template>`). Unknown sender → name field as before.

## Own username is never a client's (bug 28.11, client «Ліля» vanished)
`_i(name)` treats a client whose saved username equals mine (`ha()`) as me, and `We()` hides it. Saving data that came
by link (`Lo(name, un)` in macc/wacc/mchkacc/report accept) used to copy the sender's username — when the coach opened
her own link, her username landed on the client and the client vanished. `Lo` now ignores my own username, `clunsave`
refuses it, and `We()` drops it from clients that aren't me by name (repairs old data on load).

## Sources of the algorithms (owner 28.11)
Full list: project doc «Научная-база-алгоритмов» (claude.ai project Million). Max heart rate = 208 − 0.7 × age (Tanaka 2001,
was 220 − age); hints name Paluch 2022 (step levels), Hooper 1995 / McLean 2010 (wellbeing questionnaire), Iraki 2019
(gain 0.25–0.5 %/week); vegetables ≤500 g and steps → kcal (≈0.5 kcal/kg/1000 steps above 3000, TDEE ≤ 2.4 × BMR) are
labelled as Million simplifications. New rules: name the source in the hint, or say it is a Million estimate.

## Simulator figures (biomechanics screen)
Body segments follow anthropometric ratios (Winter / Drillis–Contini). Large side-view figure: torso hip–shoulder 100,
thigh 96, shin ~94, upper arm `UA=64`, elbow–grip `FA=62` (`AR` = full arm). Small standing figure for arm exercises
(`SH`, `sideStand`, `frontStand`): torso 69, thigh 60, shin 60, arm 46+42. Use these constants for new templates and
check bone lengths stay constant over the movement. The view box fits the whole figure automatically (`viewY`).
Technique cues per exercise: `TECH` (uk/ru/en arrays) next to the templates.
Look (owner 29.11): every figure — 2D and 3D, female and male — has the same fair skin and blonde hair.
2D: `FP.skin` (+ gradients `bdg`, `headf`, `headg`, `skin`), `HAIR`/`HAIR_D`/`MHAIR`; 3D pages: `SK3`, `HAIR3`/`HAIR`, male undercut colour.
Change them together so the figures stay identical.
Female hairstyle: two small buns on the crown (made smaller 29.11: 3D radius 2.9–3.1, 2D `buns`/`frontHead`/back views). Cheerleader pigtails were tried on 29.11 (PR #178) and cancelled by the owner — don't bring them back unasked.
2D heads have no outline and no hair ring around the face (owner 29.11): `headf` circles without a stroke, no `r="15.5"` hair circle in `torsoHead`.

## Screenshots of every change (mandatory)
The owner asked to see every change on screenshots. After each change, take screenshots
of every affected screen in Playwright with `devices["iPhone 13"]` (touch on, so the Million
keyboard and press-and-drag work), in the owner's language (uk) unless asked otherwise, and
send them to the owner together with the summary — including intermediate states such as
a drag in progress or an open keyboard.

## Automated tests on every PR (owner 08.12)
GitHub Actions «Tests» (`.github/workflows/e2e.yml`) runs on every pull request: Playwright scenarios in `tools/e2e/specs`
(generator in every variant, own workout uk/ru/en, coach → client → report, «Аналізи») and the button audit for uk/ru/en × own/coach
(`tools/e2e/audit.sh`, fails on any JS error). Wait for green before asking for «сливай»; a red run has the report in the run's artifacts.
How it works and how to run locally: `tools/e2e/README.md` (fake Telegram + in-memory server, `page.act(...)`, Million keyboard helpers).
Known unfixed bugs are tests with `test.fail` (green while the bug is there): after fixing one, remove its `test.fail` line in the same PR.
A change to a covered flow (plan editor, workout screen, coach links, generator form, labs import) may need the matching spec updated.
The api has its own smoke test of the Worker (`tools/test/smoke.mjs`, workflow «Tests» in api).

## Before every push: test every button you touched (mandatory)
The owner has asked for this explicitly. A change is not done until every button
on every screen/sheet affected by the change has been clicked in a real browser.

How to run the app locally (it only starts on its own hostname):
- Use Playwright (`/home/claude/.npm-global/lib/node_modules/playwright` or `npm root -g`).
- Route `https://million-tracker.github.io/**` to the local `index.html` with
  `context.route(...)` → `fulfill`, abort every other host, then `goto` that URL.
- Demo data loads on first start (`localStorage` keys `tb_*`). To get a client plan,
  copy an item of `tb_plans`, set `who:"<name>"` and a date, save, reload.
- Open screens by creating a button with `data-a="<action>" data-x="<arg>"` and
  clicking it (all clicks go through `document` → `G[data-a](data-x, el)`).

Automated audit (use it, then check the NOCHANGE list by hand):
`node tools/button-audit.js index.html en out.json 3` — clicks every button on every tab
and in every sheet it opens; prints ERR (JS error) and NOCHANGE (no visible effect).
Coach mode: add `tools/seed-coach.js` as 5th argument. Long tabs: split with `TAB=train R=0-12`.
The audit restores state on an empty page (`/__blank`) because the app saves its state on unload,
and it counts changed input values / focus as a visible effect (`input`).
Expected NOCHANGE (not bugs): already-selected options, rest-timer buttons while no timer
runs, current tab, "Add" with an empty field (focuses it), external links / Telegram-only
actions (share, privacy, payment) — they need Telegram.

Checklist for each affected screen or sheet:
1. List all `[data-a]` inside it and click each one, for every state that changes
   which buttons appear (today / past / future plan, sent / changed, collapsed / open).
2. After each click check that the result is visible **immediately**: the open
   sheet itself updates (not only the screen under it), or the expected sheet opens.
3. Watch `pageerror` — zero errors.
4. Test in uk, ru and en (`localStorage.tb_lang`).

Known trap: most actions only call `A()`, which re-renders the main screen, not the
open sheet (`#sheetBody`, current sheet key in `Jt`). A sheet that shows live data
must re-render itself after `A()` — see the `pview` sheet (`G.__pvR`, called from `A()`).

## Privacy policy and the public sources page (owner 28.11)
`privacy.html` (uk + en) must match what the app and the Worker really store and send. When a feature starts sending or
keeping new data on the server (new `/api/*` payload, new KV key, longer TTL) or the bot gets a new kind of message,
update sections 2–5 and 7 and the edition date. As of 28.11: coach access copy (`/api/share/put`, 120 days), tip line
(`/api/tip`, ≤10 days), profile photos (`un:` 1 year, `avimg:` 3 days), shared food catalog (`/api/foods/add`), feedback
to the owner, link plans/reports/menus (`/api/mplan/put`, 180 days). Health marks and wellbeing answers stay on the device.
`nauka.html` — public list of sources (uk + en, no code names), linked from privacy section 5.
Content follows the project doc «Научная-база-алгоритмов»; when a hint gets a new source, add it to both #uk and #en.

## Coach access chip next to the client name (owner 06.12)
Client card header (`sn`) shows `ClAcc(t)` under the name: access on → green «● Доступ відкрито · <updated>» (tap = section «Оплата/Інше» with the full access row);
no access → amber «● Немає доступу» + «📩 Запросити» (`shask`); the server said the link is gone (`Pe[..].gone`) → «Доступ закрито» + «Запросити».

## Coach ↔ client data isolation (audit 01.12)
Rule (owner): the coach's weights never reach a client's program, a client's data never reaches the coach's own program or another client.
- «Для себе» and «Для тренера» are two separate apps (owner 01.12): nothing moves between them — weights, programs, exercises in plans,
  plans, reps, menus. The plan editor has no «Для кого» switch any more: `pnew()` (own calendar) makes an own plan, `pnew("client")` /
  `clplan` a client plan. `PeT` tags sets (`_af`, person key `_pk`); `PeP` (end of `Et`, `pwhopick`) on a client change sets EVERY weight,
  typed ones too, to the new client's last result (`PCw`, none = 0); from a blank client draft (`c:`) only weights still 0 are filled.
  `PeS` strips the tags in `psave`. `mpcreatec` no longer copies the own menu to a client.
  «Перейменувати всюди» (`rnsaveAll` → `RnS`, scope `RnSc`: plan editor → its section, otherwise own unless a client workout) renames only
  in that section: if the other section uses the exercise, a new catalog entry is made and only this section's plans / history /
  active workout / editor are remapped. Shared on purpose: the exercise and product name catalogs (`o.ex`, my foods, recent foods) —
  names only, no person's data.
- A client without a name yet is a client, never "me": generator profile key `c:` (not saved, `GPK`/`ae`), `Ec`/`NcL`/`AutoW` use
  `who != null` (no own best sets, no trial weights), `PvT` and «Минулий тиждень» (`LWk`/`lwuse`) show nothing, `gmed` sets `_hw=""`.
  A new client profile in `GPK` also drops `ovr`/`swap` (weight overrides of the previous person).
- Reports are matched only within the same client (`Qt`): `racR` (report link), `kh` (snapshot import), `Ml` (duplicate cleanup).
  `Ir`/`PvT` read a client's reports by `Qt` only (not the raw sender name `p.c`).
- Own body-weight series `Cr()` uses own measurements `yt` (not `zl()`, which follows the Progress screen and can be a client).
- Workout with a client (`cloffgo`): `o.act.bw` = client's weight when known; the report gets no coach `un` and no coach `bw`.
- Opening one's own access link (`Sh`, `snap.un === ha()`) is refused: one cannot add oneself as a client.
- Client analytics (`Mc`/`ul`) use the client's MET from the snapshot, not the coach's.
- Second audit 01.12 (chain coach A → B, who is A's client and coaches clients → B's clients):
  - Copying plans to another client (`pcpgo` → `PCp`) and saving a received plan for a client (`raccc`) go through `PCw`: weights become
    the target client's last result (`tp({who})`), none = 0. `raccc` keeps the weights only when the plan's author `c` is that client.
  - Own links are refused (`OwnL(un)`, sender username = mine): measurements `b` (`S0`), wellbeing `e` (`E1`), menu `y` (`Uu`);
    own report `r`/`q` in `racR` («Это ваш отчёт»). Otherwise one's own data became a «client» in one's own coach card.
  - Blank client name never matches own plans (`I(undefined,"")` is true): guards in `gcurbase`, `GSP`, `wksend`.
  - B's snapshot to A (`zc` → `/api/share/put`) holds only B's own data (checked: no client names, reports or measurements).

## Coach plans arrive by themselves; notices until «Закрити» (owner 11.12)
Owner: «план автоматически принимается клиентом без подтверждения … уведомления висят, пока их не закроют».
- Link (`s`, `x`, old inline codes): `fu` → `RcGo` → `RcAuto` saves at once with the old «Додати» rules (`RcD`/`del`, `ec`, `sid`/`wsid`, `seen`, `EmX`) — no
  «Додати / Не зараз» screen. The same link again: plans still there → the notice sheet; plans the client deleted or already did are NOT added again (below). The coach's own link (`RcOwn`: one of his client plans
  carries that `sid`/`wsid`, or `/api/mplan/get` says `own`) = preview only (`Xi(…,1)`, `gu(1)`), never into own plans. A coach with the Coach tariff no longer gets
  «Зберегти як план клієнта» on a received single plan (it lands in own plans like for everyone).
- Inbox without a link (api, protocol in the PR / `million-tracker/api` task): after creating a link `GSP`/`wksend`/`psend` call `IbS(who, code)` → `/api/inbox/put
  {id, tok (cl[].sh), un (Ve / cl[].u), c, lk}`; `to:1` → sheet «✅ План уже в застосунку клієнта…» + «Надіслати також посилання» (`ibshare`), otherwise the old share dialog.
  Client: `IbG()` 3 s after start, on visible, every 2 min → `/api/inbox/get` → `/api/mplan/get` → `RcAuto` → `/api/inbox/ack`. 404 = old server: inbox off for 6 h (put: 1 h), links work.
- Notices `NTF` = `localStorage.tb_ntf` + CloudStorage `ntf` (merged on start, closed wins), `[{k, t:"p"|"g", at, c|n, ids, m, d0, d1, rp, x}]`, closed ones kept 60 days
  (no re-show), ≤40. Home (tab train, no workout) shows `NtB()` above everything: «Я» = `t:"p"` «Тренер <ім’я> надіслав план. / Натисніть, щоб ознайомитися. Приймати
  нічого не потрібно.» + range + «Замінено ваш план: …» (own undone plans on those days that `ec` replaced); «Тренер» = `t:"g"` «<Клієнт> отримав план.».
  Tap `ntopen`: one plan → `pview`, several → sheet `NtS` (rows → `pview`), coach → `clcard`. Button «Закрити / Закрыть / Close» (`ntclose`) — a word, not ×.
- Coach «отримав план» comes from the existing `got` (`PGt` → `/api/mplan/got`, now also at start / visible / every 2 min) → `NtGot`, only for plans sent after this
  version first ran (`tb_ntf0`), one notice per link.
- A coach plan replaces the client's plans of its day (owner 12.12, «План тренера заменяет все свои планы»): `ec(d, extra, KP)` removes the plans of that date
  without `who` that are NOT done (`done`, `st:"done"` stay), not the plan of the running workout (`o.act.pid`) and not a plan of the same delivery (`KP`: two coach plans
  on one day both stay); it returns the removed plans, and `RcAuto` lists ALL of them (except copies of the same link) in the notice `rp` (≤20): card «Замінено ваш план:
  «A» · date, «B» · date, «C» · date та ще N», sheet `NtS` the full list. Before 12.12 `ec` dropped every plan of the day, done ones and the running one included.
- Deleted stays deleted (owner 12.12): the client deleting a received plan (`pdel`, `pconfrep`) → `RdAdd` tombstone in `RDL` = `localStorage.tb_rdl` + CloudStorage `rdl`
  (merged on start / before a link or the inbox is handled: `RdLd`), `[code s…|w…|"", cpid, version hash, link at, deleted at, date+name hash]`, 180 days, ≤200.
  Version hash = `rh` (= `RcH(d)` of the received coach version, stored by `ec` and refreshed by `nc` on a coach update); a plan received before 12.12 uses
  «c»+hash of name + sets `co` (`RdK`), with neither the link `at`. `RcAuto` skips items with a tombstone of the same link + id + version (`RdHas`) and items already in
  the history (`o.hist` `cpid`). A changed plan (new version of the same link) or a new link adds as usual. Nothing left → no notice; opened by hand → sheet `RdV`
  «Ці тренування ви видалили» + «Повернути в календар» (`rdback` drops the tombstones of that link and adds them) / «Ці тренування вже виконано». Test:
  `tools/e2e/specs/coach-replace-own.spec.js`.
- Test: `tools/e2e/specs/coach-inbox.spec.js` (inbox, old server + own link, restart, ru texts, single plan + Telegram «Назад»); the mock server has `/api/inbox/*`
  (`api.noInbox = true` = old server). Older client apps (`phone({html})`) still press «Додати».

## Coach program for a client: replace, sync, client edits (meta check 01.12)
- A new generator program (`gmake` / `gman`) removes the future undone plans of earlier programs (`gen`) of the same client; the client name
  is matched case-insensitively and taken from the client list (`CLn`), so «наташа» no longer makes a second client and keeps the old program.
- Replaced plans that were already sent: `PDel` adds their ids to `del` of their old links (client's `nc` removes them on next start) and
  `PDC` remembers them per client (`tb_pdc`); the next program/week link (`GSP`, `wksend`) carries `del` (`PDCo`), and the client's accept
  (`racw` → `RcD`) removes those plans of the same coach even if the old links were never updated (coach offline). The accept sheet `gu()`
  says how many will be replaced. «Поиск планов» (`Ag`) never offers deleted/replaced plans (`DXg`).
- Client edits stay on the client: received plans have no `who`, so `Qs`/`/api/mplan/upd` never run for them, and the server accepts `upd`
  only from the link's author. The client's snapshot carries only date moves (`pm` → coach `PMc`, «Клієнт переніс з …»); exercises, sets
  and weights never go back. A coach update replaces the client's copy (`nc`); without a coach change the client's edits are kept (`ck`/`co`).

## Weights in the coach's day editor of a client program (bug 30.11)
The day editor of a manual program (`gmed`, `o.pe._tpl`) marks the client with `o.pe._hw`, not `who`. Every weight lookup there
must use the client: `Ir`, `tp` and `Nn` take `t.who ?? t._hw`. Before 01.12 `Ir`/`tp` ignored `_hw` and filled a newly added exercise
with the coach's OWN last result (client did 80×10, editor showed the coach's 50×9). Other clients' reports were never used
(matching is by client name / plan `who`). Replacing an exercise (`prep` → `Zd`) takes the person's last result for the new exercise
when there is one, otherwise keeps the sets. `paddnew` uses `tp` too.
No trial weights for a coach's client (owner 01.12): if the client has a coach, every weight is set by the coach; a weight the
client has no result for stays 0. «Million складе» for a client (`Ec`: `lr=lq||(t.who?0:gTW…)`), «Складу сам» (`NcL`, `AutoW`)
skip `BwS`/`gTW` when `who` is set. Own programs keep the trial weights by body weight.

## Body weight to 0.1 kg (bug 06.12, owner: «100 кг 100 г»)
Body weight was saved to 0.1 kg (`msave`) but shown through the plate rounding `bt`/`WR` (100.1 → 100.0, deltas of 0.1 → 0). Every body-weight
display (measurement history `Kl`/`Ya`/deltas, Progress weight card and chart, tiles «Body», weekly/goal lines, `od`, `kd`) now uses `BwR` (plain number,
no plate rounding). Working weights of exercises keep `bt`/`WR`. Stored data unchanged.

## Dumbbells: weight of one dumbbell, step 1 kg (owner 02.12)
Dumbbell exercises (`DBK`: fr gs drdl dbp idb dsp drow lun lat2 bc hcurl otd bss stu, plus any name with «гантел»/«dumbbell», `DbN`)
use a 1 kg step: `Dn(x)` (plan editor «Крок ваги», ± in the plan editor and the workout, «Змінити ваги на %», `Acor`),
trial weights `BwS`/`Ec` (`UX`, so the weekly +2.5 % shows), warm-ups. Weights stay per dumbbell everywhere: tonnage, 1RM and
history are not doubled. Label «вага 1 гантелі» (`DbL`, class `.dbl`): plan set list `Kp`, workout header `.wsplan`, plan editor next to the step.

## Empty workout never blocks a plan (bug 03.12)
An "empty" active workout = no sets, no exercises, no client, no name (`EmA()`, next to `RcD`). It used to swallow plans: «Почати» on a plan
(`pstart`) and «Тренування з клієнтом» (`cloff`) went into the empty workout, and accepting a coach link (`racc`/`racw`) jumped into it,
so the user saw «0 підх.» instead of the plan. Now `pstart`/`cloff` replace an empty workout, and `racc`/`racw` drop it (`EmX()`) so the
home shows the added plans. A workout with anything in it is never touched.
Cardio («Кардіо: …», `ce()`) in the coach link previews (`gu` week, `Xi` single plan) shows like in own plans: ❤️, the note, no «Робочий підхід — кг».

## Tap mark and typing animation (owner 03.12, from his promo video)
Script + style block before `</body>`. Tap: `pointerdown` on `[data-a]`, buttons, links, fields, labels (not the Million keyboard `#mkp`, not the splash)
puts `.tpx` under the finger: a ring that shrinks into a glowing accent dot while pressed; on release (at least 130 ms after the press) it opens
up and fades (.45 s); a move > 10 px (scroll, drag) or `pointercancel` releases it at once. Typing: `TypFx(P,c)` (called from the keyboard's `U()`
and from native `input` events with `insertText`) lays a mirror `#mktyp` over a single-line input for .32 s, hides the field's own text (`.mktf`),
and the new character rises and lights up in the accent colour (`mktin`); skipped when the text overflows the field, for passwords, textareas,
spaces and pastes. The mirror matches the field pixel for pixel (checked). Field focus: `mkfin` — the accent outline closes in from 9 px with a
short glow. Reduced motion: none of it.

## Product from a photo of the nutrition label (owner 03.12)
«Додати продукт» (`rd("f")`) and «Мої продукти для меню» (`rd("my")`): one compact row: «🧾 Фото етикетки з КБЖВ» (`bclbl` → hidden
`#bclf_<ctx>` file input, `data-lb`). `LbP` → `LbI` shrinks the photo to JPEG ≤1600 px (<1.1 MB) → `POST /api/foods/label {img, l}` (server: Workers AI
vision, binding `AI`, photo not stored, 30 a day) → `{ok, n, v:[k,p,f,c], chk}` per 100 g. «f»: name (label name, else typed, else «Продукт»), КБЖВ fields
opened and filled (`vs`, `ao(!0)`), `#fhint` «Звірте КБЖВ з етикеткою…» (+ ⚠️ when kcal ≠ 4P+9F+4C); saving goes through the usual path (own foods + shared
catalog). «my»: opens «Свій продукт» (`pd`) filled. Errors: `read` (no table) / 429 / network → message + manual fields. Only inside Telegram (`ht`).
Next to it a small «?» (`bclq` → `#lbh_<ctx>`) shows the explanation `Sd.lblinfo` (+ for «f» the old `#fhint` line «КБЖВ підставляться автоматично…»);
`#fhint` starts empty (hidden by `:empty`) and only shows status lines. No auto hint under the button (owner 03.12: «Додати» must stay above the keyboard).
Barcode removed completely (owner 03.12): no scanner, no «Ввести код», no `tb_bc` (cleared on load), no Open Food Facts calls. The server keeps
`/api/foods/bc` and the `bc` field of `/api/foods/add` for old app versions (the app now always sends `bc:""`).
Check «Білків, жирів і вуглеводів разом більше 100 г» (`uc`, also manual entry; owner 03.12): labels round every value, so 100.5–105 g warns only
when kcal ≠ 4P+9F+4C by more than max(25, 10 %); above 105 g always. Server: `cleanFood` (shared catalog) and `readLabel` accept up to 105 g.

## One main button above the Million keyboard in food sheets (owner 11.12, «Убрать кнопку готово. Оставить 1 кнопку добавить в меню»)
A sheet's main button marked `data-kbmain` (empty = serves every field of the sheet `.panel`, else a space-separated list of field ids; optional `data-kbl` = short label)
replaces «Готово» on the keyboard bar (`kbM()` in `gi`, key `main` → `vt()`, blur, `B.click()`), and while it is shown the big button is hidden (`html.kbmain [data-kbmain]`);
other fields keep «Готово». Used: product sheet `dc` (`fsave`: «Додати в меню» / «Додати» off-menu / «Зберегти»), «Свій продукт» `pd` (`mycsave`, label «Додати»),
client menu `Bu` (`mpcreatec`). Bug fixed with it: pieces in the product sheet were capped at 30 (`Ko`), so 150 pcs showed «30 шт · 900 г»; now ≤1000 pcs, and more than
5000 g at a time is refused on save with «Не більше 5000 г продукту за раз.». Test: `tools/e2e/specs/food-keyboard.spec.js`.

## «Харчування» layout B «Тиждень зверху» (owner 04.12, picked from 3 mockups, `screens/kharchuvannia-makety/`)
Own screen (`FN`) only: under the header the week strip `FWk(e)` (7 chips `.fwd` of the selected day's week: weekday, date, eaten kcal or dim planned kcal
for the rest of the current week, colour `Su` = calendar legend, tap = `mcd`), then the day card `FBx(label, eaten, norm, right, warn)` (from `Fh` on own screen;
«З’їдено» / big kcal / «/ norm ккал», «✓ u / h», kcal bar + Б/Ж/В columns; bars: under 90 % accent, ±10 % good, over 110 % red; menu-vs-norm warning
only when off by >10 %; future days without eaten tracking get the same card labelled «Меню на день» with the plan totals). Row `.fadr`: «+ Поза меню»
(`fadd 99`, only for days with tracking) and «+ Прийом» (`mpaddmeal`); the big «+ Прийом їжі» and the bottom off-menu button are not shown on this screen.
Meals = timeline (`.stack.tls`, articles `.tlm`): a circle `.tld` on the line = one-tap eaten toggle (`mpeat f:1`); it is the LAST child of the article
(drag compaction `.dgfoc .dgbox>.dgit>*:not(:first-child)` keeps only the first child = `.meal-h`; with `.tld` first the drag showed empty bars, bug 04.12).
The chevron `.mcol` stays, and the header `.meal-h` and the product row `.msrow` are `mcol` too (`onclick=""` so iOS fires the click; bug 04.12: no way to open a meal), kcal on the right of the title, products (wrap fully when collapsed, no clamp); product kcal in an expanded meal is plain accent text, no pill border (owner 04.12), the row `li.fedit` stays the tap target, footer `.tlf`: Б·Ж·В, «лише цей день», drag grip ⠿ (`.dgh`). КБЖВ as a right-hand column (like mockup C) was tried in app #234 and reverted by the owner 04.12 («Верни предыдущий дизайн кбжв») — don't bring it back unasked. Expanded meals keep
everything (list, ✓/✕, «+ Продукт», «⇄ Замінити прийом»). Bottom calendar: `.fmc.fmw` hides the week grid while the month is collapsed (month header,
«Показати весь місяць», legend stay). Help `ci.food` (uk/ru/en) describes the week, the circle and tap-to-collapse.

## Recipe line of a meal only while the meal is still that dish (owner 11.12, «Продукты которые вписываются пользователем должны отображаться»)
A generated meal keeps the dish recipe in `m.r` (🍳 `.mhow`). When the user replaced the products (eggs, bread, spaghetti… under «Тёплую киноа смешать с йогуртом»), the recipe stayed
on top of them, and since a recipe sentence is shown once per day (`RH`), the real dish later in the day lost its recipe. `MrOk(m)`: the dish is found by its recipe text in `Qo`;
the line shows only when at least half of the meal products (or of the dish products, whichever is fewer) are products of that dish (names in ru/uk/en from `pe`). A recipe not found in `Qo`
(old text) shows as before. Stored menus are unchanged. «З’їдено» counts the meal's own products once the meal is marked eaten (circle `.tld`); «0 / 1» = eaten meals / meals of the day.

## «Харчування» layout (owner 03.12, after the top-5 comparison)
Own food screen (`FNW()`: tab food, `o.msel==="me"`, not the «Скласти меню» sub-screen): no logo (`body.fnew` hides `.brandbar`), first a header row
`FHd(title)` = day title («Четвер · сьогодні») or «Харчування» + the «Підказки» pill (`FHQ()`, static inside `.fhd`). Order in `Au` (`FN`): header →
«З’їдено сьогодні» (`Fh`, now with «+ Додати з’їдене поза меню» at its bottom, `.eatbox .fxadd`) → meals → «+ Прийом їжі», copy/clear → «Продукти на день» →
note → `.fbot`: demo strip `cs()`, calendar (`MCal`, stored in `CAL`), tiles «Розрахувати КБЖВ» / «Скласти меню» (`GFT`, no big background icons `qbg`) →
water → «Надіслати меню тренеру». Picking a day in the calendar (`mcd`) scrolls to the top. Client menus (coach) keep the old order and the logo.
The help of «Харчування» does not open by itself on the first visit (`Pd`: no `o._ah` for food); the «Підказки» pill opens it when hints are on and it is
closed (`help`), otherwise toggles hints as on other tabs. Help text `ci.food` follows the new order.
Collapsed meal: second row `.msrow` = product list (up to 2 wrapped lines, `-webkit-line-clamp:2`; a one-line ellipsis got cut on both sides on iPhone, bug 03.12) + «✓ З’їдено» (`.mqe`, `mpeat f:1`, toggles; one tap). The small green ✓ after the title (`.mchk`) is gone.

## Merge a client's exercise into another (owner 03.12)
Coach, Progress of a client → Вправи → «По тренуваннях» → a workout → sheet «Виправити підходи» (`PwKv`): button «⇄ Об’єднати з іншою вправою»
(`pwkmv`, list of the client's other exercises → `pwkmvgo`). Coach-only alias `o.cfx._al[client lowercase][raw name] = target` (saved with the
other coach fixes via `CfxW`, cloud `cfx` + `tb_cfxb`); `To()` maps every client set name through `AlN`, so charts, records, Графіки, MetaC
and analysis show one exercise. The client's diary is not changed. `PwKr` finds the raw name of a merged exercise (`AlR`), so sets of a
merged workout can still be fixed; the sheet then shows «Зараз у статистиці: …» + «↺ Повернути окремою вправою» (`pwkal`). Not for own history (own exercises have «Перейменувати всюди»).

## Exercise names that differ only in spelling are one exercise in the stats (bug 07.12)
Owner 07.12: a client's new max in «Жим від грудей в тренажері» did not show on the chart of «Жим від грудей у тренажері» (built-in name; the other
was typed by hand and lives in the catalog separately). `To()` (the one source of Progress stats, own and client) is now `NmC(To0())`: names with the
same key `NmK` (lowercase, ё→е, apostrophes, trailing punctuation, uk «у»↔«в» as a separate word, spaces) are shown under the most used spelling.
Stored data, the catalog and the diary are unchanged. `AlR` (fixing sets of a workout, `PwKr`) also finds the raw name by `NmK`.
Russian ↔ Ukrainian (owner 07.12, after the analysis of his export: 176 catalog names, «Пресс/Прес», «Сгибания ног/Згинання ніг», «Тяга верхнего/верхнього блока/блоку»…):
`NmK` also transliterates (і ї → и, є → е, ы → и, э → е, ь ъ dropped), drops prepositions/conjunctions `NMS0` (в у на з с від от …), maps word stems
`NMW` (сгиб/згин, разгиб/розгин, свед/звед, развед/розвед, ніг/ног, леж, сид, присед/присід, ягодич/сідничн, румын/румун, гантел, тренаж …), other words → first 5
letters. Checked on the owner's 176 names: 27 groups merged, all the same exercise (ru/uk, typos «Згиння», «тренажі»), no false merges; different exercises
(«Тяга горизонтального блока» vs «Тяга блока сидя (горизонтальная тяга)») stay apart. Display name = most used spelling, tie → the UI language (`NmL`).

## «Вивантажити мої дані» — export of all own data (owner 07.12)
Settings, last row `DxRow()` (after feedback) → `dexp`: `DxC()` collects ALL of the user's stored data — in Telegram every CloudStorage key (`getKeys`, chunk parts
`…__…` and packs `pk`/`pk_*` skipped, packed keys added from `he`, values read through `nt.get` in batches of 40); outside Telegram the `tb_*` localStorage —
parses JSON values, hides clients' access tokens (`cl[].sh` → «•»), wraps `{app, v, at, lang, coach, data}` and sends it to `POST /api/export {d, l}`. Server: the bot sends
the JSON back to the SAME user as a document (`sendDocument`, «million-YYYY-MM-DD.json», caption uk/ru/en), stores nothing, 5 exports a day (`exp:<uid>:<day>`,
owner unlimited), body ≤ 8 MB. Errors: 429 → 5 a day, 413 → too much data, 502 → bot can't write (open the bot, Start). Only inside Telegram. Privacy section 2 (uk/en).
Use: the owner sends the file to Claude for an analysis of his coaching (plans, edits, reports).

## Glowing peaks and dips on the 1RM chart (owner 03.12)
`_r` (Progress → exercise, own and client): a point higher or lower than both neighbours (`XtR`; a flat neighbour counts once) gets a blurred accent
halo `.xg` (SVG filter `xgf`, pulse `xgp` 2.4 s, none with reduced motion) and a ringed dot `.xd`. First and last points are not marked.

## Names of any length: auto-growing name fields (owner 03.12)
Every one-line field for a name (product `fn`/`mcn2`, plan `pname`, exercise `newex`/`pnewex`/`gsown`/`gmown`/`asown`/`rnm`, cardio `pcname`,
program day `gcn_*`/`gmn_*`, client `cln`/`clc`/`rcn`/`mcn`/`mwname`/`wwname`/`shn`/`gwho`/`pwhoname`, menu `mcp`, foods to avoid `cexx`, set comment `input.cin`)
is still written as `<input>` in the templates, and `NmF()` (MutationObserver, next to `jd`/`G0`) swaps it right after render for a one-row
`<textarea class="nmf">` with the same attributes and value (focus and selection kept); `jd` grows it to the text. Add a new name field to `NMS`.
A name never gets a line break: `beforeinput` blocks it, a pasted newline becomes a space, native Enter works like in an input (next field /
close the keyboard, the `newex`/`rnm`/`bcin_` handlers as before), and «Ввід» on the Million keyboard does the same (`isTa` / `ent` skip `.nmf`).
Typing animation `TypFx` also runs in `.nmf` while the text fits on one line. Search fields stay inputs.
Limits: products 100 chars (server `cleanFood` and the label name too), own exercises 80, program day names 60; client names stay 30.

## Coach notification about a client's workout (bug 03.12)
The finished-workout event (`Kc`) and the meals event go through a queue `localStorage.tb_shq` (≤10, 3 days): `ShE(w)` queues on
«Завершити» / marking a plan done and sends after 0.6 s; `Es` sends the first queued event with the snapshot (`ShP`: `text/plain`, `keepalive`
while hidden) and removes it only after the server answers (`evr`, missing on old servers = ok). Retried when the app is hidden, visible again
and on load; the server skips repeats by workout id. The «access open» flag `tb_sh` is restored from `/api/status` `sh` when the phone lost it,
unless the user closed access (`tb_shx`). The subscription never blocks this.
History without a subscription (owner 03.12): fully open (all workouts, no lock note) for everyone who opened coach access (`HSh()` = `tb_sh.on`).
Without access, `LK()` still shows workouts done from a coach's plan (`from`), so the client can open one and tap «Надіслати звіт тренеру»; own
workouts stay locked. The History tab and `hday` stay open when `HSh()` or the history has a coach-plan workout (`HCo()`), even if `Rs()` is false.

## Hint texts rewritten (owner 05.12, «понятная версия для пользователей»)
Screen help `ci`, button hints `Sd`, coach tips in `sh`, technique texts `RV`/`RVAU` (uk source + `__LD.ru`/`__LD.en` keyed by uk), reminder /
short-version / tip lines (ru keys of `a()`/`TipF` + `g.uk`/`g.en`) follow the owner's PDF of 05.12, translated to uk and en. Style: «Label: text» —
the screen help renders the part before the first «: » in bold (`HbL` in `pi`). Sources stay in brackets (owner 05.12). Server: `rem_offd`/`rem_ond`.

## Coach cases «Результати клієнтів» (owner 05.12)
Catalog profile (`u0`) shows `CsBox(t)` after «about»: heading «Результати клієнтів · N», horizontal cards `CsCard` (before/after thumbs, name, chips
`CsChips`), tap = `csview` → full case `CsView` (big photos, «📊 Дані Million» rows `CsRows`, coach text). List card `p0`: «📈 N кейси» (`CsNw`).
Count = `idx[uid].cs` (server). Case badge on the list card (owner 05.12 «выразительнее, иконка в стиле темы»): `.cdcs` = accent-tinted row with a theme icon tile `.cdcsi` (`CsIc`, trend arrow, stroke = `var(--bg)` on the accent gradient), «N кейси» + «Результати до і після» + ›, slow shine `cdsh` (off with reduced motion); the card itself gets an accent border/glow `.cdhas`. The same icon (`.cdcsi.sm`) heads «Результати клієнтів» in the profile. No emoji 📈 any more. No limit on the number of cases (owner). Demo profile d1 has `CSDEMO`.
Only the result (owner 05.12 «только результат»): period, body weight, waist — no workouts, sets or strength numbers.
Coach: «Моя анкета в каталозі» (`Ln`) → `CsMine()` (own cases from `/api/case/mine`: ✅ published / ⏳ waiting / ✕ no consent; «Посилання», «Відкрити»,
«Видалити» with confirm) → «＋ Додати кейс» (`csnew`) → editor `CsEd()` (`o.cse`): client chips (`We()`) or «Без даних Million», numbers from the
client's measurements `CsData(name)` (`rt` + snapshot `me(n).m`; period from the measurements, else from workouts; each row can be hidden `csoff`),
photos `input.csfi` → `CsImg` (owner 05.12 «сильно сжимает»: 1600 px full ≤1.3 MB base64 at JPEG .9, 640 px thumb ≤190 KB at .86, step-halving with high-quality smoothing; server accepts up to 1.4 MB / 200 KB, request ≤3.2 MB), caption, text → `cssend` → `/api/case/put` → share link `startapp=f<id>` (`CsShare`).
Photos are never cropped (owner 05.12): `CsI(src, fr)` = blurred copy behind (`img.csbg`, cover) + the whole photo (`img.csim`, contain) moved by
the framing `fr[k] = {s, x, y}` (`CsT`: scale 1–4, shift in parts of the 3:4 frame). Used in the editor tiles, `CsPh` (cards and full view) — every frame is 3:4, so one framing fits all.
«✥ Налаштувати кадр» under an uploaded photo (`csfr` → sheet `csfr`, `CsFrEd`): drag with one finger, pinch with two, mouse wheel on desktop (document pointer handlers `CsP`/`CsGs`/`CsFS`, clamped so the photo never leaves the frame),
«Вмістити повністю» (`csfrfit`), «Заповнити рамку» (`csfrfill`), «Готово» / «← Новий кейс» (`csfrok`); a new photo resets its framing; Telegram «Back» re-renders `CsEd` (`bg`). `cssend` sends only changed framings (`CsFo`) as `c.fr`.
After sending (owner 05.12): toast «✅ Надіслано на перевірку. Кейс з’явиться в анкеті після підтвердження.» + sheet `cssent` (`CsSent`: «Кейс надіслано», link again, «Готово»).
Waiting cases: «🕓 На перевірці · Чекає згоди клієнта» in `CsMine` (dim thumb `.csmr.csp`), and the coach’s own view of a waiting case shows the badge «🕓 На перевірці / Цей кейс бачите лише ви» over dimmed photos (`CsPh` `pend`).
Trust (owner 05.12 «подпись о достоверности»): the server publishes a case only after `/api/case/ok` from another Telegram account (the coach gets «own» 403). The app says so: `.cstrust` box (shield `CsSh`) under «Результати клієнтів» in the profile («Підтверджено клієнтами» + rule), «✓ Підтверджено клієнтом» on each card (`.csok`), and in `CsView` of a published case «Підтверджено клієнтом · date (`CsDt(c.ok)`)» + «Фото, цифри й текст додав тренер. Million перевіряє згоду клієнта, але не самі фото.» (keep this honest line: Million does not verify the photos). Client consent screen: «Погоджуючись, ви підтверджуєте, що на фото — ви, а результат справжній.» + button «✅ Це я — погоджуюсь на публікацію». Editor intro says publishing without the client is impossible.
Views (owner 05.12): number of different Telegram users who opened a published case (not the coach, not the consenting client). `CsHit(id, me)` after `csview` / a stranger opening the `f` link → `/api/case/hit` once per device (`localStorage.tb_csv_<id>`); server dedupes per user (`csvu:<id>:<uid>`, 1 year) and counts `csv:<id>`; `vw` comes with case list/mine/get. Shown as eye `CsEye` + `CsVwT(n)` (uk/ru plural, en): card `.csvw` when >0, full view `#csvwn` (also 0 for the coach), `CsMine` rows of published cases. Privacy section 3 says so.
Consent (owner skipped the question; safe default): the client opens the link → `CsF0` → `CsOkV`: «✅ Погоджуюсь на публікацію» (`csyes`) /
«Не погоджуюсь» (`csno`); after consent the same link shows «Зняти з публікації». Server: `cs:<id>` (pending TTL 30 days), `csl:<coach>` list,
`/api/case/put|mine|list|get|ok|del`, bot message to the coach on consent / refusal / take-down (`cs_ok`/`cs_no`/`cs_off`). Privacy section 3 lists it.

Editing cases (owner 05.12): «Змінити» in `CsMine` (`csed` → `/api/case/get` → `CsEd()` with `o.cse.edit`, no client chips). Caption, text, numbers
(hide rows) and framing change at once (`/api/case/edit`); a new photo (`o.cse.phc`) in a published case goes to `v.np` and waits for the client:
bot message with a «Переглянути й підтвердити» button, the client's link shows `CsNpV` («✅ Це я — підтверджую нові фото» `csnpy` / «Залишити
попередні» `csnpn` → `/api/case/ok {np}`); until then the profile keeps the old photos. Coach list shows «📸 Нові фото чекають згоди клієнта» + «Посилання».

Questions to the case client (owner 05.12 «живий відгук»): only through the bot, the client's contact stays hidden, and only if the client ticked
«Можна писати мені з питаннями про тренера» on the consent screen (`#csqa` → `/api/case/ok {qa}`; toggle later `csqat` → `/api/case/qa`, or the bot
button «🔕 Не отримувати питання» `csqoff:<id>`). Published cases with `qa` show «Можна запитати клієнта» on the card and «Запитати клієнта про
тренера» in `CsView` (not for the coach / the client) → `csask` → `CsAskV` → `/api/case/ask {id, q}` (5–500 chars; the asker needs a @username so the
client can reply; one question per case per 7 days `csq:<id>:<uid>`). The bot sends the client the question with the asker's name/@username and a
«Відповісти» url button. Privacy section 3 lists it.

## «Аналізи» — lab results tab (owner 06.12, free for everyone)
Fifth tab in the bottom bar after «Прогрес» (`data-x="lab"`, grid of 5 in `#lbcss`), render `LbV()`; help `ci.lab`. Data: own studies `LB` = `nt` key `labs`
`[{id, d:"YYYY-MM-DD", it:[[name, key, value, unit, lo, hi]]}]` (`LbL`; demo set `LbDemo` only while `o.demo` and empty, marked `_demo`, never edited or sent).
Markers are merged across studies by `LbKey` (canonical key from the server, e.g. `prolactin`; manual rows without a key borrow the key of a row with the same name, `M._a`).
One marker = one chart in any unit (owner 06.12, «как кг/лб»): `LBC` = convertible markers (key via `LbCK`) → base unit + factors (testosterone ng/mL ×3.467, ng/dL ×0.03467;
vitamin D ng/mL ×2.496; estradiol pg/mL→pmol/L ×3.671; cortisol, DHEA, glucose, cholesterol/LDL/HDL ×0.0259, triglycerides ×0.0113, creatinine mg/dL→µmol/L ×88.4; Mayo/MSD SI tables).
Units are normalised by `LbU` (нмоль/л = nmol/L …). Values and ranges are kept in the base unit; the sheet shows a unit switch `.lbus` (`lbu`, choice per marker in
`localStorage.tb_lbu`, default = unit of the latest result); `LbPD` shows the original number when the unit matches, otherwise the converted one rounded (`LbR`) with
«на бланку: 9,65 нг/мл» under the date. Markers without a factor (e.g. prolactin, where mIU/L depends on the lab standard) stay one chart per unit. Status from the lab's own range of that result: `LbSt` → «Надлишок» orange / «В нормі» green / «Нестача» blue
(3-segment indicator `.lbi`). Views: «Дослідження» (by date, «Змінити» → `lbed`) and «Всі показники» (latest per marker). Tap = `lbm` → sheet `LbMV`: big value, status · date,
SVG chart `LbCh` (zones above/below the latest range, dashed range lines, value pills coloured by status, scrolls to the newest point), «Норма лабораторії», all results with
two-tap delete (`lbdel`). Adding (`lbadd` → `LbAV`): «📎 Фото, скриншот або PDF» (`#lbf`, multiple; PDF pages drawn with pdf.js 3.11.174 from jsdelivr, ≤150 pages)
→ `POST /api/labs/read {img, l}` per page (server: Workers AI, image not stored, no name/birth date returned, 30 pages a day) → review sheet `LbEV` (date required, every row editable,
✕ / «＋ Показник», name fields auto-grow via `NMS`) → `lbsave`; «✍️ Ввести вручну» opens the same sheet empty. Bug 06.12 (owner: «Зберегти» added empty rows): «＋ Показник» sat right above «Зберегти» and auto-focused the new
row, so the keyboard + scroll put it under the finger again; now a sticky bar `.lbeb` («N показн.» + «Зберегти») under the title, a small right-aligned «＋ Показник» (`.lbrar`)
far from the bottom «Зберегти», `lbra` never focuses and never adds a second empty row. Empty rows are dropped on save. Recognition only inside Telegram (`Ot && ht`). Disclaimer `LbDis` on every view.
«🗑 Видалити всі аналізи» (owner 06.12) at the bottom of the own lab tab (`lbclr`, two taps, not for demo or a client view): clears `LB`, saves, the next snapshot carries none.
Many files at once (bug 06.12: 20 sheets of different dates all landed in ONE study dated by the first sheet, and repeats were dropped): `LbFiles` reads up to 150 pages,
groups them by the date of each page (a page without a date takes the last date of the same file; none → own group flagged `nd`), one review per date in date order
(`o.lbq` queue, «Аналіз i з N · date · lab», «Далі →» / «Зберегти всі (N)» `lbsaveall`; dateless groups always stop for a date). `LbPut` merges into an existing study
with the same date + lab (same marker replaced). Server limit 150 pages a day for everyone (owner 06.12, was 60; none for the owner, api #193). Tall screenshots (h > 1.6 w, e.g. two PDF pages in one phone screenshot) are cut into
overlapping tiles (`LbImg`: tile height 1.3 w, step 85 %), each read as its own page at full width; up to 150 pages per upload, read 3 at a time. Pages are STREAMED (bug 07.12: 50 PDFs reset the mini app — all pages were rendered into memory first, ~3 GB in Chromium): `LbFiles` renders one page, waits for a free slot (≤3 requests in flight), sends it and drops it; `LbPdf(f, cb)` hands each page to the callback, frees the canvas, `pg.cleanup()`, `doc.destroy()`; `LbImg` frees its canvases. Peak in the test: ~0.3 GB instead of ~3 GB.
PDF text layer (bug 08.12: a 4-page Synevo PDF gave only pages 3–4 — pages 1–2 came back «read» and were dropped silently): `LbPdf` first takes the page text
(`LbTx`: pdf.js `getTextContent`, items grouped into lines by y, columns joined with « | », the «Клієнт:/Пацієнт:» name line removed, ≤16 000 chars); a page with
≥150 letters and a digit goes as `{txt}` to `/api/labs/read` (api ≥ 08.12 02:10 reads it as text with the same models). A text page that comes back
`read`/`img` (old server, nothing found) is re-rendered as a picture after the first pass (`FB`, `LbPdf(f,cb,only)`). Pages that still have no results are
listed in a toast «Без результатів сторінки: 1, 2…» (`RP`; before 08.12 they were not mentioned). Scanned PDFs (no text) go as pictures as before.
Missing ranges (owner 08.12: «не везде заполнены поля норм»): before the review `LbNf(e)` fills a row with no lo/hi from the person's latest earlier study of the
same marker (`LbKey`) in the same unit (`LbU`), ONLY of the same lab (`LbLK`; owner 10.12: «каждый бланк имеет свою норму, каждая лаборатория сохраняется отдельно» — before 10.12 another lab was used as a fallback); the row shows «Норми немає на бланку — взято з аналізу <date · lab>» (`.lbnf`, flag `r[6]`,
dropped by `LbPut`). Markers that never had a range (manual leukoformula: promyelocytes …) stay empty — nothing is invented.
Same result twice (owner 08.12, bilirubin 17,8 three times on 03.11.2025): `LbM` keeps ONE point per marker for the same date and the same value (after unit conversion);
the copies go to `p.dup` (`sid~j`). The marker sheet shows one row, and its «✕» (`lbdel`, `data-x` = `sid~j|sid~j…`) deletes the result with all copies. Stored data unchanged until deleted.
JSON import (owner 08.12: «добавь недостающие анализы из файлов»): «📎 Фото, скриншот або PDF» also takes `.json` (`LbJson`): an array of studies, `{studies:[…]}`
or the «Вивантажити мої дані» export (`data.labs`); each study `{d, lab, it:[[name,key,value,unit,lo,hi]]}` goes into the usual review queue (no server, no
Telegram needed) and is saved by `LbPut`, so it merges into an existing study of the same date + lab. Used to bring in results Claude extracted from the owner's PDFs.
Errors (bug 07.12, owner saw «Нет связи с сервером» for every failure): `LbRq` sends a page itself (not `_t`) and reads the error body: `limit` (daily) stops; 429 `slow down` (per-minute) waits 15 s and retries up to 4 times; `busy` (Workers AI failed, server adds `why`) / 5xx / network retry after 3 s and 8 s; 401 → «Сесія Telegram застаріла…», 413 → «Файл завеликий…», busy → «Сервіс розпізнавання зараз перевантажений…»; the owner (`K.owner`) also sees `why` in brackets. Quota (owner 07.12: `why` = `quota` — the free Workers AI allocation of the Cloudflare account, 10 000 neurons a day, shared by ALL users, resets 00:00 UTC): no retries, upload stops, «Розпізнавання на сьогодні вичерпано. Воно оновиться о HH:MM…» (`LbQT` = local time of the next 00:00 UTC); partial upload → toast «…Решту додайте після HH:MM». Pages that failed (not «not lab results») are counted: «Не прочитано сторінок: N. Додайте їх ще раз.»
Bug 06.12 (owner: ALT showed 2 results of many): dateless pages of DIFFERENT files went into one shared group and duplicates of the same marker were
dropped. Now a dateless page takes the date (and lab) of the nearest dated page of the SAME file; a file with no date at all is its own review;
groups are keyed by date + lab (`LbLK` = transliterated lab name, so «Діла» = «Dila», «Сінево» = «Synevo»), and `LbPut` merges by date + `LbLK`. Markers are matched across labs by `LbCan` (regex over name + server key → canonical key:
alt, ast, hdl, ldl, hemoglobin, wbc, neutrophils, esr …; % vs absolute split by unit) and units by `LbU` (Од/л = IU/L = u/l, Г/л = gpt/L = 10^9/l, мкОд/мл = µIU/mL …);
hemoglobin and MCHC also convert g/dL ×10.
Lab name (owner 06.12 «норма какой лаборатории?»): studies keep `lab` (server returns it from the sheet, field «Лабораторія» `#lbl` in the review sheet, ≤40 chars,
snapshot `lb` item [d, it, lab]); study header «date · lab · N», the sheet says «Норма <lab or «з бланка»> · date: range», every result row shows «lab · норма lo – hi»,
and when ranges of the marker differ by >2 % `.lbnn` explains: chart zones = latest test, each status = its own sheet.
Coach: client card bottom bar has a 5th item «Аналізи» between «Прогрес» and «Оплата» (owner 06.12, `nav.clnav`, `cllab` with the client name) and also client card → Прогрес → tile «Аналізи» (`cllab`, `o.lwho`) shows the client's studies from the access snapshot (`zc` → `lb`, 12 latest, trimmed to fit, «від клієнта»,
read-only) plus studies the coach added himself (`CLB` = `nt` key `clab` {client lowercase: [studies]}, «додали ви», editable). Privacy sections 2, 3 and 5 describe it.
Isolation (owner 06.12: «Для себе» and «Для тренера» never mix): own studies only in `labs` (`LB`), coach-added client studies only in `clab` (`CLB`, per client),
the client's own studies only from the snapshot; the snapshot `lb` is built from `LB` only. Every review/save carries its owner `o.lbe.who` (set when the review opens),
`LbPut`/`LbSv`/`LbArr` take it, so switching views mid-review cannot save into the wrong person. Unit choice is kept apart too (`tb_lbu` own, `tb_lbuc` per client).
Checked 06.12: own study never shows in a client view, client study never in the own view or in the coach's snapshot.
Bug fixed with it (06.12): a second `function ShP` (short-version sheet, 04.12) overrode the snapshot sender `ShP`, so since app #239 no access snapshot / coach notification
was sent; the sheet one is now `ShPv`. Never reuse a top-level function name (check with a duplicate scan).

## Lab markers and units (owner 07.12)
- HbA1c is its own marker `hba1c` (first rule of `LBCAN`: глікован/гликир/glycat/HbA1c/A1c), short name in `LBN`, text in `LBK` (ADA), flags 5.7–6.4 % / ≥6.5 %.
  Before 07.12 «Глікований гемоглобін 5,33 %» matched the hemoglobin rule, so the tab showed two «Гемоглобін». Old studies remap on render (key is computed, data unchanged).
- DHT (`dht`: дигідротестостерон/dihydrotest/DHT/ДГТ) is no longer merged into testosterone (`LBCAN` rule before testosterone, `LbCK` checks `dihydro` first).
- More units (`LBC`, base unit + multiplicative factors; `LbCK` maps server keys): DHT, free testosterone, progesterone, prolactin (mIU/L ×0.0472 = WHO IS 84/500, approximate),
  TSH µIU/mL = mIU/L, free T4/T3, DHEA-S, insulin, urea, uric acid, bilirubin, total protein, albumin, CRP, ferritin, iron, B12, folate, calcium, magnesium, + extra units for
  testosterone (pg/mL), estradiol, vitamin D, cortisol, creatinine, hemoglobin (mmol/L). HbA1c % ↔ mmol/mol is NOT linear — not in `LBC`.
  `LbU` normalises мМО/л → miu/l and мкМО/мл → uiu/ml; labels in `LBUL`. The unit switch `.lbus` lists every unit of the marker, 3 per row.
- «‹ Назад» (`.lbbk`, `close`) at the top of the marker sheet `LbMV` and the add sheet `LbAV`.
- Duplicates by unit spelling (bug 07.12: two СОЭ, ALT, AST, three bilirubin / TSH / RBC): `LbU` now maps Od/l·Ед/л → u/l, mkmol → umol, мкд/мкед → uiu,
  mU/L → miu/l, мм/рок → mm/h, т/л · Т/l → 10^12/l, Г/l → 10^9/l, 10*12 → 10^12. `LbUE(it,k0)` = effective unit: unitless markers (atherogenic_index, nlr,
  psa_index) ignore the unit; «mmol/L» on a µmol/L marker with a value ≥ 1 (bilirubin 17,8, creatinine 133) is a sheet/OCR mislabel and is read as µmol/L.
  Markers without conversion show a clean label `LBUP` (мм/год, Од/л, ×10¹²/л …) instead of the raw sheet text.
- Chart zone labels («Вище норми» / «Норма» / «Нижче норми») never cover a value pill (bug 07.12): `LbCh` collects them in `ZL`, builds the pill/point boxes `B`
  and tries positions (zone middle / top / bottom × right / left / centre) until one is free; with no free spot the label is skipped.

- English lipid names (bug 09.12): «Low-density lipoprotein» / «High-density lipoprotein» from the server are `ldl` / `hdl` (`LBCAN`), so they join the
  Ukrainian rows on one chart with the short name ЛПНЩ/ЛПВЩ instead of a separate English marker.
- Blood count names (owner 08.12, Synevo ЗАК check): `LbCan(k, n, u)` folds ё → е («Средний объём эритроцита» was missed), knows English names
  (mean corpuscular volume / hemoglobin / concentration, red cell / platelet distribution width, mean platelet volume, thrombocrit / plateletcrit),
  and an RDW row in fl is RDW-SD even when the sheet name has no «SD» (it used to become «RDW-CV» in фл). `LbU`: мОд/л · мЕд/л (Dila insulin) = mIU/L.

- Ferritin «low for training» (owner 08.12): inside the lab range but below 50 ng/mL (= µg/L) the status is yellow `.lbwn` «Замало для спорту» (`LbWs(m,v,lo,hi)` returns .5,
  `LbCls` → «wn», `LBST.wn`): value card, bar dot, chart pill, rows, history, «Поза нормою» card, study header count and a 4th summary tile «мало для спорту» (`.lbs4`, only when >0).
  The advice lines (`LbFlags`: <35 / 35–50) are unchanged; other markers keep the plain lab status.

## One sheet = one study (bug 10.12, Esculab order sent as 4 screenshots became «Аналіз 1 з 4» dated by the birth date)
- Server (api 10.12 21:55): `/api/labs/read` answers `o` = short hash of the order number printed on the page (the number itself and the birth date are never returned);
  the prompt says date = order / collection date, never the birth date (ДН) or a form/version date («Ф_11.01 … від 01.06.2026»); a date with the day and month of the birth date is dropped;
  the sample material after the name («цільна кров ЗАК», «сироватка крові», serum) and the row number «1. » are cut (`LAB_SMP`; app `LbSN` does the same for old servers).
- App `LbFiles`: `LbOrd` — pages with the same `o` take the LATEST date ≤ today and one lab; a page without `o` in a file of one order joins it. If the whole upload has one date + lab,
  dateless pages join it. `LbLK` folds c/k and double letters, so «Ескулаб» = «Esculab». Different orders / dates still give separate studies.
- Reference group lines are not markers (bug 10.12 after the merge: 55 rows instead of 33 — a tile starting inside the prolactin list gave «Вагітні жінки II триместр», «Дорослі жінки»,
  «Чоловіки» as markers): app `LbRG` drops such names in `LbFiles`, server `LAB_RG` + prompt line (api 10.12 22:29). «Лютеїнізуючий» / «Фолікулостимулюючий» stay (hormones, not cycle phases).
  Test: `tools/e2e/specs/labs.spec.js` «screenshots of one order make one study» (with and without `o`).

## Stored studies are never overwritten by a failed read; one order number ≠ one study (bug 10.12, owner: «one result left of ~100 pages»)
- `LbL` (one promise `LbLP`) sets `LbLd` only after a successful read; `LbSv` of own studies waits for it (studies added before the read are merged in by id).
  A cloud value that is not valid JSON is retried once, then salvaged with `Ca` (raw copy in `localStorage.tb_labs_raw`); `tb_bk_labs` (written by `nt.set` like plans)
  is used when the cloud value is empty or broken and holds more rows. A failed read shows «Не вдалося завантажити дані» (once a minute) instead of an empty tab.
- `LbOrd`: pages with the same `o` share one date only when at least half of their dated pages show it (no tie) and the lab is one; otherwise `o` is dropped and every
  page keeps its own date (the AI returned a number printed on every Esculab sheet as the order). In a review group a marker row is dropped only when the same value repeats
  (overlapping tiles; the copy that shows a range wins); `LbPut` into an existing study replaces the row with the same key and value first and never two incoming rows into one.
  A page more than 3 days from the order's date joins the order only when none of its markers has another value there (simulator 10.12: PDF of 11.11 + screenshots of 10.12
  with one wrong «order number» became one study on main). Simulator: project file `patches/simulator-analizy/sim.spec.js` (app + Worker in Node, AI answers recorded per tile).
- Coach-added client studies (`CLbL`, `CLbLd`) follow the same rule: `LbSv(who)` waits for a successful read of `clab`, studies added before it are merged in by id, an unreadable value blocks saving (raw copy `tb_clab_raw`).
- Restart of the section (owner 10.12, «у всех пользователей»): once per account (cloud flag `labr`) `LbL` clears `labs` and `clab`; a copy stays on the phone (`tb_labs_old`, `tb_clab_old`).
  In demo mode nothing is cleared but the flag is set, so studies added after «clear demo» are never wiped. Studies added while the first read runs are merged after the clear.

## PDF text layer: reference columns, patient privacy, more markers (owner 09.12, 10 Esculab sheets of a client)
- `LbTx` (text of a PDF page for `/api/labs/read`): a result row («name | value | unit», value = a bare number with a name to its left, `VI`) takes the lines under it
  until the next row, a big vertical gap, a full-width line (footer) or a left-column line after the 3rd; name continuation lines are joined to the name, reference
  items go to «REF:» lines — one per printed column when the sheet has two (start x > first column + 60, ≥2 items there). Before 09.12 Esculab's two columns
  (children/women | men/adults) were read line by line across both («Ф.ф.: 1,1-11,6 | Діти 3 день»), so the AI could not tell which interval was the men's one.
- The patient's name and birth date never leave the phone: «Пацієнт: • | Вік: 21 Стать: Чол.» (age from the birth date and the first other date on the page).
- Server (api 09.12 14:05): the prompt explains «REF:» and the choice by sex/age, the model returns the group label `g`; a women's/children's group for a man
  (or men's for a woman) is dropped (`labGroupBad`), so `LbNf` fills the range from an earlier result or none is shown.
- New canonical markers (`LBCAN` first rules, `LBN`, `LBK` uk/ru/en with sources): `lh`, `fsh`, `free_t4`, `free_t3`, `anti_tpo`, `igf1`, `hcg`, `afp`, `cea`,
  `uric_acid`, `potassium`, `sodium`, `plcr`. Before 09.12 they had no short name (the AI's sheet name was shown, e.g. «Ліутеінізуючий гормон (ЛіГ)»), and
  P-LCR («коефіцієнт великих тромбоцитів») matched the platelets rule (second «Тромбоцити» in %); MCHC written «Hb … (МСНС)» could become hemoglobin.
- Unit labels of markers without conversion: `LbUD` (LBUP, else LBUL, else as printed): en shows mIU/mL, IU/mL, fL, pg; `LbU` maps «МО/мл» → iu/ml.
- «Поза нормою» card `.lboc` is a flex-column `<button>`: iOS WebKit did not stretch its children (range bar 0 px wide — only the dot, footer not spread), so `.lboc>*` has width 100 %.

## Search in «Аналізи» (owner 08.12)
Field `LbQI()` (`#lbq`, type search, magnifier icon, own ✕ `lbqx`) under the tab header; everything below it lives in `#lbbody` = `LbBody(S,M,sec)`.
Typing (`input` listener, 120 ms) stores `o.lbsq` and re-renders only `#lbbody` (`LbQU`, focus and Million keyboard stay): with a query the summary,
segment and lists are replaced by a flat list of `LbCard` + «Знайдено: N» / «Нічого не знайдено». Match (`LbQR`): every word of the query is a substring
of the normalised (`LbQN`: lowercase, ё/і/ї/ы/є/э folded, punctuation dropped) short name in all 3 languages (`LBN`), the sheet name of every result
and the canonical key — «соэ» finds «ШОЕ», «alt» finds «АЛТ». Enter closes the keyboard. Query survives the marker sheet; reset on `cllab`.

## «Розбір аналізів» — review of lab results by rules (owner 06.12)
Rule-based, no AI (owner picked «правила з довідника»), content = the doc «Довідник аналізів крові для спортсмена» (project). Card `LbAdv(M)` at the top of
the «Аналізи» tab (own and client view, above «Дослідження / Всі показники»): «За останніми результатами: поза нормою — N, у нормі — M», items `.lbai` sorted by
priority (`.lbp3` red = urgent flag, `.lbp2` orange = out of range / warning, `.lbp1` accent = info), 4 shown, «Показати все (N)» (`lbadv` toggles `o.lbadv`),
«Поєднання» (combos), footer «підказка за правилами… не діагноз». Tap = `lbm`. Marker sheet `LbMV` gets `LbInfo(m,M)` («Що це», «На що звернути увагу», «Як здавати», «Джерело»).
Data: `LBK` (per canonical key `LbBase(m)`: w/hi/lo/t as [ru, uk, en] + source `s`), `LBXT` (combos: muscle vs liver by GGT, no GGT, dehydration, Hb/Hct + HDL/LDL,
iron, B12, ferritin+CRP, ferritin+ALT, creatinine±urea, TSH, metabolic, testosterone+prolactin), `LbFlags` (guideline thresholds even inside the lab range: Hct ≥54 %,
ferritin <35 / 35–50 for athletes, ALT >5×, amylase >3×, LDL ≥4.9 / >3.0, fasting glucose 5.6/7.0, CRP >10 / 3–10, TG >10, PSA >4), `LBAU` UI strings, `LT()` picks the language by `Q`.
`LbAdvD` = latest result per marker, only markers whose latest date is within 365 days of the newest study; % counts are replaced by absolute ones. Status always from
the lab's own range (`LbSt`); a marker without a `LBK` entry gets the generic line. Owner 08.12: every marker of his sheets has an `LBK` entry (+26: RDW-CV/SD, MPV, PDW, PCT, LHD, MaF, NRBC, NLR, monocytes, eosinophils, basophils, IG and the left-shift cells, band/segmented neutrophils, colour index, insulin, DHEA-S, DHT, progesterone, SHBG `shbg`, free testosterone, Lp(a)); `LBCAN` maps SHBG, Lp(a), DHEA-S, progesterone, insulin, colour index. In «Що це за показник» a marker also shows «↑ Вище норми: …» / «↓ Нижче норми: …» for the directions it is not in now (`.lbiw`). New marker → add to `LBK` in all 3 languages with a source; never promise treatment,
never advise drugs or doses. Help `ci.lab` mentions the review.
No repeats in «Що робити» (owner 09.12: ALT showed «repeat after 5–7 days», «add GGT/CK» and «muscle after training» twice): `LbCombos(D).by[c]` = the markers that actually triggered the combination
(out of range in the needed direction); a combination shows on the sheet of those markers only. `LBXT[c][2]` = what it replaces per marker: `s` = the status text (K.hi/K.lo), `t` = K.t
(e.g. ALT/AST group `mus`/`nog` carry the 7-day note and the retest themselves; `fel` drives ALT only without `liv`). `LbDd` drops a sentence (split at . ; ! ?) already shown in an earlier step, so the same advice is written
with identical words across `LBK`/flags/combos (CRP «Повторіть через 2 тижні поза хворобою.», TSH «Перевірте вільний Т4.», «Здайте HbA1c.»); `\n` in a text = a separate step
(the tab card shows it as one paragraph). HbA1c/glucose thresholds flag only while the lab range says normal, ferritin <35 only inside the range. Check: every `LBK` key × status ×
every combination × flags (`node tools/labs-advice.js uk|ru|en [marker]`) gives no repeated sentence in uk/ru/en and the same drops in all three languages.

## «Аналізи» redesign (owner 06.12, from the Claude Design mockup «Million — Аналізи: новий інтерфейс»)
Tab: compact header `.lbhd` («Аналізи» + pill «＋ Додати» `lbadd`), then `LbAdv(M)`: summary `.lbsum` (counts above / below / normal of the latest results +
proportion bar), red banner `.lburg` for each priority-3 flag (≤2, tap = `lbm`), «Поза нормою» cards `.lboc` (short name `LbNm`, system, trend arrow `LbTr`
vs the previous result, value, range bar `LbBar` = lab range in green + dot, «норма …», «поза нормою в N з M»), 4 shown + «Показати всі N» (`lbadv`),
«Поєднання показників» `.lbcmb` (2 shown + «Ще N» `lbcm`). Segment of 3 (`o.lsec`): «За системами» `sys` (default, `LbSys`: groups `LBG` blood / inflammation
and iron / liver / kidneys / sugar and lipids / hormones and vitamins / other, rows `.lbrw`), «За датами» `st` (`LbStd`: collapsible studies, newest open,
`lbop` toggles `o.lbop`, «Змінити» inside), «А–Я» `all` (old cards). Short names per canonical key in `LBN` [ru, uk, en, group]; % white-cell counts get « %».
Status words «Вище норми / Нижче норми / В нормі» (`LBST`, also the chart zones). Marker sheet: short name + «на бланку: «…»», value card `.lbval`
(coloured value, badge «Вище норми ×2,7» when ≥1.5× the upper limit, date · lab · norm, big range bar), chart, then `LbInfo` = «Що робити» numbered
steps (status text, flags, combos, how to test) + «Що це за показник» (`details`, source). UI strings `LBU2`. The owner's iPhone cannot open claude.ai
artifacts: always send designs as PNG pictures in the chat too.

## Removed exercises: overhead press and push press (owner 08.12)
The owner removed «Жим штанги стоя» (`ohp`, military press) and «Швунг жимовой стоя» (`pp`) from the app: they are gone from the base `xs` (so from «+ Упражнение»,
the generator and swaps) and from the «Техніка вправ» list. Every template, `Cn.sh`, `yc` (front delts), `GBX`, `fc`/`bwc`/`Ju`/`GCP`/`GBB`/`GTR` use «Жим гантелей сидя» `dsp`
instead (where `dsp` was already there: `smp`). Old workouts and plans keep their names (names are stored, not keys) and show as before; the «🧬 Техніка» button is hidden
for these names (`D0` rule with key `null`). Don't bring them back unasked.

## Coach sees every ticked set of a client workout (owner 08.12)
Owner: the coach builds the next plan from the report, so he must see the whole workout with warm-up, ramp-up and working sets — every set the client ticked.
- Report link (`Qr`): `a` = per exercise the ticked sets in the order done `[[w, r, t]]` (t 0 working / 1 warm-up / 2 ramp-up); `0` when the exercise had no
  warm-ups. `e[i][1]` stays working-only, so old coach versions and tonnage are unchanged; `Yi` parses `a` with `RpAP`.
- Shared-access snapshot (`zc`): an exercise with warm-ups gets `x[4]` = the same ordered list (x[3] count kept). `KhA` copies it into snapshot reports
  (`kh`, `clhrep`), coach «История» (`Al`) shows «Р 20×12 · П 35×8 · 50×8».
- Report view `Ba`: «Сделано» shows warm-up (Р, green) and ramp-up (П, amber) chips before the numbered working ones (`RpCh`; supersets: `RpW` under the rounds);
  the line «+ N разминочных…» is shown only for old reports without `a`. Plan editor «Результат клиента в прошлый раз» (`Qp`) shows them too.
- «Составить следующий план по отчёту» / «Перенести на следующую неделю» (`sp` by fact): `RpM` walks the sent plan and puts the done warm-up/ramp-up and working sets
  in their slots (not done ones stay from the plan, extra done warm-ups go after the last warm-up, extra working sets at the end); without a plan the done order is used.
- Old reports/snapshots (no `a` / `x[4]`) work as before. Both phones need this version: the client to send the sets, the coach to see them.

## The workout never fills a planned weight by itself (owner 08.12)
Owner: «Программа не должна сама менять план, который составил тренер: где в плане 0 или собственный вес — остаётся 0». The set draft `pn(t)` of a planned exercise
now starts from the next planned set (weight 0 stays 0, reps from the plan); before 08.12 a missing draft (`o.draft` is not saved, so after every app restart)
became the last history set or 20 kg × 10 — home/bodyweight exercises were logged as 20×12 and superset rounds showed 20×10. Pending rows `pa` of a coach plan (`act.from`)
never take the client's history for a 0 weight; `sround` does not either. Own plans keep the history helper for 0. Carry-over in the workout (`ArC`, from `Ar`): a weight
typed in a pending working set goes to the next pending working sets that had the same old value (like `PwP` in the plan editor); in a coach plan only into sets where
the coach left 0, never over a weight the coach wrote.
Replacing an exercise in the workout (`$c`, «Замінити»): the new exercise takes the old one's place in a superset (`sj`; with sets already done it is linked right
after the old one), the remaining sets keep the planned reps but the weight starts at 0 (owner 08.12: the coach's weight was for the OLD exercise, the client enters his own; own plans: own history of the new exercise if any). The finished workout keeps `p0` (plan
at the start) — before 08.12 it was dropped, so the report showed every change made DURING the workout under «Перед тренуванням».
Each replacement is remembered in `act.sw` [[old, new]] (kept in history `sw`); the report merges «- old» + «+ new» of «Під час тренування» into one row (`RpSw`,
5th field = old name, kept by `Pch`): «<old> (за планом: …) — замінив на <new>: зробив …» (the plan belongs to the old exercise; the new one has no plan). Older apps show the row as «<new> — за планом … → зробив …».

## Exercise comment: swap removes it, «N кг с боку» follows the weight (owner 09.12)
Replacing an exercise in the plan editor (`prep` → `Zd`) deletes the exercise comment `c` and the set comments of the old exercise; in the workout (`$c`) the
set comments of the moved sets are cleared (the coach comment `pc` is keyed by the old exercise and never moved). A comment with ONE «N кг с боку / сбоку /
з кожного боку / на сторону / per side» follows the working weight when all working sets have the same weight (`SdW`): machine = weight / 2, barbell
(name has «штанг»/barbell) = (weight − 20 kg bar) / 2 (owner picked it). Editor: on every render (`SdX`, writes `c`) and while typing a weight (`SdIn`);
workout: display only (`SdA` in the card and superset card). Different working weights, other units, two «с боку» = left as written. Test: `tools/e2e/specs/comment-side.spec.js`.

## «Що працює · Де найважче · Кому обережно» in the exercise card (owner 09.12, for all users)
The open exercise card of a workout (after the «Замінити / Техніка» buttons) shows `KbB(name, act)`: three lines from the knowledge base «Тренер Million»
(`KBM[id]` = [[muscles ru,uk,en],[hardest point ru,uk,en]], 103 non-cardio ids of `xs`; `KbId` maps any language's name to the id) and the chips `Xu` that touch
the exercise (a swap in `JuB[place]` or a tip in `HMD`). Collapsed: each line clamped to one row, tap toggles `.kbo`; the open block ends with a «Згорнути» button `.kbcl` (owner 09.12). Chips of the person's generator profile
(`KbPr`: own = the live generator profile `tb_gen` (old users, synced), else `tb_genp` `@me`; or `c:<client>` for a client workout; place from `home`) are highlighted (`.kbc`) and add a line `.kbh`: «краще замінити — <swap>»
or the coach tip `HMT`; chips with the same line share one row («Спина, грижа · Тиск, серце · Варикоз: краще замінити — …», owner 10.12). Texts in uk/ru/en; source scripts in project files `baza-znan/skripty/` (`kbm.js` → `KBM`). Test: `tools/e2e/specs/exercise-info.spec.js`.

## Coach report: what counts as «Клієнт змінив ваш план», cardio as cardio (owner 09.12, Н3/Н4)
`PdE(plan, done)` = the same sets: same count, reps and set types, weight equal unless the plan weight is 0. A weight the client typed where the coach left 0
(or «власна вага») is NOT a change: `PdF`, `PgH` and `PgL` drop such rows; other reps / extra or missing sets / another weight still show.
Cardio (`ce()`) in the report `Ba`: «❤️ name» + «✓ Кардіо виконано» / «Не виконано» (+ «Поза планом», client note), never «— кг · 1 повторення»;
cardio rows are never listed as changes; the bot event line is «❤️ name ✓»; own history shows the same block.
Typo fixer of exercise names (`Si` «Назви вправ виправлено», `wr`/`hp` hint) knows the built-in names in uk and en too (`g.uk`/`g.en` of `xs` and the cardio list `sr`)
and never «fixes» a word of a built-in name: before 09.12 a uk client's «Кардіо: бігова доріжка» became «бігова дорожка» right after accepting a plan.

## Shared-access report gets the coach plan only when it was trained from it (bug 09.12)
Owner screenshots: a client's report at the coach showed «Вне плана» on most exercises and «Р · 1 · П» under a plan of 3 working sets. It was the client's OWN
workout (own plan with warm-up / ramp-up sets) done on the day of a coach plan; `Wc` attached the coach plan of that day because one exercise name matched.
Now the access snapshot (`zc`) sends `h[7]` per workout: the coach plan id (`cpid`), `1` = coach plan without id, `0` = own workout (`h[5]`/`h[6]` are 0 when empty).
`Wc(t, client, K)`: id → exactly that plan (any date); 0 → no plan; 1 / missing (older client app) or the id is gone → a not done plan with the same name (first 40 chars),
nearest date within 14 days; the guess by a shared exercise only for an unnamed workout of the same day.
Real cause (owner 10.12, plan sent for Tue/Thu/Sat, then the same plan again for Mon/Wed/Fri): the coach had two copies, and matching by DATE attached the copy that stood on
the training day (other set types → «Р · 1 · П» under «3 working»), or none when the trained copy stood on another day («Вне плана» everywhere). Never match a report by date when the plan id is known.
Test: `tools/e2e/specs/report-plan-other-day.spec.js` (also an older client app via `phone({html})`).
Bug 11.12 (owner: coach «Марія» → client «Аня», report → «Скласти наступний план за звітом» → next week sent and accepted, the coach calendar showed «у плані 0»
while the client had the plan): a guessed match (name / shared exercise: older client app, `h[7]` = 1, or the plan id gone) took the NEXT plan of the same name
(within 14 days) and marked it done, so it vanished from the coach calendar. Now the snapshot carries `pp` = cpids of the client's pending coach plans (`zc`);
`kh` sets `WcPP` and a guess (`WcOk`) never takes a plan in `pp` or a plan made after the workout (`PcT` = creation date from the id «p<base36 time>»).
`WcS` re-checks every attached snapshot report on each sync: a plan that fails `WcOk` is given back (`WcX`) — wrongly «done» plans return to the coach calendar
by themselves (with `pp` once the client runs this version; plans made after the workout at once). «На наступний тиждень» = report date + 7 days (`ap`), so a
Friday report gives the next Friday. Test: `tools/e2e/specs/coach-calendar-next.spec.js`. `WcS` (every sync) takes a wrongly attached plan off again (`WcX`: plan-only rows go, `k`/`a` recomputed, the plan is no longer «done»).
A report without any plan no longer labels every exercise «Вне плана» (`Ba`). Test: `tools/e2e/specs/report-own-workout.spec.js`.

## «Аналізи» list and sheet after Діла, steps 1–2 (owner 11.12)
The segment «За системами / За датами / А–Я» is replaced by chips `.lbchips` (`lbsec`, `o.lsec`, `LbSec()`): «Дослідження» `st` (default) /
«Всі показники» `all` / «В нормі» `ok` / «Не в нормі (N)» `bad` (count badge) / «Без норми» `nr` — status of the LATEST result (`LbSt`; ferritin
«Замало для спорту» counts as normal). `LbAdv` (summary, urgent, «Поза нормою», combos) stays above the chips. «Дослідження» = `LbStL`: one card
`.lbsl` per study (date badge, lab or «Аналіз», N markers, coloured counts, ›) under a year header; tap = `lbbl` → sheet `LbBl(id)` («бланк»):
«Аналіз · date», lab · N · «поза нормою: K», every row of the study in sheet order (`LbBR`: marker short name + «sheet name» when different,
range «норма lo – hi unit» or «норма не вказана», value and unit AS PRINTED (`ov`/`olo`/`ohi`/`ou`), status word, 3-segment `LbInd`);
rows with a numeric value open the marker (`lbm`), rows without (text values) are plain. «Змінити» (`lbed`) when editable, `LbDis`.
Marker chips group cards by «date · lab» of the latest result (`.lbgh`), card sub-line = range or «норма не вказана».
Back: «‹ Назад» in the sheet and in the marker sheet `LbMV` is `lbback` = one step (`bg()`), like Telegram Back (marker → sheet → closed).
Strings `LBU3` [ru, uk, en]; the tab help `ci.lab` describes the chips and the sheet. `LbSys`/`LbStd`/`lbop` are no longer used by the tab. Steps 3–4 (marker screen as in Діла) — later.

## Superset → tri-set → quad set (owner 04.12)
Same gesture as before: «Суперсет с предыдущим» (`pss` in the plan editor, `ass` in the workout) links the next exercise to the group; up to 4
exercises (`Sr=4`, toast «В суперсете может быть не больше 4 упражнений»). The badge names the group by its size: `SsN(n)` = «Суперсет» (2),
«Трисет» (3), «Квадросет» (4) — en «Tri-set» / «Quad set». Used in `Ni`/`Bi` (plan lists, coach link previews, plan editor), `Dr` (history,
coach report) and the workout card. Data unchanged (`ss` per item / `[3]===1` in links), so old plans and the server need nothing.
Replaced after a round (Н2, 09.12): `$c` links the new exercise right after the old one and remembers `act.rj[new] = old` (copied to history `rj`).
`SsJ(ids, rj)` turns group members into slots — the new exercise continues the old one's slot, so the group keeps its size (a tri-set stays a tri-set,
never 5 in a quad set) and the columns are old sets + new sets, rounds in line. Used by the workout card `Mp`, history, the coach report (`Qr` sends
`j` = [[new, old]] exercise indices, `Yi` parses it, `Ba` merges), the access snapshot (`h[6]`, coach «Історія» `Al`) and the coach notification text.
Header shows «old → new». Coach report groups are parsed up to 8 members (`Vi`; was 3, so quad sets became tri-sets in the report, Н1).
Test: `tools/e2e/specs/superset-swap.spec.js`.

## Pounds next to kilograms in reports and the workout (owner 08.12)
Same line as in the plan editor (`WLb` = «≈ N lb», 1 kg = 2.20462 lb). Set chips everywhere (history `wk`, superset rounds, the active workout's done sets,
coach report `Ba`/`RpCh`/`RpWc`, «Результат клиента в прошлый раз» `Qp`) render the weight through `CwL(w)`: the number + a small `u` under it (`.chip .cwl u`,
chip gets extra bottom padding via `:has(.cwl)`); weight 0 = no line. Plan set lists `Kp` (pview, workout «План», report «План») add `small.vlb` under «60 кг · 12 повт.».
Superset weight inputs in the workout (`input.win`) have the same `.wlb` line as the single-exercise rows and update while typing. The lock-screen message is unchanged.

## «×» on home notice tiles (owner 08.12)
«Незавершений план» (`ug`, draft `tb_pedraft`) and «Програма тренувань закінчилась» (`ig`) have a small «×» in the top right corner (`KbX(action, x)`, class `.kbx`,
tile `.kbnote.kbc`). It only hides the tile: the draft stays (Telegram «Back» / «Продовжити» logic unchanged). Hidden = `localStorage.tb_pedx` = the draft's `at`
(a new draft shows again) and `tb_genx` = the date of the last generator plan (a new program shows again); helpers `KbH`/`KbS`. Subscription notices (`dg`: «Час починати тренування!», «Пробний період закінчується завтра») have a «×» too (owner 08.12) that hides them for the day:
`tb_subx` = today (`mt()`), they show again the next day (`subh`).
