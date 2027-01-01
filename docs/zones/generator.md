# Zone «Генератор программ» (department `generator`)

Shared nodes and the conflict check: `CLAUDE.md`. Past bugs: `.claude/agents/generator.md`. Full bug history and the evidence base: PROJECT.md (api) «Здоровье: доказательная база».

## Карта кода
- «Million складе» (авто): форма `on()`, кнопка «✨ Створити програму» (`gshow`, `o._gok`), «Додати в календар», `gmake`.
- «Складу сам» (ручной): `uh()`, `gman`, редактор дня `gmed` (`o.pe._tpl`, клиент = `o.pe._hw`), шаблон из текущих планов `vl` → `ml`, подпись планов `bsig`/`BSg`.
- Сплиты и программы уровней: `ll` (авто, `t.sa`), `llO`/`Hc` (ручной), `PRG[lvl]`, `LvP`, шаблоны дней `Ua` (4-е поле `2` = точный режим `X2`, 5-е `H`/`V`), `GBG`, варианты `push2/pll2/legs2/wA2/wB2`, дома `BEZ`/`AHZ`.
- Формулы: `Ec`/`Cc`, двойная прогрессия (`ut`, `WkM`, `DP`, `why.pr`, `WhyA`), разгрузка, интервалы похудения, стартовые веса `Qu`/`QuB`/`QuW`/`QuR`, Epley `tn`, пробные веса `gTW`/`BwS`, гантели `Dn`/`DBK`.
- Здоровье: чипы `Xu`, замены `JuB`/`JuP` (база «Тренер Million», место g/d/b), `Ju`/`JuK0` (только замена по боли), «Як адаптувати» `HMT`/`HMD` в `sh`, добавки `HX`, подсказки `sh(t,e)` (разделы `g` 0–3), кардио/пульс (Tanaka 208 − 0.7 × возраст).
- Расписание: `gwd`, `gsch`, `gSch`/`GmS`, «По дням недели / По кругу».
- Замена программы клиента: `gmake`/`gman` удаляют будущие несделанные планы прежних программ (`gen`) того же клиента (`CLn`, без учёта регистра), `PDel`/`PDC` (подробно — `coach-client.md`).
- Повторное «Зберегти / Надіслати» в «Складу сам» (владелец 16.12): ручные переносы тренера остаются, пока дни недели те же. Каждый план `gman` хранит `gk` = «дата по расписанию | JSON[дни недели, сплит, `msl`]»; при новом сохранении тренировка с тем же `gk` встаёт на дату старой (будущей) тренировки, тост «Збережено ваші перенесення: N» вместо «Видалено майбутніх…». Другие дни недели/сплит → `gk` не совпадает → раскладка заново. Старые планы без `gk` (до 16.12) раскладываются заново один раз. Превью «Як ляже в календар» показывает даты по расписанию. Тест `coach-man-keep-moves.spec.js`.
  29.12: при повторном открытии `ml` берёт дни недели программы из `gk` (`GkW`; плавающий цикл и планы без `gk` — с дат, как раньше), порядок дней — по естественной дате: перенос в первой неделе не меняет расписание. Предел: перенос тренировки, чей собственный день уже прошёл, повторное сохранение не держит (этой даты в новой раскладке нет).
- SEO «Програма тренувань»: `tools/seo/extract_prog.js` → `pack_prog.py` → `gen.py` (страницы руками не править).
- Документы: `reports/generator-formuly-07-12.md`, `plans/urovni-generatora-plan-08-12.md` (папка проекта).

## «Створити програму» (owner 03.12) and 1 day a week (06.12)
Auto mode (`on()`): after the form (and «Пульс для кардіо») the plan is NOT shown until «✨ Створити програму» (`gshow` → `o._gok=1`, haptic, toast «✅ Програма готова», scroll to `.gok`
«✅ Програма готова — Перевірте тренування нижче й додайте їх у календар кнопкою внизу»), then «Тиждень 1» and «Додати в календар». `genopen` resets `o._gok`. «Складу сам» (`uh`) unchanged.
One training day allowed in both modes: `gwd` keeps `days = max(1, wd.length)`, `uh`/`gman` set `days = wd.length`; 1 day → Full body A/B alternating weeks (`ll`: `n<=2`), weekly volume card shows the honest lower range.

