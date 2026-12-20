# Zone «Прогресс и замеры» (department `progress`)

Shared nodes and the conflict check: `CLAUDE.md`. Past bugs: `.claude/agents/progress.md`. Full bug history: PROJECT.md (api).

## Карта кода
- Статистика: `To()` = `NmC(To0())` — единственный источник; ключ названия `NmK` (`NMS0`, `NMW`), отображаемое имя `NmL`, алиасы тренера `AlN`/`AlR`.
- Графики: `_r` (1ПМ, пики/провалы `XtR`, `.xg`/`.xd`), «Графіки», правка подходов `PwKv`/`pwkmv`/`pwkal`.
- Замеры: экран `x0`/`zl`, история `Kl` (`mhist`), формы `madd` (своя) / `mcadd(клиент)` (`o._mFor`), `msave`, свои `yt`/`tb_meas`, клиентов `rt`/`tb_cmeas` (`Gn`/`js`), вес тела `Cr()` (только свои `yt`), округление `BwR` (0,1 кг, не `bt`/`WR`).
- Аналитика: `Hl(who)` → `Zc()`, мета-анализ `MetaC` (4 недели к 4), `PFx`, `Mc`/`ul` (MET клиента из снимка). Питание в `MetaC` (`nDays`, `kAvg`) читается из `eatt_<дата>`; с 13.12 это меню дня с правками (без отметок, `nutrition.md` «Меню дня = з’їдено»), старые дни с отметками — прежний итог.
- Главная «Я»: одометр `ODO()`/`OSt`/`OdS`/`OdoK`/`OdoU`/`tb_odo`, цель `.odog`, «Заплановано» `HUr`.
- Бесплатный тариф: замок «Прогрес» (`LK()`, `LkB`), замеры при тренере и открытом доступе (`Rs() && HSh()`).
- Выгрузка своих данных `DxRow`/`dexp`/`DxC`.

## Odometer «Я» on the home screen (owners 02.12–05.12)
`ODO()` — drum counter of ALL sets (warm-up, ramp-up, working; owner 05.12, was working only; no reset — drums count up from the old total, owner 05.12 «пусть идёт»). Header «Кожен підхід рахується» (owner 05.12: motivating texts, drums unchanged);
bottom line «Ще N — і рубіж G ваш», from 80 % of the step «Майже! Ще N до G»; week «🔥 +N цього тижня», no sets this week «Тиждень чекає 💪». Bar to the nearest step `OSt` (100, 500, 1 000, 2 500 … 1 000 000; owner: count sets, not kg).
Goal (owner 03.12): `.odog` = small «МЕТА» + large «1 000 000», gold fill, glow, shine `odgs` (off with reduced motion); darker fill on light themes. Count-up (owner 02.12): from the last shown total (`tb_odo`) by 1 set per second:
`OdS` = value on screen (no `tb_odo` = no count), `HnG()` after render starts `OdoK` (setInterval 1 s, saves `tb_odo` every step, pauses off screen / hidden), `OdoU` updates drums, bar, «ще N до …»; drums have 11 cells (0–9,0); reduced motion = no count.
Home layout itself: `design-i18n.md`.

## Stats: one exercise under different spellings (07.12; owner: a new max in «Жим від грудей в тренажері» was missing on the chart of the built-in «Жим від грудей у тренажері»)
`To()` (the one source of Progress stats, own and client) = `NmC(To0())`: names with the same key `NmK` shown under the most used spelling (tie → UI language, `NmL`). `NmK`: lowercase, ё→е, apostrophes, trailing punctuation, uk «у»↔«в»,
transliteration (і ї → и, є → е, ы → и, э → е, ь ъ dropped), prepositions/conjunctions `NMS0` dropped, stems `NMW` (сгиб/згин, разгиб/розгин, свед/звед, ніг/ног, присед/присід, ягодич/сідничн, румын/румун, гантел, тренаж …), other words → first 5 letters.
Checked on the owner's 176 names: 27 groups merged, no false merges («Тяга горизонтального блока» vs «Тяга блока сидя (горизонтальная тяга)» stay apart). Stored data, catalog and diary unchanged. `AlR` also finds the raw name by `NmK`.

## Merge a client's exercise (owner 03.12)
Coach, client Progress → Вправи → «По тренуваннях» → workout → «Виправити підходи» (`PwKv`): «⇄ Об’єднати з іншою вправою» (`pwkmv` → `pwkmvgo`). Coach-only alias `o.cfx._al[client lowercase][raw name] = target` (saved via `CfxW`, cloud `cfx` + `tb_cfxb`);
`To()` maps client set names through `AlN`. Client's diary unchanged. `PwKr` finds the raw name (`AlR`); sheet shows «Зараз у статистиці: …» + «↺ Повернути окремою вправою» (`pwkal`). Not for own history («Перейменувати всюди»).

## Charts and body weight
- 1RM chart `_r` (owner 03.12): a point higher/lower than both neighbours (`XtR`; flat neighbour counts once) gets a halo `.xg` (filter `xgf`, pulse `xgp` 2.4 s, none with reduced motion) and ringed dot `.xd`; not first/last.
- Body weight to 0.1 kg (owner 06.12 «100 кг 100 г»): saved to 0.1 (`msave`); every body-weight display (`Kl`/`Ya`/deltas, Progress card and chart, tiles «Body», weekly/goal lines, `od`, `kd`) uses `BwR`, not plate rounding `bt`/`WR`. Stored data unchanged.

## Free tier (no subscription, `LK()`; owner 28.11)
Gate `LkB` (global click filter). Locked: History tab + `hday`/`calopen`/`clreps` (render guard sends `o.tab` back to train), Progress unless the user has a coach (`Rs()`) or coach access is open (`HSh()`). Measurements (`madd`) free when access is open (`HSh()`, owner 20.12: a client must always be able to log weight for the coach), else tariffs.
Access open but no active coach on the server (`PMo()` = `LK() && !Rs() && HSh()`: coach in a Коуч trial, a coach without Коуч and not their first free client, coach never linked the access): Progress opens on «Заміри» only, other subtabs show 🔒 and open tariffs (`LkB` `ptab`). `Rs()`: «coach has not sent a program for 14 days» (`LPs()`) no longer overrides the server's `cc` while access is open (20.12).
With a coach: own charts and analysis open, meta-analysis recommendations hidden (lock note in `MetaC`), own wellbeing not shown. Self wellbeing: form free; «Узнать результат» (`mwsave`) saves and opens tariffs; `MWv` shows a lock note.
History exceptions for coach access: `coach-client.md`.

## «Вивантажити мої дані» (owner 07.12)
Settings, last row `DxRow()` → `dexp`: `DxC()` collects ALL stored data — in Telegram every CloudStorage key (`getKeys`; chunk parts `…__…` and packs `pk`/`pk_*` skipped, packed keys from `he`, read via `nt.get` in batches of 40), outside the `tb_*` localStorage;
JSON parsed, client tokens hidden (`cl[].sh` → «•»), `{app, v, at, lang, coach, data}` → `POST /api/export {d, l}`. Server: bot sends the file back (`sendDocument`, «million-YYYY-MM-DD.json»), stores nothing, 5 a day (`exp:<uid>:<day>`, owner unlimited), ≤ 8 MB.
Errors: 429, 413, 502 (open the bot, Start). Only in Telegram. Privacy section 2. Used: the owner sends the file to Claude for an analysis of his coaching.
