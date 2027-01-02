# Zone «Харчування» (department `nutrition`)

Shared nodes and the conflict check: `CLAUDE.md`. Past bugs: `.claude/agents/nutrition.md`. Full bug history: PROJECT.md (api).

## Карта кода
- Экран: `FN`/`FNW()`/`Au`, шапка `FHd`/`FHQ`, неделя `FWk`, карточка дня `FBx`/`Fh`, приёмы лентой (`.tlm`, точка ленты `.tld` — пустой `<span>`, ПОСЛЕДНИЙ ребёнок статьи, без нажатия с 13.12; `.mcol`), `.fadr` («+ Поза меню» `fadd 99`, «+ Прийом» `mpaddmeal`), календарь `MCal`/`mcd`, плитки `GFT`, справка `ci.food`.
- Расчёт: `Sc` (Миффлин + шаги + силовые MET + кардио, TDEE ≤ 2,4 × BMR) → `sd` → `Mz(t, ккал)`; `Ih`, `mpauto`. Коэффициенты не дублировать.
- Продукты `pe` (только дописывать в конец — индексы стабильны), блюда `Qo` (название ≤30, рецепт ≤160 на язык), лимиты порций `CAPF`, исключения `ed`, ЖКТ `nd` (`FVd` — киви при запорах), `cgi`, `Ol()`, подсказки `qh()`.
- Свой продукт `pd()`/`mycsave`/`mck`/`fk`, исправление названий `zo()`/`Cu()`, проверка Б+Ж+В `uc`, фото этикетки `rd("f")`/`rd("my")`, `bclbl`/`LbP`/`LbI` → `/api/foods/label`, `bclq`/`Sd.lblinfo`, `#fhint`.
- Меню клиента у тренера, «Надіслати меню тренеру», приём меню `Ku`/`Uu`.
- Меню тренера клиенту: `mpsend` (`sid`, `IbS`), приём сам `Gu`/`IbG` → `MnAuto` (`MnFix`, `MnFxF`, `MNA`/`mpa`), превью `Nu` (своя ссылка `MnOwn`/`own`), уведомления `NtCM` (`t:"m"`/`"mg"`), «Меню доставлено» `MnGot`.

## Screen «Харчування» (owner 03.12 + layout B «Тиждень зверху» 04.12, mockups `screens/kharchuvannia-makety/`)
- Own screen (`FNW()`: tab food, `o.msel==="me"`, not «Скласти меню»): no logo (`body.fnew` hides `.brandbar`), header `FHd(title)` (day title «Четвер · сьогодні» or «Харчування») + «Підказки» pill (`FHQ()`, inside `.fhd`).
- Under the header the week strip `FWk(e)` (7 chips `.fwd`: weekday, date, eaten kcal or dim planned kcal, colour `Su` = calendar legend, tap `mcd`), then day card `FBx(label, eaten, norm, right, warn)` (from `Fh`): «З’їдено» / kcal / «/ norm ккал»,
  «✓ u / h», kcal bar + Б/Ж/В (under 90 % accent, ±10 % good, over 110 % red; menu-vs-norm warning only when off > 10 %); future days without tracking: «Меню на день» with plan totals.
  «З’їдено» = the menu of the shown day (today / past) with that day's edits (`fx_`), section «Меню дня = з’їдено» below; «2 / 2» = meals with products / meals of the day.
- Row `.fadr`: «+ Поза меню» (`fadd 99`, days with tracking) and «+ Прийом» (`mpaddmeal`); no big «+ Прийом їжі» / bottom off-menu button on this screen.
- Meals = timeline (`.stack.tls`, `.tlm`): circle `.tld` = one-tap eaten (`mpeat f:1`), LAST child of the article (drag compaction `.dgfoc .dgbox>.dgit>*:not(:first-child)` keeps only `.meal-h`).
  Chevron `.mcol` stays; `.meal-h` and `.msrow` are `mcol` too with `onclick=""` (iOS). Kcal right of the title, products wrap fully; product kcal plain accent text (owner 04.12); row `li.fedit` is the tap target; footer `.tlf`: Б·Ж·В, «лише цей день», grip ⠿ (`.dgh`).
  Expanded meals keep list, ✓/✕, «+ Продукт», «⇄ Замінити прийом». КБЖВ as a right-hand column was reverted by the owner 04.12 («Верни предыдущий дизайн кбжв») — don't bring it back.