## First entry chat (owner 01.01.2027)
The first program of a new person is made by the chat (`design-i18n.md` «First entry chat»): `ObGen` fills the own profile (`mode: auto`, 4 weeks, `sa: 1`, `st` = the date of «Коли почнемо?», `bar: false`, «Підтримка» → `recomp`), `Cc` builds the days, the preview is shown before anything is saved.
`GmPut(days, client|null)` = the one way of a program into the calendar, taken out of `gmake` without changes (replaces future undone workouts of earlier programs, skips days that already have a plan). Start = the nearest chosen day (after 21:00 from tomorrow, `gS0`) or the date picked in the chat; the first workout is on that date even if it is not one of the days, then `gSch` goes on by the days.

## «Складу сам» always opens the current program (06.12, owner: «показує стару програму»)
`vl` builds the template from current plans (`vl` → `ml`), keeps the draft in the profile (`based`) and a signature `bsig` = `BSg(ml())` (ids, names, items; in `tb_gen` and the client profile); reloads when plans changed, keeps an unsaved draft otherwise.
`gman` sets `based`/`bsig`; a day edit that changes the plans (`GPr`) refreshes `bsig` too (bug 16.12: otherwise the next day edit was rebuilt from the old plans and lost — every 2nd comment change; test `coach-man-comments.spec.js`). `ml` dedupes template days by `gd` (else name without «Тиж. N ·»). Weekly plans (owner 06.12: coach writes one week at a time): with no running program `ml` takes the most recent source — plans of the last 28 days
without `gen` or the last generator program, whichever ends later — and every day is its LATEST version (nearest future undone, else most recent past; before 06.12 the OLDEST — owner: «Жим сидячи» showed a 2–3-week-old exercise). Weekdays from the chosen days.
«Складу сам» own (`qtrain` → `gopen2 man`) and «Запланувати» in a client card under «У клієнта немає запланованих тренувань» (owner 08.12: `clgenm` = «Складу сам» of `clqtrain`, opens the coach's last program for the client via `vl` → `ml`, also when all in the past;
«Тренування на день» still `clplan`; «✨ Скласти програму» of the weekly volume card in a client's Progress opens `clqtrain`, was `hgenc`).

## The app never edits a coach's program (owner 06.12)
Owner: «Приложение не должно само вносить никаких правок в программу клиента, которую написал тренер. Приложение не участвует в процессах между тренером и клиентом».
`AutoW` (every generator render) fills weight-0 exercises from the last workout (`HWs`) and renames auto-named days — ONLY for own programs; for a client (`who != null`) neither; «Клієнт минулого разу» stays as information.
Sets auto-filled before 06.12 carry `src` and «вага з тренування …» and cannot be restored automatically.

## Progression and start weights (owner 07.12, review `reports/generator-formuly-07-12.md`)
- Double progression in `Ec` (`ut`): weekly weight `WkM(multiplier)` (step: dumbbells 1 kg, else 2.5). Equal rounded weight to the previous week → +1 rep per such week (`DP`, max +3), back to base when weight grows; not in deload, not when the coach set reps (`ovr.r`); `why.pr` («Прибавка недели меньше шага веса…» in `WhyA`).
- +1 main set for intermediate/advanced only at 1–2 days. Start weight from history (`QuB` own, `QuW` client reports): best set (≤15 reps, Epley) of 8 weeks; older only → ×0.9 (`QuR`, `h.old`, «подходу больше 8 недель…»); names across languages by `ExK`.
- 3 days stay full body A/B/C (PPL branch removed from `ll`). Loss intervals on the LAST workout of each week (`zi===za.length-1` in `Ec`).
- «Розклад» for a beginner: the «По дням недели / По кругу» switch hidden unless the schedule already loops; «По дням недели» (`gsch wd`) returns the split to auto (`Hc`, `sa=1`).
- SEO page regenerated by `tools/seo/extract_prog.js` (taps `gshow`, drops weights/warm-up).

## Level programs in «Million складе» (owner 08.12: «сильнее развести уровни», plan `plans/urovni-generatora-plan-08-12.md`)
- `PRG[lvl]` = 10 programs per level (5 day buckets 1–2 / 3 / 4 / 5 / 6–7 × sex), `{s, a, b, k, k6?, n[3], d[3]}`; `LvP(t)` picks, `ll(t)` returns days (`n0K`: 1–2 days → A/B; `k6` = 6-day list); `ll` ignores `t.split` while `t.sa` (`Hc` id only a label).
  `llO` = old mapping, used by `Hc` (manual «Складу сам», `Rc`), «Мій спліт» / named splits (`sa=0`). `bl` shows program name + description.
- `Ua` templates: 4th field `2` = exact mode (`X2` in `Ec`: lists as written, `HX` still replaces last accessories, `be` fills gaps); 5th field `H` (heavy: mains 5 reps, loss 6, +1 set up to 5, rest 3–4 min) or `V` (volume: mains ≥10, accessories ≥12, rest 90–120 s); off in gentle mode, heart, age <16. `Yu[5]=.82`.
- Beginner (`bm*`, `bf*`, `bU/bL*`, `bs*`, `bw*`): `Ua` free-weight (home via `fc`/`bwc`), `GBG` machines. Intermediate = old templates; 6–7 days `push2/pll2/legs2/wA2/wB2`. Advanced (`a*`, `aw*`): barbell variations, H/V days, deload from 5 weeks (`$`).
- New exercises `fsq psq bbi cgbp dip pndl gm tbar bbc` (in `GTR`, `GCP`, `GBB`, `GLW`, `Ju`, `JuK0`, `fc`, `bwc`, `bwbar`; `dip` reps-only like `pull`; advanced gym hint «легко 10+ — добавьте вес на поясе»). «гуд-морнинг/good morning» → hamstrings.
- Bodyweight home (`home==2`): beginner `BEZ` (push-ups → incline …), advanced `AHZ` (not gentle); health map runs again. Coach tip (lvl 2) «Важкі й об’ємні дні» (Harries 2015).

## Health limits (evidence, owner 27.11 / 09.12)
- Chips `Xu` (back, knee, shoulder, heart, vein, diab) change the plan in `Ec` and hints in `sh`. Swaps in «Million складе» (knowledge base «Тренер Million», project `baza-znan/baza-znan-trener-million-09-12.md`, sections 5–8):
  `JuB[place][chip][id]` (place `g` gym / `d` dumbbells / `b` bodyweight). `L` in `Ec` FIRST converts to the place (`fc`; `bwbar`/`bwc` + `BEZ`/`AHZ`), THEN `JuP(place, chips, id)` (≤3 passes); chips never delete an exercise.
  Cardio (`Ac`) through `JuP` (diab: step/jump rope → walk). Knee keeps `wsit` (Rio 2015). `Ju` / `JuK0` only for the swap after a pain report (`ar`). `drdl` → `srdl` with «Спина» at home.
- «Як адаптувати»: `HMT` ([ru, uk, en]) + `HMD[id][chip]` → `sh(t, e, D)` adds «<exercise>: <text>» to section 3 «Здоров’я» for exercises of the week (`D`, unique, ≤6). New swap/text → `JuB`/`HMT` + the base + `nauka.html`.
- Extras after compounds (`HX`): back → plank daily; knee → leg extension + hip abduction; shoulder → face pull + cable row; vein → calf raises; heart → wall sit `wsit` (4 sets, 60→120 s). No exercise twice a day (`ut` skips, `be` fills). Diabetes → after-cardio ≥20 min, up to 2 cardio days.
- Short hints, source named, never promise treatment; «check with your doctor» for heart/diabetes.

## Coach's tips `sh(t,e)` (owner 03.12)
Items `{g, s}`: `g` 0 «Тренування та навантаження», 1 «Відновлення та щоденна активність», 2 «Контроль прогресу», 3 «Здоров’я»; `s` = «Label: text»; `on()` groups (`.ctg`, `.ctgh`, empty hidden), bold before the first «: ».
One item per topic: water and sleep for all (loss text differs), steps only for loss (8–10k) and dry (10–12k); loss: «Робочі ваги на схудненні» + BMI≥30 trial-weights sentence, «Кардіо» after lifting + low-impact sentence at BMI≥30; «1–2 в запасі» for lvl≠0 and not home==2.

## Sources of the algorithms (owner 28.11)
Full list: project doc «Научная-база-алгоритмов». Max HR = 208 − 0.7 × age (Tanaka 2001, was 220 − age); Paluch 2022 (steps), Hooper 1995 / McLean 2010 (wellbeing), Iraki 2019 (gain 0.25–0.5 %/week);
vegetables ≤500 g and steps → kcal (≈0.5 kcal/kg/1000 steps above 3000, TDEE ≤ 2.4 × BMR) are Million simplifications.

## Removed exercises (owner 08.12)
«Жим штанги стоя» (`ohp`) and «Швунг жимовой стоя» (`pp`) removed from `xs`, «Техніка вправ», templates, `Cn.sh`, `yc`, `GBX`, `fc`/`bwc`/`Ju`/`GCP`/`GBB`/`GTR` → «Жим гантелей сидя» `dsp` (where `dsp` was already there: `smp`).
Old workouts/plans keep names; «🧬 Техніка» hidden for them (`D0` rule with key `null`). Don't bring them back unasked.

## Tests
`tools/e2e/specs/generator.spec.js` (every variant).
