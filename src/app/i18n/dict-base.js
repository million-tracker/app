const B = window.Telegram && window.Telegram.WebApp,
  ht = !!(B && B.initData),
  Q = (() => {
    let t = null;
    try {
      t = localStorage.getItem("tb_lang");
    } catch {}
    if (t === "ru" || t === "uk" || t === "en") return t;
    let e = "";
    try {
      e = (ht && B.initDataUnsafe && B.initDataUnsafe.user && B.initDataUnsafe.user.language_code) || navigator.language || "";
    } catch {}
    return ((e = String(e).toLowerCase().slice(0, 2)), e === "uk" ? "uk" : e === "ru" || e === "be" || e === "kk" ? "ru" : "en");
  })(),
  g = {
    uk: {
      кг: "кг",
      " ч ": " год ",
      " мин": " хв",
      " ккал": " ккал",
      Р: "Р",
      "Разминочный подход": "Розминковий підхід",
      "Рабочий подход ": "Робочий підхід ",
      ", отдых перед ним ": ", відпочинок перед ним ",
      '<div class="plates"><span class="pl-note">Легче грифа (': '<div class="plates"><span class="pl-note">Легше за гриф (',
      "На сторону: ": "На кожен бік: ",
      "Пустой гриф": "Порожній гриф",
      '<div class="plates"><span class="pl-note">Легче олимпийского грифа (20 кг)</span></div>':
        '<div class="plates"><span class="pl-note">Легше за олімпійський гриф (20 кг)</span></div>',
      ' кг"></span>': ' кг"></span>',
      " кг": " кг",
      "Жим лёжа": "Жим лежачи",
      "Присед со штангой": "Присідання зі штангою",
      "Тяга верхнего блока": "Тяга верхнього блока",
      "Жим гантелей сидя": "Жим гантелей сидячи",
      Ноги: "Ноги",
      "Грудь и плечи": "Груди та плечі",
      "Верх тела": "Верх тіла",
      Иван: "Іван",
      "Спина и плечи": "Спина та плечі",
      '<div class="demo"><span>Это примеры тренировок, чтобы было видно, как всё выглядит.</span><button data-a="cleardemo">Очистить</button></div>':
        '<div class="demo"><span>Це приклади тренувань, щоб було видно, як усе виглядає.</span><button data-a="cleardemo">Очистити</button></div>',
      "<h1>Запишем тренировку</h1>": "<h1>Запишемо тренування</h1>",
      '<p class="muted" style="margin:0">Вес и повторы кнопками, тоннаж и рабочие подходы считаются сами.</p>':
        '<p class="muted" style="margin:0">Вага й повтори кнопками, тоннаж і робочі підходи рахуються самі.</p>',
      '<button class="btn primary wide" data-a="start">Начать тренировку</button></section>':
        '<button class="btn primary wide" data-a="start">Почати тренування</button></section>',
      '<button class="bwrow" data-a="cal"><span>Калории считаются для веса <b>':
        '<button class="bwrow" data-a="cal"><span>Калорії рахуються для ваги <b>',
      '</b></span><span class="go">Изменить</span></button>': '</b></span><span class="go">Змінити</span></button>',
      '<button class="bwrow" data-a="cal"><span>Укажите свой вес, чтобы видеть калории за тренировку</span><span class="go">Указать</span></button>':
        '<button class="bwrow" data-a="cal"><span>Вкажіть свою вагу, щоб бачити калорії за тренування</span><span class="go">Вказати</span></button>',
      '<button class="bwrow" data-a="conv"><span>Вес в <b>': '<button class="bwrow" data-a="conv"><span>Вага в <b>',
      "фунтах (lb)": "фунтах (lb)",
      килограммах: "кілограмах",
      '</b> · конвертер кг ⇄ lb</span><span class="go">Открыть</span></button>':
        '</b> · конвертер кг ⇄ lb</span><span class="go">Відкрити</span></button>',
      '<h2>За 7 дней</h2><div class="tiles">': '<h2>За 7 днів</h2><div class="tiles">',
      "</span><small>тренировок</small></div>": "</span><small>тренувань</small></div>",
      "</span><small>рабочих подходов</small></div>": "</span><small>робочих підходів</small></div>",
      "тыс. lb тоннаж": "тис. lb тоннаж",
      "тонн тоннаж": "тонн тоннаж",
      '<h2>Запланировано</h2><div class="stack">': '<h2>Заплановано</h2><div class="stack">',
      '<button class="addex" data-a="pnew">+ Запланировать тренировку</button></div>':
        '<button class="addex" data-a="pnew">+ Запланувати тренування</button></div>',
      '<h2>Планы для клиентов</h2><div class="stack">': '<h2>Плани для клієнтів</h2><div class="stack">',
      '<button class="addex" data-a="pnew" data-x="client">+ План для клиента</button></div>':
        '<button class="addex" data-a="pnew" data-x="client">+ План для клієнта</button></div>',
      '<h2>Отчёты клиентов</h2><div class="stack">': '<h2>Звіти клієнтів</h2><div class="stack">',
      "<h2>Последняя тренировка</h2>": "<h2>Останнє тренування</h2>",
      '</div><div class="live">идёт тренировка<span id="kcalLive">': '</div><div class="live">триває тренування<span id="kcalLive">',
      "</b>общий тоннаж · ": "</b>загальний тоннаж · ",
      " подх.": " підх.",
      "<br>средний отдых ": "<br>середній відпочинок ",
      " из ": " з ",
      " раб. подх.": " роб. підх.",
      "нет подходов": "немає підходів",
      '<div><div class="target">План</div>': '<div><div class="target">План</div>',
      '" aria-label="Меньше вес">−</button><label><input id="w" data-x="':
        '" aria-label="Менша вага">−</button><label><input id="w" data-x="',
      '" aria-label="Вес, ': '" aria-label="Вага, ',
      '" aria-label="Больше вес">+</button></div>': '" aria-label="Більша вага">+</button></div>',
      '" aria-label="Минус повтор">−</button><label><input id="r" data-x="':
        '" aria-label="Мінус повтор">−</button><label><input id="r" data-x="',
      '" aria-label="Повторы"><span>повт.</span></label><button data-a="r+" data-x="':
        '" aria-label="Повтори"><span>повт.</span></label><button data-a="r+" data-x="',
      '" aria-label="Плюс повтор">+</button></div>': '" aria-label="Плюс повтор">+</button></div>',
      "</b> · <u>конвертер</u></button>": "</b> · <u>конвертер</u></button>",
      '">Разминка</button>': '">Розминка</button>',
      "Записать разминку": "Записати розминку",
      "Записать подход ": "Записати підхід ",
      '">Удалить последний подход</button>': '">Видалити останній підхід</button>',
      '<button class="addex" data-a="addex">+ Добавить упражнение</button>':
        '<button class="addex" data-a="addex">+ Додати вправу</button>',
      "Нажмите ещё раз, чтобы завершить": "Натисніть ще раз, щоб завершити",
      "Нажмите ещё раз, чтобы отменить": "Натисніть ще раз, щоб скасувати",
      "Завершить тренировку": "Завершити тренування",
      "Отменить тренировку": "Скасувати тренування",
      " мин · ": " хв · ",
      " раб. подходов": " роб. підходів",
      "Эта неделя": "Цей тиждень",
      "Прошлая неделя": "Минулий тиждень",
      " нед. назад": " тиж. тому",
      '<div class="week"><div class="week-head"><button data-a="wkprev" aria-label="Предыдущая неделя">‹</button><div><b>':
        '<div class="week"><div class="week-head"><button data-a="wkprev" aria-label="Попередній тиждень">‹</button><div><b>',
      '<button data-a="wknext" aria-label="Следующая неделя"': '<button data-a="wknext" aria-label="Наступний тиждень"',
      план: "план",
      т: "т",
      да: "так",
      ", тренировка": ", тренування",
      тренировка: "тренування",
      тренировки: "тренування",
      тренировок: "тренувань",
      "</b> раб. подходов · <b>": "</b> роб. підходів · <b>",
      "</b> ккал": "</b> ккал",
      "На этой неделе тренировок нет": "Цього тижня тренувань немає",
      "Этот день ещё впереди.": "Цей день ще попереду.",
      "Сегодня тренировки ещё не было.": "Сьогодні тренування ще не було.",
      "В этот день тренировки не было.": "Цього дня тренування не було.",
      '">+ Запланировать на этот день</button>': '">+ Запланувати на цей день</button>',
      '<div class="empty" style="margin-top:16px">Здесь появятся завершённые тренировки.<br>Начните первую на вкладке «Тренировка».</div>':
        '<div class="empty" style="margin-top:16px">Тут з’являться завершені тренування.<br>Почніть перше на вкладці «Тренування».</div>',
      '<h2 style="margin-top:28px">Все тренировки</h2>': '<h2 style="margin-top:28px">Усі тренування</h2>',
      '<div class="chart"><div class="cap">График появится после второй тренировки с этим упражнением.</div></div>':
        '<div class="chart"><div class="cap">Графік з’явиться після другого тренування з цією вправою.</div></div>',
      '" role="img" aria-label="Расчётный разовый максимум по тренировкам">':
        '" role="img" aria-label="Розрахунковий разовий максимум за тренуваннями">',
      '</svg><div class="cap">Расчётный 1ПМ (формула Эпли) по лучшему подходу каждой тренировки, ':
        '</svg><div class="cap">Розрахунковий 1ПМ (формула Еплі) за найкращим підходом кожного тренування, ',
      '<div class="empty">Прогресс появится после первой завершённой тренировки.</div>':
        '<div class="empty">Прогрес з’явиться після першого завершеного тренування.</div>',
      "</span><small>макс. вес, ": "</span><small>макс. вага, ",
      "</span><small>~1ПМ, ": "</span><small>~1ПМ, ",
      "</span><small>рабочих подходов</small></div></div>": "</span><small>робочих підходів</small></div></div>",
      '</div><h2>По тренировкам</h2><div class="rows">': '</div><h2>За тренуваннями</h2><div class="rows">',
      '</span><span class="muted">лучший <span class="num" style="color:var(--fg)">':
        '</span><span class="muted">найкращий <span class="num" style="color:var(--fg)">',
      '</span></span><span class="num">~1ПМ ': '</span></span><span class="num">~1ПМ ',
      '</h1><p class="muted" style="margin:0 0 14px;font-size:13px">общий тоннаж за тренировку · ':
        '</h1><p class="muted" style="margin:0 0 14px;font-size:13px">загальний тоннаж за тренування · ',
      " рабочих подходов · ": " робочих підходів · ",
      ' упр.</p><div class="tiles two">': ' впр.</p><div class="tiles two">',
      "</span><small>время тренировки</small></div>": "</span><small>час тренування</small></div>",
      "средний отдых · всего ": "середній відпочинок · усього ",
      "отдых не записан": "відпочинок не записано",
      "</span><small>ккал (оценка)</small></div>": "</span><small>ккал (оцінка)</small></div>",
      '<button class="tile" style="text-align:left" data-a="cal"><span class="num">—</span><small>ккал: укажите свой вес</small></button>':
        '<button class="tile" style="text-align:left" data-a="cal"><span class="num">—</span><small>ккал: вкажіть свою вагу</small></button>',
      '</div><div class="meta">рабочих подходов ': '</div><div class="meta">робочих підходів ',
      " · средний отдых ": " · середній відпочинок ",
      '<p class="note">Время рядом с подходом: сколько длился отдых перед ним.</p>':
        '<p class="note">Час біля підходу: скільки тривав відпочинок перед ним.</p>',
      '">Отправить отчёт тренеру</button>': '">Надіслати звіт тренеру</button>',
      "Нажмите ещё раз, чтобы удалить": "Натисніть ще раз, щоб видалити",
      "Удалить тренировку": "Видалити тренування",
      '<button class="btn primary wide" style="margin-top:16px" data-a="close">Готово</button>':
        '<button class="btn primary wide" style="margin-top:16px" data-a="close">Готово</button>',
      повторение: "повторення",
      повторения: "повторення",
      повторений: "повторень",
      "-й": "-й",
      " подход</span>": " підхід</span>",
      "без веса": "без ваги",
      " повт.": " повт.",
      ', меньше">−</button><div><input class="mi" data-pi="': ', менше">−</button><div><input class="mi" data-pi="',
      ' aria-label="Подход ': ' aria-label="Підхід ',
      ', больше">+</button></div>': ', більше">+</button></div>',
      вес: "вага",
      "повт.": "повт.",
      повторы: "повтори",
      '" aria-label="Удалить подход ': '" aria-label="Видалити підхід ',
      'Для: <span class="who">': 'Для: <span class="who">',
      "План на сегодня": "План на сьогодні",
      "Пропущенный план · ": "Пропущений план · ",
      "План · ": "План · ",
      " · от тренера": " · від тренера",
      '">Отправить</button><button class="btn" data-a="pedit" data-x="': '">Надіслати</button><button class="btn" data-a="pedit" data-x="',
      '">Изменить</button></div>': '">Змінити</button></div>',
      "Отчёт получен · план выполнен на ": "Звіт отримано · план виконано на ",
      "% · открыть</button>": "% · відкрити</button>",
      '<div class="note" style="margin:0">Отправлено ': '<div class="note" style="margin:0">Надіслано ',
      ", ждём отчёт</div>": ", чекаємо звіт</div>",
      '">Начать по плану</button>': '">Почати за планом</button>',
      Тренировка: "Тренування",
      '">Изменить</button>': '">Змінити</button>',
      "Изменить план": "Змінити план",
      "Новый план": "Новий план",
      '<div><label class="flabel" for="pdate">Дата</label><input class="field" type="date" id="pdate" value="':
        '<div><label class="flabel" for="pdate">Дата</label><input class="field" type="date" id="pdate" value="',
      '<div><label class="flabel" for="pname">Название, если нужно</label><input class="field" id="pname" maxlength="30" value="':
        '<div><label class="flabel" for="pname">Назва, якщо потрібно</label><input class="field" id="pname" maxlength="30" value="',
      '" placeholder="Например, «Грудь и спина»" autocomplete="off" style="font:600 16px var(--body)"></div></div>':
        '" placeholder="Наприклад, «Груди та спина»" autocomplete="off" style="font:600 16px var(--body)"></div></div>',
      '<h2>Для кого</h2><div class="seg two"><button data-a="pwho" data-x="me" aria-pressed="':
        '<h2>Для кого</h2><div class="seg two"><button data-a="pwho" data-x="me" aria-pressed="',
      '"><b>Для себя</b><small>появится в вашем календаре</small></button>':
        '"><b>Для себе</b><small>з’явиться у вашому календарі</small></button>',
      '"><b>Для клиента</b><small>отправите ссылкой в Telegram</small></button></div>':
        '"><b>Для клієнта</b><small>надішлете посиланням у Telegram</small></button></div>',
      '<div style="margin-top:10px"><label class="flabel" for="pwhoname">Имя клиента</label><input class="field" id="pwhoname" maxlength="30" value="':
        '<div style="margin-top:10px"><label class="flabel" for="pwhoname">Ім’я клієнта</label><input class="field" id="pwhoname" maxlength="30" value="',
      '" placeholder="Например, Иван" autocomplete="off" style="font:600 16px var(--body)">':
        '" placeholder="Наприклад, Іван" autocomplete="off" style="font:600 16px var(--body)">',
      '<h2>Упражнения</h2><div class="stack">': '<h2>Вправи</h2><div class="stack">',
      '<div class="empty sm">Добавьте упражнения ниже.</div>': '<div class="empty sm">Додайте вправи нижче.</div>',
      ' подх.</span></b><button data-a="prm" data-x="': ' підх.</span></b><button data-a="prm" data-x="',
      '" aria-label="Убрать упражнение">×</button></div>': '" aria-label="Прибрати вправу">×</button></div>',
      '">+ Подход</button>': '">+ Підхід</button>',
      "</div><h2>Добавить упражнение</h2>": "</div><h2>Додати вправу</h2>",
      '<div class="newex" style="margin-top:10px"><input id="pnewex" maxlength="80" placeholder="Новое упражнение" autocomplete="off"><button class="btn" data-a="paddnew">Добавить</button></div>':
        '<div class="newex" style="margin-top:10px"><input id="pnewex" maxlength="80" placeholder="Нова вправа" autocomplete="off"><button class="btn" data-a="paddnew">Додати</button></div>',
      '<div class="err" id="perr"></div><button class="btn primary wide" style="margin-top:4px" data-a="psave">Сохранить план</button>':
        '<div class="err" id="perr"></div><button class="btn primary wide" style="margin-top:4px" data-a="psave">Зберегти план</button>',
      "Удалить план": "Видалити план",
      Клиент: "Клієнт",
      '">план ': '">план ',
      " раб. подходов · ": " роб. підходів · ",
      " мин</div></div>": " хв</div></div>",
      '<div class="demo"><span>Так отчёт увидит тренер, когда откроет ссылку.</span></div>':
        '<div class="demo"><span>Так звіт побачить тренер, коли відкриє посилання.</span></div>',
      '<div class="eyebrow">Отчёт · ': '<div class="eyebrow">Звіт · ',
      "</span><small>план выполнен</small></div>": "</span><small>план виконано</small></div>",
      "</span><small>общий тоннаж, ": "</span><small>загальний тоннаж, ",
      "</span><small>средний отдых</small></div></div>": "</span><small>середній відпочинок</small></div></div>",
      '<p class="muted" style="margin:10px 2px 0;font-size:13px">Рабочих подходов: ':
        '<p class="muted" style="margin:10px 2px 0;font-size:13px">Робочих підходів: ',
      '</div><div class="target" style="margin-top:4px">Сделано</div>': '</div><div class="target" style="margin-top:4px">Зроблено</div>',
      '<div class="target">Вне плана</div>': '<div class="target">Поза планом</div>',
      "Ниже плана": "Нижче плану",
      " Отдых перед подходом ": " Відпочинок перед підходом ",
      '<div class="meta miss">Не выполнено</div>': '<div class="meta miss">Не виконано</div>',
      '<button class="btn primary wide" style="margin-top:16px" data-a="racR">Сохранить отчёт</button><button class="btn wide" style="margin-top:8px" data-a="close">Не сейчас</button>':
        '<button class="btn primary wide" style="margin-top:16px" data-a="racR">Зберегти звіт</button><button class="btn wide" style="margin-top:8px" data-a="close">Не зараз</button>',
      "Удалить отчёт": "Видалити звіт",
      '<button class="btn wide" style="margin-top:16px" data-a="close">Закрыть</button>':
        '<button class="btn wide" style="margin-top:16px" data-a="close">Закрити</button>',
      '<p class="note">Красная рамка у подхода: меньше повторов или веса, чем в плане.</p>':
        '<p class="note">Червона рамка в підходу: менше повторів або ваги, ніж у плані.</p>',
      Скопировано: "Скопійовано",
      "Выделено, скопируйте": "Виділено, скопіюйте",
      '<h3>Отправить план клиенту</h3><p class="muted" style="margin:6px 0 14px;font-size:14px">':
        '<h3>Надіслати план клієнту</h3><p class="muted" style="margin:6px 0 14px;font-size:14px">',
      '<button class="btn primary wide" data-a="sendtg">Выбрать чат в Telegram</button>':
        '<button class="btn primary wide" data-a="sendtg">Вибрати чат у Telegram</button>',
      '<label class="flabel" for="linkbox" style="margin-top:14px">Ссылка на план</label><textarea class="linkbox" id="linkbox" rows="3" readonly>':
        '<label class="flabel" for="linkbox" style="margin-top:14px">Посилання на план</label><textarea class="linkbox" id="linkbox" rows="3" readonly>',
      '<div class="btnrow" style="margin-top:8px"><button class="btn" data-a="copylink">Скопировать</button><button class="btn" data-a="rprev">Как увидит клиент</button></div>':
        '<div class="btnrow" style="margin-top:8px"><button class="btn" data-a="copylink">Скопіювати</button><button class="btn" data-a="rprev">Як побачить клієнт</button></div>',
      '<p class="note">План появится у клиента на ': '<p class="note">План з’явиться в клієнта на ',
      " с вашими весами и подходами. После тренировки клиент сможет отправить вам отчёт.</p>":
        " з вашими вагами та підходами. Після тренування клієнт зможе надіслати вам звіт.</p>",
      '<div class="demo"><span>Так план увидит клиент, когда откроет ссылку.</span></div>':
        '<div class="demo"><span>Так план побачить клієнт, коли відкриє посилання.</span></div>',
      "Тренер ": "Тренер ",
      Тренер: "Тренер",
      ' прислал тренировку</div><h1 style="margin:6px 0 4px">': ' надіслав тренування</div><h1 style="margin:6px 0 4px">',
      '<p class="note">На этот день у вас уже есть план «': '<p class="note">На цей день у вас уже є план «',
      "». Он будет заменён.</p>": "». Його буде замінено.</p>",
      '<button class="btn primary wide" style="margin-top:16px" data-a="racc">Добавить в мои планы</button><button class="btn wide" style="margin-top:8px" data-a="close">Не сейчас</button>':
        '<button class="btn primary wide" style="margin-top:16px" data-a="racc">Додати до моїх планів</button><button class="btn wide" style="margin-top:8px" data-a="close">Не зараз</button>',
      "Отчёт о тренировке": "Звіт про тренування",
      " (план ": " (план ",
      "только разминка": "лише розминка",
      ": не выполнено": ": не виконано",
      "Общий тоннаж: ": "Загальний тоннаж: ",
      " · рабочих подходов: ": " · робочих підходів: ",
      "Время тренировки: ": "Час тренування: ",
      " · средний отдых: ": " · середній відпочинок: ",
      '<h3>Не удалось открыть отчёт</h3><p class="muted">Ссылка повреждена. Попросите клиента отправить отчёт ещё раз.</p><button class="btn wide" data-a="close">Закрыть</button>':
        '<h3>Не вдалося відкрити звіт</h3><p class="muted">Посилання пошкоджене. Попросіть клієнта надіслати звіт ще раз.</p><button class="btn wide" data-a="close">Закрити</button>',
      '<h3>Не удалось открыть план</h3><p class="muted">Ссылка повреждена. Попросите тренера отправить её ещё раз.</p><button class="btn wide" data-a="close">Закрыть</button>':
        '<h3>Не вдалося відкрити план</h3><p class="muted">Посилання пошкоджене. Попросіть тренера надіслати його ще раз.</p><button class="btn wide" data-a="close">Закрити</button>',
      '<h3>Килограммы и фунты</h3><p class="muted" style="margin:6px 0 16px;font-size:14px">1 кг = 2,2046 lb · 1 lb = 0,4536 кг</p>':
        '<h3>Кілограми та фунти</h3><p class="muted" style="margin:6px 0 16px;font-size:14px">1 кг = 2,2046 lb · 1 lb = 0,4536 кг</p>',
      '<div class="conv2"><label><span class="flabel">Килограммы</span><input class="field" id="ckg" inputmode="decimal" value="':
        '<div class="conv2"><label><span class="flabel">Кілограми</span><input class="field" id="ckg" inputmode="decimal" value="',
      '<span class="eq">=</span><label><span class="flabel">Фунты (lb)</span><input class="field" id="clb" inputmode="decimal" value="':
        '<span class="eq">=</span><label><span class="flabel">Фунти (lb)</span><input class="field" id="clb" inputmode="decimal" value="',
      '<h2 style="margin-top:20px">Показывать вес в приложении</h2><div class="seg two">':
        '<h2 style="margin-top:20px">Показувати вагу в застосунку</h2><div class="seg two">',
      '"><b>Килограммы</b><small>шаг 2,5 кг, гриф 20 кг</small></button>':
        '"><b>Кілограми</b><small>крок 2,5 кг, гриф 20 кг</small></button>',
      '"><b>Фунты</b><small>шаг 5 lb, гриф 45 lb</small></button></div>':
        '"><b>Фунти</b><small>крок 5 lb, гриф 45 lb</small></button></div>',
      '<p class="muted" style="font-size:12px;margin:12px 2px 0">Тренировки хранятся в килограммах. При переключении меняется только отображение, старые записи не теряются.</p>':
        '<p class="muted" style="font-size:12px;margin:12px 2px 0">Тренування зберігаються в кілограмах. Під час перемикання змінюється лише відображення, старі записи не губляться.</p>',
      Лёгкая: "Легка",
      "много отдыха, тренажёры": "багато відпочинку, тренажери",
      Средняя: "Середня",
      "обычная силовая": "звичайна силова",
      Высокая: "Висока",
      "тяжёлые веса, короткий отдых": "важкі ваги, короткий відпочинок",
      '<h3>Калории</h3><p class="muted" style="margin:6px 0 16px;font-size:14px">Приложение оценит расход за тренировку по вашему весу, длительности и интенсивности.</p>':
        '<h3>Калорії</h3><p class="muted" style="margin:6px 0 16px;font-size:14px">Застосунок оцінить витрату за тренування за вашою вагою, тривалістю та інтенсивністю.</p>',
      '<label class="flabel" for="bw">Ваш вес, ': '<label class="flabel" for="bw">Ваша вага, ',
      '" placeholder="Например, 75" autocomplete="off"><div class="err" id="bwerr"></div>':
        '" placeholder="Наприклад, 75" autocomplete="off"><div class="err" id="bwerr"></div>',
      '<h2 style="margin-top:12px">Обычная интенсивность</h2><div class="seg">':
        '<h2 style="margin-top:12px">Звичайна інтенсивність</h2><div class="seg">',
      '<button class="btn primary wide" style="margin-top:16px" data-a="savecal">Сохранить</button>':
        '<button class="btn primary wide" style="margin-top:16px" data-a="savecal">Зберегти</button>',
      '<p class="muted" style="font-size:12px;margin:12px 2px 0">Расчёт: MET × вес тела × время тренировки. MET для силовых тренировок: 3,5, 5 и 6 (Compendium of Physical Activities). Это оценка, погрешность 20–30%. Точнее считают часы или пульсометр.</p>':
        '<p class="muted" style="font-size:12px;margin:12px 2px 0">Розрахунок: MET × вага тіла × час тренування. MET для силових тренувань: 3,5, 5 і 6 (Compendium of Physical Activities). Це оцінка, похибка 20–30%. Точніше рахують годинник або пульсометр.</p>',
      '<h3 style="margin-bottom:12px">Добавить упражнение</h3><div class="newex"><input id="newex" maxlength="80" placeholder="Название, например «Жим лёжа»" autocomplete="off"><button class="btn primary" data-a="newex">Добавить</button></div>':
        '<h3 style="margin-bottom:12px">Додати вправу</h3><div class="newex"><input id="newex" maxlength="80" placeholder="Назва, наприклад «Жим лежачи»" autocomplete="off"><button class="btn primary" data-a="newex">Додати</button></div>',
      '<h2>Ваши упражнения</h2><div class="exlist">': '<h2>Ваші вправи</h2><div class="exlist">',
      "цель ": "ціль ",
      "Пора к подходу": "Час до підходу",
      Отдых: "Відпочинок",
      '<h3>План не помещается в ссылку</h3><p class="muted">Telegram ограничивает длину ссылки. Сократите названия упражнений или разделите план на два дня.</p><button class="btn wide" data-a="close">Понятно</button>':
        '<h3>План не вміщується в посилання</h3><p class="muted">Telegram обмежує довжину посилання. Скоротіть назви вправ або розділіть план на два дні.</p><button class="btn wide" data-a="close">Зрозуміло</button>',
      "Тренировка на ": "Тренування на ",
      "». Нажмите на ссылку, чтобы добавить её в приложение.": "». Натисніть на посилання, щоб додати його в застосунок.",
      "\n\nНажмите на ссылку, чтобы открыть отчёт в приложении.": `

Натисніть на посилання, щоб відкрити звіт у застосунку.`,
      '<h3>Отчёт для тренера</h3><textarea class="linkbox" id="repbox" rows="10" readonly style="font-family:var(--body);font-size:13px;margin-top:12px">':
        '<h3>Звіт для тренера</h3><textarea class="linkbox" id="repbox" rows="10" readonly style="font-family:var(--body);font-size:13px;margin-top:12px">',
      '<div class="btnrow" style="margin-top:10px"><button class="btn primary" data-a="copyrep">Скопировать</button>':
        '<div class="btnrow" style="margin-top:10px"><button class="btn primary" data-a="copyrep">Скопіювати</button>',
      '<button class="btn" data-a="rprevR">Как увидит тренер</button>': '<button class="btn" data-a="rprevR">Як побачить тренер</button>',
      '<p class="note">В Telegram эта кнопка сразу откроет выбор чата с тренером. Тренер нажмёт на ссылку, и отчёт сохранится в его приложении.</p>':
        '<p class="note">У Telegram ця кнопка одразу відкриє вибір чату з тренером. Тренер натисне на посилання, і звіт збережеться в його застосунку.</p>',
      "Укажите имя клиента.": "Вкажіть ім’я клієнта.",
      "Выберите дату.": "Виберіть дату.",
      "Добавьте хотя бы одно упражнение.": "Додайте хоча б одну вправу.",
      "На ": "На ",
      " уже есть план. Выберите другую дату или измените тот план.": " уже є план. Виберіть іншу дату або змініть той план.",
      "Введите вес от 30 до 300 кг (от 66 до 660 lb).": "Введіть вагу від 30 до 300 кг (від 66 до 660 lb).",
      "Введите вес от 30 до 300 кг.": "Введіть вагу від 30 до 300 кг.",
      "Тренировка завершена": "Тренування завершено",
      "Цель отдыха меньше на 15 секунд": "Ціль відпочинку менша на 15 секунд",
      "Цель отдыха больше на 15 секунд": "Ціль відпочинку більша на 15 секунд",
      Скрыть: "Сховати",
      Разделы: "Розділи",
      История: "Історія",
      Прогресс: "Прогрес",
      Трекер: "Трекер",
      Язык: "Мова",
      Изменить: "Змінити",
      "Язык интерфейса": "Мова інтерфейсу",
      "Приложение перезапустится на выбранном языке. Тренировки и планы сохранятся.":
        "Застосунок перезапуститься вибраною мовою. Тренування та плани збережуться.",
    },
    en: {
      кг: "kg",
      " ч ": " h ",
      " мин": " min",
      " ккал": " kcal",
      Р: "W",
      "Разминочный подход": "Warm-up set",
      "Рабочий подход ": "Working set ",
      ", отдых перед ним ": ", rest before it ",
      '<div class="plates"><span class="pl-note">Легче грифа (': '<div class="plates"><span class="pl-note">Lighter than the bar (',
      "На сторону: ": "Per side: ",
      "Пустой гриф": "Empty bar",
      '<div class="plates"><span class="pl-note">Легче олимпийского грифа (20 кг)</span></div>':
        '<div class="plates"><span class="pl-note">Lighter than an Olympic bar (20 kg)</span></div>',
      ' кг"></span>': ' kg"></span>',
      " кг": " kg",
      "Жим лёжа": "Bench press",
      "Присед со штангой": "Barbell squat",
      "Тяга верхнего блока": "Lat pulldown",
      "Жим гантелей сидя": "Seated dumbbell press",
      Ноги: "Legs",
      "Грудь и плечи": "Chest and shoulders",
      "Верх тела": "Upper body",
      Иван: "Ivan",
      "Спина и плечи": "Back and shoulders",
      '<div class="demo"><span>Это примеры тренировок, чтобы было видно, как всё выглядит.</span><button data-a="cleardemo">Очистить</button></div>':
        '<div class="demo"><span>These are sample workouts so you can see how everything looks.</span><button data-a="cleardemo">Clear</button></div>',
      "<h1>Запишем тренировку</h1>": "<h1>Log a workout</h1>",
      '<p class="muted" style="margin:0">Вес и повторы кнопками, тоннаж и рабочие подходы считаются сами.</p>':
        '<p class="muted" style="margin:0">Weight and reps with buttons. Tonnage and working sets are counted for you.</p>',
      '<button class="btn primary wide" data-a="start">Начать тренировку</button></section>':
        '<button class="btn primary wide" data-a="start">Start workout</button></section>',
      '<button class="bwrow" data-a="cal"><span>Калории считаются для веса <b>':
        '<button class="bwrow" data-a="cal"><span>Calories use body weight <b>',
      '</b></span><span class="go">Изменить</span></button>': '</b></span><span class="go">Change</span></button>',
      '<button class="bwrow" data-a="cal"><span>Укажите свой вес, чтобы видеть калории за тренировку</span><span class="go">Указать</span></button>':
        '<button class="bwrow" data-a="cal"><span>Enter your body weight to see calories per workout</span><span class="go">Set</span></button>',
      '<button class="bwrow" data-a="conv"><span>Вес в <b>': '<button class="bwrow" data-a="conv"><span>Weight in <b>',
      "фунтах (lb)": "pounds (lb)",
      килограммах: "kilograms",
      '</b> · конвертер кг ⇄ lb</span><span class="go">Открыть</span></button>':
        '</b> · kg ⇄ lb converter</span><span class="go">Open</span></button>',
      '<h2>За 7 дней</h2><div class="tiles">': '<h2>Last 7 days</h2><div class="tiles">',
      "</span><small>тренировок</small></div>": "</span><small>workouts</small></div>",
      "</span><small>рабочих подходов</small></div>": "</span><small>working sets</small></div>",
      "тыс. lb тоннаж": "k lb lifted",
      "тонн тоннаж": "tonnes lifted",
      '<h2>Запланировано</h2><div class="stack">': '<h2>Planned</h2><div class="stack">',
      '<button class="addex" data-a="pnew">+ Запланировать тренировку</button></div>':
        '<button class="addex" data-a="pnew">+ Plan a workout</button></div>',
      '<h2>Планы для клиентов</h2><div class="stack">': '<h2>Client plans</h2><div class="stack">',
      '<button class="addex" data-a="pnew" data-x="client">+ План для клиента</button></div>':
        '<button class="addex" data-a="pnew" data-x="client">+ Plan for a client</button></div>',
      '<h2>Отчёты клиентов</h2><div class="stack">': '<h2>Client reports</h2><div class="stack">',
      "<h2>Последняя тренировка</h2>": "<h2>Last workout</h2>",
      '</div><div class="live">идёт тренировка<span id="kcalLive">': '</div><div class="live">workout in progress<span id="kcalLive">',
      "</b>общий тоннаж · ": "</b>total tonnage · ",
      " подх.": " sets",
      "<br>средний отдых ": "<br>avg rest ",
      " из ": " of ",
      " раб. подх.": " working sets",
      "нет подходов": "no sets yet",
      '<div><div class="target">План</div>': '<div><div class="target">Plan</div>',
      '" aria-label="Меньше вес">−</button><label><input id="w" data-x="':
        '" aria-label="Less weight">−</button><label><input id="w" data-x="',
      '" aria-label="Вес, ': '" aria-label="Weight, ',
      '" aria-label="Больше вес">+</button></div>': '" aria-label="More weight">+</button></div>',
      '" aria-label="Минус повтор">−</button><label><input id="r" data-x="':
        '" aria-label="One rep less">−</button><label><input id="r" data-x="',
      '" aria-label="Повторы"><span>повт.</span></label><button data-a="r+" data-x="':
        '" aria-label="Reps"><span>reps</span></label><button data-a="r+" data-x="',
      '" aria-label="Плюс повтор">+</button></div>': '" aria-label="One rep more">+</button></div>',
      "</b> · <u>конвертер</u></button>": "</b> · <u>converter</u></button>",
      '">Разминка</button>': '">Warm-up</button>',
      "Записать разминку": "Log warm-up",
      "Записать подход ": "Log set ",
      '">Удалить последний подход</button>': '">Delete last set</button>',
      '<button class="addex" data-a="addex">+ Добавить упражнение</button>': '<button class="addex" data-a="addex">+ Add exercise</button>',
      "Нажмите ещё раз, чтобы завершить": "Tap again to finish",
      "Нажмите ещё раз, чтобы отменить": "Tap again to cancel",
      "Завершить тренировку": "Finish workout",
      "Отменить тренировку": "Cancel workout",
      " мин · ": " min · ",
      " раб. подходов": " working sets",
      "Эта неделя": "This week",
      "Прошлая неделя": "Last week",
      " нед. назад": " weeks ago",
      '<div class="week"><div class="week-head"><button data-a="wkprev" aria-label="Предыдущая неделя">‹</button><div><b>':
        '<div class="week"><div class="week-head"><button data-a="wkprev" aria-label="Previous week">‹</button><div><b>',
      '<button data-a="wknext" aria-label="Следующая неделя"': '<button data-a="wknext" aria-label="Next week"',
      план: "plan",
      т: "t",
      да: "yes",
      ", тренировка": ", workout",
      тренировка: "workout",
      тренировки: "workouts",
      тренировок: "workouts",
      "</b> раб. подходов · <b>": "</b> working sets · <b>",
      "</b> ккал": "</b> kcal",
      "На этой неделе тренировок нет": "No workouts this week",
      "Этот день ещё впереди.": "This day is still ahead.",
      "Сегодня тренировки ещё не было.": "No workout yet today.",
      "В этот день тренировки не было.": "No workout on this day.",
      '">+ Запланировать на этот день</button>': '">+ Plan for this day</button>',
      '<div class="empty" style="margin-top:16px">Здесь появятся завершённые тренировки.<br>Начните первую на вкладке «Тренировка».</div>':
        '<div class="empty" style="margin-top:16px">Finished workouts will appear here.<br>Start your first one on the Workout tab.</div>',
      '<h2 style="margin-top:28px">Все тренировки</h2>': '<h2 style="margin-top:28px">All workouts</h2>',
      '<div class="chart"><div class="cap">График появится после второй тренировки с этим упражнением.</div></div>':
        '<div class="chart"><div class="cap">The chart appears after your second workout with this exercise.</div></div>',
      '" role="img" aria-label="Расчётный разовый максимум по тренировкам">': '" role="img" aria-label="Estimated one-rep max by workout">',
      '</svg><div class="cap">Расчётный 1ПМ (формула Эпли) по лучшему подходу каждой тренировки, ':
        '</svg><div class="cap">Estimated 1RM (Epley formula) from the best set of each workout, ',
      '<div class="empty">Прогресс появится после первой завершённой тренировки.</div>':
        '<div class="empty">Progress appears after your first finished workout.</div>',
      "</span><small>макс. вес, ": "</span><small>max weight, ",
      "</span><small>~1ПМ, ": "</span><small>~1RM, ",
      "</span><small>рабочих подходов</small></div></div>": "</span><small>working sets</small></div></div>",
      '</div><h2>По тренировкам</h2><div class="rows">': '</div><h2>By workout</h2><div class="rows">',
      '</span><span class="muted">лучший <span class="num" style="color:var(--fg)">':
        '</span><span class="muted">best <span class="num" style="color:var(--fg)">',
      '</span></span><span class="num">~1ПМ ': '</span></span><span class="num">~1RM ',
      '</h1><p class="muted" style="margin:0 0 14px;font-size:13px">общий тоннаж за тренировку · ':
        '</h1><p class="muted" style="margin:0 0 14px;font-size:13px">total tonnage for the workout · ',
      " рабочих подходов · ": " working sets · ",
      ' упр.</p><div class="tiles two">': ' exercises</p><div class="tiles two">',
      "</span><small>время тренировки</small></div>": "</span><small>workout time</small></div>",
      "средний отдых · всего ": "avg rest · total ",
      "отдых не записан": "rest not recorded",
      "</span><small>ккал (оценка)</small></div>": "</span><small>kcal (estimate)</small></div>",
      '<button class="tile" style="text-align:left" data-a="cal"><span class="num">—</span><small>ккал: укажите свой вес</small></button>':
        '<button class="tile" style="text-align:left" data-a="cal"><span class="num">—</span><small>kcal: enter your weight</small></button>',
      '</div><div class="meta">рабочих подходов ': '</div><div class="meta">working sets ',
      " · средний отдых ": " · avg rest ",
      '<p class="note">Время рядом с подходом: сколько длился отдых перед ним.</p>':
        '<p class="note">Time next to a set: how long you rested before it.</p>',
      '">Отправить отчёт тренеру</button>': '">Send report to coach</button>',
      "Нажмите ещё раз, чтобы удалить": "Tap again to delete",
      "Удалить тренировку": "Delete workout",
      '<button class="btn primary wide" style="margin-top:16px" data-a="close">Готово</button>':
        '<button class="btn primary wide" style="margin-top:16px" data-a="close">Done</button>',
      повторение: "rep",
      повторения: "reps",
      повторений: "reps",
      "-й": "th",
      " подход</span>": " set</span>",
      "без веса": "no weight",
      " повт.": " reps",
      ', меньше">−</button><div><input class="mi" data-pi="': ', less">−</button><div><input class="mi" data-pi="',
      ' aria-label="Подход ': ' aria-label="Set ',
      ', больше">+</button></div>': ', more">+</button></div>',
      вес: "weight",
      "повт.": "reps",
      повторы: "reps",
      '" aria-label="Удалить подход ': '" aria-label="Delete set ',
      'Для: <span class="who">': 'For: <span class="who">',
      "План на сегодня": "Today's plan",
      "Пропущенный план · ": "Missed plan · ",
      "План · ": "Plan · ",
      " · от тренера": " · from coach",
      '">Отправить</button><button class="btn" data-a="pedit" data-x="': '">Send</button><button class="btn" data-a="pedit" data-x="',
      '">Изменить</button></div>': '">Edit</button></div>',
      "Отчёт получен · план выполнен на ": "Report received · plan ",
      "% · открыть</button>": "% done · open</button>",
      '<div class="note" style="margin:0">Отправлено ': '<div class="note" style="margin:0">Sent ',
      ", ждём отчёт</div>": ", waiting for report</div>",
      '">Начать по плану</button>': '">Start this plan</button>',
      Тренировка: "Workout",
      '">Изменить</button>': '">Edit</button>',
      "Изменить план": "Edit plan",
      "Новый план": "New plan",
      '<div><label class="flabel" for="pdate">Дата</label><input class="field" type="date" id="pdate" value="':
        '<div><label class="flabel" for="pdate">Date</label><input class="field" type="date" id="pdate" value="',
      '<div><label class="flabel" for="pname">Название, если нужно</label><input class="field" id="pname" maxlength="30" value="':
        '<div><label class="flabel" for="pname">Name (optional)</label><input class="field" id="pname" maxlength="30" value="',
      '" placeholder="Например, «Грудь и спина»" autocomplete="off" style="font:600 16px var(--body)"></div></div>':
        '" placeholder="e.g. Chest and back" autocomplete="off" style="font:600 16px var(--body)"></div></div>',
      '<h2>Для кого</h2><div class="seg two"><button data-a="pwho" data-x="me" aria-pressed="':
        '<h2>For whom</h2><div class="seg two"><button data-a="pwho" data-x="me" aria-pressed="',
      '"><b>Для себя</b><small>появится в вашем календаре</small></button>':
        '"><b>For me</b><small>appears in your calendar</small></button>',
      '"><b>Для клиента</b><small>отправите ссылкой в Telegram</small></button></div>':
        '"><b>For a client</b><small>send it as a Telegram link</small></button></div>',
      '<div style="margin-top:10px"><label class="flabel" for="pwhoname">Имя клиента</label><input class="field" id="pwhoname" maxlength="30" value="':
        '<div style="margin-top:10px"><label class="flabel" for="pwhoname">Client’s name</label><input class="field" id="pwhoname" maxlength="30" value="',
      '" placeholder="Например, Иван" autocomplete="off" style="font:600 16px var(--body)">':
        '" placeholder="e.g. Ivan" autocomplete="off" style="font:600 16px var(--body)">',
      '<h2>Упражнения</h2><div class="stack">': '<h2>Exercises</h2><div class="stack">',
      '<div class="empty sm">Добавьте упражнения ниже.</div>': '<div class="empty sm">Add exercises below.</div>',
      ' подх.</span></b><button data-a="prm" data-x="': ' sets</span></b><button data-a="prm" data-x="',
      '" aria-label="Убрать упражнение">×</button></div>': '" aria-label="Remove exercise">×</button></div>',
      '">+ Подход</button>': '">+ Set</button>',
      "</div><h2>Добавить упражнение</h2>": "</div><h2>Add exercise</h2>",
      '<div class="newex" style="margin-top:10px"><input id="pnewex" maxlength="80" placeholder="Новое упражнение" autocomplete="off"><button class="btn" data-a="paddnew">Добавить</button></div>':
        '<div class="newex" style="margin-top:10px"><input id="pnewex" maxlength="80" placeholder="New exercise" autocomplete="off"><button class="btn" data-a="paddnew">Add</button></div>',
      '<div class="err" id="perr"></div><button class="btn primary wide" style="margin-top:4px" data-a="psave">Сохранить план</button>':
        '<div class="err" id="perr"></div><button class="btn primary wide" style="margin-top:4px" data-a="psave">Save plan</button>',
      "Удалить план": "Delete plan",
      Клиент: "Client",
      '">план ': '">plan ',
      " раб. подходов · ": " working sets · ",
      " мин</div></div>": " min</div></div>",
      '<div class="demo"><span>Так отчёт увидит тренер, когда откроет ссылку.</span></div>':
        '<div class="demo"><span>This is how your coach will see the report when they open the link.</span></div>',
      '<div class="eyebrow">Отчёт · ': '<div class="eyebrow">Report · ',
      "</span><small>план выполнен</small></div>": "</span><small>plan completed</small></div>",
      "</span><small>общий тоннаж, ": "</span><small>total tonnage, ",
      "</span><small>средний отдых</small></div></div>": "</span><small>avg rest</small></div></div>",
      '<p class="muted" style="margin:10px 2px 0;font-size:13px">Рабочих подходов: ':
        '<p class="muted" style="margin:10px 2px 0;font-size:13px">Working sets: ',
      '</div><div class="target" style="margin-top:4px">Сделано</div>': '</div><div class="target" style="margin-top:4px">Done</div>',
      '<div class="target">Вне плана</div>': '<div class="target">Not in plan</div>',
      "Ниже плана": "Below plan",
      " Отдых перед подходом ": " Rest before set ",
      '<div class="meta miss">Не выполнено</div>': '<div class="meta miss">Not done</div>',
      '<button class="btn primary wide" style="margin-top:16px" data-a="racR">Сохранить отчёт</button><button class="btn wide" style="margin-top:8px" data-a="close">Не сейчас</button>':
        '<button class="btn primary wide" style="margin-top:16px" data-a="racR">Save report</button><button class="btn wide" style="margin-top:8px" data-a="close">Not now</button>',
      "Удалить отчёт": "Delete report",
      '<button class="btn wide" style="margin-top:16px" data-a="close">Закрыть</button>':
        '<button class="btn wide" style="margin-top:16px" data-a="close">Close</button>',
      '<p class="note">Красная рамка у подхода: меньше повторов или веса, чем в плане.</p>':
        '<p class="note">Red outline on a set: fewer reps or less weight than planned.</p>',
      Скопировано: "Copied",
      "Выделено, скопируйте": "Selected, copy it",
      '<h3>Отправить план клиенту</h3><p class="muted" style="margin:6px 0 14px;font-size:14px">':
        '<h3>Send plan to client</h3><p class="muted" style="margin:6px 0 14px;font-size:14px">',
      '<button class="btn primary wide" data-a="sendtg">Выбрать чат в Telegram</button>':
        '<button class="btn primary wide" data-a="sendtg">Choose a Telegram chat</button>',
      '<label class="flabel" for="linkbox" style="margin-top:14px">Ссылка на план</label><textarea class="linkbox" id="linkbox" rows="3" readonly>':
        '<label class="flabel" for="linkbox" style="margin-top:14px">Plan link</label><textarea class="linkbox" id="linkbox" rows="3" readonly>',
      '<div class="btnrow" style="margin-top:8px"><button class="btn" data-a="copylink">Скопировать</button><button class="btn" data-a="rprev">Как увидит клиент</button></div>':
        '<div class="btnrow" style="margin-top:8px"><button class="btn" data-a="copylink">Copy</button><button class="btn" data-a="rprev">Client preview</button></div>',
      '<p class="note">План появится у клиента на ': '<p class="note">The plan appears for your client on ',
      " с вашими весами и подходами. После тренировки клиент сможет отправить вам отчёт.</p>":
        " with your weights and sets. After the workout they can send you a report.</p>",
      '<div class="demo"><span>Так план увидит клиент, когда откроет ссылку.</span></div>':
        '<div class="demo"><span>This is how your client will see the plan when they open the link.</span></div>',
      "Тренер ": "Coach ",
      Тренер: "Your coach",
      ' прислал тренировку</div><h1 style="margin:6px 0 4px">': ' sent you a workout</div><h1 style="margin:6px 0 4px">',
      '<p class="note">На этот день у вас уже есть план «': '<p class="note">You already have a plan for this day: “',
      "». Он будет заменён.</p>": "”. It will be replaced.</p>",
      '<button class="btn primary wide" style="margin-top:16px" data-a="racc">Добавить в мои планы</button><button class="btn wide" style="margin-top:8px" data-a="close">Не сейчас</button>':
        '<button class="btn primary wide" style="margin-top:16px" data-a="racc">Add to my plans</button><button class="btn wide" style="margin-top:8px" data-a="close">Not now</button>',
      "Отчёт о тренировке": "Workout report",
      " (план ": " (plan ",
      "только разминка": "warm-up only",
      ": не выполнено": ": not done",
      "Общий тоннаж: ": "Total tonnage: ",
      " · рабочих подходов: ": " · working sets: ",
      "Время тренировки: ": "Workout time: ",
      " · средний отдых: ": " · avg rest: ",
      '<h3>Не удалось открыть отчёт</h3><p class="muted">Ссылка повреждена. Попросите клиента отправить отчёт ещё раз.</p><button class="btn wide" data-a="close">Закрыть</button>':
        '<h3>Couldn’t open the report</h3><p class="muted">The link is broken. Ask your client to send the report again.</p><button class="btn wide" data-a="close">Close</button>',
      '<h3>Не удалось открыть план</h3><p class="muted">Ссылка повреждена. Попросите тренера отправить её ещё раз.</p><button class="btn wide" data-a="close">Закрыть</button>':
        '<h3>Couldn’t open the plan</h3><p class="muted">The link is broken. Ask your coach to send it again.</p><button class="btn wide" data-a="close">Close</button>',
      '<h3>Килограммы и фунты</h3><p class="muted" style="margin:6px 0 16px;font-size:14px">1 кг = 2,2046 lb · 1 lb = 0,4536 кг</p>':
        '<h3>Kilograms and pounds</h3><p class="muted" style="margin:6px 0 16px;font-size:14px">1 kg = 2.2046 lb · 1 lb = 0.4536 kg</p>',
      '<div class="conv2"><label><span class="flabel">Килограммы</span><input class="field" id="ckg" inputmode="decimal" value="':
        '<div class="conv2"><label><span class="flabel">Kilograms</span><input class="field" id="ckg" inputmode="decimal" value="',
      '<span class="eq">=</span><label><span class="flabel">Фунты (lb)</span><input class="field" id="clb" inputmode="decimal" value="':
        '<span class="eq">=</span><label><span class="flabel">Pounds (lb)</span><input class="field" id="clb" inputmode="decimal" value="',
      '<h2 style="margin-top:20px">Показывать вес в приложении</h2><div class="seg two">':
        '<h2 style="margin-top:20px">Show weight in the app as</h2><div class="seg two">',
      '"><b>Килограммы</b><small>шаг 2,5 кг, гриф 20 кг</small></button>':
        '"><b>Kilograms</b><small>2.5 kg steps, 20 kg bar</small></button>',
      '"><b>Фунты</b><small>шаг 5 lb, гриф 45 lb</small></button></div>':
        '"><b>Pounds</b><small>5 lb steps, 45 lb bar</small></button></div>',
      '<p class="muted" style="font-size:12px;margin:12px 2px 0">Тренировки хранятся в килограммах. При переключении меняется только отображение, старые записи не теряются.</p>':
        '<p class="muted" style="font-size:12px;margin:12px 2px 0">Workouts are stored in kilograms. Switching only changes the display, so nothing is lost.</p>',
      Лёгкая: "Light",
      "много отдыха, тренажёры": "lots of rest, machines",
      Средняя: "Moderate",
      "обычная силовая": "regular strength training",
      Высокая: "Hard",
      "тяжёлые веса, короткий отдых": "heavy weights, short rest",
      '<h3>Калории</h3><p class="muted" style="margin:6px 0 16px;font-size:14px">Приложение оценит расход за тренировку по вашему весу, длительности и интенсивности.</p>':
        '<h3>Calories</h3><p class="muted" style="margin:6px 0 16px;font-size:14px">The app estimates calories burned from your weight, workout duration and intensity.</p>',
      '<label class="flabel" for="bw">Ваш вес, ': '<label class="flabel" for="bw">Your weight, ',
      '" placeholder="Например, 75" autocomplete="off"><div class="err" id="bwerr"></div>':
        '" placeholder="e.g. 75" autocomplete="off"><div class="err" id="bwerr"></div>',
      '<h2 style="margin-top:12px">Обычная интенсивность</h2><div class="seg">':
        '<h2 style="margin-top:12px">Usual intensity</h2><div class="seg">',
      '<button class="btn primary wide" style="margin-top:16px" data-a="savecal">Сохранить</button>':
        '<button class="btn primary wide" style="margin-top:16px" data-a="savecal">Save</button>',
      '<p class="muted" style="font-size:12px;margin:12px 2px 0">Расчёт: MET × вес тела × время тренировки. MET для силовых тренировок: 3,5, 5 и 6 (Compendium of Physical Activities). Это оценка, погрешность 20–30%. Точнее считают часы или пульсометр.</p>':
        '<p class="muted" style="font-size:12px;margin:12px 2px 0">Formula: MET × body weight × workout time. MET for strength training: 3.5, 5 and 6 (Compendium of Physical Activities). It is an estimate with a 20–30% error. A watch or heart-rate monitor is more accurate.</p>',
      '<h3 style="margin-bottom:12px">Добавить упражнение</h3><div class="newex"><input id="newex" maxlength="80" placeholder="Название, например «Жим лёжа»" autocomplete="off"><button class="btn primary" data-a="newex">Добавить</button></div>':
        '<h3 style="margin-bottom:12px">Add exercise</h3><div class="newex"><input id="newex" maxlength="80" placeholder="Name, e.g. Bench press" autocomplete="off"><button class="btn primary" data-a="newex">Add</button></div>',
      '<h2>Ваши упражнения</h2><div class="exlist">': '<h2>Your exercises</h2><div class="exlist">',
      "цель ": "goal ",
      "Пора к подходу": "Time for the next set",
      Отдых: "Rest",
      '<h3>План не помещается в ссылку</h3><p class="muted">Telegram ограничивает длину ссылки. Сократите названия упражнений или разделите план на два дня.</p><button class="btn wide" data-a="close">Понятно</button>':
        '<h3>The plan doesn’t fit into a link</h3><p class="muted">Telegram limits link length. Shorten exercise names or split the plan over two days.</p><button class="btn wide" data-a="close">Got it</button>',
      "Тренировка на ": "Workout for ",
      "». Нажмите на ссылку, чтобы добавить её в приложение.": "». Tap the link to add it to your app.",
      "\n\nНажмите на ссылку, чтобы открыть отчёт в приложении.": `

Tap the link to open the report in the app.`,
      '<h3>Отчёт для тренера</h3><textarea class="linkbox" id="repbox" rows="10" readonly style="font-family:var(--body);font-size:13px;margin-top:12px">':
        '<h3>Report for your coach</h3><textarea class="linkbox" id="repbox" rows="10" readonly style="font-family:var(--body);font-size:13px;margin-top:12px">',
      '<div class="btnrow" style="margin-top:10px"><button class="btn primary" data-a="copyrep">Скопировать</button>':
        '<div class="btnrow" style="margin-top:10px"><button class="btn primary" data-a="copyrep">Copy</button>',
      '<button class="btn" data-a="rprevR">Как увидит тренер</button>': '<button class="btn" data-a="rprevR">Coach preview</button>',
      '<p class="note">В Telegram эта кнопка сразу откроет выбор чата с тренером. Тренер нажмёт на ссылку, и отчёт сохранится в его приложении.</p>':
        '<p class="note">In Telegram this button opens the chat picker right away. Your coach taps the link and the report is saved in their app.</p>',
      "Укажите имя клиента.": "Enter the client’s name.",
      "Выберите дату.": "Choose a date.",
      "Добавьте хотя бы одно упражнение.": "Add at least one exercise.",
      "На ": "There is already a plan for ",
      " уже есть план. Выберите другую дату или измените тот план.": ". Pick another date or edit that plan.",
      "Введите вес от 30 до 300 кг (от 66 до 660 lb).": "Enter a weight from 30 to 300 kg (66 to 660 lb).",
      "Введите вес от 30 до 300 кг.": "Enter a weight from 30 to 300 kg.",
      "Тренировка завершена": "Workout finished",
      "Цель отдыха меньше на 15 секунд": "Rest goal 15 seconds shorter",
      "Цель отдыха больше на 15 секунд": "Rest goal 15 seconds longer",
      Скрыть: "Hide",
      Разделы: "Sections",
      История: "History",
      Прогресс: "Progress",
      Трекер: "Tracker",
      Язык: "Language",
      Изменить: "Change",
      "Язык интерфейса": "App language",
      "Приложение перезапустится на выбранном языке. Тренировки и планы сохранятся.":
        "The app will restart in the chosen language. Your workouts and plans stay.",
    },
  },
  a = t => (Q === "ru" ? t : g[Q][t] != null ? g[Q][t] : t),
  Ea = t => t[Q] || t.ru;
