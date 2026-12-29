# Zone «Тренировка» (department `workout`), including the Million keyboard

Shared nodes and the conflict check: `CLAUDE.md`. Past bugs: `.claude/agents/workout.md`. Full bug history: PROJECT.md (api).
The keyboard and the field observers are shared nodes: every screen with inputs depends on them (see `CLAUDE.md` «Общие узлы»).

## Карта кода
- Шапка тренировки `.wbar .live` = `WPr(t,n)` (владелец 12.12): «Вправа 1/2 · 1/5 підх.» / «Упражнение 1/2 · 1/5 подх.» / «Exercise 1/2 · 1/5 sets» — без капса и без «з/из/of» (в капсе «З» читалось как «3»); между словом и числом `\u00a0`, перенос только по « · », `#kcalLive` не рвётся; на паузе «⏸ Пауза / Paused». Тест `tools/e2e/specs/workout-header.spec.js`.
- Активная тренировка `o.act`: старт `pstart`/`cloff`/`cloffgo`, черновик подхода `pn(t)`, ожидающие подходы `pa`, перенос веса `ArC` (из `Ar`), завершение `exdone` → `ExGo()` (следующая вправа открыта на экране), одно нажатие «Завершити».
- Пустая тренировка `EmA()`/`EmX()` — никогда не перекрывает план.
- Связки: «Суперсет с предыдущим» `pss` (редактор) / `ass` (тренировка), лимит `Sr=4`, подпись `SsN(n)`, слоты `SsJ(ids, rj)`, карточка `Mp`, круги `sround`.
- Замена `$c`: место в связке (`sj`), `act.sw` [[старое, новое]], `act.rj[new]=old`, вес нового = 0 в плане тренера; `p0` (план на старте) сохраняется в историю.
- Сохранение при перезапуске Telegram: `It()` → CloudStorage + `localStorage.tb_actm` (`_sv`), загрузка `mp()`, заставка пропускается.
- Завершённая тренировка / отчёт (16.12): каждая запись `r_`/`w_` в CloudStorage дублируется в журнал `localStorage.tb_pj` (`PjS` из `nt.set`, ≤40, по Telegram id); следующий старт (`PjL` в `mp()`) возвращает то, чего нет в CloudStorage (тост «Відновлено тренувань…»), найденное убирает из журнала. `nt.del` → `PjD`: удалённое помнится 30 дней, ежедневный `os()` его не возвращает. С 22.12 общий журнал всех записей `tb_q_*` (`data.md`, «Phone first»): отчёт и индекс читаются с телефона сразу, тост — только когда индекс переписал другой телефон.
- План на экране блокировки: `LsPt`, `LsPs`, `LsP0`, `Nk`, `tb_wlm`, отправка только при скрытии (`visibilitychange`, `d:10`), `{del}` при возврате.
- Короткая версия `pshort`/`ShPk`/`ShD`/`shmore`/`ShPv`, напоминания `RmB`/`RmS0`/`RemS`/`RmOk`/`tb_rem` (серверную часть делает агент `server`).
- История: `hday`, `Dr`, `wk`, фунты `CwL`/`WLb`; поля `wsv/win/rin`; клавиатура Million `gi`, каретка `#mkcar` (`CarTick`/`CarPos`, карта строк textarea `TaL`, попадание `TaHit`), трекпад на пробеле `TpGo`/`TpMv`/`TpEnd`, свой тап в поле (`touchend`), автоисправление QuickType `AcSt`/`AcFix`/`AcRv`/`SgH`/`SgGo` + словари `kbd/<lang>.txt` (`tools/kbdict-build.js`), выученные слова `tb_kbw`, анимация ввода `TypFx`. Панель эмодзи как в iOS (`ly=3`): категории `EMC`/`EMF`/`EMFC`, недавние `tb_emr`, тона `tb_emt`, прокрутка `ES`/`EsIn`/`EsUpd`.
- Гантели: шаг 1 кг `Dn`, подпись «вага 1 гантелі» `DbL`.

## Active workout survives a Telegram restart (owner 30.11)
`It()` saves `o.act` with `_sv` to CloudStorage and to `localStorage.tb_actm`; `mp()` takes the local copy when it is the same workout (`id`) and newer; cloud without a workout clears it. Splash skipped while `tb_actm` exists.

