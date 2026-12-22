let Jt = null;
const Sd = {
  "cloff": [
    "Занятие в зале: вы отмечаете подходы за клиента. После тренировки отчёт сохранится у него, а с абонемента спишется 1 занятие.",
    "Заняття в залі: ви відмічаєте підходи за клієнта. Після тренування звіт збережеться в нього, а з абонемента спишеться 1 заняття.",
    "A session at the gym: you tick off sets for the client. Afterwards the report is saved to their account and 1 session is taken off the pass.",
  ],
  "clplan": [
    "Составить план на один день и отправить клиенту ссылкой в Telegram.",
    "Скласти план на один день і надіслати клієнту посиланням у Telegram.",
    "Make a plan for one day and send it to the client as a Telegram link.",
  ],
  "clgen": [
    "План на несколько недель: Million сам подберёт упражнения и распределит их по дням.",
    "План на кілька тижнів: Million сам підбере вправи й розподілить їх по днях.",
    "A plan for several weeks: Million picks the exercises and spreads them across days.",
  ],
  "clhist": [
    "Все завершённые занятия клиента и статистика за неделю. Доступно, если клиент открыл вам доступ.",
    "Усі завершені заняття клієнта й статистика за тиждень. Доступно, якщо клієнт відкрив вам доступ.",
    "All of the client’s completed workouts and this week’s stats. Available if the client opened access for you.",
  ],
  "clplans": [
    "Будущие тренировки, которые вы уже назначили клиенту в календаре.",
    "Майбутні тренування, які ви вже призначили клієнту в календарі.",
    "Upcoming workouts you have already scheduled for the client.",
  ],
  "clrepsc": [
    "Подробные итоги: как клиент выполнил ваши планы, с какими весами и за какое время.",
    "Детальні підсумки: як клієнт виконав ваші плани, з якими вагами й за який час.",
    "Detailed results: how the client did your plans, with what weights and how long it took.",
  ],
  "clkbju": [
    "Дневная норма калорий, белков, жиров и углеводов для клиента. Можно рассчитать автоматически или вписать вручную.",
    "Денна норма калорій, білків, жирів і вуглеводів для клієнта. Можна розрахувати автоматично або вписати вручну.",
    "The client’s daily calories, protein, fat and carbs. Calculate them automatically or enter them by hand.",
  ],
  "clmenu2": [
    "Готовый рацион на 7 дней под цель клиента: соберите, отредактируйте и отправьте ему.",
    "Готовий раціон на 7 днів під мету клієнта: зберіть, відредагуйте й надішліть йому.",
    "A ready 7-day menu for the client’s goal: build it, edit it and send it.",
  ],
  "clfood": [
    "Дневник питания клиента по дням. Показывается, если клиент открыл вам доступ.",
    "Щоденник харчування клієнта по днях. Показується, якщо клієнт відкрив вам доступ.",
    "The client’s food diary by day. Shown if the client opened access for you.",
  ],
  "clprog": [
    "Наглядные графики роста рабочих весов клиента в каждом упражнении.",
    "Наочні графіки зростання робочих ваг клієнта в кожній вправі.",
    "Charts of how the client’s working weights grow in each exercise.",
  ],
  "clmeas": [
    "Вес и объёмы тела клиента. Внесите показатели сами или отправьте запрос клиенту.",
    "Вага й об’єми тіла клієнта. Внесіть показники самі або надішліть запит клієнту.",
    "The client’s weight and body measurements. Enter them yourself or send the client a request.",
  ],
  "clan": [
    "Общая сводка: Million объединяет тренировки, питание, замеры и самочувствие клиента в единый отчёт с выводами.",
    "Загальне зведення: Million об’єднує тренування, харчування, заміри й самопочуття клієнта в єдиний звіт із висновками.",
    "Overall summary: Million combines the client’s workouts, nutrition, measurements and wellbeing into one report with conclusions.",
  ],
  "clpay": [
    "Учёт оплат: сколько тренировок осталось, до какого числа действует пакет и история платежей.",
    "Облік оплат: скільки тренувань лишилося, до якого числа діє пакет та історія платежів.",
    "Payments: sessions left, the date the pass is valid until and the payment history.",
  ],
  "cledit": [
    "Личные пометки только для вас: травмы, особенности здоровья и договорённости.",
    "Особисті нотатки лише для вас: травми, особливості здоров’я й домовленості.",
    "Private notes only you see: injuries, health details and agreements.",
  ],
  "clfmt": [
    "Офлайн — вы тренируете человека лично в зале. Онлайн — клиент занимается сам по вашим планам.",
    "Офлайн — ви тренуєте людину особисто в залі. Онлайн — клієнт займається сам за вашими планами.",
    "Offline — you train the person in the gym yourself. Online — the client trains alone from your plans.",
  ],
  "cladd": [
    "Создать карточку нового клиента. Для старта хватит имени — ник в Telegram можно указать позже.",
    "Створити картку нового клієнта. Для старту вистачить імені — нік у Telegram можна вказати пізніше.",
    "Create a card for a new client. A name is enough to start — the Telegram username can be added later.",
  ],
  "shask": [
    "Отправить клиенту запрос на просмотр его дневника. После подтверждения вы увидите его тренировки, вес, замеры и питание.",
    "Надіслати клієнту запит на перегляд його щоденника. Після підтвердження ви побачите його тренування, вагу, заміри й харчування.",
    "Send the client a request to view their diary. Once they confirm, you’ll see their workouts, weight, measurements and nutrition.",
  ],
  "mreq": [
    "Отправить клиенту ссылку с понятной инструкцией, как сделать замеры. Его цифры сразу появятся у вас.",
    "Надіслати клієнту посилання з простою інструкцією, як зробити заміри. Його цифри одразу з’являться у вас.",
    "Send the client a link with simple instructions on how to measure. Their numbers appear for you right away.",
  ],
  "clpayadd": [
    "Отметить покупку абонемента: дату оплаты, тип пакета и количество тренировок.",
    "Відмітити купівлю абонемента: дату оплати, тип пакета й кількість тренувань.",
    "Record a pass purchase: payment date, pass type and number of sessions.",
  ],
  "clpayrem": [
    "Откроет Telegram с вежливым шаблоном сообщения — просто выберите чат клиента и отправьте.",
    "Відкриє Telegram із ввічливим шаблоном повідомлення — просто виберіть чат клієнта й надішліть.",
    "Opens Telegram with a polite message template — just choose the client’s chat and send.",
  ],
  "start": [
    "Свободное занятие: добавляйте упражнения прямо по ходу тренировки и записывайте подходы.",
    "Вільне заняття: додавайте вправи просто під час тренування й записуйте підходи.",
    "A free session: add exercises as you go and log your sets.",
  ],
  "pstart": [
    "Запустить занятие по готовому плану — упражнения, подходы и веса уже расставлены.",
    "Запустити заняття за готовим планом — вправи, підходи й ваги вже розставлено.",
    "Start a workout from a ready plan — exercises, sets and weights are already filled in.",
  ],
  "pnew": [
    "Составить план тренировки на выбранную дату.",
    "Скласти план тренування на вибрану дату.",
    "Make a workout plan for the chosen date.",
  ],
  "calplan": [
    "Создать тренировку на день, который сейчас отмечен в календаре.",
    "Створити тренування на день, який зараз позначено в календарі.",
    "Create a workout for the day selected in the calendar.",
  ],
  "pedit": [
    "Поменять упражнения, вес, количество подходов или комментарии в этом плане.",
    "Змінити вправи, вагу, кількість підходів або коментарі в цьому плані.",
    "Change the exercises, weight, number of sets or comments in this plan.",
  ],
  "psend": [
    "Доставка сама: план появится в календаре клиента — нажимать ничего не нужно.",
    "Доставка сама: план з’явиться в календарі клієнта — натискати нічого не треба.",
    "Delivered by itself: the plan shows up in the client’s calendar — nothing to tap.",
  ],
  "wksend": [
    "Вся неделя сразу: тренировки этой недели сами появятся в календаре клиента — нажимать ничего не нужно.",
    "Увесь тиждень разом: тренування цього тижня самі з’являться в календарі клієнта — натискати нічого не треба.",
    "The whole week at once: this week’s workouts show up in the client’s calendar by themselves — nothing to tap.",
  ],
  "pswap": [
    "Поменять эту тренировку местами с другим запланированным занятием в календаре.",
    "Поміняти це тренування місцями з іншим запланованим заняттям у календарі.",
    "Swap this workout with another planned workout in the calendar.",
  ],
  "wkmove": [
    "Скопировать эту тренировку на следующую неделю с теми же упражнениями и весами.",
    "Скопіювати це тренування на наступний тиждень із тими самими вправами й вагами.",
    "Copy this workout to next week with the same exercises and weights.",
  ],
  "report": [
    "Отправить наставнику итоги завершённой тренировки.",
    "Надіслати наставнику підсумки завершеного тренування.",
    "Send your coach the results of the finished workout.",
  ],
  "rnext": [
    "Создать клиенту новый план на основе этого отчёта — с учётом его реальных рабочих весов.",
    "Створити клієнту новий план на основі цього звіту — з урахуванням його реальних робочих ваг.",
    "Create the client’s next plan from this report — using their real working weights.",
  ],
  "addex": [
    "Выбрать упражнение из базы Million или вписать своё.",
    "Вибрати вправу з бази Million або вписати свою.",
    "Pick an exercise from the Million catalog or type your own.",
  ],
  "sadd": [
    "Добавить строку подхода. Подсказка: смахните строку вправо для добавления или влево для удаления.",
    "Додати рядок підходу. Підказка: змахніть рядок праворуч, щоб додати, або ліворуч, щоб видалити.",
    "Add a set row. Tip: swipe a row right to add or left to delete.",
  ],
  "finish": [
    "Закончить занятие и сохранить результат в историю. Нажмите ещё раз для подтверждения.",
    "Закінчити заняття й зберегти результат в історію. Натисніть ще раз для підтвердження.",
    "End the workout and save the result to your history. Tap again to confirm.",
  ],
  "pause": [
    "Поставить таймер тренировки на паузу, если нужно отойти.",
    "Поставити таймер тренування на паузу, якщо треба відійти.",
    "Pause the workout timer if you need to step away.",
  ],
  "aswap": [
    "Подобрать похожее упражнение прямо во время тренировки, если тренажёр занят.",
    "Підібрати схожу вправу просто під час тренування, якщо тренажер зайнятий.",
    "Pick a similar exercise during the workout if the machine is taken.",
  ],
  "madd": [
    "Внести текущие параметры тела: вес, талию, грудь и другие обхваты.",
    "Внести поточні параметри тіла: вагу, талію, груди та інші обхвати.",
    "Enter your current body measurements: weight, waist, chest and others.",
  ],
  "msend": [
    "Передать свои свежие замеры наставнику одной ссылкой.",
    "Передати свої свіжі заміри наставнику одним посиланням.",
    "Send your latest measurements to your coach in one link.",
  ],
  "mpgen": [
    "Автоматически собрать рацион на 7 дней под вашу норму калорий и БЖУ.",
    "Автоматично зібрати раціон на 7 днів під вашу норму калорій і БЖВ.",
    "Automatically build a 7-day menu for your calorie and macro targets.",
  ],
  "mpchk": [
    "Отправить свой рацион наставнику, чтобы он оценил и поправил его.",
    "Надіслати свій раціон наставнику, щоб він оцінив і поправив його.",
    "Send your menu to your coach so they can review and adjust it.",
  ],
  "mpcalc": [
    "Узнать свою дневную норму калорий, белков, жиров и углеводов под вашу цель.",
    "Дізнатися свою денну норму калорій, білків, жирів і вуглеводів під вашу мету.",
    "Find your daily calories, protein, fat and carbs for your goal.",
  ],
  "lblinfo": [
    "Сфотографируйте таблицу пищевой ценности на упаковке — Million сам распознает калории и БЖУ на 100 г. Просто проверьте цифры и сохраните продукт.",
    "Сфотографуйте таблицю харчової цінності на упаковці — Million сам розпізнає калорії й БЖВ на 100 г. Просто перевірте цифри й збережіть продукт.",
    "Take a photo of the nutrition table on the pack — Million reads the calories and macros per 100 g. Just check the numbers and save the food.",
  ],
  "copylink": [
    "Скопировать ссылку в буфер обмена, чтобы отправить её в любом удобном мессенджере.",
    "Скопіювати посилання в буфер обміну, щоб надіслати його в будь-якому зручному месенджері.",
    "Copy the link to the clipboard to send it in any messenger you like.",
  ],
  "sendtg": [
    "Выбрать нужный чат в Telegram и сразу отправить ссылку.",
    "Вибрати потрібний чат у Telegram і одразу надіслати посилання.",
    "Choose a Telegram chat and send the link right away.",
  ],
  "rprev": [
    "Посмотреть глазами клиента, как будет выглядеть отправленный план.",
    "Подивитися очима клієнта, як виглядатиме надісланий план.",
    "See the sent plan the way the client will see it.",
  ],
  "tiers": [
    "Выбор подписки: «Лайт» — для личных тренировок, «Коуч» — для ведения клиентов.",
    "Вибір підписки: «Лайт» — для власних тренувань, «Коуч» — для ведення клієнтів.",
    "Choose a subscription: “Lite” for your own training, “Coach” for working with clients.",
  ],
  "cloffgo": [
    "Открыть готовый план клиента или начать тренировку с чистого листа.",
    "Відкрити готовий план клієнта або почати тренування з чистого аркуша.",
    "Open the client’s ready plan or start a workout from scratch.",
  ],
};
let qn = (() => {
    try {
      return localStorage.getItem("tb_hints") !== "0";
    } catch {
      return !0;
    }
  })(),
  Vl = !1;
