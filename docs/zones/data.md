# Data check on load («Проверка данных при загрузке», rebuild step 1, owner 17.12)

Why: a phone error 17.12 (`TypeError: undefined is not an object (evaluating 't.split')` in the date parser `z`, «Історія» → `pedit`): a saved plan without `date`.
Any broken record of any list could stop the start or a screen. Now every list is checked before the first render, broken records are repaired when
the repair is unambiguous, otherwise moved to the quarantine. Correct records are never changed (rule 1 of `CLAUDE.md`).

Code: the block «Data check on load» in `src/app` (search `DvPl`), right after the write journal `PjL`. All names start with `Dv`.

## Rules (for every department)
- **Repair only when there is one right answer** (a number stored as a string, a date with a time, a missing id that is the storage key). Anything else → quarantine.
- **Never delete silently.** A record that cannot be repaired is MOVED to the quarantine `tb_quar` (phone `localStorage.tb_quar` + CloudStorage key `quar`,
  30 days, ≤300 entries, damaged entries (`null`, a string) are skipped and never stop the start; `cl` records lose `sh` / `shl` in `DvQA` and on load (`DvSh`), 24.12, `{k: entity, w: wrong field, at, h: hash, d: the record as it was}`). Same record twice = one entry (hash). The quarantine is part of
  «Вивантажити мої дані» (`DxC` reads every key). Settings show «Відкладено записів: N» under the export row (`DvRow`, only when N > 0).
- **Correct records are not touched**, not even re-saved. A list is re-saved only when something in it was repaired or moved.
- **Report without personal data:** counters `entity.field.action=N` (`fix` / `quar` / `dup`) go to the phone error report (`ErR` → `/api/err`) as
  «data-fix …» 4 s after the last change (≤4 messages). No names, ids, dates or values.
- **Safe helpers:** `z(date)` with a non-string returns today and reports «safe z(<type>)» with the caller line (`DvBad`, ≤20 a session). Strings behave as before.
- New list or new stored shape → add a `Dv…` check here, a broken example to `tools/e2e/fixtures/dirty-data.json` and its expectation to `specs/dirty-data.spec.js`.

## When the checks run
| Entity | Store | Check | On load | Again on |
|---|---|---|---|---|
| plans | `plans` (`o.plans`) | `DvPl` | `mp()` after history and reports are read (the done workout gives a lost date), before the 365-day trim | every save `jt()` (links, inbox, `nc`, generator, editor — they all save through it) |
| history | `w_<id>` + `idx` (`o.hist`) | `DvW(rec, key)` | `mp()` per key | — (written only by this phone) |
| reports | `r_<id>` + `ridx` (`o.reps`) | `DvR(rec, key)`, `DvR1` | `mp()` per key | every save `An()` = report link, snapshot, workout with a client |
| clients | `cl` (`o.cl`) | `DvCl` | `mp()` (before: nameless clients were dropped silently) | every save `an()` |
| active workout | `act` + `tb_actm` (`o.act`) | `DvAct` | `mp()` after the local copy is merged | — |
| menus, food | `mpm_*`/`mpd_*_0..6`, `eat_<today>`, `foods` | `DvFood` | end of `Mu()` | — |
| weight and inputs of the own target | `mpm_me.cw` (02.01.2027) | `DvCw` | start of `DvFood()`, `CwRd()` (another device) | — |
| measurements | `meas` (`yt`), `cmeas` (`rt`) | `DvMs`, `DvCm` | when first read (`Os`, `Gn`) | — |
| labs | `labs` (`LB`), `clab` (`CLB`) | `DvLb`, `DvCLb` | inside `LbL`/`CLbL` after a successful read (then saved by their own rule) | — |
| generator | `localStorage.tb_gen`, `tb_genp` | `DvGen` | start of `mp()` | — |
| first-entry chat, fat-loss pace, name | `localStorage.tb_ob`, `tb_food.pace` / `gk`, `tb_prof.nm` | `DvOnb` | start of `mp()` | — |

## Shapes («правильная запись»)
Types: `D` = date string `YYYY-MM-DD` of a day that exists (24.12, `DvDt`: `YYYY-M-D` gets its zeros, 31 February / month 13 = no date → quarantine), `ms` = time in milliseconds, `?` = optional.

**Plan** `o.plans[]`: `{id: string, date: D, name: string, items: [{x: int ≥ 0 (index in o.ex), s: [[w, r, t?, …]], ss?, c?, k?: string (number of the exercise in a sent client plan, 28.12), …}], who?: string (client; own plan = none), from?, gen?, gd?, done?: id of the workout / report, sent?, chg?, rcv?, cpid?, rv?, wsid?, rh?, pg?: {i, k, w, c, v: int ≥ 0, h, d?: D (date agreed with the server, 22.12)} (coach plan ↔ server program, 19.12), pgk?: {i, k ("" only when s 1), s: 0 | 1, v?, dv?, bv?, t?: int ≥ 0, d?: D, w?: 1 (the coach's date `d` waits for a program not read yet, 23.12)} (client copy ↔ server program, 20.12; only without `who`), bs?: string (the version of a sent client plan agreed with the server, 28.12, `coach-client.md`), bo?: {o: {field: [device, number, hash]}, s: {device: number}, u?: [device, number, hash], k?: [k] (last order), r?: number (`rv` sent last, only with `u`)} (its changes not agreed yet, 28.12), …}`
- repair: id number → string; no id → new id; date with time / in ms → its day; no date + `done` → day of that workout (history) or report; `x`/set values as numeric strings → numbers;
  `name` missing → `""`; a broken `bs` (`MbOk`; the form of 28.12 · 15:42 `MbO1` is read and turned into the new one), `bo` (`MbOb`) or `items[].k` (`MbKre`) → removed, made again; `pg.v` as a numeric string → number; `pg` of any other wrong shape (`JPok`) → the FIELD to the quarantine (`plans.pg`), plan stays; `pgk.v/dv/bv/t` as numeric strings → numbers; `pgk` of any other wrong shape or on a plan with `who` (`JKok`) → the FIELD to the quarantine (`plans.pgk`), plan stays (the old way goes on); `who` number → string; item that is not an object or has no `x` → item to the quarantine; set row that is not a list → row to the quarantine.