(Object.assign(g.uk, {
  "Найти упражнение": "Знайти вправу",
  "Ничего не найдено": "Нічого не знайдено",
  "Поиск показателя": "Пошук показника",
  "Найдено": "Знайдено",
  "Очистить": "Очистити",
  "прод.": "прод.",
  "Продукты на день": "Продукти на день",
  "Можно подсластить стевией по вкусу — не больше 4 мг стевиола на кг веса в сутки":
    "Можна підсолодити стевією за смаком — не більше 4 мг стевіолу на кг ваги на добу",
  "вам ≈": "вам ≈",
  "мг": "мг",
  "Содержание стевиола смотрите на упаковке.": "Вміст стевіолу дивіться на упаковці.",
  "Итого по списку": "Разом за списком",
  "Сколько каждого продукта нужно на этот день по меню. Крупы и макароны — в сухом виде, как в меню.":
    "Скільки кожного продукту потрібно на цей день за меню. Крупи й макарони — у сухому вигляді, як у меню.",
  "Активность = шаги за день": "Активність = кроки за день",
  Низкая: "Низька",
  Средняя: "Середня",
  Высокая: "Висока",
  "Очень высокая": "Дуже висока",
  "Выберите активность или впишите шаги — активность и есть шаги за день.":
    "Оберіть активність або впишіть кроки — активність і є кроки за день.",
  "Расчёт примерный": "Розрахунок приблизний",
  "За последнюю неделю нет завершённых тренировок.": "За останній тиждень немає завершених тренувань.",
  "Завершённых тренировок пока мало.": "Завершених тренувань поки мало.",
  "Million пока не знает, сколько калорий клиент сжигает на тренировке, поэтому расход взят по средним значениям.":
    "Million поки не знає, скільки калорій клієнт спалює на тренуванні, тому витрату взято за середніми значеннями.",
  "Million пока не знает, сколько калорий вы сжигаете на тренировке, поэтому расход взят по средним значениям.":
    "Million поки не знає, скільки калорій ви спалюєте на тренуванні, тому витрату взято за середніми значеннями.",
  "Чтобы расчёт был точнее:": "Щоб розрахунок був точнішим:",
  "Пройдите минимум одну полную тренировочную неделю — все запланированные тренировки.":
    "Пройдіть щонайменше один повний тренувальний тиждень — усі заплановані тренування.",
  "Отмечайте каждый подход выполненным ✓.": "Відмічайте кожен підхід виконаним ✓.",
  "Завершайте тренировку кнопкой «Завершить» — так Million узнает её длительность и посчитает сожжённые калории.":
    "Завершуйте тренування кнопкою «Завершити» — так Million дізнається його тривалість і порахує спалені калорії.",
  "После этого нажмите «Рассчитать» ещё раз.": "Після цього натисніть «Розрахувати» ще раз.",
  "Сидячий образ жизни": "Сидячий спосіб життя",
  "Базовая норма для здоровья": "Базова норма для здоров'я",
  "Активный образ жизни": "Активний спосіб життя",
  "Высокая активность": "Висока активність",
  "до 5 000 шагов (до 3,5 км) — минимум бытовой активности: дом, офис, транспорт.":
    "до 5 000 кроків (до 3,5 км) — мінімум побутової активності: дім, офіс, транспорт.",
  "7 000–8 000 шагов (5–6 км) — снижает риски сердечно-сосудистых заболеваний и преждевременной смертности.":
    "7 000–8 000 кроків (5–6 км) — знижує ризики серцево-судинних захворювань і передчасної смертності.",
  "10 000–12 000 шагов (7–9 км) — хороший расход калорий, контроль веса, поддержание тонуса.":
    "10 000–12 000 кроків (7–9 км) — добра витрата калорій, контроль ваги, підтримання тонусу.",
  "15 000–20 000 шагов (11–15 км) — люди, работающие на ногах, или те, кто целенаправленно гуляет по 2–3 часа.":
    "15 000–20 000 кроків (11–15 км) — люди, що працюють на ногах, або ті, хто цілеспрямовано гуляє по 2–3 години.",
  "Впишите шаги — Million определит уровень активности.": "Впишіть кроки — Million визначить рівень активності.",
  шагов: "кроків",
  км: "км",
  "Уровень активности — по шагам": "Рівень активності — за кроками",
  "Обязательно. По шагам Million определяет уровень активности и расход калорий. Среднее за неделю покажет шагомер в телефоне.":
    "Обов'язково. За кроками Million визначає рівень активності й витрату калорій. Середнє за тиждень покаже крокомір у телефоні.",
  "Шагов в день": "Кроків на день",
  "Обязательно. Шаги считаются отдельно от бытовой активности и тренировок. Среднее за неделю покажет шагомер в телефоне.":
    "Обов'язково. Кроки рахуються окремо від побутової активності й тренувань. Середнє за тиждень покаже крокомір у телефоні.",
  "Шагомер в телефоне покажет среднее за неделю. Укажите — и расход посчитается точнее.":
    "Крокомір у телефоні покаже середнє за тиждень. Вкажіть — і витрата порахується точніше.",
  "Укажите, сколько шагов в день вы проходите в среднем — без этого расход посчитать нельзя.":
    "Вкажіть, скільки кроків на день ви проходите в середньому — без цього витрату порахувати не можна.",
  "Рассчитать КБЖУ": "Розрахувати КБЖВ",
  "Составить меню": "Скласти меню",
  "Удалить оплату": "Видалити оплату",
  "Удалить?": "Видалити?",
  "Оплата удалена": "Оплату видалено",
  "Ошиблись? Нажмите × у оплаты, затем ещё раз — запись удалится. Если удалить последнюю оплату, абонемент вернётся к прежнему состоянию.":
    "Помилилися? Натисніть × біля оплати, потім ще раз — запис видалиться. Якщо видалити останню оплату, абонемент повернеться до попереднього стану.",
  "Мои данные": "Мої дані",
  "Подсказки включаются и выключаются кнопкой": "Підказки вмикаються й вимикаються кнопкою",
  Подсказки: "Підказки",
  "Тренер обновил план": "Тренер оновив план",
  "Изменения отправлены — у клиента план обновится сам": "Зміни надіслано — у клієнта план оновиться сам",
  "Изменено после отправки — изменения ещё не дошли до сервера. Проверьте интернет или нажмите «Отправить» ещё раз.":
    "Змінено після надсилання — зміни ще не дійшли до сервера. Перевірте інтернет або натисніть «Надіслати» ще раз.",
  "изменения ": "зміни ",
  " дойдут клиенту сами": " дійдуть клієнту самі",
  "Изменено после отправки — у клиента старая версия. Нажмите «Отправить» ещё раз: у клиента план на этот день заменится новым.":
    "Змінено після надсилання — у клієнта стара версія. Натисніть «Надіслати» ще раз: у клієнта план на цей день заміниться новим.",
  "есть изменения": "є зміни",
  "Подсказки под функциями": "Підказки під функціями",
  вкл: "увімк",
  выкл: "вимк",
  Выключить: "Вимкнути",
  Включить: "Увімкнути",
  "Подсказки включены": "Підказки увімкнено",
  "Подсказки выключены": "Підказки вимкнено",
  "Выключить подсказки под функциями": "Вимкнути підказки під функціями",
  "Включить подсказки под функциями": "Увімкнути підказки під функціями",
  "Пора напомнить клиенту об оплате — он уже подсвечен в вашем списке.":
    "Час нагадати клієнту про оплату — його вже підсвічено у вашому списку.",
  "Напоминание об оплате: ": "Нагадування про оплату: ",
  " или раньше — когда останется 2 занятия (ещё ": " або раніше — коли залишиться 2 заняття (ще ",
  "В этот момент Million подсветит клиента в списке и на карточке.": "У цей момент Million підсвітить клієнта в списку й на картці.",
  "Клиенту сообщение отправляете вы кнопкой «Напомнить» — Million сам клиенту не пишет.":
    "Клієнту повідомлення надсилаєте ви кнопкою «Нагадати» — Million сам клієнту не пише.",
  "Вы уже открывали эту ссылку. Повторное сохранение не создаст копию.":
    "Ви вже відкривали це посилання. Повторне збереження не створить копію.",
  Тренировок: "Тренувань",
  Дней: "Днів",
  "Количество тренировок и дней задаёте вы. 0 тренировок — без лимита занятий (например, онлайн-ведение).":
    "Кількість тренувань і днів задаєте ви. 0 тренувань — без ліміту занять (наприклад, онлайн-супровід).",
  "«Действует до» = дата оплаты + дни. Можно выбрать дату вручную — дни пересчитаются.":
    "«Діє до» = дата оплати + дні. Можна обрати дату вручну — дні перерахуються.",
  "Без лимита занятий": "Без ліміту занять",
  "Сохраняем план на сервере, чтобы ссылка была короткой.": "Зберігаємо план на сервері, щоб посилання було коротким.",
  "Изменить веса на %": "Змінити ваги на %",
  "Все подходы": "Усі підходи",
  Разминочные: "Розминкові",
  Рабочие: "Робочі",
  Процент: "Відсоток",
  "Меньше процентов": "Менше відсотків",
  "Больше процентов": "Більше відсотків",
  "Отменить изменение": "Скасувати зміну",
  "Изменение отменено.": "Зміну скасовано.",
  "Шаг веса": "Крок ваги",
  Разминка: "Розминка",
  "Изменено подходов: ": "Змінено підходів: ",
  ". Остальные без изменений: разница меньше шага.": ". Решта без змін: різниця менша за крок.",
  "Нет подходов с весом для изменения.": "Немає підходів з вагою для зміни.",
  "Разминочный подход: нажмите, чтобы сделать рабочим": "Розминковий підхід: натисніть, щоб зробити робочим",
  "Рабочий подход: нажмите, чтобы сделать разминочным": "Робочий підхід: натисніть, щоб зробити розминковим",
  "В плане нет разминочных подходов. Нажмите на номер подхода, чтобы отметить его как разминочный.":
    "У плані немає розминкових підходів. Натисніть на номер підходу, щоб позначити його як розминковий.",
  "Веса округляются до шага каждого упражнения. Нажмите на номер подхода, чтобы отметить его как разминочный (Р).":
    "Ваги округлюються до кроку кожної вправи. Натисніть на номер підходу, щоб позначити його як розминковий (Р).",
}),
  Object.assign(g.uk, {
    "Дневник тренировок: вес и повторы в пару нажатий": "Щоденник тренувань: вага й повтори в кілька дотиків",
    "Тоннаж, рабочие подходы и время считаются сами": "Тоннаж, робочі підходи й час рахуються самі",
    "Таймер отдыха с вибрацией и звуком": "Таймер відпочинку з вібрацією та звуком",
    "Свои планы тренировок с весом на каждый подход": "Власні плани тренувань з вагою на кожен підхід",
    "План питания на неделю с автоподсчётом КБЖУ": "План харчування на тиждень з автопідрахунком КБЖВ",
    "История по дням недели, графики прогресса и сожжённые калории": "Історія за днями тижня, графіки прогресу й спалені калорії",
    "Тренировки по плану от тренера и отчёт ему в один клик": "Тренування за планом від тренера і звіт йому в один дотик",
    "Всё из тарифа «Лайт»": "Усе з тарифу «Лайт»",
    "Тренировки для клиентов с весом и повторами на каждый подход": "Тренування для клієнтів з вагою й повторами на кожен підхід",
    "Отправка плана клиенту одной ссылкой в Telegram": "Надсилання плану клієнту одним посиланням у Telegram",
    "Планы питания для клиентов с КБЖУ на каждый день": "Плани харчування для клієнтів з КБЖВ на кожен день",
    "Отчёты клиентов: план и факт по каждому подходу": "Звіти клієнтів: план і факт по кожному підходу",
    "Комментарии к упражнениям и подходам": "Коментарі до вправ і підходів",
    "Пересчёт весов в % с учётом шага блинов в зале": "Перерахунок ваги у % з урахуванням кроку дисків у залі",
    "Для себя": "Для себе",
  }),
  Object.assign(g.en, {
    "Найти упражнение": "Find exercise",
    "Ничего не найдено": "Nothing found",
    "Поиск показателя": "Search markers",
    "Найдено": "Found",
    "Очистить": "Clear",
    "прод.": "items",
    "Продукты на день": "Products for the day",
    "Можно подсластить стевией по вкусу — не больше 4 мг стевиола на кг веса в сутки":
      "You can sweeten with stevia to taste — no more than 4 mg of steviol per kg of body weight per day",
    "вам ≈": "for you ≈",
    "мг": "mg",
    "Содержание стевиола смотрите на упаковке.": "Check the steviol content on the pack.",
    "Итого по списку": "List total",
    "Сколько каждого продукта нужно на этот день по меню. Крупы и макароны — в сухом виде, как в меню.":
      "How much of each product this day's menu needs. Grains and pasta are dry weight, as in the menu.",
    "Активность = шаги за день": "Activity = daily steps",
    Низкая: "Low",
    Средняя: "Medium",
    Высокая: "High",
    "Очень высокая": "Very high",
    "Выберите активность или впишите шаги — активность и есть шаги за день.":
      "Pick your activity or enter steps — activity is your daily steps.",
    "Расчёт примерный": "Approximate estimate",
    "За последнюю неделю нет завершённых тренировок.": "No finished workouts in the last week.",
    "Завершённых тренировок пока мало.": "Not enough finished workouts yet.",
    "Million пока не знает, сколько калорий клиент сжигает на тренировке, поэтому расход взят по средним значениям.":
      "Million doesn't know yet how many calories the client burns per workout, so average values are used.",
    "Million пока не знает, сколько калорий вы сжигаете на тренировке, поэтому расход взят по средним значениям.":
      "Million doesn't know yet how many calories you burn per workout, so average values are used.",
    "Чтобы расчёт был точнее:": "For a more accurate estimate:",
    "Пройдите минимум одну полную тренировочную неделю — все запланированные тренировки.":
      "Complete at least one full training week — every planned workout.",
    "Отмечайте каждый подход выполненным ✓.": "Mark every set as done ✓.",
    "Завершайте тренировку кнопкой «Завершить» — так Million узнает её длительность и посчитает сожжённые калории.":
      "Finish each workout with the “Finish” button — then Million knows its length and counts the calories burned.",
    "После этого нажмите «Рассчитать» ещё раз.": "Then tap “Calculate” again.",
    "Сидячий образ жизни": "Sedentary",
    "Базовая норма для здоровья": "Basic health norm",
    "Активный образ жизни": "Active lifestyle",
    "Высокая активность": "High activity",
    "до 5 000 шагов (до 3,5 км) — минимум бытовой активности: дом, офис, транспорт.":
      "up to 5,000 steps (up to 3.5 km) — minimal daily activity: home, office, transport.",
    "7 000–8 000 шагов (5–6 км) — снижает риски сердечно-сосудистых заболеваний и преждевременной смертности.":
      "7,000–8,000 steps (5–6 km) — lowers cardiovascular and early-mortality risk.",
    "10 000–12 000 шагов (7–9 км) — хороший расход калорий, контроль веса, поддержание тонуса.":
      "10,000–12,000 steps (7–9 km) — good calorie burn, weight control, staying toned.",
    "15 000–20 000 шагов (11–15 км) — люди, работающие на ногах, или те, кто целенаправленно гуляет по 2–3 часа.":
      "15,000–20,000 steps (11–15 km) — people who work on their feet or walk 2–3 hours on purpose.",
    "Впишите шаги — Million определит уровень активности.": "Enter your steps and Million will set the activity level.",
    шагов: "steps",
    км: "km",
    "Уровень активности — по шагам": "Activity level — by steps",
    "Обязательно. По шагам Million определяет уровень активности и расход калорий. Среднее за неделю покажет шагомер в телефоне.":
      "Required. Million uses steps to set your activity level and calorie burn. Your phone's step counter shows the weekly average.",
    "Шагов в день": "Steps per day",
    "Обязательно. Шаги считаются отдельно от бытовой активности и тренировок. Среднее за неделю покажет шагомер в телефоне.":
      "Required. Steps are counted separately from daily activity and workouts. Your phone's step counter shows the weekly average.",
    "Шагомер в телефоне покажет среднее за неделю. Укажите — и расход посчитается точнее.":
      "Your phone's step counter shows the weekly average. Add it for a more accurate estimate.",
    "Укажите, сколько шагов в день вы проходите в среднем — без этого расход посчитать нельзя.":
      "Enter your average steps per day — the estimate needs it.",
    "Рассчитать КБЖУ": "Calculate targets",
    "Составить меню": "Build menu",
    "Удалить оплату": "Delete payment",
    "Удалить?": "Delete?",
    "Оплата удалена": "Payment deleted",
    "Ошиблись? Нажмите × у оплаты, затем ещё раз — запись удалится. Если удалить последнюю оплату, абонемент вернётся к прежнему состоянию.":
      "Made a mistake? Tap × next to the payment, then again to delete it. Deleting the latest payment returns the membership to its previous state.",
    "Мои данные": "My data",
    "Подсказки включаются и выключаются кнопкой": "Turn hints on or off with the button",
    Подсказки: "Hints",
    "Тренер обновил план": "Your coach updated the plan",
    "Изменения отправлены — у клиента план обновится сам": "Changes sent — the client's plan will update by itself",
    "Изменено после отправки — изменения ещё не дошли до сервера. Проверьте интернет или нажмите «Отправить» ещё раз.":
      "Changed after sending — the changes haven't reached the server yet. Check the connection or tap “Send” again.",
    "изменения ": "changes ",
    " дойдут клиенту сами": " reach the client automatically",
    "Изменено после отправки — у клиента старая версия. Нажмите «Отправить» ещё раз: у клиента план на этот день заменится новым.":
      "Changed after sending — the client has the old version. Tap “Send” again and the client's plan for this day will be replaced.",
    "есть изменения": "has changes",
    "Подсказки под функциями": "Hints under features",
    вкл: "on",
    выкл: "off",
    Выключить: "Turn off",
    Включить: "Turn on",
    "Подсказки включены": "Hints on",
    "Подсказки выключены": "Hints off",
    "Выключить подсказки под функциями": "Turn off hints under features",
    "Включить подсказки под функциями": "Turn on hints under features",
    "Пора напомнить клиенту об оплате — он уже подсвечен в вашем списке.":
      "Time to remind the client to pay — they are already highlighted in your list.",
    "Напоминание об оплате: ": "Payment reminder: ",
    " или раньше — когда останется 2 занятия (ещё ": " or earlier, when 2 sessions are left (",
    "В этот момент Million подсветит клиента в списке и на карточке.":
      "At that point Million highlights the client in your list and on the card.",
    "Клиенту сообщение отправляете вы кнопкой «Напомнить» — Million сам клиенту не пишет.":
      "You send the client the message with the “Remind” button; Million doesn't message the client itself.",
    "Вы уже открывали эту ссылку. Повторное сохранение не создаст копию.":
      "You have opened this link before. Saving again won’t create a copy.",
    Тренировок: "Workouts",
    Дней: "Days",
    "Количество тренировок и дней задаёте вы. 0 тренировок — без лимита занятий (например, онлайн-ведение).":
      "You set the number of workouts and days. 0 workouts means unlimited sessions (e.g. online coaching).",
    "«Действует до» = дата оплаты + дни. Можно выбрать дату вручную — дни пересчитаются.":
      "“Valid until” = payment date + days. You can pick the date yourself and the days will update.",
    "Без лимита занятий": "Unlimited sessions",
    "Сохраняем план на сервере, чтобы ссылка была короткой.": "Saving the plan on the server to keep the link short.",
    "Дневник тренировок: вес и повторы в пару нажатий": "Workout log: weight and reps in a couple of taps",
    "Тоннаж, рабочие подходы и время считаются сами": "Tonnage, working sets and time are counted for you",
    "Таймер отдыха с вибрацией и звуком": "Rest timer with vibration and sound",
    "Свои планы тренировок с весом на каждый подход": "Your own workout plans with weight for every set",
    "План питания на неделю с автоподсчётом КБЖУ": "Weekly meal plan with automatic calories and macros",
    "История по дням недели, графики прогресса и сожжённые калории": "History by weekday, progress charts and calories burned",
    "Тренировки по плану от тренера и отчёт ему в один клик": "Workouts from your coach’s plan and a one-tap report back",
    "Всё из тарифа «Лайт»": "Everything in Lite",
    "Тренировки для клиентов с весом и повторами на каждый подход": "Client workouts with weight and reps for every set",
    "Отправка плана клиенту одной ссылкой в Telegram": "Send a plan to a client with one Telegram link",
    "Планы питания для клиентов с КБЖУ на каждый день": "Client meal plans with calories and macros for every day",
    "Отчёты клиентов: план и факт по каждому подходу": "Client reports: plan vs actual for every set",
    "Комментарии к упражнениям и подходам": "Comments on exercises and sets",
    "Пересчёт весов в % с учётом шага блинов в зале": "Adjust weights by % rounded to your gym’s plate step",
    "Для себя": "For yourself",
  }),
  Object.assign(g.uk, {
    "Записывайте подходы за секунды: вес и повторы кнопками, без блокнота":
      "Записуйте підходи за секунди: вага й повтори кнопками, без блокнота",
    "Тоннаж, рабочие подходы и время тренировки считаются автоматически": "Тоннаж, робочі підходи й час тренування рахуються автоматично",
    "Подсчёт калорий, сожжённых за тренировку": "Підрахунок калорій, спалених за тренування",
    "Таймер отдыха с вибрацией и звуком: не пересидите паузу": "Таймер відпочинку з вібрацією та звуком: не пересидите паузу",
    "Конвертер килограммов и фунтов: тренируйтесь в любом зале мира": "Конвертер кілограмів і фунтів: тренуйтеся в будь-якому залі світу",
    "Свои планы тренировок с весом на каждый подход": "Власні плани тренувань з вагою на кожен підхід",
    "План питания на неделю: калории, белки, жиры и углеводы считаются сами":
      "План харчування на тиждень: калорії, білки, жири й вуглеводи рахуються самі",
    "Графики прогресса и история по дням недели: видно, как вы растёте": "Графіки прогресу та історія за днями тижня: видно, як ви ростете",
    "Тренировки по плану от тренера и отчёт ему в одно касание": "Тренування за планом від тренера і звіт йому в один дотик",
    "Всё из тарифа «Лайт» для ваших собственных тренировок": "Усе з тарифу «Лайт» для ваших власних тренувань",
    "Готовая тренировка клиенту за минуту: вес и повторы на каждый подход":
      "Готове тренування клієнту за хвилину: вага й повтори на кожен підхід",
    "Отправка одной ссылкой в Telegram: клиенту не нужно ничего устанавливать и платить":
      "Надсилання одним посиланням у Telegram: клієнту не потрібно нічого встановлювати й платити",
    "Отчёт клиента: план и факт по каждому подходу, выполненное подсвечено зелёным":
      "Звіт клієнта: план і факт по кожному підходу, виконане підсвічено зеленим",
    "Планы питания для клиентов с КБЖУ на каждый день недели": "Плани харчування для клієнтів з КБЖВ на кожен день тижня",
    "Комментарии к упражнениям и подходам: подсказки по технике всегда под рукой":
      "Коментарі до вправ і підходів: підказки з техніки завжди під рукою",
    "Пересчёт весов в % с учётом шага блинов в вашем зале": "Перерахунок ваги у % з урахуванням кроку дисків у вашому залі",
    "Меньше переписки и таблиц, больше времени на клиентов и новые продажи":
      "Менше листування й таблиць, більше часу на клієнтів і нові продажі",
    "Тренируйтесь осознанно: каждый подход записан, каждый килограмм прогресса на виду.":
      "Тренуйтеся усвідомлено: кожен підхід записаний, кожен кілограм прогресу на виду.",
    "Ведите клиентов как профи: тренировки, питание и отчёты в одном месте, прямо в Telegram.":
      "Ведіть клієнтів як профі: тренування, харчування та звіти в одному місці, просто в Telegram.",
  }),
  Object.assign(g.en, {
    "Записывайте подходы за секунды: вес и повторы кнопками, без блокнота":
      "Log sets in seconds: weight and reps with buttons, no notebook",
    "Тоннаж, рабочие подходы и время тренировки считаются автоматически":
      "Tonnage, working sets and workout time are calculated automatically",
    "Подсчёт калорий, сожжённых за тренировку": "Calories burned in every workout",
    "Таймер отдыха с вибрацией и звуком: не пересидите паузу": "Rest timer with vibration and sound, so you never overrest",
    "Конвертер килограммов и фунтов: тренируйтесь в любом зале мира": "Kilograms ⇄ pounds converter: train in any gym in the world",
    "Свои планы тренировок с весом на каждый подход": "Your own workout plans with weight for every set",
    "План питания на неделю: калории, белки, жиры и углеводы считаются сами":
      "Weekly meal plan: calories, protein, fat and carbs add up for you",
    "Графики прогресса и история по дням недели: видно, как вы растёте":
      "Progress charts and history by weekday: see yourself getting stronger",
    "Тренировки по плану от тренера и отчёт ему в одно касание": "Workouts from your coach’s plan and a one-tap report back",
    "Всё из тарифа «Лайт» для ваших собственных тренировок": "Everything in Lite for your own training",
    "Готовая тренировка клиенту за минуту: вес и повторы на каждый подход": "A client workout in a minute: weight and reps for every set",
    "Отправка одной ссылкой в Telegram: клиенту не нужно ничего устанавливать и платить":
      "Send it as one Telegram link: your client installs nothing and pays nothing",
    "Отчёт клиента: план и факт по каждому подходу, выполненное подсвечено зелёным":
      "Client reports: plan vs actual for every set, completed sets highlighted in green",
    "Планы питания для клиентов с КБЖУ на каждый день недели": "Client meal plans with calories and macros for every day of the week",
    "Комментарии к упражнениям и подходам: подсказки по технике всегда под рукой":
      "Comments on exercises and sets: technique cues always at hand",
    "Пересчёт весов в % с учётом шага блинов в вашем зале": "Adjust weights by % rounded to your gym’s plate step",
    "Меньше переписки и таблиц, больше времени на клиентов и новые продажи":
      "Less messaging and spreadsheets, more time for clients and new sales",
    "Тренируйтесь осознанно: каждый подход записан, каждый килограмм прогресса на виду.":
      "Train with purpose: every set logged, every kilo of progress in plain sight.",
    "Ведите клиентов как профи: тренировки, питание и отчёты в одном месте, прямо в Telegram.":
      "Coach like a pro: workouts, nutrition and reports in one place, right inside Telegram.",
  }),
  Object.assign(g.uk, {
    "Тип подхода": "Тип підходу",
    "Отменить подход": "Скасувати підхід",
    "Подход сделан": "Підхід виконано",
    "Комментарий к подходу": "Коментар до підходу",
    Подход: "Підхід",
    "Цветной номер — тип подхода: рабочий → разминка → подводящий. ✓ — подход сделан, запускается отдых.":
      "Кольоровий номер — тип підходу: робочий → розминка → підвідний. ✓ — підхід виконано, запускається відпочинок.",
  }),
  Object.assign(g.en, {
    "Тип подхода": "Set type",
    "Отменить подход": "Undo set",
    "Подход сделан": "Set done",
    "Комментарий к подходу": "Set comment",
    Подход: "Set",
    "Цветной номер — тип подхода: рабочий → разминка → подводящий. ✓ — подход сделан, запускается отдых.":
      "Colored number — set type: working → warm-up → lead-in. ✓ — set done, rest starts.",
  }),
  Object.assign(g.uk, {
    "Единицы веса": "Одиниці ваги",
    "Сейчас вес в этом упражнении показан в": "Зараз вага в цій вправі показана в",
    "Цифры были в": "Цифри були в",
    "Цифры остаются те же, меняется только единица. Для плана, где вес по ошибке записан не в тех единицах.":
      "Цифри лишаються ті самі, змінюється лише одиниця. Для плану, де вагу помилково записано не в тих одиницях.",
    Перевести: "Перевести",
  }),
  Object.assign(g.en, {
    "Единицы веса": "Weight units",
    "Сейчас вес в этом упражнении показан в": "Weight in this exercise is now shown in",
    "Цифры были в": "Numbers were in",
    "Цифры остаются те же, меняется только единица. Для плана, где вес по ошибке записан не в тех единицах.":
      "Numbers stay the same, only the unit changes. For a plan where weight was entered in the wrong unit.",
    Перевести: "Convert",
  }),
  Object.assign(g.uk, { "Вернуть удалённый подход": "Повернути видалений підхід", "Подход удалён": "Підхід видалено" }),
  Object.assign(g.en, { "Вернуть удалённый подход": "Restore deleted set", "Подход удалён": "Set deleted" }));
