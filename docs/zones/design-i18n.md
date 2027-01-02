# Zone «Дизайн и переводы» (department `design-i18n`): look, home, splash, simulator, technique review, hints

Shared nodes (`a()`/`LT`/`__LD`) and the conflict check: `CLAUDE.md`. Past bugs: `.claude/agents/design-i18n.md`.

## Карта кода
- Переводы: `a()` (ключи на ru, словари `g.uk`/`g.en`; новые записи — перед якорем `"по вашим данным":`), `Q` — язык, `LT([ru,uk,en])`, экран биомеханики `__T()` / `__LD.ru` / `__LD.en` (новые записи до `const __LR={}`; внутри шаблона `F0` нет обратных кавычек, `${`, слэши удвоены).
- Подсказки кнопок `.uhint`: `Hd` (вызывается сразу в `A()` и через 60 мс из MutationObserver `_d`; совпадающая подсказка остаётся на месте по `data-h`, 12.12 — см. `workout.md`).
- Подсказки: `ci[...]` (стиль «Метка: текст», `HbL`), `Sd`, `sh`, `RV`/`RVAU`, гид `ag()`/`gOn()`/`eg`, онбординг `vn()`/`tb_onb`, первый вход перепиской `Ob…`/`tb_ob`, `Pd()`.
- Названия упражнений: база `xs` (ru + `g.uk`/`g.en`), кардио `sr`, исправление опечаток `Si`/`wr`/`hp` (не «исправлять» слова встроенных названий).
- Вид: темы (10 стилей, `__tc`/`__tr`, ivory `tb_brand`), шапка окна `.sx`/`#sheetHelp.hqs`, главная `HHd`/`xr`/`.hsw`, плитки, анимации касания/ввода (`.tpx`, `TypFx`, `mkfin`, reduced motion — без анимаций), заставка (первый IIFE, `MD0…END`, без `ctx.filter`, «AI» из контуров `AGA`/`AGI`).
- Фигурки: пропорции Winter/Drillis–Contini, кожа и волосы одинаковые во 2D и 3D (`FP.skin`, `HAIR`, `SK3`, `HAIR3`), два маленьких пучка.
- Макеты: Playwright-скрины в `screens/<тема>/` (папка проекта), сравнение на выбор владельцу.

## Rules for texts (owner 02.01.2027)
For every new or changed text in uk, ru and en. Old texts are not rewritten just for this.
1. Read in 1–2 seconds on a phone: short sentences, plain verbs («веде до цілі»), no officialese («згідно з динамікою…») and no filler.
2. No repeats: no words of one root and no verbs of one meaning next to each other.
3. A number or a percent always says what it is about («дефіцит ≈ 20 %», «1 980 ккал на день»).
4. Tone = support, not control: «супроводжує», «ціль», «легший дефіцит»; not «контролює», not «норма» for the daily target.
5. Easy to scan: key values (calories, percents, old → new) are bold, paragraphs stay short.
6. Terms and spelling are checked; the product name is only Million (not «бот»).

## Languages
The biomechanics screen (template string with `<title>Біомеханіка вправи</title>` + nested 3D pages) is written in Ukrainian and translated at runtime by `__T()` (`__LD.ru` / `__LD.en`); new uk strings there need ru/en.
Hint texts (owner 05.12 «понятная версия для пользователей», from his PDF): `ci`, `Sd`, `sh`, `RV`/`RVAU` (uk source + `__LD.ru`/`__LD.en`), reminder/short-version/tip lines (ru keys of `a()`/`TipF` + `g.uk`/`g.en`); style «Label: text» (`HbL` in `pi` bolds the label); sources stay in brackets. Server: `rem_offd`/`rem_ond`.
Counts of workouts (owner 12.12, en «1 workouts» on «Send the week · N»): never `n+" "+a("трен.")` — use `TrN(n[, key])` (en «1 workout» / «2 workouts», ru/uk the abbreviation «трен.», correct for every number); for a «{n}» string `TrS(text, n)`. Declension of full words in ru/uk: `hr(n, one, few, many)`. Test `tools/e2e/specs/plural-workouts.spec.js`.
Typo fixer (`Si` «Назви вправ виправлено», `wr`/`hp`) knows built-in names in uk and en (`g.uk`/`g.en` of `xs` and cardio `sr`) and never «fixes» a word of a built-in name («Кардіо: бігова доріжка»).