## Empty workout never blocks a plan (03.12)
Empty = no sets, exercises, client, name (`EmA()`, next to `RcD`). «Почати» (`pstart`) and «Тренування з клієнтом» (`cloff`) replace it; `racc`/`racw` drop it (`EmX()`). A workout with anything in it is never touched.

## The workout never fills a planned weight (owner 08.12)
Owner: «Программа не должна сама менять план, который составил тренер: где в плане 0 или собственный вес — остаётся 0».
- Set draft `pn(t)` starts from the next planned set (0 stays 0, reps from the plan); `o.draft` is not saved. Pending rows `pa` of a coach plan (`act.from`) never take history for 0; nor `sround`. Own plans keep the history helper for 0.
- Carry-over `ArC` (from `Ar`): a weight typed in a pending working set goes to next pending working sets with the same old value (like `PwP` in the editor); in a coach plan only into sets the coach left 0.
- Replacing (`$c`, «Замінити»): new exercise takes the old one's slot (`sj`; after done sets it is linked right after), remaining sets keep planned reps, weight 0 (own plans: own history). Finished workout keeps `p0`.
  Each replacement in `act.sw` [[old, new]] (history `sw`; report side: `coach-client.md`).

## Set types in a coach plan are the coach's (owner 30.11, #195; 13.12)
In a workout from a coach plan (`o.act.from`) the client never changes a set type: `srt`/`wu`/`apswu` (and `pswu` in a received plan) show `TyL()`;
the «✏️ Змінити підхід» sheet (`setc`, from «💬 Коментар до підходу» `.wscl` and done set chips `dr()`) has no Р / П / робочий segment `#setK` (the line «Робочий підхід N» stays),
`setcSave` keeps `e[3]`; `log`/`sround` save the type of the coach's slot (`TyP(act, x, n, wu)`), not the draft. Weight, reps, comment, delete — as before; `sdup` copies a set with its type, `sadd` adds a working set.
Own plans and workouts without a plan keep the segment. Test `tools/e2e/specs/set-type-coach.spec.js`.

## Superset → tri-set → quad set (owner 04.12)
`pss` (editor) / `ass` (workout) link the next exercise; up to 4 (`Sr=4`, toast «В суперсете может быть не больше 4 упражнений»). `SsN(n)` = «Суперсет» / «Трисет» / «Квадросет» (en «Tri-set» / «Quad set»), used in `Ni`/`Bi`, `Dr`, the card.
Data unchanged (`ss` / `[3]===1` in links). Replaced after a round (Н2): `$c` links the new one right after the old, `act.rj[new] = old` (history `rj`); `SsJ(ids, rj)` makes slots so the group keeps its size; used by `Mp`, history,
the report (`Qr` sends `j` = [[new, old]], `Yi`, `Ba`), snapshot (`h[6]`, `Al`) and the notification text. Header «old → new». Report groups up to 8 (`Vi`). Test `tools/e2e/specs/superset-swap.spec.js`.

## Dumbbells and pounds
- Dumbbells (owner 02.12; `DBK`: fr gs drdl dbp idb dsp drow lun lat2 bc hcurl otd bss stu, + names with «гантел»/«dumbbell», `DbN`): step 1 kg `Dn(x)` («Крок ваги», ±, «Змінити ваги на %», `Acor`), trial weights `BwS`/`Ec` (`UX`), warm-ups.
  Weight per dumbbell everywhere (tonnage, 1RM, history not doubled). Label «вага 1 гантелі» (`DbL`, `.dbl`) in `Kp`, `.wsplan`, the editor.
- Pounds (owner 08.12): `WLb` = «≈ N lb» (1 kg = 2.20462 lb). Set chips (history `wk`, rounds, done sets, `Ba`/`RpCh`/`RpWc`, `Qp`) use `CwL(w)` (number + small `u`, `.chip .cwl u`, `:has(.cwl)`); 0 = no line.
  `Kp` adds `small.vlb`; superset inputs `input.win` get `.wlb`. Lock-screen message unchanged.

## Exercise comment and exercise card (owner 09.12)
- Replacing in the editor (`prep` → `Zd`) deletes the exercise comment `c` and set comments; in the workout (`$c`) set comments of moved sets are cleared (coach comment `pc` not moved).
  The comment text is never changed by the app (owner 15.12: «убрать автоматическое исправление веса в комментарии»): «N кг з боку» stays as the coach wrote it in the editor and in the workout,
  whatever the set weights (the 09.12 recalculation `SdF`/`SdX`/`SdIn`/`SdA` is removed). Test `tools/e2e/specs/comment-side.spec.js`.