qn || document.documentElement.classList.add("hoff");
const Ad = () => '<small class="uhf">' + a("Подсказки включаются и выключаются кнопкой") + " <i>?</i></small>";
function Ed(t) {
  const e = Sd[t];
  return e ? e[Q === "uk" ? 1 : Q === "en" ? 2 : 0] : "";
}
function z0(t) {
  const e = t.querySelector("b");
  let n = (e ? e.textContent : t.textContent) || "";
  return ((n = n.replace(/\s+/g, " ").trim()), n.length > 38 ? n.slice(0, 36) + "…" : n);
}
function Hd(t) {
  if (t) {
    Vl = !0;
    try {
      /* existing hints are kept when they stay the same (bug 12.12): removing all of them and adding them again made the page
   shorter for a moment, the browser clamped the scroll near the page bottom, and the screen jumped 60 ms after a set tap */ const O = [
        ...t.querySelectorAll(".uhint"),
      ];
      if (!qn || (t.id === "view" && gOn())) {
        O.forEach(s => s.remove());
        return;
      }
      const P = [],
        e = new Set(),
        n = new Map();
      (t.querySelectorAll("[data-a]").forEach(s => {
        const i = s.dataset.a;
        if (
          !Sd[i] ||
          (e.has(i) && !(s.parentElement && s.parentElement.classList.contains("clq"))) ||
          s.closest(".uhint") ||
          (s.offsetParent === null && getComputedStyle(s).position !== "fixed") ||
          ((s.parentElement && s.parentElement.classList.contains("clq")) || e.add(i), s.closest(".clnav,.tabbar,nav"))
        )
          return;
        const l = c => {
          const p = c && c.parentElement;
          if (!p || p === t) return !1;
          const d = getComputedStyle(p);
          return d.display.includes("grid") || (d.display.includes("flex") && !d.flexDirection.startsWith("column"));
        };
        let r = s;
        for (; l(r);) r = r.parentElement;
        if (r !== s) (n.has(r) || n.set(r, []), n.get(r).push([z0(s), Ed(i)]));
        else P.push([s, y(Ed(i))]);
      }),
        n.forEach((s, i) => {
          P.push([i, s.length === 1 ? y(s[0][1]) : s.map(([r, c]) => "<b>" + y(r) + "</b> — " + y(c)).join("<br>")]);
        }));
      const K = new Set();
      for (const [s, h] of P) {
        const x = s.nextElementSibling;
        if (x && x.classList.contains("uhint") && !K.has(x) && x.dataset.h === h) {
          K.add(x);
          continue;
        }
        const c = document.createElement("div");
        ((c.className = "uhint"), (c.dataset.h = h), (c.innerHTML = h), s.insertAdjacentElement("afterend", c), K.add(c));
      }
      O.forEach(s => K.has(s) || s.remove());
      t.querySelectorAll(".uhint").forEach((u, k) => {
        const f = u.querySelector(".uhf");
        k ? f && f.remove() : f || u.insertAdjacentHTML("beforeend", Ad());
      });
    } finally {
      setTimeout(() => {
        Vl = !1;
      }, 0);
    }
  }
}
let Td = 0;
function _d() {
  try {
    ui();
  } catch {}
  (clearTimeout(Td),
    (Td = setTimeout(() => {
      (Hd(w("#view")), Hd(w("#sheetBody")));
    }, 60)));
}
try {
  new MutationObserver(t => {
    if (!Vl) {
      for (const e of t)
        for (const n of e.addedNodes)
          if (n.nodeType === 1 && !n.classList.contains("uhint") && (n.matches("[data-a]") || n.querySelector("[data-a]"))) {
            _d();
            return;
          }
    }
  }).observe(document.body, { childList: !0, subtree: !0 });
} catch {}
function Cd() {
  return (
    '<button class="bwrow" data-a="uhtog"><span class="bi">💡</span><span>' +
    a("Подсказки") +
    ": <b>" +
    a(qn ? "вкл" : "выкл") +
    '</b></span><span class="go">' +
    a(qn ? "Выключить" : "Включить") +
    "</span></button>"
  );
}
const ci = {
    "brand": [
      [
        "Выбор цвета приложения",
        "Меняйте цвет в одно касание: нажмите на любой кружок — оформление сразу обновится на всех экранах.|Ничего не потеряется: выбранная тема привязывается к вашему аккаунту Telegram.|Где найти потом: сменить цвет можно в любой момент — ⚙️ справа вверху на главном экране → «🎨 Стиль».",
      ],
      [
        "Вибір кольору застосунку",
        "Змінюйте колір одним дотиком: натисніть на будь-який кружок — оформлення одразу оновиться на всіх екранах.|Нічого не загубиться: вибрана тема прив’язується до вашого акаунта Telegram.|Де знайти потім: змінити колір можна будь-коли — ⚙️ праворуч угорі на головному екрані → «🎨 Стиль».",
      ],
      [
        "Choosing the app colour",
        "Change the colour in one tap: tap any circle — the look updates on every screen at once.|Nothing gets lost: the chosen theme is tied to your Telegram account.|Where to find it later: change the colour any time — ⚙️ top right on the home screen → “🎨 Style”.",
      ],
    ],
    "client": [
      [
        "Если вы занимаетесь с тренером",
        "Получите план: тренер пришлёт ссылку в Telegram. Нажмите на неё — откроется готовый список упражнений с весами и повторами.|План появится сам: тренировки от тренера сразу попадают в ваш календарь — нажимать ничего не нужно.|Тренируйтесь без лишних записей: в нужный день просто нажмите «Начать» и отмечайте выполненные подходы.|Отчитайтесь в один клик: после занятия нажмите «Отправить отчёт тренеру» — он увидит результат и скорректирует следующий план.|Для клиентов бесплатно: заниматься по планам тренера и отправлять ему замеры можно без платной подписки.|Автоматический контроль: откройте раздел «Доступ тренеру», чтобы он сам видел ваш прогресс и питание, а отчёты уходили без лишних нажатий.",
      ],
      [
        "Якщо ви займаєтеся з тренером",
        "Отримайте план: тренер надішле посилання в Telegram. Натисніть на нього — відкриється готовий список вправ із вагами й повторами.|План з’явиться сам: тренування від тренера одразу потрапляють у ваш календар — натискати нічого не треба.|Тренуйтеся без зайвих записів: у потрібний день просто натисніть «Почати» й відмічайте виконані підходи.|Звітуйте в один дотик: після заняття натисніть «Надіслати звіт тренеру» — він побачить результат і скоригує наступний план.|Для клієнтів безкоштовно: займатися за планами тренера й надсилати йому заміри можна без платної підписки.|Автоматичний контроль: відкрийте розділ «Доступ тренеру», щоб він сам бачив ваш прогрес і харчування, а звіти надходили без зайвих натискань.",
      ],
      [
        "If you train with a coach",
        "Get your plan: your coach sends a link in Telegram. Tap it — a ready list of exercises with weights and reps opens.|The plan shows up by itself: workouts from your coach land in your calendar right away — nothing to tap.|Train without extra typing: on the day, just tap “Start” and tick off the sets you do.|Report in one tap: after the workout tap “Send report to coach” — they see the result and adjust the next plan.|Free for clients: training from your coach’s plans and sending them measurements needs no paid subscription.|Automatic updates: open “Coach access” so your coach sees your progress and nutrition, and reports go out without extra taps.",
      ],
    ],
    "home": [
      [
        "Главный экран Million",
        "Верхняя панель: кнопка «?» открывает подсказки, ⚙️ — настройки. Переключатель «Я / Тренер» меняет режим работы (его можно перетянуть пальцем).|Счётчик прогресса: показывает все ваши подходы — разминочные, подводящие и рабочие. Шкала заполняется до ближайшей цели: 100, 500, 1 000 и дальше.|Тренировка на сегодня: нажмите «Начать», чтобы сразу приступить к занятию по плану, или «Показать», чтобы выбрать другой день и поправить упражнения.|Быстрые разделы:|- «Программа тренировок» — умный подбор плана под ваши параметры и цель.|- «КБЖУ и меню» — расчёт нормы калорий и готовый рацион на неделю.|- «Техника упражнений» — наглядная проверка и разбор правильного выполнения.|- «Найти тренера» — поиск наставника онлайн или в зале рядом с домом.|Лента недели: ✓ — тренировка выполнена, жёлтая точка — запланирована. Нажмите «Календарь», чтобы увидеть весь месяц.|Свободная тренировка: кнопка «Начать тренировку сейчас» запускает занятие без заранее составленного плана.|Настройки (⚙️ справа вверху): выбор тарифа («Лайт» — для себя, «Коуч» — для тренеров), языка, цвета и управление доступом.",
      ],
      [
        "Головний екран Million",
        "Верхня панель: кнопка «?» відкриває підказки, ⚙️ — налаштування. Перемикач «Я / Тренер» змінює режим роботи (його можна перетягнути пальцем).|Лічильник прогресу: показує всі ваші підходи — розминкові, підвідні й робочі. Шкала заповнюється до найближчої цілі: 100, 500, 1 000 і далі.|Тренування на сьогодні: натисніть «Почати», щоб одразу взятися до заняття за планом, або «Показати», щоб вибрати інший день і поправити вправи.|Швидкі розділи:|- «Програма тренувань» — розумний підбір плану під ваші параметри й мету.|- «КБЖВ і меню» — розрахунок норми калорій і готовий раціон на тиждень.|- «Техніка вправ» — наочна перевірка й розбір правильного виконання.|- «Знайти тренера» — пошук наставника онлайн або в залі поруч із домом.|Стрічка тижня: ✓ — тренування виконано, жовта крапка — заплановано. Натисніть «Календар», щоб побачити весь місяць.|Вільне тренування: кнопка «Почати тренування зараз» запускає заняття без заздалегідь складеного плану.|Налаштування (⚙️ праворуч угорі): вибір тарифу («Лайт» — для себе, «Коуч» — для тренерів), мови, кольору й керування доступом.",
      ],
      [
        "Million home screen",
        "Top bar: the “?” button opens hints, ⚙️ — settings. The “Me / Coach” switch changes the mode (you can drag it with your finger).|Progress counter: shows all your sets — warm-up, ramp-up and working. The bar fills up to the nearest goal: 100, 500, 1,000 and beyond.|Today’s workout: tap “Start” to begin the planned workout right away, or “Show” to pick another day and adjust the exercises.|Quick sections:|- “Training program” — a smart plan picked for your data and goal.|- “Macros & menu” — your calorie target and a ready menu for the week.|- “Exercise technique” — a visual check and breakdown of correct form.|- “Find a coach” — find a coach online or at a gym near your home.|Week strip: ✓ — workout done, yellow dot — planned. Tap “Calendar” to see the whole month.|Free workout: “Start a workout now” starts a session without a plan made in advance.|Settings (⚙️ top right): plan (“Lite” for yourself, “Coach” for coaches), language, colour and access control.",
      ],
    ],
    "train": [
      [
        "Как проходит тренировка",
        "Старт: выберите «Начать по плану», если программа уже есть, или «Начать тренировку», чтобы добавлять упражнения по ходу дела.|Запись подходов: откройте упражнение — каждая строка это один подход. Укажите вес и повторы кнопками «+» и «−», затем нажмите ✓: подход засчитается, и запустится таймер отдыха.|Жесты для скорости: смахните строку вправо, чтобы добавить ещё один подход, или влево — чтобы удалить лишний.|Цвет кружка с номером: показывает тип подхода. Нажимайте на него, чтобы переключать: 1 нажатие (зелёный) — разминка, 2 (оранжевый) — подводящий, 3 (красный) — рабочий.|Удобно на экране блокировки: можно заблокировать телефон — бот пришлёт в Telegram список оставшихся подходов, и вы увидите его, не снимая блокировку.|Подсказки для алгоритма: напишите в комментарии «легко», «тяжело» или «болит» — Million учтёт это при составлении следующих тренировок.|Финиш: нажмите «Завершить тренировку», чтобы сохранить результат в историю.",
      ],
      [
        "Як проходить тренування",
        "Старт: виберіть «Почати за планом», якщо програма вже є, або «Почати тренування», щоб додавати вправи по ходу.|Запис підходів: відкрийте вправу — кожен рядок це один підхід. Укажіть вагу й повтори кнопками «+» і «−», потім натисніть ✓: підхід зарахується, і запуститься таймер відпочинку.|Жести для швидкості: змахніть рядок праворуч, щоб додати ще один підхід, або ліворуч — щоб видалити зайвий.|Колір кружка з номером: показує тип підходу. Натискайте на нього, щоб перемикати: 1 натискання (зелений) — розминка, 2 (помаранчевий) — підвідний, 3 (червоний) — робочий.|Зручно на екрані блокування: можна заблокувати телефон — бот надішле в Telegram список решти підходів, і ви побачите його, не знімаючи блокування.|Підказки для алгоритму: напишіть у коментарі «легко», «важко» або «болить» — Million урахує це, складаючи наступні тренування.|Фініш: натисніть «Завершити тренування», щоб зберегти результат в історію.",
      ],
      [
        "How a workout goes",
        "Start: choose “Start the plan” if you already have a program, or “Start workout” to add exercises as you go.|Logging sets: open an exercise — each row is one set. Set the weight and reps with “+” and “−”, then tap ✓: the set counts and the rest timer starts.|Quick gestures: swipe a row right to add another set, or left to delete one.|Colour of the number circle: shows the set type. Tap it to switch: 1 tap (green) — warm-up, 2 (orange) — ramp-up, 3 (red) — working set.|Handy on the lock screen: you can lock your phone — the bot sends the remaining sets to Telegram, and you see them without unlocking.|Hints for the algorithm: write “easy”, “hard” or “hurts” in a comment — Million takes it into account for the next workouts.|Finish: tap “Finish workout” to save the result to your history.",
      ],
    ],
    "coach": [
      [
        "Раздел тренера",
        "База клиентов: нажмите «+ Клиент», чтобы добавить человека. Нажмите на имя в списке, чтобы открыть его личную карточку.|Всё под рукой: внутри карточки находятся планы на день, программы на 1–8 недель, меню, замеры и история занятий клиента.|Отправка в Telegram: готовый план или рацион отправляется одной ссылкой — клиент откроет его сразу в Million.|Живая лента: если клиент открыл доступ, вы сразу видите его тренировки, питание и получаете уведомления о завершении занятий.|Инструменты профи: в разделе есть «Разбор техники клиента» по видео и «Моя анкета в каталоге», чтобы новые клиенты находили вас сами.|Настройки (⚙️ справа вверху): тариф «Коуч» для работы с клиентами, выбор языка, цвета и просмотр отзывов.",
      ],
      [
        "Розділ тренера",
        "База клієнтів: натисніть «+ Клієнт», щоб додати людину. Натисніть на ім’я в списку, щоб відкрити її особисту картку.|Усе під рукою: у картці — плани на день, програми на 1–8 тижнів, меню, заміри та історія занять клієнта.|Надсилання в Telegram: готовий план або раціон надсилається одним посиланням — клієнт відкриє його одразу в Million.|Жива стрічка: якщо клієнт відкрив доступ, ви одразу бачите його тренування, харчування й отримуєте сповіщення про завершені заняття.|Інструменти профі: у розділі є «Розбір техніки клієнта» за відео та «Моя анкета в каталозі», щоб нові клієнти знаходили вас самі.|Налаштування (⚙️ праворуч угорі): тариф «Коуч» для роботи з клієнтами, вибір мови, кольору й перегляд відгуків.",
      ],
      [
        "Coach section",
        "Client list: tap “+ Client” to add someone. Tap a name in the list to open their card.|Everything at hand: the card holds day plans, 1–8 week programs, the menu, measurements and the client’s workout history.|Sending in Telegram: a ready plan or menu goes out as one link — the client opens it right in Million.|Live feed: if the client opened access, you see their workouts and nutrition right away and get notified when they finish a workout.|Pro tools: “Client technique review” from video and “My directory profile” so new clients can find you.|Settings (⚙️ top right): the “Coach” plan for working with clients, language, colour and reviews.",
      ],
    ],
    "hist": [
      [
        "История и календарь",
        "Итоги недели: сверху отображается ваша статистика — количество занятий, рабочие подходы, общий поднятый вес и потраченные калории.|Новые планы: нажмите «+ Запланировать тренировку», чтобы составить занятие на любой выбранный день.|Обозначения в календаре: ✓ — выполнено, ✕ — пропущено, жёлтая точка — запланировано.|Перенос одним движением: зажмите день с запланированной тренировкой и перетащите её на другую дату.|Архив за месяц: внизу экрана можно открыть любую прошлую тренировку, отредактировать её или повторить на следующей неделе.",
      ],
      [
        "Історія і календар",
        "Підсумки тижня: угорі — ваша статистика: кількість занять, робочі підходи, загальна піднята вага й витрачені калорії.|Нові плани: натисніть «+ Запланувати тренування», щоб скласти заняття на будь-який вибраний день.|Позначки в календарі: ✓ — виконано, ✕ — пропущено, жовта крапка — заплановано.|Перенесення одним рухом: затисніть день із запланованим тренуванням і перетягніть його на іншу дату.|Архів за місяць: унизу екрана можна відкрити будь-яке минуле тренування, відредагувати його або повторити наступного тижня.",
      ],
      [
        "History and calendar",
        "Week summary: at the top — your stats: number of workouts, working sets, total weight lifted and calories burned.|New plans: tap “+ Plan a workout” to make a workout for any selected day.|Calendar marks: ✓ — done, ✕ — missed, yellow dot — planned.|Move in one gesture: press and hold a day with a planned workout and drag it to another date.|Month archive: at the bottom you can open any past workout, edit it or repeat it next week.",
      ],
    ],
    "food": [
      [
        "Питание",
        "Контроль недели: сверху видны калории по дням (цвет подскажет, уложились ли вы в норму ±10%). Нажмите на день, чтобы открыть его.|Быстрые кнопки: «+ Вне меню» — записать перекус не по плану, «+ Приём» — добавить новый приём пищи.|Упрощённый учёт овощей: огурцы, помидоры, капуста, зелень и брокколи до 500 г в день не считаются в калории — это полезная клетчатка. Фрукты, картофель и бобовые учитываются как обычно (упрощение Million).|Управление приёмом пищи:|- меню сегодняшнего и прошлых дней считается съеденным — отмечать ничего не нужно; будущие дни — план;|- правки сегодняшнего или прошлого дня («+ Продукт», изменение, ×) касаются только этого дня;|- нажмите на название — свернуть или развернуть список продуктов;|- «⇄ Заменить приём» — подобрать другое блюдо с такими же калориями и БЖУ;|- ⠿ справа — перетащить приём выше или ниже.|Действия с днём: «Копировать день» перенесёт рацион на другую дату, «Очистить день» удалит все записи.|Полезное ниже: продукты на день, календарь питания на месяц, учёт воды и кнопка «Отправить меню тренеру на проверку».",
      ],
      [
        "Харчування",
        "Контроль тижня: угорі видно калорії по днях (колір підкаже, чи вклалися ви в норму ±10%). Натисніть на день, щоб відкрити його.|Швидкі кнопки: «+ Поза меню» — записати перекус не за планом, «+ Прийом» — додати новий прийом їжі.|Спрощений облік овочів: огірки, помідори, капуста, зелень і броколі до 500 г на день не рахуються в калорії — це корисна клітковина. Фрукти, картопля й бобові враховуються як зазвичай (спрощення Million).|Керування прийомом їжі:|- меню сьогоднішнього і минулих днів рахується з’їденим — позначати нічого не треба; майбутні дні — план;|- правки сьогоднішнього чи минулого дня («+ Продукт», зміна, ×) стосуються лише цього дня;|- натисніть на назву — згорнути або розгорнути список продуктів;|- «⇄ Замінити прийом» — підібрати іншу страву з такими самими калоріями й БЖВ;|- ⠿ праворуч — перетягнути прийом вище або нижче.|Дії з днем: «Копіювати день» перенесе раціон на іншу дату, «Очистити день» видалить усі записи.|Корисне нижче: продукти на день, календар харчування на місяць, облік води й кнопка «Надіслати меню тренеру на перевірку».",
      ],
      [
        "Nutrition",
        "Week overview: calories per day are shown at the top (the colour tells you whether you stayed within ±10% of your target). Tap a day to open it.|Quick buttons: “+ Off-menu” — log a snack outside the plan, “+ Meal” — add a new meal.|Simplified vegetable count: cucumbers, tomatoes, cabbage, greens and broccoli up to 500 g a day don’t count toward calories — it’s useful fibre. Fruit, potatoes and beans count as usual (a Million simplification).|Managing a meal:|- the menu of today and past days counts as eaten — nothing to mark; future days are a plan;|- edits to today or a past day (“+ Food”, change, ×) apply to that day only;|- tap the name — collapse or expand the list of foods;|- “⇄ Swap meal” — pick another dish with the same calories and macros;|- ⠿ on the right — drag the meal up or down.|Day actions: “Copy day” moves the menu to another date, “Clear day” deletes all entries.|More below: foods for the day, the month’s nutrition calendar, water tracking and “Send the menu to your coach for review”.",
      ],
    ],
    "lab": [
      [
        "Анализы",
        "Добавление: нажмите «＋ Добавить анализы» — фото бланка, скриншот из приложения лаборатории или PDF. Million распознает показатели, дату и нормы, а вы проверите их перед сохранением.|Исследования: каждый анализ отдельной карточкой — дата, лаборатория, сколько вне нормы. Нажмите — откроется бланк: все строки, как напечатаны, с нормой и статусом. «Изменить» — поправить цифры или удалить исследование.|Все показатели, В норме, Не в норме, Без нормы: последний результат по каждому показателю, сгруппировано по дате и лаборатории. Нажмите на показатель — откроется график по датам с нормой лаборатории.|Разбор анализов: Million смотрит последние результаты, отмечает, что вне нормы, и объясняет, на что обратить внимание и какие сочетания показателей важны. Это подсказка по правилам с источниками, не диагноз.|Цвет: оранжевый — выше нормы, зелёный — в норме, синий — ниже нормы.|Важно: результаты — не диагноз. Расшифровку и решения даёт врач.",
      ],
      [
        "Аналізи",
        "Додавання: натисніть «＋ Додати аналізи» — фото бланка, скриншот із застосунку лабораторії або PDF. Million розпізнає показники, дату й норми, а ви перевірите їх перед збереженням.|Дослідження: кожен аналіз окремою карткою — дата, лабораторія, скільки поза нормою. Натисніть — відкриється бланк: усі рядки, як надруковано, з нормою і статусом. «Змінити» — виправити цифри або видалити дослідження.|Всі показники, В нормі, Не в нормі, Без норми: останній результат за кожним показником, згруповано за датою й лабораторією. Натисніть на показник — відкриється графік за датами з нормою лабораторії.|Розбір аналізів: Million дивиться останні результати, позначає, що поза нормою, і пояснює, на що звернути увагу та які поєднання показників важливі. Це підказка за правилами з джерелами, не діагноз.|Колір: помаранчевий — вище норми, зелений — у нормі, синій — нижче норми.|Важливо: результати — не діагноз. Розшифровку й рішення дає лікар.",
      ],
      [
        "Lab tests",
        "Adding: tap “＋ Add lab results” — a photo of the sheet, a screenshot from the lab’s app or a PDF. Million reads the markers, the date and the reference ranges, and you check them before saving.|Tests: each test as its own card — date, lab, how many are out of range. Tap it to open the sheet: every line as printed, with its range and status. “Edit” — fix the numbers or delete the test.|All markers, Normal, Out of range, No range: the latest result of each marker, grouped by date and lab. Tap a marker to see its chart over time with the lab’s range.|Results review: Million looks at your latest results, flags what is out of range and explains what to watch and which combinations matter. It is a sourced hint, not a diagnosis.|Colour: orange — above the range, green — within it, blue — below it.|Important: results are not a diagnosis. Your doctor interprets them and decides.",
      ],
    ],
    "prog": [
      [
        "Прогресс",
        "Упражнения: наглядный рост ваших рабочих весов в каждом движении.|Графики: динамика общего объёма тренировок и вашего собственного веса.|Замеры тела: история изменений обхватов талии, груди, бёдер и других зон.|Анализ: автоматические итоги недели и персональные советы от Million.",
      ],
      [
        "Прогрес",
        "Вправи: наочне зростання ваших робочих ваг у кожному русі.|Графіки: динаміка загального обсягу тренувань і вашої власної ваги.|Заміри тіла: історія змін обхватів талії, грудей, стегон та інших зон.|Аналіз: автоматичні підсумки тижня й персональні поради від Million.",
      ],
      [
        "Progress",
        "Exercises: how your working weights grow in each movement.|Charts: total training volume and your own body weight over time.|Body measurements: the history of your waist, chest, hips and other measurements.|Analysis: automatic week summaries and personal tips from Million.",
      ],
    ],
    "plan": [
      [
        "Создание плана тренировки",
        "Дата и название: выберите день в календаре и при желании подпишите тренировку.|Выбор упражнений: нажмите «+ Упражнение» — найдите нужное в каталоге или впишите своё название.|Настройка подходов: укажите вес и повторы. Нажмите на номер подхода, чтобы поменять его тип (рабочий, разминочный или подводящий). 💬 — комментарий.|Сохранение: нажмите «Сохранить план» — тренировка появится в расписании (план для клиента можно сразу отправить ссылкой).",
      ],
      [
        "Створення плану тренування",
        "Дата й назва: виберіть день у календарі та за бажання підпишіть тренування.|Вибір вправ: натисніть «+ Вправа» — знайдіть потрібну в каталозі або впишіть свою назву.|Налаштування підходів: укажіть вагу й повтори. Натисніть на номер підходу, щоб змінити його тип (робочий, розминковий або підвідний). 💬 — коментар.|Збереження: натисніть «Зберегти план» — тренування з’явиться в розкладі (план для клієнта можна одразу надіслати посиланням).",
      ],
      [
        "Creating a workout plan",
        "Date and name: pick a day in the calendar and, if you like, name the workout.|Choosing exercises: tap “+ Exercise” — find one in the catalog or type your own name.|Setting up sets: enter weight and reps. Tap a set number to change its type (working, warm-up or ramp-up). 💬 — comment.|Saving: tap “Save plan” — the workout appears in your schedule (a client’s plan can be sent as a link right away).",
      ],
    ],
    "gen": [
      [
        "Million составит программу",
        "Ваши параметры: укажите вес, рост, возраст, пол, уровень подготовки, цель и ограничения по здоровью.|График: выберите удобные дни недели и длительность программы в неделях.|Готовая схема: Million сам распределит мышцы по дням, подберёт упражнения и стартовые веса. Начиная со среднего уровня можно выбрать мышцы вручную через «Мой сплит».|Запуск: нажмите «Добавить в календарь» — тренировки появятся по дням.",
      ],
      [
        "Million складе програму",
        "Ваші параметри: укажіть вагу, зріст, вік, стать, рівень підготовки, мету й обмеження за здоров’ям.|Графік: виберіть зручні дні тижня й тривалість програми в тижнях.|Готова схема: Million сам розподілить м’язи по днях, підбере вправи й стартові ваги. Починаючи із середнього рівня м’язи можна вибрати вручну через «Мій спліт».|Запуск: натисніть «Додати в календар» — тренування з’являться по днях.",
      ],
      [
        "Million builds a program",
        "Your data: enter weight, height, age, sex, training level, goal and health limits.|Schedule: choose convenient weekdays and the program length in weeks.|Ready plan: Million splits the muscles across days and picks exercises and starting weights. From intermediate level you can choose the muscles yourself via “My split”.|Launch: tap “Add to calendar” — the workouts appear day by day.",
      ],
    ],
    "genc": [
      [
        "Million составит программу клиенту",
        "Параметры клиента: укажите вес, рост, возраст, пол, уровень подготовки, цель и ограничения по здоровью.|График: выберите удобные клиенту дни недели и длительность программы в неделях.|Готовая схема: Million сам распределит мышцы по дням, подберёт упражнения и стартовые веса — с учётом прошлых отчётов клиента. Начиная со среднего уровня можно выбрать мышцы вручную через «Мой сплит».|Запуск: нажмите «Добавить и отправить» — программа уйдёт клиенту одной ссылкой.",
      ],
      [
        "Million складе програму клієнту",
        "Параметри клієнта: укажіть вагу, зріст, вік, стать, рівень підготовки, мету й обмеження за здоров’ям.|Графік: виберіть зручні клієнту дні тижня й тривалість програми в тижнях.|Готова схема: Million сам розподілить м’язи по днях, підбере вправи й стартові ваги — з урахуванням минулих звітів клієнта. Починаючи із середнього рівня м’язи можна вибрати вручну через «Мій спліт».|Запуск: натисніть «Додати й надіслати» — програма піде клієнту одним посиланням.",
      ],
      [
        "Million builds a program for a client",
        "Client data: enter weight, height, age, sex, training level, goal and health limits.|Schedule: choose weekdays that suit the client and the program length in weeks.|Ready plan: Million splits the muscles across days and picks exercises and starting weights — based on the client’s past reports. From intermediate level you can choose the muscles yourself via “My split”.|Launch: tap “Add and send” — the program goes to the client as one link.",
      ],
    ],
    "mtpl": [
      [
        "Редактор дня программы",
        "Цикличность: это шаблон одного тренировочного дня, который будет повторяться по кругу на протяжении всей программы.|Удобное заполнение: «+ Упражнение» — из каталога или своё. Вес и повторы первого рабочего подхода автоматически копируются в следующие. 💬 — комментарий.|Возврат: нажмите «Сохранить день», чтобы вернуться к общей схеме программы.",
      ],
      [
        "Редактор дня програми",
        "Циклічність: це шаблон одного тренувального дня, який повторюватиметься по колу впродовж усієї програми.|Зручне заповнення: «+ Вправа» — з каталогу або своя. Вага й повтори першого робочого підходу автоматично копіюються в наступні. 💬 — коментар.|Повернення: натисніть «Зберегти день», щоб повернутися до загальної схеми програми.",
      ],
      [
        "Program day editor",
        "Repeating: this is a template for one training day that repeats in a loop for the whole program.|Easy filling: “+ Exercise” — from the catalog or your own. Weight and reps of the first working set are copied to the next ones automatically. 💬 — comment.|Back: tap “Save day” to return to the program overview.",
      ],
    ],
    "mtplc": [
      [
        "Редактор дня программы клиента",
        "Цикличность: это шаблон одного тренировочного дня клиента, который будет повторяться по кругу на протяжении всей программы.|Удобное заполнение: вес и повторы первого рабочего подхода автоматически копируются в следующие. В упражнении сразу виден прошлый результат клиента. 💬 — комментарий для клиента.|Возврат: нажмите «Сохранить день», чтобы вернуться к программе, а оттуда — «Добавить и отправить».",
      ],
      [
        "Редактор дня програми клієнта",
        "Циклічність: це шаблон одного тренувального дня клієнта, який повторюватиметься по колу впродовж усієї програми.|Зручне заповнення: вага й повтори першого робочого підходу автоматично копіюються в наступні. У вправі одразу видно минулий результат клієнта. 💬 — коментар для клієнта.|Повернення: натисніть «Зберегти день», щоб повернутися до програми, а звідти — «Додати й надіслати».",
      ],
      [
        "Client program day editor",
        "Repeating: this is a template for one of the client’s training days that repeats in a loop for the whole program.|Easy filling: weight and reps of the first working set are copied to the next ones automatically. Each exercise shows the client’s last result. 💬 — comment for the client.|Back: tap “Save day” to return to the program, then “Add and send”.",
      ],
    ],
    "manc": [
      [
        "Ручная сборка программы клиенту",
        "Гибкий график: выберите дни недели клиента или режим «По кругу», если его цикл тренировок длиннее 7 дней.|Наполнение: отметьте группы мышц для каждого дня и добавьте упражнения через «+ Упражнение». В упражнении виден прошлый результат клиента.|Готово к работе: нажмите «Добавить и отправить» — программа уйдёт клиенту одной ссылкой.",
      ],
      [
        "Ручне складання програми клієнту",
        "Гнучкий графік: виберіть дні тижня клієнта або режим «По колу», якщо його цикл тренувань довший за 7 днів.|Наповнення: позначте групи м’язів для кожного дня й додайте вправи через «+ Вправа». У вправі видно минулий результат клієнта.|Готово до роботи: натисніть «Додати й надіслати» — програма піде клієнту одним посиланням.",
      ],
      [
        "Building a client program yourself",
        "Flexible schedule: choose the client’s weekdays or “In a loop” if their training cycle is longer than 7 days.|Filling in: mark the muscle groups for each day and add exercises via “+ Exercise”. Each exercise shows the client’s last result.|Ready to go: tap “Add and send” — the program goes to the client as one link.",
      ],
    ],
    "man": [
      [
        "Ручная сборка программы",
        "Гибкий график: выберите конкретные дни недели или режим «По кругу», если ваш цикл тренировок длиннее 7 дней.|Наполнение: отметьте целевые группы мышц для каждого дня и добавьте упражнения через «+ Упражнение».|Готово к работе: нажмите «Добавить в календарь».",
      ],
      [
        "Ручне складання програми",
        "Гнучкий графік: виберіть конкретні дні тижня або режим «По колу», якщо ваш цикл тренувань довший за 7 днів.|Наповнення: позначте цільові групи м’язів для кожного дня й додайте вправи через «+ Вправа».|Готово до роботи: натисніть «Додати в календар».",
      ],
      [
        "Building a program yourself",
        "Flexible schedule: choose specific weekdays or “In a loop” if your training cycle is longer than 7 days.|Filling in: mark the target muscle groups for each day and add exercises via “+ Exercise”.|Ready to go: tap “Add to calendar”.",
      ],
    ],
    "clcard": [
      [
        "Карточка клиента",
        "Единый центр: вся работа с конкретным клиентом собрана на одном экране.|Верхние кнопки: быстрый переход к плану на день, многонедельной программе, питанию и отчётам о выполненных занятиях.|Связь и формат: «Написать» откроет чат в Telegram. Переключатель «Онлайн / Офлайн» задаёт формат работы (в зале вместе с вами или дистанционно).|Учёт оплат: в разделе «Оплата» видно, сколько занятий осталось по абонементу и когда он заканчивается.|Доступ к дневнику: чтобы видеть историю и питание клиента, нажмите «Попросить доступ» — ему придёт кнопка подтверждения.|Календарь внизу: ✓ — занятие прошло, жёлтая точка — запланировано. Нажмите на дату, чтобы открыть детали.",
      ],
      [
        "Картка клієнта",
        "Єдиний центр: уся робота з конкретним клієнтом зібрана на одному екрані.|Верхні кнопки: швидкий перехід до плану на день, багатотижневої програми, харчування й звітів про виконані заняття.|Зв’язок і формат: «Написати» відкриє чат у Telegram. Перемикач «Онлайн / Офлайн» задає формат роботи (у залі разом із вами або дистанційно).|Облік оплат: у розділі «Оплата» видно, скільки занять лишилося за абонементом і коли він закінчується.|Доступ до щоденника: щоб бачити історію й харчування клієнта, натисніть «Попросити доступ» — йому прийде кнопка підтвердження.|Календар унизу: ✓ — заняття відбулося, жовта крапка — заплановано. Натисніть на дату, щоб відкрити деталі.",
      ],
      [
        "Client card",
        "One place: all work with a client is gathered on one screen.|Top buttons: jump to the day plan, the multi-week program, nutrition and reports on completed workouts.|Contact and format: “Message” opens the Telegram chat. The “Online / Offline” switch sets how you work (together at the gym or remotely).|Payments: “Payment” shows how many sessions are left on the pass and when it ends.|Diary access: to see the client’s history and nutrition, tap “Request access” — they get a confirmation button.|Calendar below: ✓ — session done, yellow dot — planned. Tap a date to open the details.",
      ],
    ],
    "clqtrain": [
      [
        "Программа клиента",
        "Что это: готовое расписание занятий клиента на несколько недель вперёд, которое сразу раскладывается по дням в его календаре.|Два способа создать: «Million составит» — для быстрого старта, с учётом отчётов клиента; «Составлю сам» — если вы уже знаете нужные упражнения и веса (в упражнении виден прошлый результат клиента).|Гибкость: программу можно изменить или заменить в любой момент — изменения дойдут до клиента сами, а выполненные тренировки останутся в истории.",
      ],
      [
        "Програма клієнта",
        "Що це: готовий розклад занять клієнта на кілька тижнів наперед, який одразу розкладається по днях у його календарі.|Два способи створити: «Million складе» — для швидкого старту, з урахуванням звітів клієнта; «Складу сам» — якщо ви вже знаєте потрібні вправи й ваги (у вправі видно минулий результат клієнта).|Гнучкість: програму можна змінити або замінити будь-коли — зміни дійдуть до клієнта самі, а виконані тренування залишаться в історії.",
      ],
      [
        "Client program",
        "What it is: a ready schedule of the client’s workouts several weeks ahead, laid out by day in their calendar right away.|Two ways to create it: “Million builds it” — a quick start based on the client’s reports; “I’ll build it” — if you already know the exercises and weights (each exercise shows the client’s last result).|Flexible: change or replace the program at any time — changes reach the client by themselves, and completed workouts stay in the history.",
      ],
    ],
    "qtrain": [
      [
        "Программа тренировок",
        "Что это: готовое расписание занятий на несколько недель вперёд, которое сразу раскладывается по дням в календаре.|Два способа создать: «Million составит» подойдёт для быстрого старта без лишних расчётов; «Составлю сам» — если вы уже знаете нужные упражнения и веса.|Гибкость: программу можно изменить или заменить в любой момент — все уже выполненные тренировки останутся в истории.",
      ],
      [
        "Програма тренувань",
        "Що це: готовий розклад занять на кілька тижнів наперед, який одразу розкладається по днях у календарі.|Два способи створити: «Million складе» підійде для швидкого старту без зайвих розрахунків; «Складу сам» — якщо ви вже знаєте потрібні вправи й ваги.|Гнучкість: програму можна змінити або замінити будь-коли — усі вже виконані тренування залишаться в історії.",
      ],
      [
        "Training program",
        "What it is: a ready workout schedule several weeks ahead, laid out by day in your calendar right away.|Two ways to create it: “Million builds it” suits a quick start without extra calculations; “I’ll build it” — if you already know the exercises and weights.|Flexible: change or replace the program at any time — all completed workouts stay in your history.",
      ],
    ],
    "clhist": [
      [
        "История клиента",
        "История занятий: список всех завершённых тренировок клиента с фактическими весами.|Любую тренировку можно открыть как отчёт («Как отчёт») или взять за основу для нового плана («Изменить план»).|«Графики и прогресс» — динамика по упражнениям.",
      ],
      [
        "Історія клієнта",
        "Історія занять: список усіх завершених тренувань клієнта з фактичними вагами.|Будь-яке тренування можна відкрити як звіт («Як звіт») або взяти за основу для нового плану («Змінити план»).|«Графіки та прогрес» — динаміка за вправами.",
      ],
      [
        "Client history",
        "Workout history: all of the client’s completed workouts with the weights actually used.|Open any workout as a report (“As report”) or use it as the basis for a new plan (“Edit plan”).|“Charts & progress” — progress by exercise.",
      ],
    ],
    "clfood": [
      [
        "Питание клиента",
        "Дневник питания: показывает назначенное меню и то, что клиент ел по дням — меню дня с его правками, с калориями и БЖУ.|Данные обновляются, как только клиент заходит в приложение.",
      ],
      [
        "Харчування клієнта",
        "Щоденник харчування: показує призначене меню й те, що клієнт їв по днях — меню дня з його правками, із калоріями й БЖВ.|Дані оновлюються, щойно клієнт заходить у застосунок.",
      ],
      [
        "Client nutrition",
        "Food diary: shows the assigned menu and what the client ate each day — the day’s plan with their edits, with calories and macros.|The data updates as soon as the client opens the app.",
      ],
    ],
    "share": [
      [
        "Доступ тренеру",
        "Прозрачный контроль: отправьте ссылку тренеру, чтобы он видел ваши тренировки, вес, замеры и питание.|Автоотчёты: после каждой завершённой тренировки тренер автоматически получит уведомление с результатами.|Вы управляете доступом: закрыть просмотр можно в любой момент одним нажатием.",
      ],
      [
        "Доступ тренеру",
        "Прозорий контроль: надішліть посилання тренеру, щоб він бачив ваші тренування, вагу, заміри й харчування.|Автозвіти: після кожного завершеного тренування тренер автоматично отримає сповіщення з результатами.|Ви керуєте доступом: закрити перегляд можна будь-коли одним натисканням.",
      ],
      [
        "Coach access",
        "Clear oversight: send the link to your coach so they see your workouts, weight, measurements and nutrition.|Auto reports: after every finished workout your coach automatically gets a notification with the results.|You control access: close it at any time with one tap.",
      ],
    ],
    "meas": [
      [
        "Замеры тела",
        "Без лишних полей: записывайте только те параметры, которые измерили сегодня — остальные оставьте пустыми.|Правило точности: делайте замеры утром натощак в одних и тех же местах — так график будет честным.|Где смотреть динамику: все записи сохраняются в разделе «Прогресс» → «Замеры тела».",
      ],
      [
        "Заміри тіла",
        "Без зайвих полів: записуйте лише ті параметри, які виміряли сьогодні — решту залиште порожніми.|Правило точності: робіть заміри зранку натщесерце в тих самих місцях — так графік буде чесним.|Де дивитися динаміку: усі записи зберігаються в розділі «Прогрес» → «Заміри тіла».",
      ],
      [
        "Body measurements",
        "No extra fields: enter only what you measured today — leave the rest empty.|Accuracy rule: measure in the morning on an empty stomach at the same spots — that keeps the chart honest.|Where to see progress: all entries are saved in “Progress” → “Body measurements”.",
      ],
    ],
    "tgt": [
      [
        "Цели КБЖУ",
        "Ваши параметры: укажите пол, вес, рост, возраст, активность и цель.|Расчёт: Million посчитает норму калорий, белков, жиров, углеводов, воды и безопасный темп изменения веса.|Любую цифру можно поправить вручную.",
      ],
      [
        "Цілі КБЖВ",
        "Ваші параметри: укажіть стать, вагу, зріст, вік, активність і мету.|Розрахунок: Million порахує норму калорій, білків, жирів, вуглеводів, води й безпечний темп зміни ваги.|Будь-яку цифру можна поправити вручну.",
      ],
      [
        "Macro targets",
        "Your data: enter sex, weight, height, age, activity and goal.|Calculation: Million works out your calories, protein, fat, carbs, water and a safe rate of weight change.|You can adjust any number by hand.",
      ],
    ],
    "fmq": [
      [
        "Меню на неделю",
        "Сначала норма: рассчитайте КБЖУ в «Рассчитать КБЖУ».|«Million составит» — меню на 7 дней из общей базы или только из ваших продуктов. «Составлю сам» — соберите рацион сами, калории и БЖУ посчитаются автоматически.|Любое блюдо легко заменить на похожее по калориям.|Меню дня считается съеденным само — если ели иначе, поправьте этот день: по нему Million видит, в какие дни вы отходите от нормы.",
      ],
      [
        "Меню на тиждень",
        "Спершу норма: розрахуйте КБЖВ у «Розрахувати КБЖВ».|«Million складе» — меню на 7 днів із загальної бази або лише з ваших продуктів. «Складу сам» — зберіть раціон самі, калорії й БЖВ порахуються автоматично.|Будь-яку страву легко замінити на схожу за калоріями.|Меню дня вважається з’їденим саме — якщо їли інакше, виправте цей день: за ним Million бачить, у які дні ви відходите від норми.",
      ],
      [
        "Weekly menu",
        "Target first: work out your macros in “Calculate targets”.|“Million builds it” — a 7-day menu from the shared base or only from your foods. “I’ll build it” — put the menu together yourself, calories and macros add up automatically.|Any dish is easy to swap for a similar one by calories.|The day’s plan counts as eaten by itself — if you ate differently, edit that day: this is how Million sees on which days you drift from your target.",
      ],
    ],
    "mpnew": [
      [
        "План питания клиенту",
        "Выберите клиента и нажмите «Создать план».|Задайте норму КБЖУ, соберите меню (или «Составить меню») и отправьте клиенту ссылкой.",
      ],
      [
        "План харчування клієнту",
        "Виберіть клієнта й натисніть «Створити план».|Задайте норму КБЖВ, зберіть меню (або «Скласти меню») і надішліть клієнту посиланням.",
      ],
      [
        "Client meal plan",
        "Choose the client and tap “Create plan”.|Set the macro targets, build the menu (or “Build menu”) and send it to the client as a link.",
      ],
    ],
    "wk": [
      [
        "Прошедшая тренировка",
        "Подробный список подходов, весов, повторов и времени отдыха.|✏️ у упражнения — поправить цифры.|«Перенести на следующую неделю» — повторить занятие с теми же упражнениями и весами.",
      ],
      [
        "Минуле тренування",
        "Детальний список підходів, ваг, повторів і часу відпочинку.|✏️ біля вправи — поправити цифри.|«Перенести на наступний тиждень» — повторити заняття з тими самими вправами й вагами.",
      ],
      [
        "Past workout",
        "A detailed list of sets, weights, reps and rest times.|✏️ next to an exercise — fix the numbers.|“Repeat next week” — repeat the workout with the same exercises and weights.",
      ],
    ],
    "rep": [
      [
        "Отчёт клиента",
        "Показывает процент выполнения плана, общий тоннаж, время работы и отдыха, подходы по каждому упражнению.|«Изменить план» — создать следующую тренировку на основе реальных весов клиента.",
      ],
      [
        "Звіт клієнта",
        "Показує відсоток виконання плану, загальний тоннаж, час роботи й відпочинку, підходи в кожній вправі.|«Змінити план» — створити наступне тренування на основі реальних ваг клієнта.",
      ],
      [
        "Client report",
        "Shows how much of the plan was done, total tonnage, work and rest time, and the sets of each exercise.|“Edit plan” — create the next workout from the client’s real weights.",
      ],
    ],
    "cladd": [
      [
        "Новый клиент",
        "Достаточно указать имя — ник в Telegram и заметку можно добавить позже.|После этого откроется карточка клиента для создания планов, программы и питания.",
      ],
      [
        "Новий клієнт",
        "Достатньо вказати ім’я — нік у Telegram і нотатку можна додати пізніше.|Після цього відкриється картка клієнта для створення планів, програми й харчування.",
      ],
      [
        "New client",
        "A name is enough — the Telegram username and a note can be added later.|Then the client card opens for creating plans, a program and nutrition.",
      ],
    ],
    "conv": [
      [
        "Конвертер кг / lb",
        "Мгновенно переводит килограммы в фунты и обратно.|«Для этого упражнения» — переключить единицы только для одного конкретного упражнения.",
      ],
      [
        "Конвертер кг / lb",
        "Миттєво переводить кілограми у фунти й навпаки.|«Для цієї вправи» — перемкнути одиниці лише для однієї конкретної вправи.",
      ],
      [
        "kg / lb converter",
        "Instantly converts kilograms to pounds and back.|“For this exercise” — switch units for this one exercise only.",
      ],
    ],
    "exswap": [
      ["Замена упражнения", "Выберите аналог из списка или через поиск.|Замена автоматически обновится во всех неделях программы."],
      ["Заміна вправи", "Виберіть аналог зі списку або через пошук.|Заміна автоматично оновиться в усіх тижнях програми."],
      ["Exercise swap", "Pick an alternative from the list or via search.|The swap updates automatically in every week of the program."],
    ],
    "swap": [
      ["Перенос тренировки", "Перенесите занятие на свободную дату или поменяйте его местами с другой запланированной тренировкой."],
      ["Перенесення тренування", "Перенесіть заняття на вільну дату або поміняйте його місцями з іншим запланованим тренуванням."],
      ["Move workout", "Move the workout to a free date or swap it with another planned workout."],
    ],
  },
  U0 = {
    qtrain: "qtrain",
    clqtrain: "clqtrain",
    brand: "brand",
    recv: "client",
    recvW: "client",
    plan: "plan",
    ppick: "plan",
    gmadd: "man",
    clcard: "clcard",
    clhist: "clhist",
    clfood: "clfood",
    share: "share",
    meas: "meas",
    tgt: "tgt",
    mpnew: "mpnew",
    fmq: "fmq",
    wk: "wk",
    rep: "rep",
    swap: "swap",
    conv: "conv",
    cladd: "cladd",
    aswap: "exswap",
    gswap: "exswap",
  };