## Home screen (owner 30.11, from Claude Design pieces)
Home = tab train without a workout (`o.tab==="train"&&!o.act`): brand bar hidden (`body.hnew`), `#view` starts with `HHd()` (avatar letter or Telegram photo, date, «Привіт, <name>» — uk vocative `HVoc`, round `?` = `help`, gear = `setopen`, top right)
and `xr()` — capsule switch «Я / Тренер» (`.hsw`, knob `.hswk`, draggable; pointer handlers after `HnG`; `homeseg` animates). One block shown. «Я»: odometer `ODO()` (`progress.md`), then plan of the day, tiles, week, start.
«Заплановано · N» (owner 02.12): card `.hup`, rows `HUr()` (date badge, plan name, «Тиж. N ·» on the second line with the exercise count); tap `ptog` → exercise list + «⇄ Поміняти місцями» / «Змінити →»; 3 rows max + «Ще N — у календарі →» (`calopen`); no `uphide`.
«Тренер»: old coach blocks under the switch. Coach notices `NtB()` on top (`coach-client.md`).
Notice tiles «×» (owner 08.12): «Незавершений план» (`ug`, draft `tb_pedraft`) and «Програма тренувань закінчилась» (`ig`): `KbX(action, x)` (`.kbx`, tile `.kbnote.kbc`) only hides: `localStorage.tb_pedx` = draft `at`, `tb_genx` = date of the last generator plan (`KbH`/`KbS`).
Subscription notices (`dg`: «Час починати тренування!», «Пробний період закінчується завтра») hide for the day: `tb_subx` = today (`mt()`, `subh`).

## First entry chat (owner 01.01.2027, approved mockups and spec)
«Тренуватися самому» (`onbme`) in «Вітаємо в Million» (`tg()`) opens the chat with the Million coach instead of the generator form. File `src/app/home/onb-chat.js`, styles `src/styles/onb.css`, sheet key `onb`, names `Ob…`; texts are inline triples `ObL(ru, uk, en)`. Other buttons of `tg()` are unchanged; people who already use Million never see it by itself.
- **Steps** `ObS`: name → body → bmr → act → goal → pace (bottom sheet, only fat loss) → norm → lvl → cnt → days → start → place → health → prog → cal → home. «‹», «Back» of Telegram (`bg()` → `ObBk`) = one step; from the first one → `tg()`.
  Only these are preselected (spec): activity «Середня», pace 15 %, «Новачок», 3 times and its days; data of the saved profile (`PrG`). Goal, place, health and reminder are answered by the person. Health: marks and «Немає обмежень» exclude each other.
- **State** `localStorage.tb_ob` = `{v, s: step, nm, sex, u: kg|lb, age, h, wt: typed weight, st, goal, pace, lvl, wd, n0: answered count, p0: days when the step «days» was opened, pl, hl: null|[], gid: gen of the added plans, gsg: signature, tr: days a week of the added program, nt: {t: target put by the chat or null, g: food goal put by it}, sd: first workout date, so: 1 = picked by the person, sk, rm, at}`, saved on every tap and keystroke; after «Готово» only `{v, dn: 1, at}`. Checked by `DvOnb`.
  Unfinished → the first item of «Ваш старт у Million» shows «Продовжити» (`ObUn`, `Z0`; `X0`/`FnS` bits unchanged), `ObOpen` opens the saved step or the first unanswered one before it. The guide `g1_go` waits only while the chat’s own program is in the calendar and the reminder is not answered (`ObCl`).