- Order (`Au`, `FN`): header → week/day card → meals → copy/clear → «Продукти на день» → note → `.fbot`: demo strip `cs()`, calendar (`MCal`, `CAL`; `.fmc.fmw` hides the week grid while collapsed: month header, «Показати весь місяць», legend stay),
  tiles «Розрахувати КБЖВ» / «Скласти меню» (`GFT`, no `qbg`) → water → «Надіслати меню тренеру». `mcd` scrolls to top. Client menus (coach) keep the old order and the logo.
- Help `ci.food` (uk/ru/en) describes week, «menu of today and past days = eaten, nothing to mark» (13.12, was: circle), tap-to-collapse; not opened by itself on the first visit (`Pd`: no `o._ah` for food); the pill opens it when hints are on (`help`).
- Old layout (03.12): «З’їдено сьогодні» (`Fh`) had «+ Додати з’їдене поза меню» at its bottom (`.eatbox .fxadd`). Collapsed meal: `.msrow` product list (the «✓ З’їдено» `.mqe` removed 13.12); `-webkit-line-clamp:2` (one-line ellipsis cut on iPhone); the small `.mchk` is gone.

## Fat-loss pace (`tb_food.pace`, owner 01.01.2027)
Optional field 10 | 15 | 20 = % below the expenditure, picked in the first-entry chat or in «Розрахувати КБЖВ» (below); `PcV(t, Sc)` (only goal `loss`, only the own calculation `_who == null`) → 6th argument of `sd`: `max(BMR, TDEE × (1 − pace))`. **No field → the old formula to the kilocalorie** (everyone before 01.01.2027, coaches, clients; numbers of 37cca4c in `tools/e2e/data/food-no-pace.json`).
`od(…, {pc, kg})` and the «дефіцит 15–20 %» texts then show the picked pace; kg a week = the real deficit × 7 / 7700 (`PcK`), the same number as in the chat. `Ue` keeps the field, `gmake` keeps it when it resets `tb_food`, a result from the site calculator (`NK`) drops it.
**Switch under «Схуднення»** (02.01, `#cpace`, `PcB`, action `cpace`): «Million підбере сам» (no field, the old formula; pressed for everyone who picked nothing) / 10 / 15 / 20 %, each with its kcal (`Ih`, `.cpk`). Text of «Million підбере сам» approved by the owner 02.01; its percent is the real deficit of the number (also when it stopped at the basal rate), without enough data the last sentence and the kcal are absent. The own calculation everywhere (`_who == null`), also in the section «Для тренера», where «Розрахувати КБЖВ» opens the coach’s own menu; other goals and client calculations do not show it. A tap saves the pace in `tb_food` and counts at once (`CalR()`, the same code as «Розрахувати» = `CalR(1)`, without the scroll); the daily target changes only with «Зберегти». Without steps / age / height / weight only the pick is kept.
- Not available = the norm after rounding to 10 kcal is below the BMR (`PcA`, shared with the chat); only 20 % can get there (expenditure ≥ 1.2 × BMR). A saved 20 % then works as the nearest lower one: text `PcW` under the buttons and in the result. The field is not rewritten: when the data allow it again, 20 % is back.
- BMI < 18.5 or under 18 (`PcNo`, shared with the chat): no buttons, a saved pace is not used, the old formula works, the goal «Схуднення» stays. Text `PcNg` «Темп не пропоную: … Краще оберіть «Підтримка» або «Набір»…» here and in the result (also without a saved pace); the chat keeps its own text `PcNt`.
- With such data the result has no «Безпечний темп: … кг на тиждень» for the goal «Схуднення» (own calculation).
- **An old result does not stay** (02.01, own calculation only): goal, pace, sex, age, height, weight, steps, strength, intensity or cardio changed → `CalX` removes the text and the warning; the numbers the calculation had put into the target fields give back the previous ones unless edited by hand (`o._cf`). Signature `CalK` in `o._calc.rk`. Food exclusions and digestion marks do not count. A client calculation works as before.
- Typing and the step buttons refresh only `#cpace` (`PcU`), never the whole sheet. Percent in the texts = `PcPr` (the real deficit if the norm did not come down to the pace). Test `tools/e2e/specs/food-pace.spec.js`; numbers of main without a pace: `tools/e2e/data/food-main.json` (280 sets).
`PcR` = the one rounding of kg a week for `od` and the chat.
`tb_food.gk: "recomp"` (only with goal `keep`, written by the chat): «Підтримка» is «Рекомпозиція» in the generator, so `gmake` keeps the food goal `keep` while the program goal stays `recomp`; another program goal or another food goal → `gk` goes, as before. `NK` drops it.
The chat writes sex, age, height, weight, steps, goal, pace, `int` = `hl()` and `tr` = STRENGTH workouts a week (not + cardio days as the first opening of the calculator does) and the target `o.mp.me.t` (`ObNorm`); the menu is not touched, a coach's menu (`from`) keeps its target.