- quarantine: not an object; no usable date (17.12 bug); `items` missing / not a list; exact copy of another plan with the same id. Different plans with one id (24.12, `DvPd`): the sent / linked one, else the first, keeps the id; the other gets an id made of its content (the same on every device); reported as `plans.id.dup`. A plan is deleted by `PlX(id)` = one record, never `filter` by id.
- not checked on purpose: `x` past the end of `o.ex` (only when the exercise list itself is lost — never quarantine a whole calendar for that).

**Workout** `w_<id>`: `{id: string = key, s: ms > 0, e?: ms, sets?: [[x, w, r, t (0 working / 1 warm-up / 2 ramp-up), sec]], pname?, plan?, ss?, sw?, rj?, p0?, from?, cpid?, bw?, met?, short?, …}`
- repair: no id → key; `s` as a numeric or ISO string → ms; numeric strings in set rows → numbers; a set row that is not a list → quarantine.
- quarantine (key deleted, `idx` re-saved): not an object; no start time; `sets` not a list. Broken JSON → a copy to the quarantine, the key stays (a half-read chunk must not be deleted).

**Report** `r_<id>`: `{id: string = key, at: ms, c: client name, d: D, pid: plan id or "", n?: plan name, m?: minutes, e: [[exercise name, done [[w, r, sec?]], plan? [[w, r]], …]], a?, j?, un?, bw?, by?, …}`
- repair: no id → key; no / bad `d` → day of `at`; no `at` → noon of `d`; exercise name as a number → string; a row that is not a list / has no name → quarantine.
- quarantine (key deleted, `ridx` re-saved): not an object; `e` not a list; no client name; neither `d` nor `at`. A report without a plan (`pid: ""`) is correct.

**Client** `cl[]`: `{n: non-empty string, at?: ms, c?, un?, sh?: access token, man?, pay?, bk?: {i, k, t: 0 / 1, o?} (booking, 24.12, `ZapV0`), …}`. Repair: `n` number → string; `bk` of a wrong shape → the FIELD to the quarantine (`cl.bk`, without the link key), the next answer of the server restores it. Quarantine: not an object, empty name. Same name twice → only reported (`cl.n.dup`).

**Active workout** `act`: `{id, s: ms, order: [x], sets: [[x, w, r, t, sec]], plan?: [{x, s}], who?, from?, cpid?, wpid?, short?, _sv, …}`.
Repair: `sets` missing → `[]`; `order` missing → exercises of the sets, then of the plan; bad set rows / plan items → quarantine; `plan` not a list → field to the quarantine; no id → new.
Quarantine (no active workout, `tb_actm` cleared): not an object, `sets` of another type.

**Menu** `mpm_<id>` `{id, name, t, who?, from?}` + 7 days `mpd_<id>_<0..6>` = `[{n: meal name, i: [[product, grams, …]]}]`; eaten `eat_<D>` = list; own foods `foods` = list.
Repair: meal without `i` → `[]`. Quarantine: a day that is not a list (day becomes empty), a meal that is not an object, a product row that is not a list, today's eaten list / `foods` that are not lists.

Own menu only: `cw` = `{m: 1}` (target typed by hand) or `{w: 30–300, t: [k, p, f, c], at: ms, i?: {sex, age, h, act, steps, int, tr, ch, goal, pace?}, s?: 30–300, gx?: 1}` (`nutrition.md` «New weight → new target»). A wrong shape → the FIELD to the quarantine (`menu.cw`), made again as for an old target; the target stays.

**Measurements** `meas` = `[[D, …values]]` (index `aa(name)`, 8 = body weight); `cmeas` = `{client: rows}`. Repair: numeric strings → numbers. Quarantine: a row without a date, a client value that is not a list, a store that is not a list / object.

**Lab study** `labs[]` / `clab[client][]`: `{id, d: string, lab?, it: [[name, key, value, unit, lo, hi, flag?]]}` (details `labs.md`). Quarantine: not an object, no `d`, `it` not a list; a row that is not a list.

**Generator profile** `tb_gen` (own) / `tb_genp` (`{key: profile}`): objects; `wd` (training weekdays) must be a list, otherwise the field goes to the quarantine and the defaults fill it.
A profile that is not an object → quarantine.

**First-entry chat** `tb_ob` (shape: `design-i18n.md` «First entry chat»; health marks only from `Xu`): a wrong answer → the field goes to the quarantine (`ob`) and the chat asks it again; not an object → quarantine, the chat starts over. `tb_food.pace` is 10 | 15 | 20 (a numeric string is repaired), anything else → quarantine (`food`), the old formula works; `tb_food.gk` is only `"recomp"`. `tb_prof.nm` is a text of 1–30 characters, else quarantine (`prof`), the greeting takes the Telegram name.

## Tests
- `tools/e2e/fixtures/dirty-data.json` — broken and correct records (list `cases`: what each is, keep / fix / quar), loaded by `tools/e2e/dirty.js`.
- `tools/e2e/specs/dirty-data.spec.js` — the app opens with them (uk/ru/en, own and coach), every tab and `pedit` of every plan with 0 page errors, each record repaired /
  quarantined / untouched as listed, nothing twice after a restart, the quarantine returns from CloudStorage, «Відкладено записів: N», the export carries it, «data-fix» counters
  without personal data; clean data: nothing changes, no quarantine, no report; active workout without `order`; `z(undefined)`.
- `tools/e2e/audit.sh uk dirty` — the button audit on top of the dirty data (CI matrix runs it on every PR).

# Permanent ids instead of names («Постоянные номера вместо имён», rebuild step 2, 18.12)

Why: until 18.12 a client was known only by the name (`who` of plans, `c`/`cw` of reports, keys of the measurement / lab / wellbeing stores …).
Renaming a client lost data (there was no rename; «Об’єднати» moved only plans, reports, measurements and menus), two clients with one name became one.
Code: the block «Permanent client ids» in `src/app` (search `CiMig`), right before `Qt`. All names start with `Ci` (+ `ClMv`, `ClR`).

