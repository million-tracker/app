# Zone «Аналізи» (department `labs`)

Read this before changing anything in the lab tab. Shared nodes and the conflict check: `CLAUDE.md`. Server side of `/api/labs/read`: agent `server` (api).
Past bugs of the zone: `.claude/agents/labs.md` «Прошлые ошибки». Bug history in full: PROJECT.md (api).

## Карта кода
- Вкладка `LbV()`, шапка `.lbhd`, сводка/разбор `LbAdv`/`LbAdvD`, чипы `LbSec`/`lbsec` (Дослідження `LbStL` / Всі / В нормі / Не в нормі / Без норми), бланк `LbBl`/`LbBR` (`lbbl`), «Назад» на шаг `lbback`, поиск `LbQI`/`LbQR`/`LbQN`/`LbBody`/`LbQU`.
- Данные: свои `LB` (ключ `labs`), добавленные тренером `CLB` (`clab`), клиента — из снимка `lb`; владелец записи `o.lbe.who` → `LbPut`/`LbSv`/`LbArr`.
- Показатели: `LbKey`, `LbCan` (регулярки `LBCAN`, порядок правил важен), `LBN` (короткие имена + группа), `LbBase`, дубли `LbM` (`p.dup`).
- Единицы: `LBC` (база + множители), `LbCK`, `LbU`, `LbUE`, `LBUL`/`LBUP`/`LbUD`, переключатель `.lbus` (`tb_lbu`, у клиента `tb_lbuc`), `LbPD`, `LbR`.
- Статус: `LbSt`, `LbWs` (ферритин «Замало для спорту»), `LbCls`, `LBST`, шкала `LbBar`, тренд `LbTr`, график `LbCh` (подписи зон `ZL` не закрывают значения).
- Загрузка: `lbadd` → `LbAV`, `#lbf`, `LbFiles` (потоково, ≤3 запроса, до 150 страниц), `LbPdf` (pdf.js 3.11.174), текстовый слой `LbTx` (строки REF:, имя и дата рождения пациента не уходят), `LbImg` (нарезка высоких скринов), `LbRq` (ошибки, повторы, квота `LbQT`), `LbJson` (импорт JSON), обзор `LbEV`/`lbsave`/`lbsaveall`/`o.lbq`, нормы из прошлого `LbNf`, лаборатория `LbLK`.
- Разбор: `LBK` (uk/ru/en + источник), `LBXT`, `LbFlags`, `LbInfo`, `LBAU`, `LBU2`, `LbDis`.

## Tab and data (owner 06.12, free for everyone)
- Fifth tab after «Прогрес» (`data-x="lab"`, grid of 5 in `#lbcss`), render `LbV()`, help `ci.lab`. Own studies `LB` = `nt` key `labs` `[{id, d:"YYYY-MM-DD", it:[[name, key, value, unit, lo, hi]]}]` + `lab` (`LbL`);
  demo `LbDemo` only while `o.demo` and empty, marked `_demo`, never edited or sent. Disclaimer `LbDis` on every view.
- Markers merge across studies by `LbKey` (server canonical key, e.g. `prolactin`; manual rows borrow the key of a same-name row, `M._a`) and across labs by `LbCan`
  (regex over name + key: alt, ast, hdl, ldl, hemoglobin, wbc, neutrophils, esr …; % vs absolute split by unit).
- One marker = one chart in any unit (owner 06.12 «как кг/лб»): `LBC` = convertible markers (key via `LbCK`) → base unit + factors (testosterone ng/mL ×3.467, ng/dL ×0.03467; vitamin D ×2.496;
  estradiol pg/mL→pmol/L ×3.671; cortisol, DHEA, glucose, cholesterol/LDL/HDL ×0.0259, TG ×0.0113, creatinine mg/dL→µmol/L ×88.4; hemoglobin/MCHC g/dL ×10; Mayo/MSD SI tables).
  Values/ranges stored in base unit; unit switch `.lbus` (`lbu`, per marker in `localStorage.tb_lbu`, default = unit of the latest result, 3 per row); `LbPD` shows the original number when the unit
  matches, else converted (`LbR`) + «на бланку: 9,65 нг/мл». No factor (prolactin mIU/L depends on the standard … now in `LBC` approx.) → one chart per unit.