## New weight → new target (owner 02.01.2027, `src/app/nutrition/weight-hint.js`, names `Cw…`)
Card `.cwc` (`CwB`) on the home screen «Я» (after the coach notices, before «Ваш старт») and in own «Харчування» (also in the section «Для тренера», only the own menu). Never during a workout, in a client's menu, in the demo or without the tariff that opens the calculator.
- **The weight is kept with the target:** `o.mp.me.cw` in `mpm_me` (synced): `w`, `t` = the target it belongs to, `i` = the inputs of the calculation, `at`. Written by the chat (`ObNorm`) and by every save of the target from the sheet (`CwSv`: «Зберегти», «Скласти меню», empty menu). Saved numbers = the result of «Розрахувати» → counted; the same as before → kept; anything else → `{m: 1}`, the person's own target, no offer. `t` ≠ the target (an old app version changed it) = the same.
- **Shown when** the weight (`o.bw`, limits of `PrV`) is ≥ 2 kg away from `cw.w` (and from `cw.s` after «Залишити») AND the kcal of `Ih(i + the new weight)` differ from the target. `i` keeps the saved goal and pace; age, height and sex corrected later in the profile are taken. Every weight field of the app writes `o.bw` (measurements, «Ваша вага», calculator, generator, chat); a new one must do it too.
- «Оновити» (`cwup`) = target + `cw`, nothing else: the menu is not rescaled, days that passed and `eatt_` stay. «Залишити» (`cwno`) = `cw.s`.
- Title «Ви вже на N кг легші» only for a lower weight; higher weight, goal «Набір», BMI < 18.5 or under 18 with ANY goal (`no`) → «Вага: A → B кг». With «Схуднення» / «Сушка» and BMI < 18.5 or under 18 the card offers «Підтримка» (the food goal of this phone becomes `keep`).
- **Targets saved before 02.01** (`CwOld`, on start): today's weight is remembered silently. Counted or typed is told by the numbers: counted = kcal AND Б/Ж/В are what `Ih` gives for the data of this phone at one and the same weight (typed kcal + «Розкласти калорії на БЖВ» = typed by hand); otherwise `{m: 1}`. No data on this phone → only `w` and `t`, another phone adds `i`.
- **Another device:** `CwRd` (Million shown again, once a minute) reads `cfg` (weight) and `mpm_me` (target, `cw`). A different coach's menu there → no card until the next start.
- Digestion marks are never written to the cloud: `gx: 1` = counted with them, the offer is made only on a phone that has the mark.
- Deleted weight measurement → the weight before it, only while it is the last weight written on this phone (`tb_bwp`, ended by `CwPx` at every other write) and there is no newer measurement; otherwise the weight is not touched (`CwDl`).
- A coach's menu (`from`) has no `cw`; `tb_mpprev_*` keeps it for «Повернути». It is not sent to the coach. Test `tools/e2e/specs/food-weight-hint.spec.js`.