- «Що працює · Де найважче · Кому обережно»: `KbB(name, act)` after «Замінити / Техніка»: `KBM[id]` = [[muscles ru,uk,en],[hardest point ru,uk,en]] (103 ids of `xs`; `KbId` maps names), chips `Xu` touching the exercise (`JuB[place]` swap or `HMD` tip).
  Collapsed lines clamped, tap toggles `.kbo`, «Згорнути» `.kbcl`. Profile chips (`KbPr`: own `tb_gen`, else `tb_genp` `@me`; `c:<client>`; place from `home`) highlighted `.kbc` + line `.kbh` «краще замінити — <swap>» or `HMT`;
  equal lines share one row (owner 10.12). Source scripts: project `baza-znan/skripty/` (`kbm.js` → `KBM`). Test `tools/e2e/specs/exercise-info.spec.js`.

## Workout plan on the lock screen (owner 02.12–03.12)
The owner does not keep the phone on during a workout. ONE bot message (normal notification — silent `disable_notification` did not reach the lock screen) with the remaining sets, current exercise first (`LsPt`):
«1️⃣Name:» (keycap `Nk`: 10 = 🔟, 11+ digit keycaps) + «50×20 • 90×15 • 150×12», no Р/П, no ⏱; equal sets «45×12 — 3» (preview cut ~250 chars). Server adds «🏋️ » unless the text starts with 💪 or a keycap.
`LsPs` → `POST /api/wplan {t, m, l}` (server deletes old `m`, sends new). Sent ONLY when hidden (`LsPs(0,1)` from visibilitychange; Telegram shows no notification while the app is open): `d:10` = server waits 10 s (`ctx.waitUntil`; 25 s worked, owner 02.12 «через минуту»; 10 s is a test).
Server keeps ids (KV `wpm:<uid>`) and deletes old copies; `{del}` when visible again and at the end (retry next visible / 6 s after load). `localStorage.tb_wlm` (`LsP0`). `text/plain`, `keepalive` while hidden, only in Telegram (`ht`).
Sets still ticked one by one; rest timer unchanged. Help line in «?». Footer (server `WPL`): iPhone Show Previews → Always; Telegram Message Preview.

## Reminders and the short version (owner 04.12–05.12; implementation intentions, Milkman 2021)
- `RmB()` («⏰ Коли тренуєтесь?», chips 07:00 / 13:00 / 19:00 + «Свій час» `#rmtime`, anchor `RMA` «Після роботи», «Не нагадувати») in «Програма готова» of an own program (`gmake`/`gman`) and Settings (`RmS0` → `rmset`).
  Only without a coach on own subscription: `RmOk()` = `ht && de("lite") && !Rs()`; else no block, schedule cancelled, coach plans (`from`) never reminded, `?go=…s` opens the plan. Icon `RmIc`.
- `RM` = `localStorage.tb_rem` {t, a, off, h, ms, mx}. `RemS()` (7 s after `A()`, on hide, on change): reminder 45 min before each planned workout in 11 days (≤8) + ONE come-back line («🙂 Учора тренування … не вийшло», `?go=<id>.s`), once per plan.
  `POST /api/remind {r:[[at,text,go,kind]], l}` or `{cancel:1}`; identical bodies not re-sent. Server `sendRems`: «▶️ Відкрити тренування» / «▶️ Коротка версія», «🔕 Не нагадувати» (`remoff`/`remon`, `rec.remOff`, `/api/status` `remOff`; `rem_offd`/`rem_ond`).
- Messages off (23.12): `{ok:true, off:true}` = switched off in the bot; with `nm:1` = the bot can't write to the person (blocked / never started). `RmNo()` = `K.remOff || K.nm`; the note in `RmB` differs (`nm` → «Відкрийте бота й натисніть «Старт»», `rmbot`).
  «Нагадаю о …» only after the server's answer (`RmSay`, ≤3 s). `/api/status` gives `nm`, `remV`, `tipV` (time of the last switch in the bot or of `/start` after a block; the server has dropped its list then): changed → `RmV` sends the reminders and the tip again (`RM.h = "?"`, `RM.v`, `tb_tip.v`). Test `reminders-off.spec.js`.