for (const [t, e] of Object.entries({
  "Оплата не ведётся": "Оплата не ведеться",
  "Долг: ": "Борг: ",
  "трен.": "трен.",
  "Оплата просрочена": "Оплата прострочена",
  "Примите оплату": "Прийміть оплату",
  "Осталось ": "Залишилось ",
  "Заканчивается ": "Закінчується ",
  "Напомните об оплате": "Нагадайте про оплату",
  "Оплачено до ": "Оплачено до ",
  "трен. за 7 дн": "трен. за 7 дн",
  тоннаж: "тоннаж",
  "вес, ": "вага, ",
  отчётов: "звітів",
  Написать: "Написати",
  Онлайн: "Онлайн",
  Офлайн: "Офлайн",
  Тренировки: "Тренування",
  Питание: "Харчування",
  Прогресс: "Прогрес",
  Другое: "Інше",
  "У клиента нет запланированных тренировок": "У клієнта немає запланованих тренувань",
  Запланировать: "Запланувати",
  "Начать с клиентом": "Почати з клієнтом",
  "офлайн-тренировка": "офлайн-тренування",
  "сплит → программа": "спліт → програма",
  Оплата: "Оплата",
  Заметка: "Нотатка",
  есть: "є",
  пусто: "порожньо",
  Формат: "Формат",
  онлайн: "онлайн",
  "офлайн, в зале": "офлайн, у залі",
  офлайн: "офлайн",
  Абонемент: "Абонемент",
  "Использовано ": "Використано ",
  из: "з",
  "долг ": "борг ",
  "осталось ": "залишилось ",
  "Действует до ": "Дійсний до ",
  грн: "грн",
  "Принять оплату": "Прийняти оплату",
  Напомнить: "Нагадати",
  "Оплата этого клиента ещё не ведётся. Примите первую оплату — Million начнёт считать занятия и срок абонемента и напомнит, когда пора платить.":
    "Оплата цього клієнта ще не ведеться. Прийміть першу оплату — Million почне рахувати заняття й термін абонемента та нагадає, коли час платити.",
  "Каждая офлайн-тренировка с клиентом («Начать с клиентом») списывает одно занятие. Когда остаётся 2 занятия или 3 дня — Million подсвечивает клиента в списке.":
    "Кожне офлайн-тренування з клієнтом («Почати з клієнтом») списує одне заняття. Коли залишається 2 заняття або 3 дні — Million підсвічує клієнта в списку.",
  "История оплат": "Історія оплат",
  "Всего: ": "Разом: ",
  "Выберите абонемент — сумма подставится сама, её можно изменить. Срок и количество занятий обновятся сразу.":
    "Оберіть абонемент — сума підставиться сама, її можна змінити. Термін і кількість занять оновляться одразу.",
  "дн.": "дн.",
  "Сумма, грн": "Сума, грн",
  Способ: "Спосіб",
  Наличные: "Готівка",
  Карта: "Картка",
  Перевод: "Переказ",
  "трен. вычтется из нового абонемента.": "трен. буде вирахувано з нового абонемента.",
  "Сохранить оплату": "Зберегти оплату",
  "Тренировка с клиентом": "Тренування з клієнтом",
  "Вы тренируете клиента в зале и сами отмечаете подходы. После тренировки отчёт сохранится у клиента, а с абонемента спишется одно занятие.":
    "Ви тренуєте клієнта в залі й самі відмічаєте підходи. Після тренування звіт збережеться в клієнта, а з абонемента спишеться одне заняття.",
  "упр.": "впр.",
  "У клиента нет запланированных тренировок.": "У клієнта немає запланованих тренувань.",
  "Пустая тренировка": "Порожнє тренування",
  "Формат: онлайн": "Формат: онлайн",
  "Формат: офлайн, в зале": "Формат: офлайн, у залі",
  "Укажите сумму": "Вкажіть суму",
  "Оплата сохранена": "Оплату збережено",
  "Напоминаю про оплату тренировок": "Нагадую про оплату тренувань",
  "Спасибо!": "Дякую!",
  "Текст напоминания скопирован": "Текст нагадування скопійовано",
  "Тренировки с клиентами доступны в тарифе «Коуч».": "Тренування з клієнтами доступні в тарифі «Коуч».",
  "Сначала завершите текущую тренировку": "Спершу завершіть поточне тренування",
  "Списано 1 занятие": "Списано 1 заняття",
  "Тренировка с клиентом завершена": "Тренування з клієнтом завершено",
  "Отчёт сохранён в карточке клиента.": "Звіт збережено в картці клієнта.",
  "Открыть карточку клиента": "Відкрити картку клієнта",
  "отчёт сохранится у клиента": "звіт збережеться в клієнта",
  "8 тренировок": "8 тренувань",
  "12 тренировок": "12 тренувань",
  "Месяц онлайн": "Місяць онлайн",
  Разовое: "Разове",
  Тренировка: "Тренування",
  "на день": "на день",
  Программа: "Програма",
}))
  t in g.uk || (g.uk[t] = e);