function Ld(t) {
  if (!t) return "";
  if (t === "plan" && o.pe && o.pe._tpl != null) return "mtpl" + (o.pe._hw ? "c" : "");
  if (t === "gen" || t === "gmadd") {
    const c = o.home === "coach" && o.gen && String(o.gen.who || "").trim() ? "c" : "";
    return (o.gen && o.gen.mode === "man" ? "man" : "gen") + c;
  }
  const e = String(t).split(":")[0];
  return U0[e] || "";
}
function di() {
  return o.tab === "train" ? (o.home === "coach" ? "coach" : o.act ? "train" : "home") : o.tab;
}
/* screen help goes after the coach notices: a notice card is always first on the home (owner 12.12) */ function HbI(v, h) {
  const b = v.querySelector(":scope>.ntl") || v.querySelector(".wbar") || v.querySelector(".hswr") || v.querySelector(".fhd");
  b ? b.insertAdjacentHTML("afterend", h) : v.insertAdjacentHTML("afterbegin", h);
}
const HbL = t => {
  const m = t.match(/^([^:«»“”?]{2,48}): /);
  return m ? "<b>" + y(m[1]) + ":</b> " + y(t.slice(m[0].length)) : y(t);
};
function pi(t, F) {
  const e = ci[t];
  if (!e) return "";
  const n = e[Q === "uk" ? 1 : Q === "en" ? 2 : 0];
  return (
    (F
      ? '<details class="kbnote helpbox hbf" id="helpbox" style="margin:0 0 12px"><summary><b>❔ ' +
        a("Как это работает") +
        '</b><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg></summary>'
      : '<div class="kbnote helpbox" id="helpbox" style="margin:0 0 12px"><p><b>❔ ' + y(n[0]) + "</b></p>") +
    '<ul style="margin:6px 0 0;padding-left:18px">' +
    n[1]
      .split("|")
      .reduce(
        (h, s) =>
          s[0] === "-"
            ? h.replace(
                /(<\/ul>)?<\/li>$/,
                (m, u) =>
                  (u ? "" : '<ul style="margin:2px 0 0;padding-left:16px;list-style:circle">') +
                  '<li style="margin:3px 0">' +
                  HbL(s.slice(1).trim()) +
                  "</li></ul></li>",
              )
            : h + '<li style="margin:4px 0">' + HbL(s) + "</li>",
        "",
      ) +
    '</ul><button class="link" style="margin-top:6px" data-a="help" data-x="x">' +
    a("Понятно") +
    '</button> <button class="link uhtgl" style="margin:6px 0 0 14px" data-a="uhtog">' +
    Od() +
    "</button>" +
    (F ? "</details>" : "</div>")
  );
}
const Od = () => "💡 " + a(qn ? "Выключить подсказки под функциями" : "Включить подсказки под функциями");
function K0() {
  const t = w("#sheetHelp");
  if (!t) return;
  const e = Ld(Jt);
  ((t.hidden = !1), (t.dataset.x = "s:" + (e || "")), t.classList.toggle("hqon", qn), Pd());
}
const Yl = { rcpick: "#rcn", shpick: "#shn", mcpick: "#mcn", mwpick: "#mwname", gwhopick: "#gwho", pwhopick: "#pwhoname" };
function Ps() {
  try {
    for (const t in Yl) {
      const e = document.querySelectorAll('.addpills button[data-a="' + t + '"]');
      if (!e.length) continue;
      const n = w(Yl[t]),
        s = (n ? n.value : "").trim().toLowerCase();
      e.forEach(i =>
        i.setAttribute(
          "aria-pressed",
          String(
            !!s &&
              String(i.dataset.x || "")
                .trim()
                .toLowerCase() === s,
          ),
        ),
      );
    }
  } catch {}
}
document.addEventListener("input", t => {
  const e = t.target;
  e && e.id && Object.values(Yl).includes("#" + e.id) && Ps();
});