## Inventory: where a client is linked by the name (18.12)
| Data | Store | Key / field | Step 2 (this PR) | Later (PR б / step 3) |
|---|---|---|---|---|
| clients | `cl` (`o.cl`) | `n` | **`id` = cid** (`k…`, never from the name), former names `pn` (≤10), implicit client `v:1` | — |
| client plans | `plans` | `who` | **`cid`** next to `who` (kept in step by `jt` → `CiPl`) | links carry cid |
| reports | `r_<id>` | `c` (client's own name), `cw` (coach's choice), via `pid` → plan `who` | **`cid`** (`An` → `CiRp`); `Qt` = name of the cid's client | report link echoes cid |
| client menus | `mpm_<id>` | `who` | **`cid`** (`eo`, `CiMp` after `Mu`) | — |
| measurements of clients | `cmeas` (`rt`) | key = name | moved on rename (`ClMv`), former-name keys moved on load (`CiRk` in `Gn`) | **2б: key stays the name, owner by cid** (binding `cik.m`, «Keys of the client stores») |
| wellbeing checks | `cwell` (`WL`) | key = name | same (`CiRk` in `WLg`) | **2б: binding `cik.w`** |
| coach-added labs | `clab` (`CLB`) | key = lowercase name | same (`CiRk(…,1)` in `CLbL`) | **2б: binding `cik.l`** |
| exercise aliases | `cfx._al` | key = lowercase name | same (`CiMig`) | **2б: binding `cik.a`** |
| replaced plans | `localStorage.tb_pdc` | lowercase name | same (`CiLs`/`CiLsA`, per phone) | **2б: binding `tb_cikp.pdc`** |
| generator profile | `localStorage.tb_genp` | `"c:"+lowercase name` | same | **2б: binding `tb_cikp.gp`** |
| client sex | `localStorage.tb_msexc` | name | same | **2б: binding `tb_cikp.sx`** |
| lab unit choice | `localStorage.tb_lbuc` | `lowercase name|marker` | same | **2б: binding `tb_cikp.lu`** |
| access snapshot | memory `Pe` | lowercase name | moved on rename; the snapshot itself is found by the token `cl[].sh` (stable) | key by cid |
| screen state | `o.pwho/mwho/lwho/_cln/hf/gen.who/gen.lock` | name | follow the rename | — |
| links coach → client (`s`/`x`/`w`, inbox, `upd`) | server `mplan:*` | no client name inside (plan items, `c` = coach name) | unchanged | **2б: every workout item carries `ci`** (`Wi`); the client keeps it as `cci` |
| links client → coach: report `r`/`q`, wellbeing `e`, measurements `b`, menu `y` | | `c` = the client's own name, `un` | found through `pid` → plan cid, else the name incl. former names (`CiC`) | **2б: `ci` echo, found by cid first** |
| requests coach → client: access `a`, wellbeing `w`, measurements `k` | | `n` = name the coach typed | unchanged (the answer is matched by name / username, `KCf`) | **2б: `ci`** |
| notices `ntf` | `n`/`c` | name for display | unchanged (display only) | — |
| cases | server `cs:*` | `CsData(name)` at creation | unchanged (a case is a copy) | — |
| payments | `cl[].pay` | inside the client entry | follows the entry | — |

Plans and workouts: every plan has `id` (`DvPl` repairs a missing one; `Wi` gives a sent plan a permanent id, 16.12); a date move keeps it; copying (`PCp`), «Перенести на
наступний тиждень» and «Скласти наступний план» make a NEW plan with a new id on purpose. A received coach plan has its own id + `cpid` (coach id); the workout keeps
`pid`/`cpid`; reports `r_<id>` and workouts `w_<id>` keep their id. No unstable plan / workout id was found.

## Model and rules
- `cl[] = {n, id, pn?, v?, at, c?, un?, sh?, man?, pay?, …}`. `id` is given once (`CiMig` on load, `CiV` before every save of `cl` for entries made by older code paths).
- **Implicit client** `v:1`: a name used in plans / menus / measurements that had no `cl` entry gets one (so it has a cid). It is not a «list client»: the places that
  used to read `o.cl` as «clients the coach added» (copy to another client `pcpto`, its button in the card, «… нет в списке клиентов» in History, plan search `Ag`) use `ClR()` = entries
  without `v`, so these screens stay as they were. `v` goes away once the entry gets data of its own (`CiV`: any field except `n/at/id/v/pn`) or a code path adds it on purpose (`CiMk(n,1)`).
- No implicit clients while the demo runs (`CiMk` returns nothing with `o.demo`), and «Очистити» (`bp`) removes every `v` client: after the demo the coach sees «Додайте першого клієнта» (QA 18.12).
  The free «one client» slot (`Do`) counts `We()` names as before; an implicit client never adds a name that was not already in `We()`.
- **Records**: `cid` next to the name; the name stays for the screens and for older apps. Rule when they disagree (`CiH`): the name of a CURRENT client wins (an older app re-assigned the
  record) → cid follows; the name is a former name (`pn`) of the cid's client → the name follows (rename); a former name of exactly one client → that client; otherwise the name wins
  (an unknown name in a plan becomes an implicit client). `Qt(report)` = name by the old rules (`Qt0`, now also through former names), the cid's client only when that name is no client.
- **Two clients with one name** (old data; `I()` = case-insensitive): same `sh` / `un` / `u` or none → ONE client: missing fields copied from the second, the second goes to the
  quarantine (`cl:dup`); different → the second becomes «name (2)» (`(3)` …) with its own cid (counter `cl.n.split`). Records by name stay with the first client, as the screens showed before.
  Adding a client with a taken name stays refused («Клієнт із таким ім’ям уже є»).
- **Rename** (owner rule: rename never breaks anything): client card → «Оплата / Інше» → «Ім’я та нотатка» (`cledit`) → field «Ім’я клієнта» (`#clrn`) → `cleditsave` → `ClMv(old, new)`: cid stays, the old name goes
  to `pn`, `who`/`cw`/`cid` of plans, reports and menus, every store of the table, `Pe`, the screen state, and the bot name of the access token (`Xo`). Refused: a name of another client,
  one's own name (`_i`). «Об’єднати» (`clmergego`) adds the merged name to `pn` of the target and moves wellbeing / labs / aliases / phone stores too (`CiMg`).
- **Letter case** (QA 18.12): a rename that changes only the case («Аня» → «АНЯ») moves the exact keys (`cmeas` is read by the exact name), lowercase keys (`clab`, `_al`, `tb_pdc`, `tb_lbuc`)
  stay; `CiKm` stops only when the key already IS the target; on load `CiRk` moves a key whose case differs from the client name. The generator draft of the client (`based`, `manWho`, `who`, `lock`
  in `tb_genp["c:<name>"]`, `tb_gen`, `o.gen`) follows the rename (`CiGf`), so «Складу сам» keeps its days (`ph()` treats another name as another person and resets the draft).