- Status (old words «Надлишок» / «Нестача» replaced) from the lab's own range of that result (owner 06.12 «норма какой лаборатории?»: studies keep the lab name): `LbSt` → «Вище норми» orange / «В нормі» green / «Нижче норми» blue (`LBST`, 3-segment `.lbi`/`LbInd`).
  Ferritin «low for training» (owner 08.12): inside the range but < 50 ng/mL → yellow `.lbwn` «Замало для спорту» (`LbWs(m,v,lo,hi)` returns .5, `LbCls` → «wn», `LBST.wn`) everywhere (card, bar, pill, rows, history, «Поза нормою», 4th summary tile `.lbs4` only when >0); counts as normal in chips.
- Same result twice: `LbM` keeps ONE point per marker for the same date + value (after conversion), copies in `p.dup` (`sid~j`); «✕» (`lbdel`, `data-x` = `sid~j|sid~j…`) deletes all copies. Stored data unchanged until deleted.
- «🗑 Видалити всі аналізи» (`lbclr`, two taps, own tab only, not demo/client): clears `LB`; the next snapshot carries none.

## Tab layout (redesign 06.12 from the Claude Design mockup «Million — Аналізи: новий інтерфейс» + Діла steps 1–2, owner 11.12)
- Header `.lbhd` («Аналізи» + «＋ Додати» `lbadd`), search `LbQI()`, then `LbAdv(M)`: summary `.lbsum` (above/below/normal of latest results + bar), red banner `.lburg` per priority-3 flag (≤2, tap `lbm`),
  «Поза нормою» cards `.lboc` (short name `LbNm`, system, trend `LbTr`, value, range bar `LbBar`, «поза нормою в N з M»; `.lboc` is a flex-column `<button>`, `.lboc>*` width 100 % for iOS), 4 shown + «Показати всі N» (`lbadv`, `o.lbadv`),
  combos `.lbcmb` (2 + «Ще N» `lbcm`).
- Chips `.lbchips` (`lbsec`, `o.lsec`, `LbSec()`): «Дослідження» `st` (default) / «Всі показники» `all` / «В нормі» `ok` / «Не в нормі (N)» `bad` / «Без норми» `nr` — status of the LATEST result.
  «Дослідження» = `LbStL`: card `.lbsl` per study under a year header; tap `lbbl` → sheet `LbBl(id)` («бланк»): «Аналіз · date», lab · N · «поза нормою: K», rows in sheet order (`LbBR`: short name + «sheet name»,
  «норма lo – hi unit» / «норма не вказана», value/unit AS PRINTED `ov`/`olo`/`ohi`/`ou`, status, `LbInd`); numeric rows open `lbm`; «Змінити» (`lbed`). Marker chips group by «date · lab» (`.lbgh`).
  A `p.dup` copy is found by `dup` regardless of `sid`. `LbSys`/`LbStd`/`lbop` (`o.lbop`)/`LBG`/rows `.lbrw` (old «За системами / За датами / А–Я» segment) are no longer used by the tab. Strings `LBU3`, `LBU2`. Steps 3–4 (marker screen as in Діла) — later.
- Back: «‹ Назад» (`.lbbk`; `lbback` = one step `bg()`, like Telegram Back: marker → sheet → closed) in `LbBl`, `LbMV`, `LbAV`.
- Marker sheet `LbMV`: short name + «на бланку: «…»», value card `.lbval` (badge «Вище норми ×2,7» when ≥1.5× upper), big range bar, chart `LbCh` (zones from the latest range, dashed range lines,
  pills by status, scrolls to newest; zone labels collected in `ZL`, placed against pill boxes `B`, skipped when no free spot), «Норма <lab> · date», rows «lab · норма lo – hi»,
  `.lbnn` when ranges differ by >2 %; then `LbInfo`.
