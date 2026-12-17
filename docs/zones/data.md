# Data check on load («Проверка данных при загрузке», rebuild step 1, owner 17.12)

Why: a phone error 17.12 (`TypeError: undefined is not an object (evaluating 't.split')` in the date parser `z`, «Історія» → `pedit`): a saved plan without `date`.
Any broken record of any list could stop the start or a screen. Now every list is checked before the first render, broken records are repaired when
the repair is unambiguous, otherwise moved to the quarantine. Correct records are never changed (rule 1 of `CLAUDE.md`).

Code: the block «Data check on load» in `index.html` (search `DvPl`), right after the write journal `PjL`. All names start with `Dv`.

## Rules (for every department)
- **Repair only when there is one right answer** (a number stored as a string, a date with a time, a missing id that is the storage key). Anything else → quarantine.
- **Never delete silently.** A record that cannot be repaired is MOVED to the quarantine `tb_quar` (phone `localStorage.tb_quar` + CloudStorage key `quar`,
  30 days, ≤300 entries, `{k: entity, w: wrong field, at, h: hash, d: the record as it was}`). Same record twice = one entry (hash). The quarantine is part of
  «Вивантажити мої дані» (`DxC` reads every key). Settings show «Відкладено записів: N» under the export row (`DvRow`, only when N > 0).
- **Correct records are not touched**, not even re-saved. A list is re-saved only when something in it was repaired or moved.
- **Report without personal data:** counters `entity.field.action=N` (`fix` / `quar` / `dup`) go to the phone error report (`ErR` → `/api/err`) as
  «data-fix …» 4 s after the last change (≤3 messages). No names, ids, dates or values.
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
| measurements | `meas` (`yt`), `cmeas` (`rt`) | `DvMs`, `DvCm` | when first read (`Os`, `Gn`) | — |
| labs | `labs` (`LB`), `clab` (`CLB`) | `DvLb`, `DvCLb` | inside `LbL`/`CLbL` after a successful read (then saved by their own rule) | — |
| generator | `localStorage.tb_gen`, `tb_genp` | `DvGen` | start of `mp()` | — |

## Shapes («правильная запись»)
Types: `D` = date string `YYYY-MM-DD` (`z` also reads `YYYY-M-D`), `ms` = time in milliseconds, `?` = optional.

**Plan** `o.plans[]`: `{id: string, date: D, name: string, items: [{x: int ≥ 0 (index in o.ex), s: [[w, r, t?, …]], ss?, c?, …}], who?: string (client; own plan = none), from?, gen?, gd?, done?: id of the workout / report, sent?, chg?, rcv?, cpid?, rv?, wsid?, rh?, …}`
- repair: id number → string; no id → new id; date with time / in ms → its day; no date + `done` → day of that workout (history) or report; `x`/set values as numeric strings → numbers;
  `name` missing → `""`; `who` number → string; item that is not an object or has no `x` → item to the quarantine; set row that is not a list → row to the quarantine.
- quarantine: not an object; no usable date (17.12 bug); `items` missing / not a list; exact copy of another plan with the same id. Different plans with one id are only reported (`plans.id.dup`).
- not checked on purpose: `x` past the end of `o.ex` (only when the exercise list itself is lost — never quarantine a whole calendar for that).

**Workout** `w_<id>`: `{id: string = key, s: ms > 0, e?: ms, sets?: [[x, w, r, t (0 working / 1 warm-up / 2 ramp-up), sec]], pname?, plan?, ss?, sw?, rj?, p0?, from?, cpid?, bw?, met?, short?, …}`
- repair: no id → key; `s` as a numeric or ISO string → ms; numeric strings in set rows → numbers; a set row that is not a list → quarantine.
- quarantine (key deleted, `idx` re-saved): not an object; no start time; `sets` not a list. Broken JSON → a copy to the quarantine, the key stays (a half-read chunk must not be deleted).

**Report** `r_<id>`: `{id: string = key, at: ms, c: client name, d: D, pid: plan id or "", n?: plan name, m?: minutes, e: [[exercise name, done [[w, r, sec?]], plan? [[w, r]], …]], a?, j?, un?, bw?, by?, …}`
- repair: no id → key; no / bad `d` → day of `at`; no `at` → noon of `d`; exercise name as a number → string; a row that is not a list / has no name → quarantine.
- quarantine (key deleted, `ridx` re-saved): not an object; `e` not a list; no client name; neither `d` nor `at`. A report without a plan (`pid: ""`) is correct.

**Client** `cl[]`: `{n: non-empty string, at?: ms, c?, un?, sh?: access token, man?, pay?, …}`. Repair: `n` number → string. Quarantine: not an object, empty name. Same name twice → only reported (`cl.n.dup`).

**Active workout** `act`: `{id, s: ms, order: [x], sets: [[x, w, r, t, sec]], plan?: [{x, s}], who?, from?, cpid?, wpid?, short?, _sv, …}`.
Repair: `sets` missing → `[]`; `order` missing → exercises of the sets, then of the plan; bad set rows / plan items → quarantine; `plan` not a list → field to the quarantine; no id → new.
Quarantine (no active workout, `tb_actm` cleared): not an object, `sets` of another type.

**Menu** `mpm_<id>` `{id, name, t, who?, from?}` + 7 days `mpd_<id>_<0..6>` = `[{n: meal name, i: [[product, grams, …]]}]`; eaten `eat_<D>` = list; own foods `foods` = list.
Repair: meal without `i` → `[]`. Quarantine: a day that is not a list (day becomes empty), a meal that is not an object, a product row that is not a list, today's eaten list / `foods` that are not lists.

**Measurements** `meas` = `[[D, …values]]` (index `aa(name)`, 8 = body weight); `cmeas` = `{client: rows}`. Repair: numeric strings → numbers. Quarantine: a row without a date, a client value that is not a list, a store that is not a list / object.

**Lab study** `labs[]` / `clab[client][]`: `{id, d: string, lab?, it: [[name, key, value, unit, lo, hi, flag?]]}` (details `labs.md`). Quarantine: not an object, no `d`, `it` not a list; a row that is not a list.

**Generator profile** `tb_gen` (own) / `tb_genp` (`{key: profile}`): objects; `wd` (training weekdays) must be a list, otherwise the field goes to the quarantine and the defaults fill it.
A profile that is not an object → quarantine.

## Tests
- `tools/e2e/fixtures/dirty-data.json` — 43 broken and correct records (list `cases`: what each is, keep / fix / quar), loaded by `tools/e2e/dirty.js`.
- `tools/e2e/specs/dirty-data.spec.js` — the app opens with them (uk/ru/en, own and coach), every tab and `pedit` of every plan with 0 page errors, each record repaired /
  quarantined / untouched as listed, nothing twice after a restart, the quarantine returns from CloudStorage, «Відкладено записів: N», the export carries it, «data-fix» counters
  without personal data; clean data: nothing changes, no quarantine, no report; active workout without `order`; `z(undefined)`.
- `tools/e2e/audit.sh uk dirty` — the button audit on top of the dirty data (CI matrix runs it on every PR).