for (const [t, e] of Object.entries({
  "Оплата не ведётся": "No payments",
  "Долг: ": "Debt: ",
  "трен.": "sess.",
  "Оплата просрочена": "Payment overdue",
  "Примите оплату": "Take payment",
  "Осталось ": "Left ",
  "Заканчивается ": "Ends ",
  "Напомните об оплате": "Remind about payment",
  "Оплачено до ": "Paid until ",
  "трен. за 7 дн": "sess. in 7 d",
  тоннаж: "tonnage",
  "вес, ": "weight, ",
  отчётов: "reports",
  Написать: "Message",
  Онлайн: "Online",
  Офлайн: "Offline",
  Тренировки: "Training",
  Питание: "Nutrition",
  Прогресс: "Progress",
  Другое: "Other",
  "У клиента нет запланированных тренировок": "The client has no planned workouts",
  Запланировать: "Plan",
  "Начать с клиентом": "Start with client",
  "офлайн-тренировка": "offline session",
  "сплит → программа": "split → program",
  Оплата: "Payment",
  Заметка: "Note",
  есть: "yes",
  пусто: "empty",
  Формат: "Format",
  онлайн: "online",
  "офлайн, в зале": "offline, in the gym",
  офлайн: "offline",
  Абонемент: "Membership",
  "Использовано ": "Used ",
  из: "of",
  "долг ": "debt ",
  "осталось ": "left ",
  "Действует до ": "Valid until ",
  грн: "UAH",
  "Принять оплату": "Take payment",
  Напомнить: "Remind",
  "Оплата этого клиента ещё не ведётся. Примите первую оплату — Million начнёт считать занятия и срок абонемента и напомнит, когда пора платить.":
    "Payments for this client aren't tracked yet. Take the first payment and Million will count sessions and the membership term and remind you when it's time to pay.",
  "Каждая офлайн-тренировка с клиентом («Начать с клиентом») списывает одно занятие. Когда остаётся 2 занятия или 3 дня — Million подсвечивает клиента в списке.":
    "Each offline session with the client («Start with client») uses one session. With 2 sessions or 3 days left, Million highlights the client in the list.",
  "История оплат": "Payment history",
  "Всего: ": "Total: ",
  "Выберите абонемент — сумма подставится сама, её можно изменить. Срок и количество занятий обновятся сразу.":
    "Pick a membership — the amount fills in, you can change it. Term and sessions update at once.",
  "дн.": "d",
  "Сумма, грн": "Amount, UAH",
  Способ: "Method",
  Наличные: "Cash",
  Карта: "Card",
  Перевод: "Transfer",
  "трен. вычтется из нового абонемента.": "sess. will be deducted from the new membership.",
  "Сохранить оплату": "Save payment",
  "Тренировка с клиентом": "Session with client",
  "Вы тренируете клиента в зале и сами отмечаете подходы. После тренировки отчёт сохранится у клиента, а с абонемента спишется одно занятие.":
    "You train the client in the gym and log the sets yourself. Afterwards the report is saved to the client and one session is deducted.",
  "упр.": "ex.",
  "У клиента нет запланированных тренировок.": "The client has no planned workouts.",
  "Пустая тренировка": "Empty workout",
  "Формат: онлайн": "Format: online",
  "Формат: офлайн, в зале": "Format: offline, in the gym",
  "Укажите сумму": "Enter the amount",
  "Оплата сохранена": "Payment saved",
  "Напоминаю про оплату тренировок": "A reminder about paying for training",
  "Спасибо!": "Thank you!",
  "Текст напоминания скопирован": "Reminder text copied",
  "Тренировки с клиентами доступны в тарифе «Коуч».": "Sessions with clients are in the «Coach» plan.",
  "Сначала завершите текущую тренировку": "Finish the current workout first",
  "Списано 1 занятие": "1 session deducted",
  "Тренировка с клиентом завершена": "Session with client finished",
  "Отчёт сохранён в карточке клиента.": "The report is saved to the client's card.",
  "Открыть карточку клиента": "Open client card",
  "отчёт сохранится у клиента": "the report goes to the client",
  "8 тренировок": "8 sessions",
  "12 тренировок": "12 sessions",
  "Месяц онлайн": "Month online",
  Разовое: "Single",
  Тренировка: "Workout",
  "на день": "for a day",
  Программа: "Program",
}))
  t in g.en || (g.en[t] = e);