## Recipe line only while the meal is that dish (owner 11.12, «Продукты которые вписываются пользователем должны отображаться»)
Generated meal keeps the recipe in `m.r` (🍳 `.mhow`); a recipe sentence shows once a day (`RH`). `MrOk(m)`: dish found by recipe text in `Qo`; line shown only when ≥ half of the meal products (or dish products, fewer of the two) belong to the dish (names ru/uk/en from `pe`).
Recipe not in `Qo` shows as before. Stored menus unchanged.

## Food exclusions and digestive problems (evidence, owner 27.11)
`ed` (dairy, gluten, eggs, fish, red, pork, nuts, sweet, legume) and `nd` (gastr, ibs, panc, const) list indices of `pe` — keep them complete when products are added (`Ol()` drives the generator, swap and «my foods»).
gastr = ACG 2022 reflux triggers + alcohol; ibs = low-FODMAP (Monash); panc = very fatty + alcohol; const = no exclusions, `FVd` adds 2 kiwi a day (Gearry 2023) and trims a carb. Any chip except const sets 5 meals (`cgi`).
Products `pe` (352) only appended; dishes `Qo` (148) — name ≤30, recipe ≤160 per language, items `[pe index, grams or "pieces", role p/c/f/v]`. `CAPF(n)` caps (grains 300 g, yogurt/kefir 300 g, fruit 250 g). Hints with sources in `qh()`; details in «Здоровье-доказательная-база».

## Product from a label photo (owner 03.12)
«Додати продукт» (`rd("f")`) and «Мої продукти для меню» (`rd("my")`): one row «Фото етикетки з КБЖВ» (`bclbl` → `#bclf_<ctx>`, `data-lb`). Since 17.12 (owner «иконка в стиле темы, заметнее») it is a big accent card `.lbph .bclb`: icon `.lbic` (SVG viewfinder + label lines, `--accent-b`/`--on-accent`, no emoji), text `.lbtx`, chevron `.lbar`, a slow light sweep (`lbsh`, off with reduced motion); «?» `.lbq` on the right. Row class `.lbph` (was `.lbrow`, which the labs list `.lbrow{display:grid…}` also styled — the row got a stray grid and bottom line). `LbP` → `LbI` (JPEG ≤1600 px, <1.1 MB) → `POST /api/foods/label {img, l}` (Workers AI `AI`, not stored, 30 a day) → `{ok, n, v:[k,p,f,c], chk}` per 100 g.
«f»: name (label, typed, «Продукт»), fields opened and filled (`vs`, `ao(!0)`), `#fhint` «Звірте КБЖВ з етикеткою…» (+ ⚠️ when kcal ≠ 4P+9F+4C); usual save (own + shared catalog). «my»: «Свій продукт» (`pd`) filled. Errors `read` / 429 / network → message + manual. Only in Telegram (`ht`).
«?» (`bclq` → `#lbh_<ctx>`) shows `Sd.lblinfo` (+ «КБЖВ підставляться автоматично…»); `#fhint` empty by default (`:empty`). No auto hint under the button (owner: «Додати» stays above the keyboard).
Barcode removed completely (owner 03.12): no scanner, no «Ввести код», no `tb_bc` (cleared on load), no Open Food Facts; server keeps `/api/foods/bc` and `bc` of `/api/foods/add` for old apps (app sends `bc:""`).
Check «Білків, жирів і вуглеводів разом більше 100 г» (`uc`): 100.5–105 g warns only when kcal differs from 4P+9F+4C by > max(25, 10 %); above 105 always. Server `cleanFood` / `readLabel` accept up to 105 g.

## One main button above the Million keyboard (owner 11.12)
`data-kbmain` mechanism: `workout.md` («Main button above the keyboard»). Used: product sheet `dc` (`fsave`: «Додати в меню» / «Додати» / «Зберегти»), «Свій продукт» `pd` (`mycsave`, «Додати»), client menu `Bu` (`mpcreatec`).
Pieces ≤1000 (was capped at 30 by `Ko`); > 5000 g at a time refused: «Не більше 5000 г продукту за раз.». Test `tools/e2e/specs/food-keyboard.spec.js`.