- `fu()`: `?go=<id>` → `pview`, `?go=<id>.s` → `pshort`: first 3 non-cardio × 2 working sets (`ShPk`), `o.act.short` {r, b: last workout ≤14 days}. After the last exercise (`exdone`, `n==null`) `ShD` («Коротку версію виконано!»,
  «Завершити тренування», with `b` «Є сили? Ще 1–2 вправи (~10 хв)» → `shmore`). Finished sheet `ShPv` «Повернення зараховано!». Privacy section 2 lists reminder texts (≤14 days).

## Tip of the day / praise (Telegram)
`TipL` picks ≤1 reason a day (new working weight / more reps in 36 h, a week without misses, calories ±10 % on 5 of 7, weight/waist toward goal); `TipS` → `/api/tip` for 19:00; no reason → «N days without a workout» 3 days after.
Same kind ≤ once in 7 days (`tb_tip`). Opt-out in the bot only («🔕» / «🔔 back on», `/tips`), server `tipOff` (`/api/status`). Texts: `TipF`.

## Million keyboard (`gi`)
- Voice 🎤 (`mic`, 21.12): the final phrase goes only into the text field where 🎤 was pressed (`tg`): still focused → at the caret, focus moved on → appended at its end, field gone → dropped (a phrase arrives after `stop()`). Number fields (`inputmode` numeric/decimal, `NUMRE`/`im`) drop letters from any input, phone dictation included (capture `input` listener next to `N`).
- Held ⌫ (21.12): the repeat (`b`, 420 ms then every 75 ms) stops on any pointerup/pointercancel/touchend anywhere (capture on `document`), window blur, hidden page, paste, an empty field, another field or a closed keyboard — on iPhone a re-drawn key never sends its pointerup to `#mkp`.
- Caret map `TaL` (21.12): a character's rect = its first non-empty client rect (WebKit lists an empty rect at the end of the line above for the first character of a wrapped line).
- Caret (owner 28.11): iOS hides the native caret when script changes the value, so `#mkcar` (blinking, `var(--accent)`): `CarTick` on rAF, `CarPos` (inputs via canvas, textareas via `TaL`); native caret hidden `.mkcf`; hidden in `mkpAll`, with a selection, outside the field or behind the keyboard.
- Textarea map (owner 11.12): `TaL(P)` lays the WHOLE text into one mirror (width `clientWidth`), Range rect per offset → `X/Y/ln` (cached by text + width + font); `CarPos(P, at)`; `TaHit(P, x, y)` = point → offset (checked against `caretPositionFromPoint`).
- Trackpad (owner 11.12 «как на iPhone»): hold space 380 ms or slide > 18 px → `TpGo` (`.ktrack`), `TpMv` (start point + move × 1.15, `CarVis`), `TpEnd` re-applies the selection 600 ms. Tap in the focused field: `touchend` preventDefault + `TaHit` (no iOS «Вставити / Вибрати» menu);
  fields get `spellcheck=false`, `autocorrect=off`, `autocomplete=off`, `.mkfld` (`-webkit-touch-callout:none`) in `Ht` (removed on the system keyboard).