- Short names `LBN` [ru, uk, en, group]; % white-cell counts get « %».

## Search (owner 08.12)
`LbQI()` (`#lbq`, search, own ✕ `lbqx`); body in `#lbbody` = `LbBody(S,M,sec)`; `input` (120 ms) → `o.lbsq` → `LbQU` re-renders only `#lbbody` (focus + Million keyboard stay); with a query the summary and lists are replaced by a flat list of `LbCard` + «Знайдено: N» / «Нічого не знайдено».
`LbQR`: every query word is a substring of the normalised (`LbQN`) short name in 3 languages, sheet names and key («соэ» → «ШОЕ»). Enter closes the keyboard; reset on `cllab`.

## Adding: files, PDF, JSON, review
- `lbadd` → `LbAV`: «📎 Фото, скриншот або PDF» (`#lbf`, multiple; also `.json`) → per page `POST /api/labs/read {img, l}` (or `{txt}`) (Workers AI, image not stored, no name/birth date returned) → review `LbEV`
  (date required, rows editable, ✕, «＋ Показник» `.lbrar` small right-aligned, never focuses, no second empty row; sticky bar `.lbeb` «N показн.» + «Зберегти»; empty rows dropped; lab field `#lbl` ≤40) → `lbsave`.
  «✍️ Ввести вручну» = same sheet empty. Recognition only in Telegram (`Ot && ht`).
- `LbFiles`: up to 150 pages per upload, STREAMED (one page rendered, ≤3 requests in flight, then dropped; `LbPdf(f, cb)` frees canvas, `pg.cleanup()`, `doc.destroy()`). pdf.js 3.11.174 (jsdelivr).
  Tall screenshots (h > 1.6 w) cut by `LbImg` (tile 1.3 w, step 85 %). Groups by date + lab (`LbLK` transliterated, c=k, double letters folded: «Діла» = «Dila», «Ескулаб» = «Esculab»);
  dateless page takes date/lab of the nearest dated page of the SAME file; a file with no date = own review (`nd`). One review per group (`o.lbq`, «Аналіз i з N · date · lab», «Далі →» / «Зберегти всі (N)» `lbsaveall`).
  `LbPut` merges into a study with the same date + `LbLK` (replaces the row with the same key and value first, never two incoming rows into one).
- One sheet = one study (10.12): server returns `o` = hash of the order number (number and birth date never returned; date = order/collection date, never birth date or form date; sample material
  «цільна кров ЗАК» cut — `LAB_SMP`, app `LbSN`). `LbOrd`: pages with the same `o` share one date only when ≥ half of their dated pages show it and the lab is one, else `o` is dropped;
  a page > 3 days from the order date joins only when no marker has another value there. Whole upload with one date + lab → dateless pages join it. In a group only a repeated same value is dropped (copy with a range wins).
  Reference group lines («Вагітні жінки II триместр», «Чоловіки») are not markers: app `LbRG`, server `LAB_RG`. Simulator: project `patches/simulator-analizy/sim.spec.js`.
- PDF text layer `LbTx` (pdf.js `getTextContent`, lines by y, columns « | », ≤16 000 chars): page with ≥150 letters + a digit goes as `{txt}`; a text page that returns `read`/`img` is re-rendered as a picture (`FB`, `LbPdf(f,cb,only)`).
  Result rows (value `VI`) take following lines as name continuation / «REF:» lines, one per printed reference column (start x > first column + 60, ≥2 items). Patient name and birth date never leave
  the phone: «Пацієнт: • | Вік: 21 Стать: Чол.» (the «Клієнт:/Пацієнт:» name line removed). Server picks the reference group by sex/age (`g`, `labGroupBad`). Pages without results → toast «Без результатів сторінки: 1, 2…» (`RP`).