- **Nothing is counted here:** norm = `Ih` (`ObC`), program = `Cc` through the generator profile (`ObGen` → `Pt`), plans = `GmPut` (shared with `gmake`), profile = `PrS`, reminders = `G.rmt`. Numbers and rules: `nutrition.md` «Fat-loss pace», `generator.md` «First entry chat».
- No fat loss at BMI < 18.5 (WHO) and under 18 (`ObNo`), one calm sentence and «talk to a doctor». A pace whose norm is below the BMR is not shown (`ObPc`). Both rules are shared with «Розрахувати КБЖВ» (`PcNo`, `PcA`, `Pc20`, `PcHl` in `menu.js`); the text of the first one differs there (`PcNt` chat, `PcNg` calculator).
- «Пропоную …» names only the coach’s own days (`wc[n0]`); days marked by the person are «Ви обрали …» (`p0`, `ObDf`). With 7 days the norm counts 6 workouts and the text says so.
- Buttons must fit with a font wider than Manrope too (CI, the fallback before the font loads): the goals wrap to a second row, the last slider label to a second line; the test widens the letters.
- **«Коли почнемо?»** (`start`, owner 02.01): only two answers — the nearest training day with its date (`ObNr` = `gSch` of the generator, preselected) and «Обрати дату» (`ObDs`, month calendar: today until 21:00 … +60 days; «Back» / «×» / a tap outside closes the calendar, not the step). No tiles «Сьогодні» / «Завтра». The date goes into the generator field `st`, so the program equals «Million складе» with the same «Перше тренування».
  The proposed date follows the days, a picked one stays. A passed date (a break, midnight before «Додати в календар») → `ObLt`, the question is asked again. A chat saved before 02.01 without `sd`: program in the calendar → its first day, otherwise the question is asked, other answers stay.
- «Скільки разів»: 1, 6 or 7 days marked by hand have no tile → a line «Зараз позначено: …».
- The advice text on the count (`ObAd`) must stay true for `LvP` of this level and sex: change `PRG` → check it.
- **An early answer changed after the norm was saved** (QA 01.01): `ObSy` runs on every change of sex, age, height, weight, activity, goal or pace (also while typing) and «Харчування» follows at once. No valid goal (fat loss became unavailable) or an unfinished number → the chat’s target is removed and the food goal becomes `keep` (an empty one would take «loss» from `tb_gen`).
  Only what the chat put itself is touched (`OB.nt`, `ObOw`): a target typed by the person or a coach’s menu stays. A new answer that changes the norm → add it to `ObSy` and to the test.
- **Name** = `tb_prof.nm` (`PrNm`), only the greeting `HHd` (`HVoc`: «Ілля» → «Ілле», women’s names in -ль unchanged, `HNl`); never in the snapshot, links or requests.
- **Pounds** are only how the weight is typed and shown in the chat: the app itself counts in kilograms (`qt()` is always false since 08.12), `o.unit` is not touched.
- **Render** `ObR(md)`: messages are compared as strings, only changed ones are replaced; the bottom part is drawn again; `ObBot` scrolls to the newest message (norm and program: to their first line); reduced motion = no animation. `.ob` is fixed above the keyboard (`--kb`), the main button is `data-kbmain`. A second tap within 350 ms is ignored.
- Test `tools/e2e/specs/onboarding-chat.spec.js`.

## Splash (`src/app/home/splash.js`, rewritten 29.11)
Vector realtime canvas (`#splash` > `canvas`, `draw(t)` on rAF, 1080×1920 scaled by `Lt`), theme colours `__tc`/`__tr` (10 styles, `IVS` ivory). Order (owner 29.11): laser traces «M» (`MP`) with sparks → flash → barbell (`DIAG`/`SLEEVE`) → plates pair by pair (`PL`, `plate()`)
→ MILLION letter by letter → SET TRACKER → FITNESS ASSISTANT → «AI» behind (`AIL`, then thin outline). No `ctx.filter` (WebKit). «AI» from Inter Display Black glyph paths (`AGA`/`AGI`, not `fillText`).
Timeline `MD0 TE C0 P0 M0 S0 F0 A0 D0 END` (s), `SP=1`; tap skips; reduced motion = final frame.
**Once a day** (owner 12.12, «показується лише 1 раз на день при відкритті»): the gate at the top of the first IIFE skips the splash when `localStorage.tb_spl_day` = today (`new Date().toDateString()`, local date of the phone) and writes the day only when the splash really starts. Skipped as before: reload, same tab (`sessionStorage.tb_spl`), active workout `tb_actm` (does not use up the day), `navigator.webdriver`. `tb_splash_force=1` always shows it. Repeats at 3.2× are gone. Test `tools/e2e/specs/splash-once-a-day.spec.js` (hides `webdriver`, `page.clock`). Haptics: heavy at the flash, medium per plate. Test: `localStorage.tb_splash_force=1`; Playwright `page.clock.install()` + `clock.runFor()`.