- A split «name (2)» re-sends the bot name of its access token (`Xo`).
- **Migration** = `CiMig()` in `mp()` right after the data check, every start, idempotent (a second start writes nothing): ids, one client per name, cid on plans and reports, phone stores
  with a former name; lazy stores on their own load. Nothing is dropped: the copy of a merged duplicate is in `tb_quar`.
- **Older app on the other side / on another device**: fields are only added (`id`, `pn`, `v`, `cid`); `who`/`c`/`cw` are always the current name, so an app before step 2 shows the same
  clients and plans (test with `OLD_APP_HTML`). Links and the snapshot are unchanged in this step. `CiOn=0` turns step 2 off (tests build «the app before step 2» this way).
- Test hook (read-only): `window.__ci` {`we`, `qt`, `cn`, `nplans`}.
- Tests: `tools/e2e/specs/client-ids.spec.js` (ids once, idempotent; `seed-coach.js`; rename with every store + restart + older app on the same account; two clients with one name;
  dirty data of step 1; coach ↔ client on different versions both ways), `dirty-data.spec.js` (correct records unchanged apart from `cid`).

# cid in the exchange («cid в обміні», rebuild step 2б, 18.12)

Goal: data that comes back from a client finds the client by the permanent number, not by the name (rename, two «Олег»). Code: block «step 2б» right after `CiMg`
in `src/app` (search `CiV0`). Only fields are added: an older app on either side drops `ci` (its parsers whitelist fields) and works by the name as before.

| What | Field | Value |
|---|---|---|
| every sent workout (`Wi`: `s`, `x` week / program pack, inbox, `/api/mplan/upd`, `PDel`) | item `ci` | cid of the plan's client (`CiPf`: `cid` of the plan when it is the client of `who`, else by the name) |
| coach menu (`mpsend`, link `m`, inbox) | `ci` | cid of the menu's client |
| requests: access `a` (`shask`), wellbeing `w` (`wreq`), measurements `k` (`mreq`) | `ci` | cid of the client |
| client: received plan (`ec`, refreshed by `nc` on a coach update), active workout / history (`pstart`, finish) | `cci` | the `ci` that came with it |
| client: coach menu (`MnAuto`) | `o.mp.me.cci` | |
| client: requests (`xh`, `WRQ0`, `A0`) | `tb_wreq.ci`, `tb_mreq.ci`, registry `localStorage.tb_cci` `[[ci, coach name, at]]` ≤5 | own links (coach username = mine) never add to the registry |
| report `r` / `q` (`Qr`) | `ci` | `cci` of the workout / its plan, else the list `CcL()` |
| wellbeing `e` (`wsend`), measurements `b` (`msend`) | `ci` | `ci` of the request, else `CcL()` |
| menu for review `y` (`mpchk`) | `ci` | `cci` of the coach menu, else `CcL()` |
| access snapshot (`zc` → `/api/share/put`) | `ci` | `CcL()`: cids from all my coaches, newest first, ≤5 (one snapshot goes to up to 5 coaches; a cid is random, so another coach matches nothing) |

`CcL()` = cids known to this phone: `cci` of received coach plans (newest `upd`/`rcv` first), the coach menu, the registry. Nothing when none is known (the field is left out).
A cid is `k` + base36 time + 4 random chars (`CiV0` checks the shape; anything else is ignored).
**Data check:** the fields `ci` (links, reports, snapshot), `cci` (received plans, `o.mp.me.cci`), `cl[].cx`, `tb_cci`, `tb_wreq.ci`, `tb_mreq.ci` are checked where they are USED (`CiV0` / `CiIn`), not by the `Dv…` load checks, and never repaired:
a wrong value matches nothing and is not sent on (examples in `fixtures/dirty-data.json`: `cl` entry `cx`, `tb_cci`, `tb_wreq.ci`; `DvCl` keeps `cx` as an unknown field of the client entry).

**Rule of the coach** (one place each): `CiFi(ci)` = a client whose `id` is one of the cids, else whose `cx` holds it (not `_i`). Report: `Qt0` = `cw` → **`ci`** → `pid` plan → username → name / former names;
`racR` sets `cw`/`cid` from `ci`. Wellbeing / measurements / menu: `KCf(name, un, ci)` = **`ci`** → name → username → former names (`CiC`); the known client row (`KCl`) shows that client.
Access link `h`: `Ah` pre-selects `CiFn(snap.ci)` («Це ваш клієнт …»), then the old username / name rule. The coach can always pick another client.

**Unknown sender** (item 4): a reply with a cid no client has. When the coach saves it under a client (name field / «Інший клієнт» in `macc`, `wacc`, `mchkacc`, `shsave`), `CiAx(name, ci)`
remembers the cid in that client's `cx` (≤5): the next reply with the same cid finds the client. History «… немає в списку клієнтів. Це хтось із них?» (`repmerge` → `CiRm`): the reports get
the client (and its `cid`), the cids of those reports go to `cx`, the implicit client of the unknown name is removed (its id goes to `cx`), the name becomes a former name (`CiMg`).
`cx` does not make an implicit client a list client (`CiV`).

**Server**: nothing new — `ci` lives inside payloads the Worker stores as they are (`mp:` plans / reports / menus, `sht:` snapshot); inbox items point to `mp:`. Bot messages use the
access token (`?cl=<tok>`, stable) and the client name the coach saved (`/api/share/link`, re-sent on rename by `Xo`). Privacy section 3 (uk/en) says what the number is.

`CiOn=0` turns 2б off too (`CiV0` is false: nothing is sent, received or matched by cid) — tests build «the app before step 2» this way; `OLD_APP_HTML=<main before 2б>` checks the real one.
Test: `tools/e2e/specs/client-ids-exchange.spec.js` (two «Олег», both renamed and the old names given to new clients: wellbeing, measurements, report and access reach the right one;
older app on either side; unknown sender → «Це хтось із них?» / name field → the next reply finds the client; garbage `ci` values).

# Keys of the client stores («ключі сховищ за номером», rebuild step 2б part б, 18.12)