- Missing ranges (owner 08.12 «не везде заполнены поля норм»): `LbNf(e)` fills lo/hi from the latest earlier study of the same marker (`LbKey`), unit (`LbU`) and ONLY the same lab (`LbLK`; owner 10.12 «каждый бланк имеет свою норму, каждая лаборатория сохраняется отдельно»);
  row shows «Норми немає на бланку — взято з аналізу <date · lab>» (`.lbnf`, flag `r[6]`, dropped by `LbPut`). Nothing is invented.
- JSON import `LbJson` (owner 08.12 «добавь недостающие анализы из файлов»): array of studies, `{studies:[…]}` or the export (`data.labs`); each study `{d, lab, it:[[name,key,value,unit,lo,hi]]}` → review queue, no server.
- Errors `LbRq` (not `_t`): `limit` stops; 429 `slow down` waits 15 s × 4; `busy` / 5xx / network retry 3 s and 8 s; 401 «Сесія Telegram застаріла…», 413 «Файл завеликий…», busy «Сервіс розпізнавання
  зараз перевантажений…»; owner (`K.owner`) sees `why`. `quota` (Workers AI 10 000 neurons/day for ALL users, resets 00:00 UTC): stop, «…оновиться о HH:MM» (`LbQT`); partial → «…Решту додайте після HH:MM»;
  failed pages: «Не прочитано сторінок: N. Додайте їх ще раз.» Server limit 150 pages a day (none for the owner).

## Stored studies are never lost (10.12, owner: «one result left of ~100 pages»)
`LbL` (one promise `LbLP`) sets `LbLd` only after a successful read; `LbSv` of own studies waits for it (studies added meanwhile merged by id). Invalid JSON: retry once, salvage with `Ca`
(raw copy `localStorage.tb_labs_raw`); `tb_bk_labs` (written by `nt.set`) used when the cloud value is empty/broken and holds more rows. Failed read → «Не вдалося завантажити дані» (once a minute).
Client studies added by the coach (`CLbL`, `CLbLd`, raw `tb_clab_raw`) follow the same rule (`LbSv(who)`).
Restart of the section (owner 10.12, «у всех пользователей»): once per account (cloud flag `labr`) `LbL` clears `labs` and `clab`, copies `tb_labs_old`, `tb_clab_old`; demo only sets the flag.

## Units and marker rules (07.12–09.12)
- `LbU` normalises spellings (нмоль/л = nmol/L; Од/л · Ед/л · Od/l = u/l; Г/л · gpt/L · Г/l = 10^9/l; т/л = 10^12/l; мкОд/мл · мкМО/мл · мкд = uiu/ml; мМО/л · mU/L · мОд/л = miu/l; МО/мл → iu/ml; mkmol → umol; мм/рок → mm/h; 10*12 → 10^12).
  `LbUE(it,k0)` = effective unit: unitless markers (atherogenic_index, nlr, psa_index) ignore it; «mmol/L» on a µmol/L marker with value ≥ 1 is read as µmol/L (bilirubin 17,8, creatinine 133). Labels `LBUL`; markers without conversion `LBUP`/`LbUD` (en mIU/mL, IU/mL, fL, pg).
- `LBC` also: DHT, free testosterone, progesterone, prolactin (mIU/L ×0.0472, WHO IS 84/500, approx.), TSH µIU/mL = mIU/L, free T4/T3, DHEA-S, insulin, urea, uric acid, bilirubin, total protein, albumin, CRP,
  ferritin, iron, B12, folate, calcium, magnesium, testosterone pg/mL, hemoglobin mmol/L. HbA1c % ↔ mmol/mol is NOT linear — not in `LBC`.
- `LBCAN` order matters (first rules win): `hba1c` (глікован/HbA1c/A1c; ADA thresholds 5.7–6.4 / ≥6.5 %), `dht` before testosterone (`LbCK` checks `dihydro` first), `lh`, `fsh`, `free_t4`, `free_t3`, `anti_tpo`, `igf1`, `hcg`, `afp`, `cea`,
  `uric_acid`, `potassium`, `sodium`, `plcr` (not platelets), MCHC «(МСНС)» not hemoglobin, `shbg`, Lp(a), DHEA-S, progesterone, insulin, colour index; English lipid names → `ldl`/`hdl`.
  `LbCan(k, n, u)` folds ё → е, knows English blood-count names (MCV/MCH/MCHC, RDW, MPV, PCT); RDW in fl = RDW-SD. Old studies remap on render (key computed, data unchanged).