## Written-in products are eaten at once (owner 12.12; since 13.12 the whole menu of the day counts — see «Меню дня = з’їдено», the circle parts below are history)
A product the user adds himself with «+ Продукт» in a meal of the own menu (`fsave`, new item) is stamped with the date of the shown day: item `[8]` = «YYYY-MM-DD»
(`FAd(e)`: own menu `id==="me"` only, never a client menu; selected day = `o.fcal.sel` of this weekday, else this week's date of `o.mday`; `FAm` pads `[6]`,`[7]` with 0).
- Counted as eaten on that date without the circle (`FAk(item, d)`: stamp === d and d ≤ today); menu products (generated, from the coach, older items without a stamp) still need the circle.
  Sums: `FEl(E, d, X)` = eaten meals + stamped products of not-eaten meals + «Поза меню» (`fx.x`, always eaten) → `Fh` (card) and `FXt` (stored `eatt_<d>` = week strip `FWk`, calendar, home tile, `MetaC`, `TipL`, coach snapshot `zc`).
- A meal of stamped products only counts as eaten (`FAo`, counter `FEn` = eaten list + such meals; circle shown ticked, `FEo`). Its circle unticks to the «not eaten» list `eatn_` (counter −1, products stay eaten); ✕ / tick again work as before.
- Unticking any meal keeps stamped products eaten; deleting a product removes it (`Tn` → `FAu` recomputes today's `eatt_` when today's menu holds stamped products or held them, `o._fah`).
- Future day of the current week: stamped with its date → not eaten until that date; on start `Mu` recomputes `eatt_` of the last 7 days that hold stamped products (the day came).
  The stamp stays in the weekly template: the same weekday next week has another date, so there the product is a menu product (needs the circle). «Копіювати день» copies the stamp → not eaten on other days.
- Editing a product keeps its stamp (a menu product stays a menu product); «⇄ Замінити прийом» drops stamps with the old products. A stamped product of a not-eaten meal shows a small accent ✓ before its kcal (`.fae`).
- Old data unchanged: products written in before 12.12 have no stamp, so past days and their stored totals stay the same (rule 1); nothing is recomputed for days without stamps.
- Client menu at the coach: no stamps (`FAd` null), no «З’їдено» (`Fh` only `who==null`); a received menu `mc()` keeps item fields 0–7 only, so stamps never travel.
Test: `tools/e2e/specs/food-own-products.spec.js` («written-in products …»).

## Меню дня = з’їдено (owner 13.12, «Убрать отметку съедено/не съедено»)
- No marks in own «Харчування»: the circle `.tld` is a plain timeline dot, «✓ З’їдено» / ✕ (`mpeat`, `.eatseg`, `.mqe`), product ✓ `.fae`, classes `.meal.eaten/.uneaten`, onboarding step `eat` and `bh()` (coach event `k:"f"` «ate all meals») are removed. Don't bring back.
- Today and past days: the menu of the day (`FXm` with `fx_<d>`) is what was eaten — `FEl`/`FEn`/`FXt` → `eatt_<d>` (`v:2` = counted by the new rule) → week strip, calendar, home tile, `MetaC`, `TipL`, coach snapshot `zc`. Future days are a plan (no `eatt_`) until the day comes.
- Every edit of a today/past day changes only that date (`FXon` = `MDt()`: «+ Продукт», edit, ×, «⇄ Замінити прийом» → `fx_<d>`); future days of this week edit the weekly template.
- Rule 1 (`FLg(d)`): a past day before the update date `tb_eat2` (set on the first start of this version with a filled menu; moves to today while there is no menu) that has old marks (`eat_`/`eatn_` non-empty or stored `eatt_.n>0`) keeps the old rule (marked meals + written-in products) → its total stays the same.
  A past day without marks and without `eatt_.v` is counted by the new rule once on start (`Mu`, last 7 days) from the current template + `fx_` of that day (the template may differ from what it was then). Older days keep their stored `eatt_`. `eat_/eatn_` are never deleted.
- Coach side: a client on an old version still sends marks-based totals; texts say «Рахується за меню клієнта на день з його правками». Test `tools/e2e/specs/food-menu-eaten.spec.js`.

## Coach menu arrives by itself and replaces the own menu (owner 12.12, «План тренера заменяет все свои планы: тренировок и питание»)
- Coach: `mpsend` → `/api/mplan/put` (menu keeps `sid` = server id) → `IbS(who, "m"+id)` (inbox, api 13.12); `to:1` → sheet «Меню надіслано — з’явиться в клієнта…» + «Надіслати також посилання» (`ibshare`); else (old server answers 400, no inbox, no client match) the share dialog as before, no error.
  «Меню доставлено: <ім’я>» (`t:"mg"`, key `mg:<sid>`) from `/api/mplan/got` (`MnGot`, called by `PGt`; `got` comes from the inbox ack), only for menus sent after `tb_ntf0`; tap → client card.
- Client: link `m<id>` (`Gu`) and inbox (`IbG` asks `/api/inbox/get {m:1}`, `it.plan` = menu, else `/api/mplan/get`) → `MnAuto`: no sheet, no «Зробити моїм планом харчування» (`mpacc` removed). `Nu` = preview only, for the coach's own link (`own` or `MnOwn`: his client menu with that `sid`).
  Notice `t:"m"` (key `m:<id>`, `NTF`, stays until «Закрити»): «Нове меню від тренера: <ім’я>.» / «Натисніть, щоб відкрити. Приймати нічого не потрібно.» + «<назва>» + «Замінено ваше меню «…»» only when the client's own menu (no `from`) was replaced; tap → own «Харчування» today.
- Same menu again (link reopened, inbox repeat): accepted ids `MNA` (CloudStorage `mpa`, ≤60) → nothing replaced, client edits stay; a link already in `seen` counts as accepted too (menus taken with «Зробити моїм» in app versions before 13.12 have no `mpa`; QA 13.12: their edits were overwritten); an emptied/deleted own menu gets it again. New send = new id = replaces.
- Several menus in the inbox at once (client did not open Million between two sends): `IbG` applies only the newest (`at`, then the later entry), the older ones are acked and go to `MNA` + `seen` (their link later changes nothing) → one card.
  A new menu closes the older «Нове меню» cards (`x`), so only the newest stays.
- Replacement keeps facts (`MnFix`, last 7 days): past days without old marks (`!FLg`, 13.12): their total is stored first (`FXt`) and the whole old menu of the day goes to `fx_<d>.m[i]` (empty meals → `[]`), so the past day keeps what was eaten; legacy days (old marks): eaten meals → `fx_<d>.m[i]` = the eaten products (or `fx.x` when the coach day has fewer meals), written-in products `[8]` of not-eaten meals → `fx.x` today / `fx.m[i]` on past days;
  today (13.12, menu of the day = eaten): all today's own overrides dropped, the coach menu counts for today, only written-in products stay; `fx_` of future dates deleted (`MnFxF`, keys from `getKeys` + packed `he`). `eat_/eatn_/eatt_` untouched. Older past days keep their stored `eatt_` totals (their detail view shows the new template, as after any menu change).
- The previous own menu (filled, no `from`) → `tb_mpprev_me` (`{t, d, name, from, c:1}`); a coach menu replaced by a new coach menu (today or another day) leaves `tb_mpprev_me` as it is (the client's own menu stays for «Повернути») and the card has no «Замінено ваше меню» line; banner «Меню тренера замінило ваше меню. Ваше попереднє меню збережено — його можна повернути.» + «Повернути» (`mpundo` restores name/from, keeps today's eaten list) / × (`mpkeep`).
- One-time rescale `MSc` on start (`tb_mpfx`) never touches a coach menu (`from`). Isolation: only `o.mp.me` changes; client menus of a coach (`o.mp.list`, `who`) are never replaced.
Test: `tools/e2e/specs/coach-menu-auto.spec.js` (mock inbox supports `m`, `api.noMenuInbox` = server before 13.12).

## Past days (23.12)
`o._fxl[d]`: 1 = the day is being read from the cloud, 2 = read. `FXw(d)` stops edits (`FXa`, `mswap`) of a past day that is not read yet («Загружаем…») and reads it again; a failed read is repeated in 4 s while the day is open.