for (const [t, e] of Object.entries({
  КБЖУ: "КБЖВ",
  "не задано": "не задано",
  Меню: "Меню",
  составлено: "складено",
  составить: "скласти",
  "сначала КБЖУ": "спершу КБЖВ",
  Съедено: "З'їдено",
  "календарь клиента": "календар клієнта",
  "Сначала задайте КБЖУ клиента": "Спершу задайте КБЖВ клієнта",
}))
  t in g.uk || (g.uk[t] = e);
for (const [t, e] of Object.entries({
  КБЖУ: "Macros",
  "не задано": "not set",
  Меню: "Menu",
  составлено: "ready",
  составить: "create",
  "сначала КБЖУ": "macros first",
  Съедено: "Eaten",
  "календарь клиента": "client's calendar",
  "Сначала задайте КБЖУ клиента": "Set the client's macros first",
}))
  t in g.en || (g.en[t] = e);
for (const [t, e] of Object.entries({
  Запланированные: "Заплановані",
  "Запланированные тренировки": "Заплановані тренування",
  пропущено: "пропущено",
  "в плане": "у плані",
  посещаемость: "відвідуваність",
  Выполнено: "Виконано",
}))
  t in g.uk || (g.uk[t] = e);
for (const [t, e] of Object.entries({
  Запланированные: "Planned",
  "Запланированные тренировки": "Planned workouts",
  пропущено: "missed",
  "в плане": "planned",
  посещаемость: "attendance",
  Выполнено: "Done",
}))
  t in g.en || (g.en[t] = e);