Goal: who owns a key of a client store is decided by the cid, not by the name — a client renamed on another phone (or while a store could not be loaded),
whose old name then went to a NEW client, keeps his data; with the name rule of 2а alone the key «олег» went to the new «Олег».
Code: block «step 2б (б)» right after `CcE` in `src/app` (search `CkLs`).

**Why the keys stay names.** Older apps on the same account (a second phone, a cached WebView; main before 2б included) read these stores by name, and the keys of
`cmeas` are client names for `We()` (client list, measurement chips): a cid key would show a client «k…» there. Writing a second copy under the cid would double
`clab` (lab studies are the biggest store) and could drift. So the physical shape does not change; ownership goes through a binding:

| Binding | Where | Stores |
|---|---|---|
| `cik` = `{m, w, l, a}`, each `{key: [cid, hash of the value]}` | CloudStorage (synced) | `m` `cmeas`, `w` `cwell`, `l` `clab`, `a` `cfx._al` |
| `tb_cikp` = `{pdc, sx, gp, lu}` | `localStorage` (per phone; not `tb_cik`: without CloudStorage — a browser, Telegram before 6.9 — `nt` keeps `cik` itself in `localStorage.tb_cik`, QA 18.12) | `pdc` `tb_pdc`, `sx` `tb_msexc`, `gp` `tb_genp` (`c:<name>`), `lu` `tb_lbuc` (`<name>|marker`) |

- **Written:** `cik` 1.5 s after any save of the store (`nt.set` → `CkQ` → `CkF`), after its load (`Gn`, `WLg`, `CLbL`, `CiMig` for `_al`) and when the app is hidden; only when it changed,
  only stores with at least one client key (an own-mode user never gets `cik`). `tb_cikp`: at start after the migration, after every phone-store move (`CiLs`), when hidden (`CkLw`).
  The binding of a key = the client whose CURRENT name the key carries (`CiC0`) + `CkH` (hash + length of the value JSON).
- **Applied on load, before the name rules of 2а:** `CkA` (CloudStorage stores, `CiKm` merges into an existing key) / `CkLs` (phone stores, then `CiLs` = what a rename on this phone does,
  incl. the generator draft `tb_gen`/`o.gen`). A key moves only when its binding has a known cid, the value hash is the same as at binding time and the cid's client now has another name.
- **Not moved** (name rules of 2а as before): no binding, unknown cid, a value changed since (an older app wrote it — in its list that name is the current client), case-only difference.
- **Garbage** in `cik` / `tb_cikp` (broken JSON, wrong types, a cid not of the `k…` shape) is ignored (`CkP`) and the binding is rebuilt on the next save — it is a derived index, nothing goes to the quarantine.
  Example in `fixtures/dirty-data.json` (`cik`, `tb_cikp`).
- Migration = nothing to migrate: the first start writes the binding; a second start writes nothing (test). `CiOn=0` turns it off.
- Test hook: `__ci.ld()` loads `cmeas`/`cwell`/`clab`, `__ci.ck()` rebuilds and returns `{c: cik, l: tb_cikp}`.
- Test: `tools/e2e/specs/client-ids-keys.spec.js` (binding once + idempotent; renamed on another phone + the old name given to a new client — all 8 stores stay, screens show the data;
  a value changed by an older app follows the name; garbage; an older app on the same account sees no «k…» client).