## Tap mark and typing animation (owner 03.12, promo video)
Script + style before `</body>`. `pointerdown` on `[data-a]`, buttons, links, fields, labels (not `#mkp`, not the splash) → `.tpx` ring shrinking to an accent dot; release (≥130 ms) opens and fades (.45 s); move > 10 px or `pointercancel` releases.
`TypFx(P,c)` (from `U()` and native `insertText`) lays mirror `#mktyp` over a one-line input for .32 s, hides own text (`.mktf`), new char rises in accent (`mktin`); skipped for overflow, passwords, textareas, spaces, pastes. Focus `mkfin` (outline closes in from 9 px). Reduced motion: none.

## Technique review (main feature, owner 30.11)
Entry points: tile «Техніка вправ» (`bioopen`) and coach tile «Розбір техніки клієнта» (`biocoach`); no card on the main screen. Analysis screen (`#anv`): one lead line + 3 steps `.rvsteps`. Result (`anResults`): `rvCard` — level in words and colour
(`Стабільно` / `Є що поправити` / `Спершу — техніка`, no bare score), verdict, ≤2 fixes («Чому це важливо», «Наступний підхід →»), «Вже добре» (praise first), capture notes (no sources line; sources in `nauka.html`); the rest inside `<details class="rvdet">` (open for coaches).
Texts `RV` (exercise → uk metric key → `lo`/`hi`/value fix + `ok`; `g` groups), aliases `RVA`, auto flags `RVAU` (by translated uk prefix), ru/en in `__LD` (before `__LR`). `mxEval` returns `uk` and `dr`. `anText` starts with `rvText`.
Cues outcome/landmark based (Chua & Wulf 2021), praise first (Chiviacowsky & Wulf 2007), tempo Schoenfeld 2015 (in `nauka.html`). Edit `RV` in place (JSON in the bio template: no backslashes, backticks or `${`).
Camera angle (owner 30.11): side-view exercises with a knee point show `camEx()` (scheme `CAMS()`: camera at hip height, 2–3 m); hip prompt `HIPT`; warning `rvcam` under the verdict: manual `camOff()` thigh/shin < 0.78 or > 1.28; auto shoulders/hips spread > 0.3 torso → `CAMA` (in `RVCAP`).
Subtitle «Розбір техніки за відео: кути, амплітуда й темп.»

## Simulator figures (biomechanics screen)
- 22.12: the page is not inside `index.html` any more: `src/biomech/` → `biomech.txt` (179 of 940 KB gzip). `BioLd()` keeps one request and the string in memory: quiet load 4 s after the start (`start.js`), or on opening; `li()` opens `#bioov` at once with «Загружаю…», no network → text + «Попробовать ещё раз» (`biotry`). A failure is not kept. Test `biomech-load.spec.js`.
Anthropometric ratios (Winter / Drillis–Contini). Large side figure: torso 100, thigh 96, shin ~94, upper arm `UA=64`, elbow–grip `FA=62` (`AR` = arm). Small standing figure (`SH`, `sideStand`, `frontStand`): torso 69, thigh 60, shin 60, arm 46+42. Bone lengths constant; view box `viewY`. Cues `TECH` (uk/ru/en).
Look (owner 29.11): every figure 2D/3D, female/male — same fair skin, blonde hair: 2D `FP.skin` (+ `bdg`, `headf`, `headg`, `skin`), `HAIR`/`HAIR_D`/`MHAIR`; 3D `SK3`, `HAIR3`/`HAIR`. Change together. Female: two small buns (3D radius 2.9–3.1, 2D `buns`/`frontHead`).
2D heads: no outline, no hair ring (`headf` without stroke, no `r="15.5"` circle in `torsoHead`). Pigtails (PR #178) cancelled — don't bring back.