for (const [t, e] of Object.entries({
  "Дата оплаты": "Дата оплати",
  "Действует до": "Діє до",
  "Срок подставляется по абонементу от даты оплаты — его можно изменить.":
    "Термін підставляється за абонементом від дати оплати — його можна змінити.",
  "Дата окончания раньше даты оплаты": "Дата закінчення раніше за дату оплати",
  "до ": "до ",
  "Оплачено ": "Оплачено ",
  "действует до ": "діє до ",
  "трен. за неделю": "трен. за тиждень",
  "Эта неделя": "Цей тиждень",
  "Все тренировки": "Усі тренування",
  "КБЖУ сейчас": "КБЖВ зараз",
  "Силовых тренировок в неделю": "Силових тренувань на тиждень",
  "Кардио, часов в неделю": "Кардіо, годин на тиждень",
  "например, 1,5": "наприклад, 1,5",
  "Бег, велосипед, дорожка, плавание — всего за неделю. Силовые сюда не входят.":
    "Біг, велосипед, доріжка, плавання — усього за тиждень. Силові сюди не входять.",
}))
  t in g.uk || (g.uk[t] = e);
for (const [t, e] of Object.entries({
  "Дата оплаты": "Payment date",
  "Действует до": "Valid until",
  "Срок подставляется по абонементу от даты оплаты — его можно изменить.":
    "The term is filled from the membership and payment date — you can change it.",
  "Дата окончания раньше даты оплаты": "End date is before the payment date",
  "до ": "until ",
  "Оплачено ": "Paid ",
  "действует до ": "valid until ",
  "трен. за неделю": "sess. this week",
  "Эта неделя": "This week",
  "Все тренировки": "All workouts",
  "КБЖУ сейчас": "Current macros",
  "Силовых тренировок в неделю": "Strength workouts a week",
  "Кардио, часов в неделю": "Cardio, hours a week",
  "например, 1,5": "e.g. 1.5",
  "Бег, велосипед, дорожка, плавание — всего за неделю. Силовые сюда не входят.":
    "Running, cycling, treadmill, swimming — total per week. Strength training isn't included.",
}))
  t in g.en || (g.en[t] = e);