- QuickType (owner 11.12): the bar has no label/«N / M» counter; `.ksug` with ≤3 suggestions (`SgH`, `SgUpd` after every key/⌫/caret move): typed word «in quotes» (learn → `tb_kbw` ≤300), correction (`.ksgh`), completions.
  Space or . , ! ? ; : applies the correction (`AcFix`); ⌫ right after restores and learns (`AcRv`; owner 12.12: like iOS the space / punctuation that applied it stays, caret after it — «Тримай » → ⌫ → «Трмай »; `AcLast.we` = end of the corrected word); tap inserts + space (`SgGo`). `AcDist` = weighted Damerau–Levenshtein (neighbour keys 0.6, doubled 0.6, swap 0.8, first letter +0.5; ≤1 / ≤1.6 / ≤2.2) + frequency; auto only when not a prefix of a dictionary word («teh» → «the»).
  Never corrected: exercise-name words (`o.ex` + `xs`), words with digits/@/#//, inner capitals, < 3 letters, client name fields; not in number/search fields or emoji panel. Messages still in `.klbl`.
  Dictionaries `kbd/uk.txt`, `kbd/ru.txt`, `kbd/en.txt` (25 000 words, by frequency, lazy `AcLd`, `?v=AcV` — raise `AcV` when files change); obscene words removed (`BAD` in `tools/kbdict-build.js`, `--clean`). Author and licence (FrequencyWords, CC BY-SA 4.0) — `kbd/SOURCE.txt` and `privacy.html` section 9 «Сторонні матеріали» (uk + en, owner 12.12); a new dictionary source goes there too.
  Source: Hermit Dave FrequencyWords, OpenSubtitles 2018 (https://github.com/hermitdave/FrequencyWords, CC BY-SA 4.0) + app texts; `node tools/kbdict-build.js <dir with uk_50k.txt ru_50k.txt en_50k.txt>` (uk drops Russian words, rel. frequency < 0.6 of ru).
  Test `tools/e2e/specs/keyboard-caret-autocorrect.spec.js` (fixture serves `/app/kbd/*.txt`).
- Main button above the keyboard (owner 11.12, «Убрать кнопку готово. Оставить 1 кнопку добавить в меню»): a sheet button with `data-kbmain` (empty = every field of `.panel`, else field ids; `data-kbl` label) replaces «Готово» (`kbM()`, key `main` → `vt()`, blur, `B.click()`);
  the big button hidden (`html.kbmain [data-kbmain]`). Users: `nutrition.md`.
  A tap on a sheet button while the keyboard is open (`pointerdown` outside `#mkp`) keeps `--kb`, `kbopen` and `kbmain` until the click, so nothing moves under the finger (15.12, test `tap-sticky.spec.js`).
- Emoji panel (owner 11.12): key `emoji` (`ly=3`) opens a panel as tall as letters (`.kesc` = `d._lh`). Categories in iOS order: frequent (`emR` = `localStorage.tb_emr` ≤32 + `EMO`, snapshot on open), smileys … flags; `EMC` (7), flags `EMF` + `EMFC` + `EMF2`; Emoji ≤ 14.0;
  generator `tools/emoji-gen.js`. Grid 4 rows (`minmax(0,1fr)`, `nowrap`), column-major, own drag + inertia (`ES`, `EsIn`; `#mkp` prevents native touch), wheel; label `.kelb` (`EMN`) and `.kecat` follow scroll (`EsUpd`); `ecat:<i>` jumps.
  Bar «АБВ», 9 icons (`ECI`), «⌫». Skin tones: `data-e` (`EmOk`), long press 420 ms → `#mkpop` (`popAlts(B,list,ai)`), remembered in `tb_emt` (`EmTo`). Insertion through `U()` (maxlength, `#mkcar`, `TypFx`); ⌫ deletes a grapheme (`lastG`, `Intl.Segmenter` + fallback). No emoji search. Test `tools/e2e/specs/emoji-keyboard.spec.js`.

## «Завершити вправу» opens the next exercise on screen (owner 12.12)
`exdone` → `ExGo()`: the page is re-rendered first (no glide to the collapsed next card while the finished one is still open — that glide ran into the
page bottom and on iOS the page ended on the bottom of the next card, owner video 12.12), then `$d` brings the header of the open card under the workout
bar (`Zl()`, clamped at the page bottom), and a check right after and 450 ms later puts it back if late layout moved it (skipped once the user touches or
scrolls). The next exercise is `ls()` as before: a superset opens as one card, exercises done earlier are skipped, after the last one — the short version
sheet `ShD` or the finish. Test: `tools/e2e/specs/workout-next-exercise.spec.js`.

## A set tap never shakes the workout screen (bug 12.12, owner video)
Button hints `.uhint` (`Hd`, texts `Sd`) used to come 60 ms after every render (MutationObserver → `_d`): each ✓ drew the screen once without them, then
they appeared and the card jumped up and back. And `Hd` removed ALL hints and added them again — near the page bottom the page got shorter for a moment,
the browser clamped the scroll and the screen jumped down. Now `A()` runs `Hd(#view)` right after the render (before the scroll anchoring), `Hd` keeps a hint
that is already there with the same text (`data-h`) and only adds/removes the ones that changed, the first hint keeps the «Підказки вмикаються…» line.
A set tap (`sck`, `log`, `sround` set `o._keep`) keeps the open card at the same place in `A()`, so the rest timer that appears in the workout bar
(+≈50 px) no longer pushes it down. Test: `tools/e2e/specs/workout-no-jitter.spec.js`.
Regression test for any button (workout, «Харчування», tab switch; frames ±2 px, scrollY without bounce): `tools/e2e/specs/no-jump.spec.js`.

## Set rows keep their place (bug 14.12, owner)
Coach plan Р 40×12 · П 80×10 · 1 100×10: ✓ on the 3rd row moved it to the top (1 · Р · П) — the card (`Ap`) drew done sets first, pending after.
Now `o.act.so[x]` = screen rows of the done sets (in logged order), pending rows fill the free rows in order (`SoL` builds the screen order and repairs
the list if sets were added elsewhere, `SoF` = free rows above, `SoS` = shift). Only the screen order changes: `o.act.sets` stays in logged order,
plan slots `o.act.plan[].s` stay «done first, pending after» and every button keeps its logical index (`data-x="x:n"`, n < done = done set).
`sck` (✓ and undo — the row stays where it was), `sdel`/`sundo` (`o._sdel.so`), `sdup` (copy right under the row) and `sadd` (new row at the end) keep the places;
`log`/`sround` take the top free row. Test: `tools/e2e/specs/set-order.spec.js`.

## Field observers (shared node; general rule in CLAUDE.md)
- `miFit`/`miAll` (set input width, hidden span `#misp`) and textarea auto-grow `G0`/`jd` run from a MutationObserver on `body`; both ignore mutations of `#misp`, `miFit` writes only on change, `jd` (height auto → px on every `textarea.cin`/`.nmf`) skips a textarea whose value and width did not change (`t._jv`). Bug 06.12: the plan editor scrolled by itself on iOS.
- Names of any length (owner 03.12): name fields (`fn`/`mcn2`, `pname`, `newex`/`pnewex`/`gsown`/`gmown`/`asown`/`rnm`, `pcname`, `gcn_*`/`gmn_*`, `cln`/`clc`/`rcn`/`mcn`/`mwname`/`wwname`/`shn`/`gwho`/`pwhoname`, `mcp`, `cexx`, `input.cin`) stay `<input>` in templates;
  `NmF()` (MutationObserver, next to `jd`/`G0`) swaps them for a one-row `<textarea class="nmf">` (attributes, value, focus, selection kept); `jd` grows it. New name field → add to `NMS`. No line breaks (`beforeinput`; pasted newline → space; Enter = next field / close, `newex`/`rnm`/`bcin_` handlers;
  keyboard «Ввід» skips `.nmf` via `isTa` / `ent`). `TypFx` runs while one line. Search fields stay inputs. Limits: products 100 (server `cleanFood`), own exercises 80, day names 60, client names 30.

## Tests
`tools/e2e/specs/workout.spec.js`, `superset-swap.spec.js`, `set-type-coach.spec.js`, `comment-side.spec.js`, `exercise-info.spec.js`, `workout-next-exercise.spec.js`, `workout-no-jitter.spec.js`, `no-jump.spec.js`, keyboard specs above.

## Order of sets by type (29.12, owner)
- Always warm-up (Р) → ramp-up (П) → working, in the editor, the workout, previews and plans for a client; inside a type the order is as entered. `SoT(sets)` = sorted copy (the same array when nothing moves), `SoI(items)`, `SoR(act, x)` = rows of the active workout (moves `t.so`, pending `rd` and their plan slots; logged sets stay in logged order).
- Types are chosen by 1–3 taps on one number, so rows move 1.1 s after the last tap (`SoW`, `o._sot`), not while a finger is down or a field is focused; `psave` sorts at once. ✓ never moves a row.
- Stored plans are not rewritten on load (the exchange and the journal compare them): they are sorted when shown (`Kp`, `qp`), opened in the editor (`Ur`), started (`pstart`, calendar «Почати з клієнтом»), saved. `PdE` ignores the order of types, so the coach does not see it as «Клієнт змінив ваш план». `PrM` compares each set with its own old one (marks `SoO`, set by `SoP` in `pedit`; `SoM` / `SoU` carry them through the draft and «undo»). `apswu` writes the type to the plan slot and to `rd`.
- History and report chips stay in the order done.