## «Розбір аналізів» — rules, no AI (owner 06.12 picked «правила з довідника»)
Content = doc «Довідник аналізів крові для спортсмена». `LbAdv(M)` above the chips (own and client view): «За останніми результатами: поза нормою — N, у нормі — M», items `.lbai` by priority (`.lbp3` urgent, `.lbp2` out of range, `.lbp1` info), 4 + «Показати все (N)», «Поєднання», footer «підказка за правилами… не діагноз».
Marker sheet `LbInfo(m,M)`: «Що робити» numbered steps (status text, flags, combos, how to test) + «Що це за показник» (`details`: «На що звернути увагу», «Як здавати», «Джерело», «↑ Вище норми: …» / «↓ Нижче норми: …» for other directions `.lbiw`).
Data: `LBK` (per `LbBase(m)`: w/hi/lo/t as [ru, uk, en] + source `s`; every marker of the owner's sheets has one), `LBXT` combos (muscle vs liver by GGT, dehydration, iron, B12, ferritin+CRP, creatinine±urea, TSH, metabolic, testosterone+prolactin …),
`LbFlags` (guideline thresholds inside the lab range: Hct ≥54 %, ferritin <35 / 35–50, ALT >5×, amylase >3×, LDL ≥4.9 / >3.0, glucose 5.6/7.0, CRP >10 / 3–10, TG >10, PSA >4; HbA1c/glucose only while the lab range says normal), `LBAU`, `LT()`.
`LbAdvD` = latest per marker within 365 days of the newest study; % counts replaced by absolute ones. No repeats (owner 09.12: ALT showed «repeat after 5–7 days» twice): `LbCombos(D).by[c]` = markers that triggered the combo (shown only there),
`LBXT[c][2]` = what it replaces (`s` status text K.hi/K.lo, `t` = K.t; groups `mus`/`nog`/`fel`/`liv`), `LbDd` drops a sentence already shown; `\n` = separate step. The same advice is written with identical words across `LBK`/flags/combos so `LbDd` can drop it («Повторіть через 2 тижні поза хворобою.», «Перевірте вільний Т4.», «Здайте HbA1c.»). Check: `node tools/labs-advice.js uk|ru|en [marker]`.
New marker → `LBK` in 3 languages with a source; never promise treatment, never advise drugs or doses.

## Coach side and isolation (owner 06.12)
Client card bottom bar 5th item «Аналізи» (`nav.clnav`, `cllab`, `o.lwho`) and Прогрес tile: client studies from the snapshot (`zc` → `lb`, 12 latest, [d, it, lab], «від клієнта», read-only) + studies the coach added (`CLB` = `nt` key `clab`
{client lowercase: [studies]}, «додали ви», editable). Own studies only in `labs`, snapshot `lb` built from `LB` only; every review carries `o.lbe.who` (set when it opens) → `LbPut`/`LbSv`/`LbArr`.
Units kept apart (`tb_lbu` own, `tb_lbuc` per client). Privacy sections 2, 3, 5. Bug 06.12 found with it: a second `function ShP` overrode the snapshot sender (see CLAUDE.md «never reuse a top-level function name»).

## Tests
`tools/e2e/specs/labs.spec.js` (JSON import, units, search, chips, sheet + Back, one order = one study, duplicates, broken cloud value). Data in `data/labs.json` is made up.

## Failed files and copies (23.12)
Each file of an upload is processed on its own (`LbFiles`, `LbJson`): a broken one is counted / named, the rest are read. The one-time clearing (`labr`) is skipped when the copy `tb_labs_old` / `tb_clab_old` could not be saved.