## Client link to the server program (20.12, rebuild step 3 part 3; `coach-client.md` «Server program journal, part 3»)
- Plan field `pgk` (above, `DvPl` → `JKok`, example P15/P16 in `fixtures/dirty-data.json`). Phone-only keys, read defensively, never in CloudStorage: `localStorage.tb_pgq` (hide / show queue `[[program id, workout id, "hide" | "show", base, q, ms]]` ≤500, 30 days; an older app version ignores `show`), `tb_pgs` (program state `{id: {n, ws, dn, gx, nw}}` ≤150), `tb_pgn` (programs refused / gone for this phone `[[id, ms]]` ≤60, 180 days), `tb_pgh` (`1` = the links lost before app #375 were looked for once). Broken values are dropped on read (they only repeat a request). None of them is a `nt` key (`tb_<key>` without CloudStorage): `nt` has no `pgq`/`pgs`/`pgn`.
- Part 4 (20.12, the coach reads the journal): no new key or field — the state lives in memory (`JCs`); a client move / done from the journal writes the existing plan fields `date`, `cmf`, `cmv`, `cmfa`, `st: "done"`, `pg.h`/`pg.v` (already checked by `DvPl`).

## Lost sent workouts (26.12, `coach-client.md` «Lost sent workouts»)
Phone only, never in CloudStorage, a broken value = empty: `localStorage.tb_pgz` (`{program id: [n, last live date]}` ≤150, finished programs are not read again), `tb_pgx` (ids of deleted client workouts ≤300), `tb_pgi` (`{plan id: [done, gen, gd, gk, put back]}` ≤1000, written by `jt` through `JRre`), `tb_lkt` (`[[id, ms]]` plans without a link on the server ≤200). Client cards (27.12): `tb_crg` (`{ci: hash}` ≤500), `tb_crx` (`{ci: 0 | 1}` deleted ≤400), `tb_crd` (cards deleted by name, until the server answers), `tb_crb` (`{ci: [ms, hash]}` put back ≤100). Plan fields are the existing ones.

## Booking on the phone (24.12, `coach-client.md` «Booking»)
Phone only, never in CloudStorage: `localStorage.tb_zaps` (last answer of `/api/bk/state`, a copy: rows of a wrong shape are skipped by `ZapNm`, the next answer replaces it) and `tb_zapq` (payments and lessons not sent yet: a wrong record → quarantine `zapq`, the rest is sent). The export hides `cl[].bk.k` like the access token.

# CloudStorage refuses writes («хранилище переполнено», 20.12)

Case: a coach's client and her plans vanished after a restart. The coach's CloudStorage had refused every write since 17.12 (the export showed nothing newer than 16.12,
no `cl[].id` from step 2), so each start loaded the old cloud copy. Probable reason: Telegram keeps ≤1024 keys per user, and orphan chunk generations of `plans` / `cl`
(writes cut short, e.g. the app closed while saving) were never removed — the daily cleanup `os()` skipped them on purpose (`Us()` reads old `plans__` generations to find lost plans).
- `ns` keeps Telegram's error text of a failed `setItem` (`CsWE`, or `timeout`).
- `ss` repeats a refused write up to 5 times (≈1.5 min), since 24.12 only after `CqSf` has read the cloud: as before the write → repeated; another value → a change made a moment ago (not tried yet, or the other text was met within 5 s of it) is written and the other text goes to the quarantine; a change that waited for the network stops and `CqL` compares; no answer → counted as a refusal. It gives up after its retries → `zs(key)`: the key goes to `CsWF`, `localStorage.tb_csf` = time, at most every 10 min `os(1)`; the toast is `zs0()` (read failures call only `zs0`).
- `os(1)` (after a write that gave up, no daily mark) sends one report `cloud-save <error> keys <count rounded to 50>` to `/api/err` (owner: `/errors`), removes orphan generations of `plans` / `cl` too
  (also on the daily run when the store holds more than 600 keys), then writes every key of `CsWF` again. With more than 900 keys it also packs old reports / workouts beyond the newest 40 (`wi(1)`, normally beyond 250).
- «Пропали запланированні тренування клієнтів? … Знайти втрачені плани» in the client list also shows for 14 days after a failed save (`CsWB`), not only when no client has a plan.
- Test: `tools/e2e/specs/cloud-full.spec.js` (1030 orphan chunks, every write refused at ≥1024 keys: the new client is written after the cleanup and survives a restart, the report reaches `/api/err`).
- Phone copies of reports / workouts (`tb_pj`, `PjL`): a copy is restored only if the load check would keep it (`PjOk`: a report needs a client name `c`, as `DvR`), and the restore keeps the copy's time, so a copy that never reaches `o.reps` expires after 14 days instead of «Відновлено тренувань…» on every start (owner 20.12).
- First start of a version with `tb_gc2` unset (was `tb_gc1` until 21.12) runs the cleanup at once (`os(2)`, no daily mark; orphan chunks of `plans`/`cl` only above 600 keys) and reports `cloud-keys keys <N>` to `/api/err` once per phone, only from 800 keys (300 until 30.12; 21.12: a report on every phone used up the phone's daily error slot) — 20.12 the daily run had already been marked by the old version, so the coaches' stores were not cleaned until the next day.
- 21.12 (owner: saves stopped after sending plans): the share window `$e` waits for every running CloudStorage write (`xe`, ≤4 s, toast «Зберігаю…») — Telegram minimizes the mini app when it opens, and a cut chunked write left orphan chunks (test `share-after-save`).
- 21.12 (owner's phone: «cloud-keys keys 1050», the cleanup removed nothing): with many keys (`PC`) the cleanup also removes chunks of keys not read this session — base key missing → orphan; base present → its header `@@ch:N:gen` (read with `$s`) decides the live generation. The report adds the 5 biggest key groups (`plans~612 r_*102 …`, names only). Marker `tb_gc2` runs the first-start cleanup again.
- 21.12 (owner after #360: «keys 1000 plans~771»): the cleanup skipped all chunks of a key whose write was running (`xe[u]`) — a write that keeps failing on a full store kept every old chunk forever. Now with `PC` only the running write's own generation (`xe[u].r.g`) stays. Removal goes 20 keys a call, each answer awaited; the report is sent after it: `keys N rm <removed>/<chosen> now <count> <groups>`. Marker `tb_gc3`.
- 30.12 (owner: «cloud-save ? keys 450 rm 1/1», nothing had failed): `cloud-save` = only a write that gave up (`os(1)`), its reason is `no answer` when the cloud refused nothing but did not answer the reading before the write. The daily check is silent below 800 keys and says `cloud-keys` from there.

# Search for lost plans (`Us`, 24.12)

Runs once per phone (`tb_prec`), before the first cleanup (`PrR`: no answer → no cleanup in this start), and from «Знайти втрачені плани». Test `storage-recovery.spec.js`.
- The list of keys comes from `BrKeys` (12 s at most). An error, no answer or an empty list on a phone that has data → throws `cloud-read`, `tb_prec` is not set, the next start tries again; the button says «Не вдалося. Перевірте зв’язок.»
- Chunks are joined only while their numbers are neighbours; each run is read apart (`BrOb`): a plan is never glued over a missing chunk. A listed chunk that came empty → again on the next start, the third time (`tb_precn`) what is there is taken.
- While plans are not sent yet (`CqH("plans")`) the live generation of the cloud and the phone's own ones are skipped: a plan deleted here would come back from them.
- The export `DxC` uses the same list: without it «Не вдалося надіслати файл», never a file with a part of the data.
- Never call `se.getKeys` directly, use `BrKeys`: `null` = not known, it is not «no keys».

# Phone first («сначала на телефон», 22.12, code review item 4)

Every `nt.set` / `nt.del` is written on the phone before CloudStorage and stays there until the cloud confirms it. Block `Cq…` in `src/app/core/phone-first.js`, test `phone-first.spec.js`.
- Copy: `localStorage["tb_q_<Telegram id>_<key>"] = {at, h, n, v}` — `v` the value (`null` = deleted), `n` its hash (`PlH`), `h` hashes of what the cloud may still hold: the value before the first unfinished write (always the first element) + every value really handed to CloudStorage since (`CqSn`, called by `ss`; ≤60, `CqN`). One localStorage key per record; nothing extra goes to CloudStorage.
- Write: `CqS` (phone) → `CqW` (cloud: `ss` / pack `qe` / removal) → `CqC` clears the copy only after a confirmed answer.
- Read: `nt.get` → `CqO`: written in this session → the phone's value; copy from an earlier session → the phone wins while the cloud holds one of `h` (no time limit since 24.12) or a broken value (a chunk missing, `CqX`, ≤30 days); any other value = a newer write of another device → lists of `SyK` are joined (section «Two devices»), for other keys the cloud wins and the copy goes away.
  Key never read before the write (`h[0] = "?"`) → the phone wins for 30 days when the cloud is empty, 3 days otherwise. The rule is one function, `CqU`.
- Sending again: `CqL` — 0.5 s after the start, on `online`, when the app is shown, once a minute, after the cleanup `os(1)`. Keys no screen reads at start: `CqA`, 4 s after the load.
  Each time the cloud is read first (`CqRd`) and judged by the same rule: an app left open for hours does not overwrite another device. The lists of `SyK` are joined and memory follows (section «Two devices»); other keys keep the old way: memory is refreshed only by a restart.
- Packed old workouts / reports (`pk`, `pk_<g>`): `CqQ` remembers the pack keys a record still has to leave, the phone copy stays until they are confirmed too; `wi` does not pack unsent records. A pack is written only by `CqL` after `CqPk` took `pk` and the packs from the cloud (since 24.12 also the first time: `nt.set` / `nt.del` → `CqGo`); only the unsent records of this phone go on top, each compared by `CqU`. `wi` takes the map from the cloud first (`CqPm`). An answer clears the copy only if the key was not written again since (`CqV`).
- `plans` keeps its own mark (`tb_bk_pt` + `tb_bk_plans`, `PlW`/`PlB`); no time limit while the cloud is as before the write (3 days until 24.12), a broken cloud list ≤30 days, later both lists are joined; its hashes follow the same rule now (more than 20 unsent changes used to lose the first one).
- `tb_pj` (`PjS`/`PjL`) stays for a report / workout whose index `ridx` / `idx` was rewritten by another device.
- A deletion is confirmed only by an answer without an error and without `false` (24.12); after `false` the list of keys decides: the key is gone → confirmed, otherwise the deletion stays in the queue and is sent again (once a minute, after a restart).
- Never use `nt.raw` for a new read (it skips the phone copy) and never write with `ss` / `_a` directly. A failed write shows «Збережено на телефоні…» (`zs0(true)`); the old «Не вдалося зберегти дані» stays only when the phone copy could not be written.
- **An empty or a cut answer proves nothing** (24.12, `CqOk`): before anything is written or dropped, the list of keys must lack the empty key, or lack the missing chunks while the header is the same; otherwise the change waits for the next `CqL`. At a read `BrEm` does the same for packs, the plans and every list this phone has seen filled (`BrL`, `localStorage.tb_known`; no list of keys → the read fails like «no network»). A key with an unsent change does not wait for the list (`CqE`): the phone's value is shown, `CqL` asks the cloud before it writes.
- **An unsent copy never goes away by its age**, also the one of another Telegram account of this phone (`CqA` removes only unreadable ones). `CqLd` takes up copies no screen has read with every `CqL`, one bad key does not hold the others.
- When another device's value wins, an unsent workout / report and a value that could not be compared go to the quarantine (`CqLo`, field `unsent`, `d = {key, v}`), not away. Other keys: the newer value of the other device stays; what the losing text had and the winning one has not (records of a list, fields of an object; only data a person entered, not indexes, settings and `act`; a client's access token `sh` is taken out) goes to the quarantine too (`CqLdf`, the same field). The export masks `sh` in the quarantine as in `cl`.
- Two devices changed one packed workout: the change made here a moment ago wins (`CqF`, as with every other key) and the other text goes to the quarantine; a change that waited for the network yields to a newer one in the cloud.
- A record changed or deleted while `wi` packs it waits on the phone and goes into the pack through `CqL`. A pack that is in the cloud but not on the map (an older app version wrote its old map) is put back by `CqPm`.
- Test: `sync-loss.spec.js`.
- Limits: the app itself still needs CloudStorage to answer at start (reads are not served from the phone); localStorage is ≈5 MB.

# Two devices («два устройства», 24.12, owner's list of 7, item 1)

Until 24.12 a phone wrote its whole list from memory: what another device had added since this one opened went away without a trace, also without any conflict. Code: `src/app/core/merge.js` (`Sy…`), test `seven-24-12.spec.js`.
- Lists (`SyK`): `plans`, `cl`, `ex`, `idx`, `ridx`, `labs`, `clab`, `meas`, `cmeas`, `cwell`, `mwell`, `foods`. A new list a person fills in → add it to `SyK`, a record key in `SyL` and its variable in `SyMem`.
- **Before a write** `nt.set` → `CqGo` → `SyPre`: one short read of the key; a long value is compared by its header (each write has its own generation). Same → written at once. Different → `CqL` joins (`SyGo` → `SyM`) and writes the result. No answer → `ss` begins with the check (`SyNo`), never with a blind write.
- **Join**, record by record, against the start `b` = `{record key: hash}` of what the cloud held before the first unsent change (kept in `tb_q_…` and `tb_bk_pt` as field `b`; exercises: the names). Changed on one side → that one; deleted on one side and untouched on the other → deleted; deleted and changed → the changed one stays; changed on both → a change made a moment ago wins, one that waited for the network yields, the losing record goes to the quarantine. A copy without `b` (made by an older version) → the old rule (the cloud wins, the difference goes to the quarantine).
  Service fields, never a person's change (`SyU` / `SyD`): `got`; client `sh`, `shl`, `sno`, `at`, and with online booking `bk` and `pay.left / tot / until / z` (`SyZp`: each device takes them from the server by itself). A payment (`pay.hist`) stays a change.
- **Two writes at the same moment** (CloudStorage has no «write only if unchanged»): after a confirmed write `SyWr` keeps for a minute the start it was made from and what it wrote (`SyP`); the cloud is looked at again 4 and 15 s later (`SyVf`), and what the other device's write went over is joined back (`SyRf` → `SyGo`). Own texts of the last minute are remembered (`SyHi`): the other device may write one of them back with its list, that is not its change. A record of ours not touched since our write yields to the other device's later text. Within that minute a record added or changed here and at once deleted on the other device may come back: better than losing one.
- **The start moves only together with memory.** A key read once more (the export, a screen) keeps `SyTx`, `CqB`, `Ce` / `Ie` (`CqO`, `nt.raw`); the difference comes into memory through `CqL`. Otherwise the next write would take the other device's records for deleted ones.
- **Exercises** are referred to by NUMBER: the cloud's numbers stay, exercises added here go after them and this phone's own plans / workouts / generator drafts (`o.gen`, `tb_gen`, `tb_genp`: `SyFg`) get the new numbers (`SyE`, `SyF`). A new place that stores an exercise number → `SyFw` / `SyF`.
  Last check (`SyNw` / `SyNf`, after every `CqL`): within a minute after this phone had to move numbers, a plan changed here whose exercise is not the one the person chose, while its number is one this phone wrote there earlier, gets the right number back; any other number is the other person's choice. «Rename everywhere» clears it (`SyNr`). Limit: in that minute the other device's choice of exactly such a number is taken for the old one.
  The numbers of another device's plan or workout are the cloud's and are never moved: plans and `idx` are not taken while `ex` waits, a record with a number this phone does not know is marked in `SyTh`. At start `PlB` / `SyPx` move the numbers in this phone's plans. A sheet that points to a place in a list (`o._fsrc` = place in `o.foods`) is moved in `SyMem`. Exercises pushed into `o.ex` without `He()` stay after the cloud's ones. The list only grows: a shorter one in the cloud was written over ours.
- A change of only service fields (`got`; for clients also `at`, `sno`, `sh`, `shl`) does not bring back a record deleted on the other device (`SyU`).
- **Memory** (`SyMem`): objects stay the same (`SyJ`), a running send holds them. `SyRf` takes over lists changed by another device with every `CqL` (app shown, network back, once a minute): one read of the headers. The screen is redrawn when nobody is typing.
- **Removal** of a key goes only through `RmK` (item 2): one at a time, the next write of the key waits for its answer (≤12 s); an answer after that → the record is sent again. Never call `se.removeItem` for a whole key directly.
- The export (item 5): unsent plans go into the file as the person sees them, `unsent` = keys not in the cloud yet, `plans_cloud` = another device's newer list when there is one.
- Limits: food diary days, menus, settings and the active workout are still «the last write wins»; two writes in the same second are joined only by the phone whose write was overwritten, so it has to stay open for the next 4–15 s; an older app version on the other device still overwrites.

# A chunk is missing («часть данных не пришла», 24.12)

A value longer than 2 000 characters is a header `@@ch:N:gen` + N chunks. Until 24.12 a chunk that did not come became an empty string: the cut list was shown and the next save wrote it over the whole one. Code: `src/app/core/broken.js` (`Br…`, `Cp…`), called from `nt.raw` / `nt.get`; test `broken-chunks.spec.js`.
- **Still in the cloud** (`getKeys` lists the chunk; a list without the key itself, an empty list or no answer proves nothing) → read again 4 times, then the read throws `cloud-read` like «no network»: the start shows «Повторити», a tab does not load, nothing is written. After 24 h of the same (`tb_cpw_<uid>_<key>`) the chunk counts as lost, or the app would never open. The same for an EMPTY answer about a list this phone knows (`BrEm`).
- **Really gone** → the phone copy `localStorage["tb_cp_<Telegram id>_<key>"] = "<day>|<gen>|<value>"` if its generation is the one of the header: exactly the lost value. Copies are made after a whole read and after a confirmed chunked write; not for `w_`/`r_`/packs/menu days/`plans`/`quar` (`BrNo`). They go first when the phone has no room (`CpX`); another account's copies go after 30 days.
- **No such copy** → the raw text goes to the quarantine (`<key>.hole`), then `BrSv`: whole records of each run of chunks (never a record glued from two halves) + records of an older copy. Lists: `labs`, `cl`, `foods`, `meas`, `idx`, `ridx` (+ every `w_`/`r_` key of the cloud); other keys: the older copy or, without one, the raw text as before.
  `ex`: workouts keep exercise NUMBERS, so only the start of the list or an older copy is used and `BrEx` names the missing numbers «Вправа N» (can be renamed) and only it writes the list, at the end of a successful start. Packs `pk_<g>`: whole records (`BrPk`), the map `pk` is built again from the packs (`BrMap`). `plans` keeps its own way (`tb_bk_plans`).
- The person sees one toast: all restored / restored what could be found.
- Never write a list after a failed read: a `catch` that gives `[]` or `{}` is data loss (`WLg`, `MWg`, the trash `Mi` fixed 24.12).
- `tb_bk_<key>` (`plans`, `labs`, `cl`) has an owner since 24.12: `tb_bk_own` = `{key: Telegram id}`; write with `BkS`, read with `BkG`. A backup without an owner is mixed in only when it shares a record with what is left in the cloud.
- Data that must not be lost is written to localStorage with `LsW`: when there is no room, the copies `tb_cp_` go first.
- The trash that could not be read is not replaced: the deleted workout waits in `tb_trp_<uid>`.
- A likely source of lost chunks, fixed 24.12: the cleanup `os()` removed chunks of a generation this phone did not know — written by the person's other phone. Now the header in the cloud decides, and generations younger than an hour are left alone, also when the store is full or after a refused write (24.12, second part): only the phone's own young generations (`localStorage.tb_mg`, the last 60) go then. A write that lasted longer than 30 min (the phone slept) starts a new generation.
- Limit: the first start of this version has no `tb_cp_` copies yet.

# Two accounts on one phone (24.12)

Telegram accounts may share one localStorage. `src/app/core/account.js` (`AcRun`) runs before every other script of the app: `tb_acc` = the Telegram id the `tb_…` keys belong to. Another id opens the app → the keys of the previous one are renamed to `acc_<id>_tb_…`, his own come back. Nothing is deleted, nothing is sent.
- A new `tb_…` key needs nothing: it is personal by default. A key of the device (language, theme, splash) → `AcD`; a key with the id in its name (`tb_q_<id>_…`, `tb_cp_<id>_…`) → `AcU`.
- The first start of this version: the owner is known when `tb_pj`, `tb_bk_pt` or the unsent queue name exactly one id; not known → the keys stay, but a backup without an owner is not mixed into the cloud (`BkR`) and the trash without an owner is not shown.
- `BkG` / `BkS` / `BkR` for every backup `tb_bk_…`; never read `localStorage.tb_bk_…` directly.
- All or nothing: no room to put the records aside (after the copies `tb_cp_` were dropped) → everything returns to its place and this page works with its own `acc_<id>_tb_…` keys directly (`AcOwn` redirects `tb_…` in `Storage.prototype`).
- A backup with an unknown owner that is about to be replaced is kept as `acc_0_tb_bk_<key>` (nobody sees it; for a manual recovery).
- The app left open while the other account opened it: `AcOwn` at once (`storage`, `pagehide`, `visibilitychange`), so nothing is written under the other one's keys, and a reload when it is shown again. Limits: `acc_…` keys are never cleaned; on the first start everything goes to the account that used the old version last.
- No Telegram id (a browser) → nothing is moved. Test: `tools/e2e/specs/two-accounts.spec.js`.
