const xs = {
    bwsq: ["Приседания с собственным весом", "Присідання з власною вагою", "Bodyweight squat"],
    rlun: ["Выпады назад", "Випади назад", "Reverse lunges"],
    sgbr: ["Ягодичный мост на одной ноге", "Сідничний міст на одній нозі", "Single-leg glute bridge"],
    srdl: ["Румынская тяга на одной ноге", "Румунська тяга на одній нозі", "Single-leg Romanian deadlift"],
    nord: ["Нордические сгибания", "Нордичні згинання", "Nordic hamstring curl"],
    slc: ["Сгибание ног лёжа на полу (скольжение)", "Згинання ніг лежачи на підлозі (ковзання)", "Sliding leg curl"],
    sis: ["Сисси-приседания", "Сіссі-присідання", "Sissy squat"],
    ipu: ["Отжимания от опоры", "Віджимання від опори", "Incline push-ups"],
    dpu: ["Отжимания узким хватом", "Віджимання вузьким хватом", "Close-grip push-ups"],
    dcpu: ["Отжимания с ногами на опоре", "Віджимання з ногами на опорі", "Decline push-ups"],
    ppu: ["Пайк-отжимания (таз вверх)", "Пайк-віджимання (таз угору)", "Pike push-ups"],
    cdip: ["Обратные отжимания от стула", "Зворотні віджимання від стільця", "Chair dips"],
    irow: ["Тяга под столом", "Тяга під столом", "Inverted row under a table"],
    irowu: ["Тяга под столом обратным хватом", "Тяга під столом зворотним хватом", "Underhand inverted row"],
    chin: ["Подтягивания обратным хватом", "Підтягування зворотним хватом", "Chin-ups"],
    ytw: ["Подъёмы рук лёжа (Y-T-W)", "Підйоми рук лежачи (Y-T-W)", "Prone Y-T-W raises"],
    sup: ["Супермен", "Супермен", "Superman"],
    spl: ["Боковая планка, сек", "Бічна планка, сек", "Side plank, sec"],
    dbug: ["Мёртвый жук", "Мертвий жук", "Dead bug"],
    sq: ["Присед со штангой", "Присідання зі штангою", "Barbell squat"],
    fr: ["Подъём гантелей перед собой", "Підйом гантелей перед собою", "Dumbbell front raise"],
    lp: ["Жим ногами", "Жим ногами", "Leg press"],
    gs: ["Гоблет-присед с гантелью", "Гоблет-присідання з гантеллю", "Goblet squat"],
    dl: ["Становая тяга", "Станова тяга", "Deadlift"],
    rdl: ["Румынская тяга", "Румунська тяга", "Romanian deadlift"],
    drdl: ["Румынская тяга с гантелями", "Румунська тяга з гантелями", "Dumbbell Romanian deadlift"],
    bp: ["Жим лёжа", "Жим лежачи", "Bench press"],
    dbp: ["Жим гантелей лёжа", "Жим гантелей лежачи", "Dumbbell bench press"],
    idb: ["Жим гантелей на наклонной", "Жим гантелей на похилій лаві", "Incline dumbbell press"],
    pu: ["Отжимания", "Віджимання", "Push-ups"],
    dsp: ["Жим гантелей сидя", "Жим гантелей сидячи", "Seated dumbbell press"],
    row: ["Тяга штанги в наклоне", "Тяга штанги в нахилі", "Barbell row"],
    crow: ["Тяга горизонтального блока", "Тяга горизонтального блока", "Seated cable row"],
    drow: ["Тяга гантели в наклоне", "Тяга гантелі в нахилі", "One-arm dumbbell row"],
    lat: ["Тяга верхнего блока", "Тяга верхнього блока", "Lat pulldown"],
    pull: ["Подтягивания", "Підтягування", "Pull-ups"],
    lun: ["Выпады с гантелями", "Випади з гантелями", "Dumbbell lunges"],
    bss: ["Болгарские сплит-приседания", "Болгарські спліт-присідання", "Bulgarian split squat"],
    lc: ["Сгибание ног в тренажёре", "Згинання ніг у тренажері", "Leg curl"],
    le: ["Разгибание ног в тренажёре", "Розгинання ніг у тренажері", "Leg extension"],
    cal: ["Подъёмы на носки", "Підйоми на носки", "Calf raises"],
    ht: ["Ягодичный мост со штангой", "Сідничний міст зі штангою", "Hip thrust"],
    lat2: ["Махи гантелями в стороны", "Махи гантелями в сторони", "Lateral raises"],
    rd: ["Пек-дек на заднюю дельту", "Пек-дек на задню дельту", "Reverse pec deck"],
    bc: ["Сгибание рук с гантелями", "Згинання рук з гантелями", "Dumbbell curls"],
    tri: ["Разгибание рук на блоке", "Розгинання рук на блоці", "Triceps pushdown"],
    ab: ["Скручивания", "Скручування", "Crunches"],
    pl: ["Планка, сек", "Планка, сек", "Plank, sec"],
    wsit: ["Стульчик у стены, сек", "Стільчик біля стіни, сек", "Wall sit, sec"],
    fly: ["Сведение рук в кроссовере", "Зведення рук у кросовері", "Cable fly"],
    hcurl: ["Молотки с гантелями", "Молотки з гантелями", "Hammer curls"],
    skull: ["Французский жим лёжа", "Французький жим лежачи", "Skull crushers"],
    otd: ["Разгибание гантели из-за головы", "Розгинання гантелі з-за голови", "Overhead dumbbell extension"],
    abd: ["Отведение ног в тренажёре", "Відведення ніг у тренажері", "Hip abduction machine"],
    abdh: ["Отведение ноги лёжа на боку", "Відведення ноги лежачи на боці", "Side-lying leg raise"],
    kick: ["Отведение ноги назад в кроссовере", "Відведення ноги назад у кросовері", "Cable glute kickback"],
    kickh: ["Отведение ноги назад на четвереньках", "Відведення ноги назад, стоячи рачки", "Quadruped glute kickback"],
    fp: ["Тяга каната к лицу", "Тяга каната до обличчя", "Face pull"],
    hyp: ["Гиперэкстензия", "Гіперекстензія", "Back extension"],
    stu: ["Зашагивания на скамью", "Зашагування на лаву", "Step-ups"],
    llr: ["Подъём ног лёжа", "Підйом ніг лежачи", "Lying leg raise"],
    gbr: ["Ягодичный мост на полу", "Сідничний міст на підлозі", "Floor glute bridge"],
    smp: ["Жим плечами в тренажёре", "Жим на плечі в тренажері", "Shoulder press machine"],
    cp: ["Жим от груди в тренажёре", "Жим від грудей у тренажері", "Chest press machine"],
    cw: ["Кардио: ходьба на дорожке под наклоном", "Кардіо: ходьба на доріжці під нахилом", "Cardio: incline treadmill walk"],
    cb: ["Кардио: велотренажёр", "Кардіо: велотренажер", "Cardio: stationary bike"],
    ce: ["Кардио: эллипс", "Кардіо: еліпс", "Cardio: elliptical"],
    ch: ["Кардио: интервалы на велотренажёре", "Кардіо: інтервали на велотренажері", "Cardio: bike intervals"],
    cwo: ["Кардио: быстрая ходьба на улице", "Кардіо: швидка ходьба на вулиці", "Cardio: brisk outdoor walk"],
    cst: ["Кардио: степ на месте и скакалка", "Кардіо: степ на місці й скакалка", "Cardio: step-ups in place and jump rope"],
    smsq: ["Присед в Смите", "Присідання в Сміті", "Smith machine squat"],
    hsq: ["Гакк-приседания", "Гакк-присідання", "Hack squat"],
    smbp: ["Жим лёжа в Смите", "Жим лежачи в Сміті", "Smith machine bench press"],
    smi: ["Жим на наклонной скамье в Смите", "Жим на похилій лаві в Сміті", "Smith machine incline press"],
    icp: ["Жим в тренажёре на наклонной", "Жим у тренажері на похилій", "Incline chest press machine"],
    smohp: ["Жим сидя в Смите", "Жим сидячи в Сміті", "Smith machine seated shoulder press"],
    mrow: ["Тяга в рычажном тренажёре с упором грудью", "Тяга у важільному тренажері з упором грудьми", "Chest-supported machine row"],
    apul: ["Подтягивания в гравитроне", "Підтягування в гравітроні", "Assisted pull-up machine"],
    smrdl: ["Румынская тяга в Смите", "Румунська тяга в Сміті", "Smith machine Romanian deadlift"],
    smlun: ["Сплит-присед в Смите", "Спліт-присідання в Сміті", "Smith machine split squat"],
    mht: ["Ягодичный мост в тренажёре", "Сідничний міст у тренажері", "Hip thrust machine"],
    slc2: ["Сгибание ног сидя", "Згинання ніг сидячи", "Seated leg curl"],
    add: ["Сведение ног в тренажёре", "Приведення ніг у тренажері", "Hip adduction machine"],
    pdk: ["Бабочка / пек-дек", "Метелик / пек-дек", "Pec deck"],
    mlr: ["Махи в стороны в тренажёре", "Махи в сторони в тренажері", "Machine lateral raise"],
    clr: ["Махи в стороны в кроссовере", "Махи в сторони в кросовері", "Cable lateral raise"],
    mbc: ["Бицепс на скамье Скотта в тренажёре", "Біцепс на лаві Скотта в тренажері", "Machine preacher curl"],
    cbc: ["Сгибания рук на блоке", "Згинання рук на блоці", "Cable curl"],
    mtri: ["Разгибание рук в тренажёре", "Розгинання рук у тренажері", "Machine triceps extension"],
    spd: ["Пуловер на верхнем блоке прямыми руками", "Пуловер на верхньому блоці прямими руками", "Straight-arm cable pulldown"],
    scal: ["Подъёмы на носки сидя в тренажёре", "Підйоми на носки сидячи в тренажері", "Seated calf raise machine"],
    lpcal: ["Подъёмы на носки в тренажёре для жима ногами", "Підйоми на носки в тренажері для жиму ногами", "Leg press calf raise"],
    mab: ["Скручивания в тренажёре", "Скручування в тренажері", "Machine crunch"],
    mkick: ["Отведение ноги назад в тренажёре", "Відведення ноги назад у тренажері", "Glute kickback machine"],
    fsq: ["Фронтальный присед", "Фронтальне присідання", "Front squat"],
    psq: ["Присед с паузой", "Присідання з паузою", "Pause squat"],
    bbi: ["Жим штанги на наклонной скамье", "Жим штанги на похилій лаві", "Incline barbell bench press"],
    cgbp: ["Жим лёжа узким хватом", "Жим лежачи вузьким хватом", "Close-grip bench press"],
    dip: ["Отжимания на брусьях", "Віджимання на брусах", "Dips"],
    pndl: ["Тяга Пендлея", "Тяга Пендлі", "Pendlay row"],
    gm: ["Гуд-морнинг (наклоны со штангой)", "Гуд-морнінг (нахили зі штангою)", "Good morning"],
    tbar: ["Т-тяга", "Т-тяга", "T-bar row"],
    bbc: ["Подъём штанги на бицепс", "Підйом штанги на біцепс", "Barbell curl"],
  },
  fc = {
    fsq: "gs",
    psq: "gs",
    bbi: "idb",
    cgbp: "dbp",
    dip: "pu",
    pndl: "drow",
    gm: "drdl",
    tbar: "drow",
    bbc: "bc",
    sq: "gs",
    lp: "bss",
    dl: "drdl",
    rdl: "drdl",
    bp: "dbp",
    row: "drow",
    crow: "drow",
    lat: "drow",
    pull: "drow",
    lc: "drdl",
    le: "lun",
    ht: "gbr",
    rd: "lat2",
    tri: "otd",
    idb: "dbp",
    fly: "pu",
    skull: "otd",
    abd: "abdh",
    kick: "kickh",
    fp: "drow",
    hyp: "gbr",
    smp: "dsp",
    cp: "pu",
    cw: "cwo",
    cb: "cwo",
    ce: "cwo",
    ch: "cst",
  },
  bwc = {
    fsq: "bwsq",
    psq: "bwsq",
    bbi: "dcpu",
    cgbp: "dpu",
    dip: "cdip",
    pndl: "irow",
    gm: "srdl",
    tbar: "irow",
    bbc: "irowu",
    sq: "bwsq",
    gs: "bwsq",
    lp: "bss",
    dl: "srdl",
    rdl: "srdl",
    drdl: "srdl",
    gm: "srdl",
    bp: "pu",
    dbp: "pu",
    idb: "dcpu",
    cp: "pu",
    fly: "ipu",
    dsp: "ppu",
    smp: "ppu",
    lat2: "ytw",
    rd: "ytw",
    fp: "ytw",
    tri: "dpu",
    skull: "cdip",
    otd: "cdip",
    row: "irow",
    crow: "ytw",
    drow: "irow",
    lat: "irowu",
    pull: "irow",
    bc: "irowu",
    hcurl: "irowu",
    lc: "slc",
    le: "sis",
    ht: "sgbr",
    hyp: "sup",
    abd: "abdh",
    kick: "kickh",
    lun: "rlun",
    cw: "cwo",
    cb: "cwo",
    ce: "cwo",
    ch: "cst",
    uprow: "ytw",
  },
  BEZ = { pu: "ipu", dcpu: "pu", sgbr: "gbr", bss: "rlun", nord: "slc", sis: "bwsq" },
  AHZ = { ipu: "pu", pu: "dcpu", bwsq: "bss", rlun: "bss", gbr: "sgbr", slc: "nord" },
  bwbar = { bbc: "chin", pull: "pull", lat: "chin", bc: "chin", row: "irow", hcurl: "irowu" },
  BWS = new Set([
    "bwsq",
    "rlun",
    "sgbr",
    "srdl",
    "nord",
    "slc",
    "sis",
    "pu",
    "ipu",
    "dpu",
    "dcpu",
    "ppu",
    "cdip",
    "irow",
    "irowu",
    "pull",
    "chin",
    "ytw",
    "sup",
    "spl",
    "dbug",
    "bss",
    "lun",
    "stu",
    "gbr",
    "abdh",
    "kickh",
    "cal",
    "ab",
    "pl",
    "llr",
  ]),
  bwl = {
    pu: [
      ["отжимания от опоры", "віджимання від опори", "incline push-ups"],
      ["ноги на опоре", "ноги на опорі", "feet elevated"],
    ],
    ipu: [
      ["опора выше", "опора вища", "higher support"],
      ["обычные отжимания", "звичайні віджимання", "regular push-ups"],
    ],
    dcpu: [
      ["обычные отжимания", "звичайні віджимання", "regular push-ups"],
      ["пауза 2 с внизу", "пауза 2 с унизу", "2 s pause at the bottom"],
    ],
    dpu: [
      ["с колен", "з колін", "from the knees"],
      ["ноги на опоре", "ноги на опорі", "feet elevated"],
    ],
    ppu: [
      ["руки на опоре", "руки на опорі", "hands elevated"],
      ["ноги на стуле", "ноги на стільці", "feet on a chair"],
    ],
    cdip: [
      ["колени согнуты", "коліна зігнуті", "knees bent"],
      ["ноги прямые на опоре", "прямі ноги на опорі", "straight legs elevated"],
    ],
    bwsq: [
      ["присед на стул", "присід на стілець", "squat to a chair"],
      ["4 с вниз и пауза внизу", "4 с униз і пауза внизу", "4 s down + pause"],
    ],
    bss: [
      ["выпады назад", "випади назад", "reverse lunges"],
      ["рюкзак с книгами", "рюкзак із книжками", "backpack with books"],
    ],
    rlun: [
      ["с опорой рукой", "з опорою рукою", "hold a support"],
      ["болгарские выпады", "болгарські випади", "Bulgarian split squat"],
    ],
    sgbr: [
      ["мост на двух ногах", "міст на двох ногах", "two-leg bridge"],
      ["пауза 3 с вверху", "пауза 3 с угорі", "3 s hold at the top"],
    ],
    srdl: [
      ["рука на стене", "рука на стіні", "hand on the wall"],
      ["4 с вниз", "4 с униз", "4 s lowering"],
    ],
    slc: [
      ["на двух ногах", "на двох ногах", "both legs"],
      ["на одной ноге", "на одній нозі", "single leg"],
    ],
    nord: [
      ["меньше амплитуда", "менша амплітуда", "shorter range"],
      ["опускайтесь медленнее", "опускайтеся повільніше", "lower more slowly"],
    ],
    sis: [
      ["держитесь за опору, неглубоко", "тримайтеся за опору, неглибоко", "hold a support, shallow"],
      ["глубже, медленно", "глибше, повільно", "deeper, slowly"],
    ],
    irow: [
      ["колени согнуты", "коліна зігнуті", "knees bent"],
      ["ноги прямые, пауза вверху", "прямі ноги, пауза вгорі", "straight legs, pause on top"],
    ],
    irowu: [
      ["колени согнуты", "коліна зігнуті", "knees bent"],
      ["ноги прямые, пауза вверху", "прямі ноги, пауза вгорі", "straight legs, pause on top"],
    ],
    pull: [
      ["негативы 3–5 с", "негативи 3–5 с", "3–5 s negatives"],
      ["пауза вверху", "пауза вгорі", "pause at the top"],
    ],
    chin: [
      ["негативы 3–5 с", "негативи 3–5 с", "3–5 s negatives"],
      ["пауза вверху", "пауза вгорі", "pause at the top"],
    ],
    ytw: [
      ["меньше подъём", "менший підйом", "smaller lift"],
      ["пауза 2 с вверху", "пауза 2 с угорі", "2 s hold at the top"],
    ],
    sup: [
      ["руки вдоль тела", "руки вздовж тіла", "arms by the sides"],
      ["руки вперёд", "руки вперед", "arms overhead"],
    ],
    cal: [
      ["на двух ногах", "на двох ногах", "both legs"],
      ["на одной ноге с края ступени", "на одній нозі з краю сходинки", "single leg off a step"],
    ],
    pl: [
      ["с колен", "з колін", "from the knees"],
      ["поднимите одну ногу", "підніміть одну ногу", "lift one leg"],
    ],
    dbug: [
      ["колени согнуты", "коліна зігнуті", "knees bent"],
      ["прямые ноги", "прямі ноги", "straight legs"],
    ],
  },
  bn = { ru: 0, uk: 1, en: 2 },
  il = t => xs[t][bn[Q] ?? 0],
  Ua = {
    fbA: [
      ["Фулбади A", "Фулбаді A", "Full body A"],
      ["sq", "bp", "row"],
      ["rdl", "lat2", "ab"],
    ],
    fbB: [
      ["Фулбади B", "Фулбаді B", "Full body B"],
      ["dl", "dsp", "lat"],
      ["lun", "bc", "pl"],
    ],
    fbC: [
      ["Фулбади C", "Фулбаді C", "Full body C"],
      ["lp", "dbp", "crow"],
      ["lc", "tri", "cal"],
    ],
    up: [
      ["Верх", "Верх", "Upper"],
      ["bp", "row", "dsp"],
      ["lat", "lat2", "bc", "tri"],
    ],
    lo: [
      ["Низ", "Низ", "Lower"],
      ["sq", "rdl"],
      ["lp", "lc", "cal", "ab"],
    ],
    up2: [
      ["Верх 2", "Верх 2", "Upper 2"],
      ["dsp", "pull", "idb"],
      ["crow", "rd", "tri", "bc"],
    ],
    lo2: [
      ["Низ 2", "Низ 2", "Lower 2"],
      ["dl", "bss"],
      ["le", "ht", "cal", "pl"],
    ],
    push: [
      ["Грудь, плечи, трицепс", "Груди, плечі, трицепс", "Chest, shoulders, triceps"],
      ["bp", "dsp", "idb"],
      ["fly", "lat2", "tri", "skull"],
    ],
    pll: [
      ["Спина и бицепс", "Спина й біцепс", "Back and biceps"],
      ["pull", "row", "lat"],
      ["crow", "rd", "bc", "hcurl"],
    ],
    legs: [
      ["Ноги", "Ноги", "Legs"],
      ["sq", "rdl", "lp"],
      ["lc", "le", "cal", "ab"],
    ],
    pushB: [
      ["Толкай Б: наклон, плечи", "Жим Б: нахил, плечі", "Push B: incline, shoulders"],
      ["idb", "dsp", "dbp"],
      ["lat2", "fly", "skull", "otd"],
    ],
    pullB: [
      ["Тяни Б: ширина и толщина спины", "Тяга Б: ширина й товщина спини", "Pull B: back width and thickness"],
      ["lat", "row", "pull"],
      ["crow", "rd", "fp", "hcurl"],
    ],
    legsB: [
      ["Ноги Б: бицепс бедра и ягодицы", "Ноги Б: біцепс стегна й сідниці", "Legs B: hamstrings and glutes"],
      ["rdl", "ht", "bss"],
      ["lc", "abd", "kick", "cal"],
    ],
    chbi: [
      ["Грудь + бицепс", "Груди + біцепс", "Chest + biceps"],
      ["bp", "idb"],
      ["fly", "dbp", "bc", "hcurl"],
    ],
    bktri: [
      ["Спина + трицепс", "Спина + трицепс", "Back + triceps"],
      ["row", "pull", "lat"],
      ["crow", "tri", "skull"],
    ],
    lgsh: [
      ["Ноги + плечи", "Ноги + плечі", "Legs + shoulders"],
      ["sq", "dsp", "rdl"],
      ["lp", "lat2", "rd", "cal"],
    ],
    chbk: [
      ["Грудь + спина (ударный день)", "Груди + спина (ударний день)", "Chest + back (heavy day)"],
      ["bp", "row", "idb", "pull"],
      ["fly", "crow", "lat"],
    ],
    legsF: [
      ["Ноги (полный объём)", "Ноги (повний обсяг)", "Legs (full volume)"],
      ["sq", "rdl", "lp", "ht"],
      ["le", "lc", "cal", "abd"],
    ],
    armsd: [
      ["Руки + дельты", "Руки + дельти", "Arms + delts"],
      ["dsp", "skull"],
      ["lat2", "rd", "bc", "tri", "hcurl"],
    ],
    chestS: [
      ["Грудь", "Груди", "Chest"],
      ["bp", "idb", "dbp"],
      ["fly", "cp", "pu"],
    ],
    backS: [
      ["Спина", "Спина", "Back"],
      ["row", "pull", "lat"],
      ["crow", "drow", "hyp", "rd"],
    ],
    quadc: [
      ["Ноги: квадрицепс + икры", "Ноги: квадрицепс + литки", "Legs: quads + calves"],
      ["sq", "lp", "bss"],
      ["le", "lun", "cal"],
    ],
    shab: [
      ["Плечи + пресс", "Плечі + прес", "Shoulders + abs"],
      ["dsp", "smp"],
      ["lat2", "rd", "fp", "ab", "pl"],
    ],
    arms: [
      ["Руки: бицепс + трицепс", "Руки: біцепс + трицепс", "Arms: biceps + triceps"],
      ["bc", "skull"],
      ["tri", "hcurl", "otd"],
    ],
    hamgl: [
      ["Ноги: бицепс бедра + ягодицы", "Ноги: біцепс стегна + сідниці", "Legs: hamstrings + glutes"],
      ["rdl", "ht"],
      ["lc", "kick", "abd", "hyp"],
    ],
    weak: [
      ["Отстающая группа / любимая тренировка", "Відстаюча група / улюблене тренування", "Lagging group / favourite workout"],
      ["sq", "bp", "row"],
      ["lat2", "bc", "tri"],
    ],
    wA: [
      ["Ноги и ягодицы", "Ноги й сідниці", "Legs and glutes"],
      ["ht", "sq", "rdl"],
      ["lun", "abd", "lc", "cal"],
    ],
    wB: [
      ["Верх тела", "Верх тіла", "Upper body"],
      ["lat", "dbp", "crow"],
      ["lat2", "fp", "tri", "bc"],
    ],
    wC: [
      ["Ягодицы и задняя поверхность", "Сідниці й задня поверхня", "Glutes and hamstrings"],
      ["rdl", "ht", "bss"],
      ["kick", "abd", "hyp", "ab"],
    ],
    wD: [
      ["Верх и кор", "Верх і кор", "Upper body and core"],
      ["dsp", "lat", "drow"],
      ["lat2", "rd", "tri", "pl"],
    ],
    wE: [
      ["Ягодицы и квадрицепс", "Сідниці й квадрицепс", "Glutes and quads"],
      ["lp", "ht", "stu"],
      ["le", "abd", "kick", "llr"],
    ],
    wF1: [
      ["Всё тело A", "Усе тіло A", "Full body A"],
      ["ht", "gs", "lat"],
      ["drdl", "dbp", "abd", "pl"],
    ],
    wF2: [
      ["Всё тело B", "Усе тіло B", "Full body B"],
      ["lp", "rdl", "crow"],
      ["lun", "dsp", "kick", "ab"],
    ],
    bmA: [["Старт A", "Старт A", "Start A"], ["gs", "dbp"], ["drow", "drdl", "ab"], 2],
    bmB: [["Старт B", "Старт B", "Start B"], ["drdl", "dsp"], ["drow", "stu", "pl"], 2],
    bfA: [["Старт: фулбади A", "Старт: фулбаді A", "Start: full body A"], ["gs", "dbp"], ["drow", "lat2", "ab"], 2],
    bfB: [["Старт: фулбади B", "Старт: фулбаді B", "Start: full body B"], ["drdl", "drow"], ["dsp", "bc", "pl"], 2],
    bfC: [["Старт: фулбади C", "Старт: фулбаді C", "Start: full body C"], ["lun", "idb"], ["crow", "otd", "cal"], 2],
    bU1: [["Верх A", "Верх A", "Upper A"], ["dbp", "drow"], ["dsp", "lat2", "bc"], 2],
    bL1: [["Низ A", "Низ A", "Lower A"], ["gs", "drdl"], ["stu", "cal", "ab"], 2],
    bU2: [["Верх B", "Верх B", "Upper B"], ["idb", "crow"], ["rd", "otd", "hcurl"], 2],
    bL2: [["Низ B", "Низ B", "Lower B"], ["lun", "ht"], ["lc", "cal", "pl"], 2],
    bsU: [["Верх (короткая)", "Верх (коротке)", "Upper (short)"], ["dbp"], ["drow", "lat2", "otd"], 2],
    bsL: [["Низ (короткая)", "Низ (коротке)", "Lower (short)"], ["gs"], ["drdl", "cal", "ab"], 2],
    bsU2: [["Верх B (короткая)", "Верх B (коротке)", "Upper B (short)"], ["drow"], ["dsp", "fly", "bc"], 2],
    bsL2: [["Низ B (короткая)", "Низ B (коротке)", "Lower B (short)"], ["lun"], ["drdl", "cal", "pl"], 2],
    bwA: [["Всё тело A: ягодицы", "Усе тіло A: сідниці", "Full body A: glutes"], ["gs", "ht"], ["lat", "dbp", "ab"], 2],
    bwB: [
      ["Всё тело B: задняя поверхность", "Усе тіло B: задня поверхня", "Full body B: posterior chain"],
      ["drdl", "stu"],
      ["crow", "dsp", "pl"],
      2,
    ],
    bwU: [["Верх и осанка", "Верх і постава", "Upper body and posture"], ["lat", "drow"], ["dsp", "fp", "pl"], 2],
    bwL1: [["Низ: ягодицы", "Низ: сідниці", "Lower: glutes"], ["ht", "gs"], ["abd", "drdl", "cal"], 2],
    bwL2: [["Низ: задняя поверхность", "Низ: задня поверхня", "Lower: posterior chain"], ["drdl", "lun"], ["kick", "stu", "ab"], 2],
    bwU2: [["Верх и кор", "Верх і кор", "Upper body and core"], ["dsp", "crow"], ["lat2", "otd", "pl"], 2],
    bsLw: [["Низ (короткая)", "Низ (коротке)", "Lower (short)"], ["ht"], ["gs", "abd", "cal"], 2],
    bsUw: [["Верх (короткая)", "Верх (коротке)", "Upper (short)"], ["lat"], ["dbp", "lat2", "pl"], 2],
    bsLw2: [["Низ B (короткая)", "Низ B (коротке)", "Lower B (short)"], ["drdl"], ["stu", "kick", "ab"], 2],
    bsUw2: [["Верх B (короткая)", "Верх B (коротке)", "Upper B (short)"], ["crow"], ["dsp", "fp", "otd"], 2],
    aFH: [["Фулбади: тяжёлый", "Фулбаді: важкий", "Full body: heavy"], ["sq", "bp", "pndl", "pull"], ["lat2", "ab"], 2, "H"],
    aFV: [["Фулбади: объёмный", "Фулбаді: об’ємний", "Full body: volume"], ["rdl", "bbi", "dsp", "dip"], ["tbar", "bbc"], 2, "V"],
    aW2: [["Всё тело: объёмный", "Усе тіло: об’ємний", "Full body: volume"], ["fsq", "bbi", "tbar", "dip"], ["lc", "bbc"], 2, "V"],
    aW3: [["Всё тело: средний", "Усе тіло: середній", "Full body: medium"], ["dl", "dsp", "cgbp", "row"], ["fp", "cal"], 2],
    aUH: [["Верх: сила", "Верх: сила", "Upper: strength"], ["bp", "pndl", "dsp", "pull"], ["skull", "bbc"], 2, "H"],
    aLH: [["Низ: сила", "Низ: сила", "Lower: strength"], ["sq", "dl", "lp"], ["cal", "ab"], 2, "H"],
    aUV: [["Верх: объём", "Верх: об’єм", "Upper: volume"], ["bbi", "tbar", "dsp", "dip"], ["lat2", "fly", "hcurl"], 2, "V"],
    aLV: [["Низ: объём", "Низ: об’єм", "Lower: volume"], ["fsq", "rdl", "bss"], ["le", "lc", "cal"], 2, "V"],
    aPV: [["Толкай: объём", "Жим: об’єм", "Push: volume"], ["bbi", "dsp", "dip"], ["fly", "lat2", "otd"], 2, "V"],
    aBV: [["Тяни: объём", "Тяга: об’єм", "Pull: volume"], ["tbar", "pull", "crow"], ["rd", "bbc", "hcurl"], 2, "V"],
    aPA: [["Толкай: тяжёлый", "Жим: важкий", "Push: heavy"], ["bp", "dsp", "cgbp"], ["lat2", "skull"], 2, "H"],
    aBA: [["Тяни: тяжёлый", "Тяга: важкий", "Pull: heavy"], ["dl", "pndl", "pull"], ["fp", "bbc"], 2, "H"],
    aGA: [["Ноги: тяжёлый", "Ноги: важкий", "Legs: heavy"], ["psq", "rdl", "lp"], ["lc", "cal"], 2, "H"],
    aAR: [
      ["Руки и дельты: объём", "Руки й дельти: об’єм", "Arms and delts: volume"],
      ["cgbp", "dip"],
      ["bbc", "lat2", "rd", "hcurl"],
      2,
      "V",
    ],
    awH: [["Всё тело: тяжёлый", "Усе тіло: важкий", "Full body: heavy"], ["ht", "fsq", "pull", "bbi"], ["abd", "pl"], 2, "H"],
    awV: [["Всё тело: объём", "Усе тіло: об’єм", "Full body: volume"], ["rdl", "bss", "idb", "tbar"], ["kick", "lat2"], 2, "V"],
    awLH: [["Низ: сила", "Низ: сила", "Lower: strength"], ["sq", "ht", "rdl"], ["abd", "cal"], 2, "H"],
    awU: [["Верх: спина и плечи", "Верх: спина й плечі", "Upper: back and shoulders"], ["pull", "tbar", "dsp", "idb"], ["lat2", "fp"], 2],
    awQV: [["Ноги: объём", "Ноги: об’єм", "Legs: volume"], ["fsq", "bss", "gm"], ["le", "kick", "lc"], 2, "V"],
    awGB: [["Ягодицы: объём", "Сідниці: об’єм", "Glutes: volume"], ["ht", "lun", "gm"], ["kick", "abd", "hyp"], 2, "V"],
    awUC: [["Верх и кор", "Верх і кор", "Upper body and core"], ["dsp", "pndl", "cgbp"], ["fp", "ab", "pl"], 2],
    awGP: [["Ягодицы: пампинг", "Сідниці: пампінг", "Glutes: pump"], ["lp", "stu"], ["kick", "abd", "hyp", "cal"], 2, "V"],
    awUV: [["Верх: объём", "Верх: об’єм", "Upper: volume"], ["bbi", "pull", "crow"], ["lat2", "rd", "otd"], 2, "V"],
    push2: [
      ["Грудь, плечи, трицепс · 2", "Груди, плечі, трицепс · 2", "Chest, shoulders, triceps · 2"],
      ["bp", "dsp", "idb"],
      ["cp", "clr", "otd", "tri"],
    ],
    pll2: [
      ["Спина и бицепс · 2", "Спина й біцепс · 2", "Back and biceps · 2"],
      ["pull", "row", "lat"],
      ["drow", "fp", "hcurl", "cbc"],
    ],
    legs2: [
      ["Ноги · 2", "Ноги · 2", "Legs · 2"],
      ["sq", "rdl", "lp"],
      ["lun", "lc", "cal", "pl"],
    ],
    wA2: [
      ["Ноги и ягодицы · 2", "Ноги й сідниці · 2", "Legs and glutes · 2"],
      ["ht", "sq", "rdl"],
      ["stu", "kick", "lc", "cal"],
    ],
    wB2: [
      ["Верх тела · 2", "Верх тіла · 2", "Upper body · 2"],
      ["lat", "dbp", "crow"],
      ["clr", "rd", "otd", "hcurl"],
    ],
  },
  Go = [
    [
      "fb2",
      "Фулбади A/B",
      "Фулбаді A/B",
      "Full body A/B",
      ["fbA", "fbB"],
      "всё тело каждую тренировку",
      "усе тіло щотренування",
      "whole body every session",
    ],
    [
      "fb3",
      "Фулбади A/B/C",
      "Фулбаді A/B/C",
      "Full body A/B/C",
      ["fbA", "fbB", "fbC"],
      "всё тело, 3 варианта",
      "усе тіло, 3 варіанти",
      "whole body, 3 variants",
    ],
    [
      "ul",
      "Верх / Низ",
      "Верх / Низ",
      "Upper / Lower",
      ["up", "lo"],
      "чередование верх и низ",
      "чергування верх і низ",
      "alternate upper and lower",
    ],
    [
      "ul4",
      "Верх / Низ ×2",
      "Верх / Низ ×2",
      "Upper / Lower ×2",
      ["up", "lo", "up2", "lo2"],
      "2 разных верха и низа",
      "2 різні верхи й низи",
      "2 different uppers and lowers",
    ],
    [
      "ppl",
      "Push / Pull / Legs",
      "Push / Pull / Legs",
      "Push / Pull / Legs",
      ["push", "pll", "legs"],
      "жимы · тяги · ноги",
      "жими · тяги · ноги",
      "push · pull · legs",
    ],
    [
      "pplul",
      "PPL + Верх / Низ",
      "PPL + Верх / Низ",
      "PPL + Upper / Lower",
      ["push", "pll", "legs", "up", "lo"],
      "5 разных тренировок",
      "5 різних тренувань",
      "5 different workouts",
    ],
    [
      "gl3",
      "Ноги · Верх · Ягодицы",
      "Ноги · Верх · Сідниці",
      "Legs · Upper · Glutes",
      ["wA", "wB", "wC"],
      "акцент на ягодицы",
      "акцент на сідниці",
      "glute focus",
    ],
    [
      "gl4",
      "Низ ×3 + Верх",
      "Низ ×3 + Верх",
      "Lower ×3 + Upper",
      ["wA", "wB", "wC", "wE"],
      "женский акцент: 3 тренировки низа и 1 верха (спина, осанка, плечи)",
      "жіночий акцент: 3 тренування низу й 1 верху (спина, постава, плечі)",
      "women's focus: 3 lower-body days and 1 upper (back, posture, shoulders)",
    ],
    [
      "gl5",
      "Ягодичный сплит ×5",
      "Сідничний спліт ×5",
      "Glute split ×5",
      ["wA", "wB", "wC", "wD", "wE"],
      "5 тренировок, акцент низ",
      "5 тренувань, акцент низ",
      "5 workouts, lower focus",
    ],
    [
      "wfb3",
      "Всё тело + Верх",
      "Усе тіло + Верх",
      "Full body + Upper",
      ["wF1", "wB", "wF2"],
      "всё тело ×2 и верх: каждая мышца 2 раза в неделю",
      "усе тіло ×2 і верх: кожен м’яз 2 рази на тиждень",
      "full body ×2 and upper: each muscle twice a week",
    ],
    [
      "gl4b",
      "Низ / Верх ×2 (женский)",
      "Низ / Верх ×2 (жіночий)",
      "Lower / Upper ×2 (women)",
      ["wA", "wB", "wC", "wD"],
      "2 низа и 2 верха, акцент на ягодицы",
      "2 низи й 2 верхи, акцент на сідниці",
      "2 lower and 2 upper days, glute focus",
    ],
    [
      "gl6",
      "Ягодичный сплит ×6",
      "Сідничний спліт ×6",
      "Glute split ×6",
      ["wA", "wB", "wC", "wD", "wE", "wB"],
      "3 низа и 3 верха, акцент на ягодицы",
      "3 низи й 3 верхи, акцент на сідниці",
      "3 lower and 3 upper days, glute focus",
    ],
    [
      "ppl2",
      "PPL ×2",
      "PPL ×2",
      "PPL ×2",
      ["push", "pll", "legs", "push", "pll", "legs"],
      "жимы · тяги · ноги дважды в неделю",
      "жими · тяги · ноги двічі на тиждень",
      "push · pull · legs twice a week",
    ],
    [
      "ppl7",
      "PPL + Верх / Низ ×7",
      "PPL + Верх / Низ ×7",
      "PPL + Upper / Lower ×7",
      ["push", "pll", "legs", "up", "lo", "push", "pll"],
      "7 тренировок в неделю",
      "7 тренувань на тиждень",
      "7 workouts a week",
    ],
    [
      "gl7",
      "Ягодичный сплит ×7",
      "Сідничний спліт ×7",
      "Glute split ×7",
      ["wA", "wB", "wC", "wD", "wE", "wA", "wB"],
      "4 низа и 3 верха",
      "4 низи й 3 верхи",
      "4 lower and 3 upper days",
    ],
    [
      "f4",
      "PPL · 3/1",
      "PPL · 3/1",
      "PPL · 3/1",
      ["push", "pll", "legs", "_r"],
      "плавающий цикл: 3 тренировки — 1 день отдыха; каждая мышца примерно раз в 4 дня — хорошо для набора, похудения и рекомпозиции, следите за объёмом на дефиците",
      "плаваючий цикл: 3 тренування — 1 день відпочинку; кожен м’яз приблизно раз на 4 дні — добре для набору, схуднення й рекомпозиції, стежте за обсягом на дефіциті",
      "floating cycle: 3 workouts — 1 rest day; each muscle about every 4 days — good for bulking, fat loss and recomp; watch volume in a deficit",
    ],
    [
      "f8",
      "PPL · 8 дней (3/1+3/1)",
      "PPL · 8 днів (3/1+3/1)",
      "PPL · 8 days (3/1+3/1)",
      ["push", "pll", "legs", "_r", "pushB", "pullB", "legsB", "_r"],
      "плавающий цикл: 3 тренировки — отдых — 3 тренировки — отдых; каждая мышца ~2 раза за 8 дней, меньше нагрузка на ЦНС",
      "плаваючий цикл: 3 тренування — відпочинок — 3 тренування — відпочинок; кожен м’яз ~2 рази за 8 днів, менше навантаження на ЦНС",
      "floating cycle: 3 workouts — rest — 3 workouts — rest; each muscle ~2× per 8 days, less CNS stress",
    ],
    [
      "f9",
      "9 дней (3/1 + 3/2)",
      "9 днів (3/1 + 3/2)",
      "9 days (3/1 + 3/2)",
      ["chbi", "bktri", "lgsh", "_r", "chbk", "legsF", "armsd", "_r", "_r"],
      "плавающий цикл: 3 тренировки — отдых — 3 тренировки — 2 дня отдыха; мощное восстановление после тяжёлых тренировок",
      "плаваючий цикл: 3 тренування — відпочинок — 3 тренування — 2 дні відпочинку; потужне відновлення після важких тренувань",
      "floating cycle: 3 workouts — rest — 3 workouts — 2 rest days; strong recovery after heavy sessions",
    ],
    [
      "f10",
      "Бро-сплит · 10 дней",
      "Бро-спліт · 10 днів",
      "Bro split · 10 days",
      ["chestS", "backS", "quadc", "_r", "shab", "arms", "_r", "hamgl", "weak", "_r"],
      "плавающий цикл для продвинутых: максимальный объём на группу и 72–96 ч на восстановление крупных мышц",
      "плаваючий цикл для просунутих: максимальний обсяг на групу і 72–96 год на відновлення великих м’язів",
      "floating cycle for advanced lifters: max volume per group and 72–96 h to recover big muscles",
    ],
    [
      "wfb",
      "Всё тело A/B (женский)",
      "Усе тіло A/B (жіночий)",
      "Full body A/B (women)",
      ["wF1", "wF2"],
      "мягче по нагрузке",
      "м’якше за навантаженням",
      "gentler load",
    ],
  ],
  _n = t => Go.find(e => e[0] === t),
  Ka = t => {
    if (t && t.split === "my")
      return (
        Array.isArray(t.custom) &&
        (o.home !== "coach" ? t.sch === "cyc" : t.custom.some(c => c[0] === "_r")) &&
        t.custom.some(c => c[0] !== "_r")
      );
    const e = t && t.split && _n(t.split);
    return !!(e && e[4].includes("_r"));
  },
  Dg = t => t.filter(e => e !== "_r").length,
  Cn = {
    chest: [
      ["Грудь", "Груди", "Chest"],
      ["bp", "idb", "dbp"],
      ["fly", "cp", "pu"],
    ],
    back: [
      ["Спина", "Спина", "Back"],
      ["row", "pull", "lat"],
      ["crow", "drow", "hyp"],
    ],
    quad: [
      ["Квадрицепс", "Квадрицепс", "Quads"],
      ["sq", "lp", "bss"],
      ["le", "lun", "gs"],
    ],
    ham: [
      ["Бицепс бедра", "Біцепс стегна", "Hamstrings"],
      ["rdl", "dl"],
      ["lc", "drdl", "hyp"],
    ],
    glute: [["Ягодицы", "Сідниці", "Glutes"], ["ht"], ["abd", "kick", "stu", "gbr"]],
    sh: [
      ["Плечи", "Плечі", "Shoulders"],
      ["dsp", "smp"],
      ["lat2", "rd", "fp", "clr"],
    ],
    bi: [["Бицепс", "Біцепс", "Biceps"], [], ["bc", "hcurl"]],
    tri: [["Трицепс", "Трицепс", "Triceps"], [], ["tri", "skull", "otd"]],
    calf: [["Икры", "Литки", "Calves"], [], ["cal"]],
    abs: [["Пресс", "Прес", "Abs"], [], ["ab", "pl", "llr"]],
  },
  bc = Object.keys(Cn),
  qo = [
    ["chest", "tri"],
    ["back", "bi"],
    ["quad", "ham", "calf"],
    ["sh", "abs"],
  ];
function Wu(t) {
  const e = (Array.isArray(t.custom) && t.custom.length ? t.custom : qo)
      .map(s => (s[0] === "_r" ? "_r" : bc.filter(i => s.includes(i))))
      .filter(s => (s === "_r" ? o.home === "coach" || t.sch === "cyc" : s.length)),
    n = t.lvl === 0 ? 4 : t.lvl === 2 ? 7 : 6;
  return (e.some(s => s !== "_r") ? e : qo).map((s, i) => {
    if (s === "_r") return "_r";
    const l = [],
      r = [];
    (s.forEach(m => {
      const f = Cn[m][1];
      f.length && (l.length < 3 ? l.push(f[0]) : r.push([f[0]]));
    }),
      s.forEach(m => {
        const f = Cn[m][1].slice(1),
          b = Cn[m][2],
          v = [];
        (b[0] && v.push(b[0]), f[0] && v.push(f[0]), v.push(...b.slice(1), ...f.slice(1)), r.push(v));
      }));
    const c = [];
    for (let m = 0; c.length < 12 && m < 8; m++)
      for (const f of r) {
        const b = f[m],
          v = x => x === "dl" || x === "rdl" || x === "drdl";
        b && !l.includes(b) && !c.includes(b) && !(v(b) && [...l, ...c].some(v)) && c.push(b);
      }
    const p = /^(fly|lat2|rd|fp|le|lc|abd|kick|kickh|abdh|gbr|bc|hcurl|tri|skull|otd|cal|ab|pl|llr|hyp)$/,
      d = Math.max(0, n - l.length),
      u = c
        .slice(0, d)
        .map((m, f) => [m, f])
        .sort((m, f) => p.test(m[0]) - p.test(f[0]) || m[1] - f[1])
        .map(m => m[0]),
      h = t.cn && t.cn[i] ? [t.cn[i], t.cn[i], t.cn[i]] : [0, 1, 2].map(m => s.map(f => Cn[f][0][m]).join(" + "));
    return ((Ua["cu" + i] = [h, l, u, 1]), "cu" + i);
  });
}
const PRG = {
  "0": [
    {
      "s": "m",
      "a": 1,
      "b": 2,
      "k": ["bmA", "bmB"],
      "n": ["Старт A/B", "Старт A/B", "Start A/B"],
      "d": [
        "всё тело в 2 простых вариантах: в зале — тренажёры",
        "усе тіло у 2 простих варіантах: у залі — тренажери",
        "whole body in 2 simple variants: machines in the gym",
      ],
    },
    {
      "s": "f",
      "a": 1,
      "b": 2,
      "k": ["bwA", "bwB"],
      "n": ["Старт A/B: ягодицы и спина", "Старт A/B: сідниці й спина", "Start A/B: glutes and back"],
      "d": ["всё тело, акцент на ягодицы и осанку", "усе тіло, акцент на сідниці й поставу", "whole body, glute and posture focus"],
    },
    {
      "s": "m",
      "a": 3,
      "b": 3,
      "k": ["bfA", "bfB", "bfC"],
      "n": ["Старт: фулбади A/B/C", "Старт: фулбаді A/B/C", "Start: full body A/B/C"],
      "d": [
        "каждая мышца 3 раза в неделю, простые движения",
        "кожен м’яз 3 рази на тиждень, прості рухи",
        "each muscle 3 times a week, simple moves",
      ],
    },
    {
      "s": "f",
      "a": 3,
      "b": 3,
      "k": ["bwA", "bwU", "bwB"],
      "n": ["Всё тело: ягодицы и осанка", "Усе тіло: сідниці й постава", "Full body: glutes and posture"],
      "d": ["2 дня всё тело + день верха", "2 дні все тіло + день верху", "2 full-body days + an upper day"],
    },
    {
      "s": "m",
      "a": 4,
      "b": 4,
      "k": ["bU1", "bL1", "bU2", "bL2"],
      "n": ["Старт: верх / низ ×2", "Старт: верх / низ ×2", "Start: upper / lower ×2"],
      "d": ["2 разных верха и низа", "2 різні верхи й низи", "2 different uppers and lowers"],
    },
    {
      "s": "f",
      "a": 4,
      "b": 4,
      "k": ["bwL1", "bwU", "bwL2", "bwU2"],
      "n": ["Низ / Верх ×2", "Низ / Верх ×2", "Lower / upper ×2"],
      "d": ["2 дня ягодиц и ног, 2 дня верха", "2 дні сідниць і ніг, 2 дні верху", "2 glute and leg days, 2 upper days"],
    },
    {
      "s": "m",
      "a": 5,
      "b": 5,
      "k": ["bU1", "bL1", "bfB", "bU2", "bL2"],
      "n": ["Верх / Низ + фулбади", "Верх / Низ + фулбаді", "Upper / lower + full body"],
      "d": ["4 дня верх/низ и день всего тела", "4 дні верх/низ і день усього тіла", "4 upper/lower days and a full-body day"],
    },
    {
      "s": "f",
      "a": 5,
      "b": 5,
      "k": ["bwL1", "bwU", "bwL2", "bwU2", "bwA"],
      "n": ["Ягодицы, верх и всё тело", "Сідниці, верх і все тіло", "Glutes, upper and full body"],
      "d": ["2 низа, 2 верха и всё тело", "2 низи, 2 верхи й усе тіло", "2 lower, 2 upper and a full-body day"],
    },
    {
      "s": "m",
      "a": 6,
      "b": 7,
      "k": ["bsU", "bsL", "bsU2", "bsL2", "bsU", "bsL", "bsU2"],
      "n": ["Короткие верх / низ", "Короткі верх / низ", "Short upper / lower"],
      "d": ["по 4 упражнения: часто, но понемногу", "по 4 вправи: часто, але потроху", "4 exercises each: often, but a little"],
    },
    {
      "s": "f",
      "a": 6,
      "b": 7,
      "k": ["bsLw", "bsUw", "bsLw2", "bsUw2", "bsLw", "bsUw", "bsLw2"],
      "n": ["Короткие низ / верх", "Короткі низ / верх", "Short lower / upper"],
      "d": ["по 4 упражнения, акцент на ягодицы", "по 4 вправи, акцент на сідниці", "4 exercises each, glute focus"],
    },
  ],
  "1": [
    {
      "s": "m",
      "a": 1,
      "b": 2,
      "k": ["fbA", "fbB"],
      "n": ["Фулбади A/B", "Фулбаді A/B", "Full body A/B"],
      "d": ["базовые упражнения со штангой и гантелями", "базові вправи зі штангою й гантелями", "barbell and dumbbell basics"],
    },
    {
      "s": "f",
      "a": 1,
      "b": 2,
      "k": ["wF1", "wF2"],
      "n": ["Всё тело A/B", "Усе тіло A/B", "Full body A/B"],
      "d": ["ягодицы, ноги и спина каждую тренировку", "сідниці, ноги й спина щотренування", "glutes, legs and back every session"],
    },
    {
      "s": "m",
      "a": 3,
      "b": 3,
      "k": ["fbA", "fbB", "fbC"],
      "n": ["Фулбади A/B/C", "Фулбаді A/B/C", "Full body A/B/C"],
      "d": ["всё тело, 3 варианта", "усе тіло, 3 варіанти", "whole body, 3 variants"],
    },
    {
      "s": "f",
      "a": 3,
      "b": 3,
      "k": ["wF1", "wB", "wF2"],
      "n": ["Всё тело + Верх", "Усе тіло + Верх", "Full body + upper"],
      "d": [
        "всё тело ×2 и верх: каждая мышца 2 раза в неделю",
        "усе тіло ×2 і верх: кожен м’яз 2 рази на тиждень",
        "full body ×2 and upper: each muscle twice a week",
      ],
    },
    {
      "s": "m",
      "a": 4,
      "b": 4,
      "k": ["up", "lo", "up2", "lo2"],
      "n": ["Верх / Низ ×2", "Верх / Низ ×2", "Upper / lower ×2"],
      "d": ["2 разных верха и низа", "2 різні верхи й низи", "2 different uppers and lowers"],
    },
    {
      "s": "f",
      "a": 4,
      "b": 4,
      "k": ["wA", "wB", "wC", "wD"],
      "n": ["Низ / Верх ×2 (женский)", "Низ / Верх ×2 (жіночий)", "Lower / upper ×2 (women)"],
      "d": ["2 низа и 2 верха, акцент на ягодицы", "2 низи й 2 верхи, акцент на сідниці", "2 lower and 2 upper days, glute focus"],
    },
    {
      "s": "m",
      "a": 5,
      "b": 5,
      "k": ["push", "pll", "legs", "up", "lo"],
      "n": ["Тяни-толкай-ноги + Верх / Низ", "Тяга-жим-ноги + Верх / Низ", "Push / pull / legs + upper / lower"],
      "d": ["5 разных тренировок", "5 різних тренувань", "5 different workouts"],
    },
    {
      "s": "f",
      "a": 5,
      "b": 5,
      "k": ["wA", "wB", "wC", "wD", "wE"],
      "n": ["Ягодичный сплит ×5", "Сідничний спліт ×5", "Glute split ×5"],
      "d": ["3 низа и 2 верха", "3 низи й 2 верхи", "3 lower and 2 upper days"],
    },
    {
      "s": "m",
      "a": 6,
      "b": 7,
      "k": ["push", "pll", "legs", "up", "lo", "push2", "pll2"],
      "n": ["Тяни-толкай-ноги ×2", "Тяга-жим-ноги ×2", "Push / pull / legs ×2"],
      "d": ["второй круг — другие доп. упражнения", "друге коло — інші додаткові вправи", "second round with other accessories"],
      "k6": ["push", "pll", "legs", "push2", "pll2", "legs2"],
    },
    {
      "s": "f",
      "a": 6,
      "b": 7,
      "k": ["wA", "wB", "wC", "wD", "wE", "wA2", "wB2"],
      "n": ["Ягодичный сплит ×6–7", "Сідничний спліт ×6–7", "Glute split ×6–7"],
      "d": [
        "низ и верх, второй круг — другие доп. упражнения",
        "низ і верх, друге коло — інші додаткові вправи",
        "lower and upper, second round with other accessories",
      ],
      "k6": ["wA", "wB", "wC", "wD", "wE", "wB2"],
    },
  ],
  "2": [
    {
      "s": "m",
      "a": 1,
      "b": 2,
      "k": ["aFH", "aFV"],
      "n": ["Фулбади: тяжёлый / объёмный", "Фулбаді: важкий / об’ємний", "Full body: heavy / volume"],
      "d": [
        "5×5 тяжёлый день и 10–12 объёмный, вариации со штангой",
        "5×5 важкий день і 10–12 об’ємний, варіації зі штангою",
        "5×5 heavy day and 10–12 volume day, barbell variations",
      ],
    },
    {
      "s": "f",
      "a": 1,
      "b": 2,
      "k": ["awH", "awV"],
      "n": ["Всё тело: тяжёлый / объёмный", "Усе тіло: важкий / об’ємний", "Full body: heavy / volume"],
      "d": [
        "тяжёлый ягодичный мост и фронтальный присед, объём на втором дне",
        "важкий сідничний міст і фронтальне присідання, об’єм у другий день",
        "heavy hip thrust and front squat, volume on day two",
      ],
    },
    {
      "s": "m",
      "a": 3,
      "b": 3,
      "k": ["aFH", "aW2", "aW3"],
      "n": ["Волна: тяжёлый / объёмный / средний", "Хвиля: важкий / об’ємний / середній", "Wave: heavy / volume / medium"],
      "d": ["волнообразная нагрузка по дням недели", "хвиляста нагрузка за днями тижня", "daily undulating load"],
    },
    {
      "s": "f",
      "a": 3,
      "b": 3,
      "k": ["awLH", "awU", "awQV"],
      "n": ["Ягодицы: сила, верх, объём", "Сідниці: сила, верх, об’єм", "Glutes: strength, upper, volume"],
      "d": ["тяжёлый низ, верх и объёмные ноги", "важкий низ, верх і об’ємні ноги", "heavy lower, upper and volume legs"],
    },
    {
      "s": "m",
      "a": 4,
      "b": 4,
      "k": ["aUH", "aLH", "aUV", "aLV"],
      "n": ["Сила + масса (PHUL)", "Сила + маса (PHUL)", "Strength + size (PHUL)"],
      "d": [
        "верх и низ на силу, верх и низ на объём",
        "верх і низ на силу, верх і низ на об’єм",
        "upper and lower for strength, upper and lower for volume",
      ],
    },
    {
      "s": "f",
      "a": 4,
      "b": 4,
      "k": ["awLH", "awU", "awGB", "awUC"],
      "n": [
        "Низ сила / Верх / Ягодицы объём / Верх и кор",
        "Низ сила / Верх / Сідниці об’єм / Верх і кор",
        "Lower strength / upper / glute volume / upper and core",
      ],
      "d": [
        "2 низа разной интенсивности и 2 верха",
        "2 низи різної інтенсивності й 2 верхи",
        "2 lower days of different intensity and 2 upper",
      ],
    },
    {
      "s": "m",
      "a": 5,
      "b": 5,
      "k": ["aUH", "aLH", "aPV", "aBV", "aLV"],
      "n": ["Сила + тяни-толкай-ноги (PHAT)", "Сила + тяга-жим-ноги (PHAT)", "Strength + push / pull / legs (PHAT)"],
      "d": [
        "верх и низ на силу, затем 3 объёмных дня",
        "верх і низ на силу, потім 3 об’ємні дні",
        "upper and lower for strength, then 3 volume days",
      ],
    },
    {
      "s": "f",
      "a": 5,
      "b": 5,
      "k": ["awLH", "awU", "awGB", "awUC", "awGP"],
      "n": ["Ягодицы: сила / объём / пампинг + верх", "Сідниці: сила / об’єм / пампінг + верх", "Glutes: strength / volume / pump + upper"],
      "d": [
        "3 низа разной интенсивности и 2 верха",
        "3 низи різної інтенсивності й 2 верхи",
        "3 lower days of different intensity and 2 upper",
      ],
    },
    {
      "s": "m",
      "a": 6,
      "b": 7,
      "k": ["aPA", "aBA", "aGA", "aPV", "aBV", "aLV", "aAR"],
      "n": ["Тяни-толкай-ноги A/B", "Тяга-жим-ноги A/B", "Push / pull / legs A/B"],
      "d": ["круг A тяжёлый, круг B объёмный", "коло A важке, коло B об’ємне", "round A heavy, round B volume"],
    },
    {
      "s": "f",
      "a": 6,
      "b": 7,
      "k": ["awLH", "awU", "awGB", "awUC", "awQV", "awUV", "awGP"],
      "n": ["Ноги-ягодицы A/B/C + Верх A/B/C", "Ноги-сідниці A/B/C + Верх A/B/C", "Legs-glutes A/B/C + upper A/B/C"],
      "d": ["3 разных низа и 3 разных верха", "3 різні низи й 3 різні верхи", "3 different lower and 3 different upper days"],
    },
  ],
};
function LvP(t) {
  const n = Math.max(1, +t.days || 3),
    L = PRG[+t.lvl] || PRG[1],
    sx = t.sex === "f" ? "f" : "m",
    p = L.find(x => x.s === sx && n >= x.a && n <= x.b);
  if (!p) return null;
  return { k: n === 6 && p.k6 ? p.k6 : p.k, n: p.n, d: p.d };
}
function ll(t) {
  if (t._one) return [t._one];
  if (t.split === "my") return Wu(t);
  const e = t.split && !t.sa && _n(t.split);
  if (e) return e[4];
  const P0 = LvP(t);
  if (P0) return n0K(P0.k, t);
  return llO(t);
}
const n0K = (k, t) => {
  const n = Math.max(1, +t.days || 3);
  return n <= 2 ? k.slice(0, 2) : k.slice(0, n);
};
function llO(t) {
  if (t._one) return [t._one];
  if (t.split === "my") return Wu(t);
  const e = t.split && _n(t.split);
  if (e) return e[4];
  const n = t.days;
  if (+t.lvl === 0 && n >= 4) return t.sex === "f" ? ["wA", "wB", "wC", "wD"] : ["up", "lo"];
  if (t.sex === "f")
    return n <= 2
      ? ["wF1", "wF2"]
      : n === 3
        ? ["wF1", "wB", "wF2"]
        : n === 4
          ? ["wA", "wB", "wC", "wD"]
          : n === 5
            ? ["wA", "wB", "wC", "wD", "wE"]
            : n === 6
              ? ["wA", "wB", "wC", "wD", "wE", "wB"]
              : ["wA", "wB", "wC", "wD", "wE", "wA", "wB"];
  if (n >= 6) return n === 6 ? ["push", "pll", "legs", "push", "pll", "legs"] : ["push", "pll", "legs", "up", "lo", "push", "pll"];
  if (n <= 2) return ["fbA", "fbB"];
  if (n === 3) return ["fbA", "fbB", "fbC"];
  return n === 4 ? ["up", "lo", "up2", "lo2"] : ["push", "pll", "legs", "up", "lo"];
}
const Bg = ["fbA", "up", "lo", "push", "pll", "legs", "wA", "wC"],
  yc = [
    ["gl", "Ягодицы", "Сідниці", "Glutes", ["ht", "bss"], ["kick", "abd", "stu"]],
    ["ch", "Грудь", "Груди", "Chest", ["bp", "idb"], ["fly", "cp"]],
    ["bk", "Спина", "Спина", "Back", ["row", "lat", "pull"], ["crow", "drow"]],
    ["qd", "Квадрицепс", "Квадрицепс", "Quads", ["sq", "lp", "bss"], ["le", "lun"]],
    ["hm", "Бицепс бедра", "Біцепс стегна", "Hamstrings", ["rdl", "drdl"], ["lc", "hyp"]],
    ["bi", "Бицепс", "Біцепс", "Biceps", [], ["bc", "hcurl"]],
    ["tr", "Трицепс", "Трицепс", "Triceps", [], ["skull", "tri", "otd"]],
    ["rd", "Задние дельты", "Задні дельти", "Rear delts", [], ["rd", "fp"]],
    ["sd", "Средние дельты", "Середні дельти", "Side delts", [], ["lat2"]],
    ["fd", "Передние дельты", "Передні дельти", "Front delts", ["dsp"], ["fr", "smp"]],
  ];
function Vu(t) {
  const e = yc.filter(d => t.includes(d[0]));
  if (!e.length) return null;
  const n = e.length,
    s = n === 1 ? 5 : n === 2 ? 3 : n <= 4 ? 2 : 1,
    i = [],
    l = [],
    r = new Set();
  for (const d of e) {
    let u = 0;
    for (const h of [...d[4], ...d[5]]) {
      if (u >= s || i.length + l.length >= Math.max(8, n)) break;
      r.has(h) || (r.add(h), (d[4].includes(h) ? i : l).push(h), u++);
    }
  }
  const c = Q === "uk" ? 2 : Q === "en" ? 3 : 1,
    p = e.map(d => d[c]).join(", ");
  return [[p, p, p], i, l, 1];
}
const wc = { 2: [0, 3], 3: [0, 2, 4], 4: [0, 1, 3, 4], 5: [0, 1, 2, 4, 5], 6: [0, 1, 2, 3, 4, 5], 7: [0, 1, 2, 3, 4, 5, 6] },
  rl = {
    mass: [4, 8, 3, 12, "2–3", "60–90", !1],
    loss: [4, 10, 3, 12, "90–120", "60–90", !0],
    dry: [3, 8, 2, 10, "120–180", "60–90", !1],
    recomp: [4, 8, 3, 12, "2–3", "60–90", !1],
  },
  Yu = { 5: 0.82, 6: 0.8, 8: 0.77, 10: 0.72, 12: 0.68, 15: 0.62, 20: 0.55 },
  Ju = {
    back: {
      fsq: "lp",
      psq: "lp",
      pndl: "crow",
      tbar: "crow",
      sq: "lp",
      dl: "ht",
      rdl: "lc",
      drdl: "lc",
      row: "crow",
      drow: "crow",
      gm: null,
      dsp: "smp",
      bss: "stu",
      hyp: null,
      lun: "lp",
      gs: "lp",
      smsq: "lp",
      hsq: "lp",
      smrdl: "lc",
      smlun: "lp",
      smohp: "smp",
    },
    knee: { fsq: "lp", psq: "lp", sq: "lp", gs: "lp", lun: "lp", bss: "lc", stu: "abd", smsq: "lp", hsq: "lp", smlun: "lc" },
    shoulder: {
      bbi: "cp",
      dip: "tri",
      dsp: null,
      smp: null,
      bp: "cp",
      idb: "cp",
      dbp: "cp",
      skull: "tri",
      pull: "lat",
      uprow: null,
      fly: "cp",
      smbp: "cp",
      smi: "cp",
      icp: "cp",
      smohp: null,
      pdk: null,
    },
    heart: { fsq: "lp", psq: "lp", dl: "ht", sq: "lp", gs: "lp", gm: null, smsq: "lp", hsq: "lp", smrdl: "mht" },
    vein: { fsq: "lp", psq: "lp", sq: "lp", dl: "ht", gs: "lp", gm: null, smsq: "lp", hsq: "lp", smrdl: "mht" },
  },
  JuK0 = {
    fsq: "ht",
    psq: "ht",
    sq: "ht",
    gs: "ht",
    lun: "ht",
    bss: "lc",
    stu: "abd",
    le: null,
    lp: "lc",
    smsq: "mht",
    hsq: "mht",
    smlun: "lc",
  },
  JuB = {
    g: {
      knee: { hsq: "gs", lun: "rlun", bss: "rlun", sis: "le" },
      back: {
        sq: "gs",
        fsq: "gs",
        psq: "gs",
        dl: "srdl",
        rdl: "srdl",
        drdl: "srdl",
        smrdl: "srdl",
        gm: "srdl",
        hyp: "srdl",
        sup: "mht",
        row: "mrow",
        pndl: "mrow",
        tbar: "mrow",
        ab: "dbug",
        mab: "dbug",
        llr: "dbug",
      },
      shoulder: { bbi: "idb", ppu: "lat2", dip: "tri", cdip: "tri", pull: "lat", chin: "lat", smohp: "lat2", otd: "tri" },
      heart: { sq: "gs", fsq: "gs", psq: "gs", lp: "gs", dl: "srdl", hyp: "srdl", ppu: "smp" },
      vein: { sq: "gs", fsq: "gs", psq: "gs", lp: "gs", dl: "srdl" },
      diab: { cst: "cwo" },
    },
    d: {
      knee: { hsq: "gs", lun: "rlun", bss: "rlun", sis: "wsit" },
      back: {
        sq: "gs",
        fsq: "gs",
        psq: "gs",
        dl: "srdl",
        rdl: "srdl",
        drdl: "srdl",
        smrdl: "srdl",
        gm: "srdl",
        hyp: "srdl",
        sup: "gbr",
        row: "drow",
        pndl: "drow",
        tbar: "drow",
        ab: "dbug",
        mab: "dbug",
        llr: "dbug",
      },
      shoulder: { bbi: "idb", ppu: "lat2", dip: "dbp", cdip: "dpu", pull: "drow", chin: "irowu", smohp: "lat2", otd: "dpu" },
      heart: { sq: "gs", fsq: "gs", psq: "gs", lp: "gs", dl: "srdl", hyp: "srdl", ppu: "dsp" },
      vein: { sq: "gs", fsq: "gs", psq: "gs", lp: "gs", dl: "srdl" },
      diab: { cst: "cwo" },
    },
    b: {
      knee: { hsq: "bwsq", lun: "rlun", bss: "rlun", sis: "wsit" },
      back: {
        sq: "bwsq",
        fsq: "bwsq",
        psq: "bwsq",
        dl: "srdl",
        rdl: "srdl",
        drdl: "srdl",
        smrdl: "srdl",
        gm: "srdl",
        hyp: "srdl",
        sup: "gbr",
        row: "irowu",
        pndl: "irow",
        tbar: "irow",
        ab: "dbug",
        mab: "dbug",
        llr: "dbug",
      },
      shoulder: { bbi: "pu", ppu: "pu", dip: "ipu", cdip: "dpu", pull: "irowu", chin: "irowu", smohp: "ipu", otd: "dpu" },
      heart: { sq: "bwsq", fsq: "bwsq", psq: "bwsq", lp: "bwsq", dl: "srdl", hyp: "srdl", ppu: "pu" },
      vein: { sq: "bwsq", fsq: "bwsq", psq: "bwsq", lp: "bwsq", dl: "srdl" },
      diab: { cst: "cwo" },
    },
  },
  HMT = [
    [
      "глубина до безболезненной (присед на бокс), темп вниз 3 с",
      "глибина до безболісної (присід на бокс), темп униз 3 с",
      "depth only as far as pain-free (box squat), 3 s on the way down",
    ],
    [
      "умеренный вес, 2–3 повтора в запасе, без боли",
      "помірна вага, 2–3 повторення в запасі, без болю",
      "moderate weight, 2–3 reps in reserve, pain-free",
    ],
    [
      "8–15 повторов с умеренным весом, 2–3 в запасе, без задержки дыхания (Paluch 2024)",
      "8–15 повторень з помірною вагою, 2–3 в запасі, без затримки дихання (Paluch 2024)",
      "8–15 reps with a moderate weight, 2–3 in reserve, no breath-holding (Paluch 2024)",
    ],
    [
      "умеренный вес, 2–3 повтора в запасе, без задержки дыхания",
      "помірна вага, 2–3 повторення в запасі, без затримки дихання",
      "moderate weight, 2–3 reps in reserve, no breath-holding",
    ],
    [
      "если штанга на плечах давит на запястья — перекрёстный хват",
      "якщо штанга на плечах тисне на зап’ястя — перехресний хват",
      "if the bar on the shoulders strains the wrists, use a crossed-arm grip",
    ],
    [
      "стопы на 15–20 см впереди грифа, глубина до безболезненной",
      "стопи на 15–20 см попереду грифа, глибина до безболісної",
      "feet 15–20 cm in front of the bar, depth only as far as pain-free",
    ],
    ["амплитуда до 90° в колене", "амплітуда до 90° у коліні", "range down to 90° at the knee"],
    [
      "не опускать так низко, чтобы таз отрывался от спинки",
      "не опускати так низько, щоб таз відривався від спинки",
      "don't go so low that the hips lift off the back pad",
    ],
    [
      "не задерживать дыхание: у жима ногами самые высокие скачки давления среди изученных упражнений (MacDougall 1985)",
      "не затримувати дихання: у жимі ногами найвищі стрибки тиску серед вивчених вправ (MacDougall 1985)",
      "don't hold your breath: the leg press showed the highest blood pressure peaks of the exercises studied (MacDougall 1985)",
    ],
    ["присед на опору до безболезненной глубины", "присід на опору до безболісної глибини", "squat to a box, only as deep as pain-free"],
    ["на стул или опору, глубина без боли", "на стілець або опору, глибина без болю", "to a chair or box, pain-free depth"],
    [
      "сгибание в колене 45–60°, не глубже 90°, без боли; статика может уменьшать боль (Rio 2015)",
      "згинання в коліні 45–60°, не глибше 90°, без болю; статика може зменшувати біль (Rio 2015)",
      "knee bent 45–60°, never deeper than 90°, pain-free; holds can ease pain (Rio 2015)",
    ],
    [
      "изометрия снижает давление (Edwards 2023) — дышать ровно",
      "ізометрія знижує тиск (Edwards 2023) — дихати рівно",
      "isometric holds lower blood pressure (Edwards 2023): breathe steadily",
    ],
    [
      "короткий шаг, колено не уходит далеко за носок",
      "короткий крок, коліно не виходить далеко за носок",
      "short step, knee doesn't travel far past the toes",
    ],
    ["опора 15–20 см", "опора 15–20 см", "box 15–20 cm high"],
    [
      "амплитуда 90°→45°, без полного выпрямления, лёгкий вес",
      "амплітуда 90°→45°, без повного випрямлення, легка вага",
      "range 90°→45°, no full lockout, light weight",
    ],
    [
      "колени мягко зафиксированы, не уводить их вперёд: момент на колене мал",
      "коліна м’яко зафіксовані, не виводити їх уперед: момент на коліні малий",
      "knees softly locked, don't push them forward: the knee moment is small",
    ],
    [
      "колени мягко зафиксированы, не уводить их вперёд",
      "коліна м’яко зафіксовані, не виводити їх уперед",
      "knees softly locked, don't push them forward",
    ],
    ["частичная амплитуда, руки страхуют", "часткова амплітуда, руки страхують", "partial range, hands ready to catch"],
    [
      "подушка под живот, без прогиба в пояснице",
      "подушка під живіт, без прогину в попереку",
      "pad under the stomach, no arch in the lower back",
    ],
    ["не уводить ногу выше линии корпуса", "не піднімати ногу вище лінії корпусу", "don't lift the leg above the line of the torso"],
    ["не прогибать поясницу", "не прогинати поперек", "don't arch the lower back"],
    [
      "полезно — работа мышечного насоса голени (Silva 2021)",
      "корисно — працює м’язовий насос гомілки (Silva 2021)",
      "helpful — works the calf muscle pump (Silva 2021)",
    ],
    [
      "хват не шире 1,5 ширины плеч, локти 45–60° к корпусу, не опускать ниже 3–5 см до груди (Green 2007, Kolber 2010)",
      "хват не ширше 1,5 ширини плечей, лікті 45–60° до корпусу, не опускати нижче 3–5 см до грудей (Green 2007, Kolber 2010)",
      "grip no wider than 1.5× shoulder width, elbows 45–60° to the torso, stop 3–5 cm above the chest (Green 2007, Kolber 2010)",
    ],
    [
      "8–15 повторов с умеренным весом, без задержки дыхания (Paluch 2024)",
      "8–15 повторень з помірною вагою, без затримки дихання (Paluch 2024)",
      "8–15 reps with a moderate weight, no breath-holding (Paluch 2024)",
    ],
    ["нейтральный хват, амплитуда без боли", "нейтральний хват, амплітуда без болю", "neutral grip, pain-free range"],
    ["угол лавки 15–30°", "кут лави 15–30°", "bench angle 15–30°"],
    ["не разводить руки за линию корпуса", "не розводити руки за лінію корпусу", "don't take the arms behind the line of the torso"],
    ["локти 45° к корпусу", "лікті 45° до корпусу", "elbows 45° to the torso"],
    [
      "полезно — укрепляет мышцы лопаток (Wu 2025)",
      "корисно — зміцнює м’язи лопаток (Wu 2025)",
      "helpful — strengthens the shoulder-blade muscles (Wu 2025)",
    ],
    ["нейтральный хват, лёгкий наклон спинки", "нейтральний хват, легкий нахил спинки", "neutral grip, backrest slightly reclined"],
    ["жим до уровня, где нет боли", "жим до рівня, де немає болю", "press only as high as pain-free"],
    [
      "до горизонтали, в плоскости лопатки (руки на 30° вперёд), большие пальцы не вниз (Kolber 2010)",
      "до горизонталі, у площині лопатки (руки на 30° уперед), великі пальці не вниз (Kolber 2010)",
      "up to shoulder height, in the scapular plane (arms 30° forward), thumbs not pointing down (Kolber 2010)",
    ],
    ["полезно — наружная ротация и лопатки", "корисно — зовнішня ротація й лопатки", "helpful — external rotation and shoulder blades"],
    [
      "держит поясницу без сгибания, 3–5 подходов по 10–30 с (McGill 2007)",
      "тримає поперек без згинання, 3–5 підходів по 10–30 с (McGill 2007)",
      "keeps the lower back still, 3–5 sets of 10–30 s (McGill 2007)",
    ],
    [
      "боковая стабилизация поясницы без сгибания (McGill 2007)",
      "бічна стабілізація попереку без згинання (McGill 2007)",
      "side stability for the lower back without bending (McGill 2007)",
    ],
    [
      "поясница прижата к полу всё время, движение медленное",
      "поперек весь час притиснутий до підлоги, рух повільний",
      "lower back pressed to the floor the whole time, move slowly",
    ],
    [
      "седло высоко: колено почти выпрямлено внизу",
      "сідло високо: коліно майже випрямлене внизу",
      "saddle high: knee almost straight at the bottom",
    ],
    [
      "интервалы — только по согласованию с врачом",
      "інтервали — лише за погодженням з лікарем",
      "intervals only with your doctor’s approval",
    ],
    ["степ без прыжков", "степ без стрибків", "step without jumping"],
    [
      "без прыжков при нейропатии или ранах стоп (упрощение Million по Colberg 2016)",
      "без стрибків при нейропатії або ранах стоп (спрощення Million за Colberg 2016)",
      "no jumping with neuropathy or foot wounds (Million simplification based on Colberg 2016)",
    ],
    ["полезно — работа икр", "корисно — працюють литки", "helpful — works the calves"],
  ],
  HMD = {
    sq: { knee: 0, back: 1, heart: 2, vein: 3 },
    fsq: { back: 1, shoulder: 4, knee: 1, heart: 3, vein: 3 },
    psq: { knee: 1, back: 1, heart: 3, vein: 3 },
    smsq: { knee: 5, back: 1, heart: 3, vein: 3 },
    hsq: { knee: 1, back: 1, heart: 3, vein: 3 },
    lp: { knee: 6, back: 7, heart: 8, vein: 3 },
    gs: { knee: 9 },
    bwsq: { knee: 10 },
    wsit: { knee: 11, heart: 12 },
    lun: { knee: 1 },
    rlun: { knee: 13 },
    bss: { knee: 1 },
    smlun: { knee: 1 },
    sis: { knee: 1 },
    stu: { knee: 14 },
    le: { knee: 15 },
    dl: { back: 1, heart: 3, vein: 3 },
    rdl: { back: 1, knee: 16, heart: 3, vein: 3 },
    drdl: { back: 1, knee: 17 },
    smrdl: { back: 1, heart: 3, vein: 3 },
    gm: { back: 1, heart: 3, vein: 3 },
    hyp: { back: 1 },
    sup: { back: 1 },
    nord: { knee: 18 },
    lc: { back: 19 },
    ht: { heart: 3, vein: 3 },
    kick: { back: 20 },
    kickh: { back: 21 },
    cal: { vein: 22 },
    bp: { shoulder: 23, heart: 24, vein: 3 },
    dbp: { shoulder: 25 },
    idb: { shoulder: 26 },
    bbi: { shoulder: 1, heart: 3, vein: 3 },
    smbp: { shoulder: 1 },
    smi: { shoulder: 1 },
    cgbp: { heart: 3, vein: 3 },
    pdk: { shoulder: 27 },
    fly: { shoulder: 27 },
    pu: { shoulder: 28 },
    dcpu: { shoulder: 1 },
    ppu: { heart: 3, shoulder: 1, vein: 3 },
    dip: { shoulder: 1 },
    cdip: { shoulder: 1 },
    row: { back: 1, heart: 3, vein: 3 },
    pndl: { back: 1, heart: 3, vein: 3 },
    tbar: { back: 1, heart: 3, vein: 3 },
    pull: { shoulder: 1 },
    chin: { shoulder: 1 },
    ytw: { shoulder: 29 },
    dsp: { shoulder: 30 },
    smp: { shoulder: 31 },
    smohp: { shoulder: 1 },
    lat2: { shoulder: 32 },
    fp: { shoulder: 33 },
    otd: { shoulder: 1 },
    llr: { back: 1 },
    pl: { back: 34 },
    spl: { back: 35 },
    dbug: { back: 36 },
    cb: { knee: 37 },
    ch: { heart: 38, vein: 3 },
    cst: { knee: 39, diab: 40, vein: 41 },
  },
  Xu = [
    ["back", "Спина, грыжа"],
    ["knee", "Колени"],
    ["shoulder", "Плечи"],
    ["heart", "Давление, сердце"],
    ["vein", "Варикоз"],
    ["diab", "Диабет"],
  ];
const KBM = {
    sq: [
      [
        "квадрицепс, большая ягодичная, приводящие; помогают: разгибатели спины (удержание), икры",
        "квадрицепс, велика сіднична, привідні; допомагають: розгиначі спини (утримання), литки",
        "quads, gluteus maximus, adductors · assisting: back extensors (holding), calves",
      ],
      [
        "нижняя точка и первые 10–15 см подъёма: наибольшие моменты на колене и тазобедренном; при наклоне корпуса нагрузка уходит с колена на таз и поясницу",
        "нижня точка й перші 10–15 см підйому: найбільші моменти на коліні й кульшовому суглобі; при нахилі корпусу навантаження переходить з коліна на таз і поперек",
        "bottom position and the first 10–15 cm up: the largest moments at the knee and hip; leaning the torso shifts load from the knee to the hips and lower back",
      ],
    ],
    fsq: [
      [
        "квадрицепс, большая ягодичная; помогают: верх спины, пресс",
        "квадрицепс, велика сіднична; допомагають: верх спини, прес",
        "quads, gluteus maximus · assisting: upper back, abs",
      ],
      [
        "нижняя точка: корпус вертикальнее, чем в обычном приседе — больше момент на колене, меньше на пояснице",
        "нижня точка: корпус вертикальніший, ніж у звичайному присіданні — більший момент на коліні, менший на попереку",
        "bottom position: the torso is more upright than in a back squat, so more moment at the knee and less at the lower back",
      ],
    ],
    psq: [
      [
        "квадрицепс, большая ягодичная; помогают: разгибатели спины",
        "квадрицепс, велика сіднична; допомагають: розгиначі спини",
        "quads, gluteus maximus · assisting: back extensors",
      ],
      [
        "пауза в нижней точке: мышцы держат максимальный момент без упругой отдачи",
        "пауза в нижній точці: м’язи тримають максимальний момент без пружної віддачі",
        "pause at the bottom: the muscles hold the peak moment with no elastic rebound",
      ],
    ],
    smsq: [
      ["квадрицепс, большая ягодичная", "квадрицепс, велика сіднична", "quads, gluteus maximus"],
      [
        "нижняя точка; стопы вперёд — нагрузка смещается на таз, стопы под грифом — на колено",
        "нижня точка; стопи вперед — навантаження зміщується на таз, стопи під грифом — на коліно",
        "bottom position; feet forward shifts load to the hips, feet under the bar to the knee",
      ],
    ],
    hsq: [
      ["квадрицепс; помогают: большая ягодичная", "квадрицепс; допомагають: велика сіднична", "quads · assisting: gluteus maximus"],
      [
        "глубокая нижняя точка: максимальный момент на колене при сильном сгибании",
        "глибока нижня точка: максимальний момент на коліні при сильному згинанні",
        "deep bottom position: peak knee moment at deep knee bend",
      ],
    ],
    lp: [
      [
        "квадрицепс, большая ягодичная; помогают: приводящие",
        "квадрицепс, велика сіднична; допомагають: привідні",
        "quads, gluteus maximus · assisting: adductors",
      ],
      [
        "нижняя точка: колено согнуто сильнее всего; если таз отрывается от спинки — поясница сгибается под весом",
        "нижня точка: коліно зігнуте найбільше; якщо таз відривається від спинки — поперек згинається під вагою",
        "bottom position: the knee is bent the most; if the hips lift off the back pad, the lower back rounds under load",
      ],
    ],
    gs: [
      [
        "квадрицепс, большая ягодичная; помогают: пресс, верх спины",
        "квадрицепс, велика сіднична; допомагають: прес, верх спини",
        "quads, gluteus maximus · assisting: abs, upper back",
      ],
      [
        "нижняя точка; вес впереди помогает держать корпус вертикально",
        "нижня точка; вага попереду допомагає тримати корпус вертикально",
        "bottom position; the weight in front helps keep the torso upright",
      ],
    ],
    bwsq: [
      ["квадрицепс, большая ягодичная", "квадрицепс, велика сіднична", "quads, gluteus maximus"],
      ["нижняя точка", "нижня точка", "bottom position"],
    ],
    wsit: [
      ["квадрицепс; помогают: большая ягодичная", "квадрицепс; допомагають: велика сіднична", "quads · assisting: gluteus maximus"],
      [
        "статика: нагрузка постоянна, угол в колене выбирается",
        "статика: навантаження постійне, кут у коліні обирається",
        "isometric hold: constant load, you choose the knee angle",
      ],
    ],
    lun: [
      [
        "квадрицепс, большая ягодичная; помогают: приводящие, средняя ягодичная",
        "квадрицепс, велика сіднична; допомагають: привідні, середня сіднична",
        "quads, gluteus maximus · assisting: adductors, gluteus medius",
      ],
      [
        "нижняя точка, переднее колено; шаг вперёд даёт торможение на переднее колено",
        "нижня точка, переднє коліно; крок уперед дає гальмування на переднє коліно",
        "bottom position, front knee; stepping forward means braking on the front knee",
      ],
    ],
    rlun: [
      [
        "большая ягодичная, квадрицепс; помогают: средняя ягодичная",
        "велика сіднична, квадрицепс; допомагають: середня сіднична",
        "gluteus maximus, quads · assisting: gluteus medius",
      ],
      [
        "нижняя точка; шаг назад — меньше нагрузки на переднее колено, чем шаг вперёд",
        "нижня точка; крок назад — менше навантаження на переднє коліно, ніж крок уперед",
        "bottom position; stepping back puts less load on the front knee than stepping forward",
      ],
    ],
    bss: [
      [
        "квадрицепс, большая ягодичная; помогают: приводящие",
        "квадрицепс, велика сіднична; допомагають: привідні",
        "quads, gluteus maximus · assisting: adductors",
      ],
      [
        "глубокая нижняя точка на одной ноге: большая нагрузка на переднее колено",
        "глибока нижня точка на одній нозі: велике навантаження на переднє коліно",
        "deep bottom position on one leg: high load on the front knee",
      ],
    ],
    smlun: [
      ["квадрицепс, большая ягодичная", "квадрицепс, велика сіднична", "quads, gluteus maximus"],
      ["нижняя точка, переднее колено", "нижня точка, переднє коліно", "bottom position, front knee"],
    ],
    sis: [
      ["квадрицепс", "квадрицепс", "quads"],
      [
        "предельное сгибание колена с отклонением корпуса назад",
        "граничне згинання коліна з відхиленням корпусу назад",
        "maximal knee bend with the torso leaning back",
      ],
    ],
    stu: [
      [
        "большая ягодичная, квадрицепс; помогают: средняя ягодичная, икры",
        "велика сіднична, квадрицепс; допомагають: середня сіднична, литки",
        "gluteus maximus, quads · assisting: gluteus medius, calves",
      ],
      [
        "начало подъёма с ногой на опоре: чем выше опора, тем больше сгибание колена",
        "початок підйому з ногою на опорі: що вища опора, то більше згинання коліна",
        "start of the step-up with the foot on the box: the higher the box, the deeper the knee bend",
      ],
    ],
    le: [
      ["квадрицепс", "квадрицепс", "quads"],
      [
        "последние 30° разгибания: максимальная нагрузка на надколенник в открытой цепи (Steinkamp 1993)",
        "останні 30° розгинання: максимальне навантаження на наколінок у відкритому ланцюзі (Steinkamp 1993)",
        "last 30° of extension: peak kneecap load in an open chain (Steinkamp 1993)",
      ],
    ],
    add: [
      ["приводящие", "привідні", "adductors"],
      ["крайнее разведение", "крайнє розведення", "widest point"],
    ],
    dl: [
      [
        "большая ягодичная, бицепс бедра, разгибатели спины; помогают: квадрицепс, трапеции, предплечья",
        "велика сіднична, біцепс стегна, розгиначі спини; допомагають: квадрицепс, трапеції, передпліччя",
        "gluteus maximus, hamstrings, back extensors · assisting: quads, traps, forearms",
      ],
      [
        "отрыв от пола: наибольший момент на пояснице и тазобедренном",
        "відрив від підлоги: найбільший момент на попереку й кульшовому суглобі",
        "lift-off from the floor: the largest moment at the lower back and hips",
      ],
    ],
    rdl: [
      [
        "бицепс бедра, большая ягодичная; помогают: разгибатели спины",
        "біцепс стегна, велика сіднична; допомагають: розгиначі спини",
        "hamstrings, gluteus maximus · assisting: back extensors",
      ],
      [
        "нижняя точка: плечо силы от грифа до таза максимальное, мышцы задней поверхности растянуты",
        "нижня точка: плече сили від грифа до таза максимальне, м’язи задньої поверхні розтягнуті",
        "bottom position: the lever arm from bar to hips is longest, hamstrings stretched",
      ],
    ],
    drdl: [
      [
        "бицепс бедра, большая ягодичная; помогают: разгибатели спины",
        "біцепс стегна, велика сіднична; допомагають: розгиначі спини",
        "hamstrings, gluteus maximus · assisting: back extensors",
      ],
      ["нижняя точка, растяжение задней поверхности", "нижня точка, розтягнення задньої поверхні", "bottom position, hamstrings stretched"],
    ],
    smrdl: [
      [
        "бицепс бедра, большая ягодичная; помогают: разгибатели спины",
        "біцепс стегна, велика сіднична; допомагають: розгиначі спини",
        "hamstrings, gluteus maximus · assisting: back extensors",
      ],
      ["нижняя точка", "нижня точка", "bottom position"],
    ],
    srdl: [
      [
        "бицепс бедра, большая ягодичная; помогают: средняя ягодичная, стопа",
        "біцепс стегна, велика сіднична; допомагають: середня сіднична, стопа",
        "hamstrings, gluteus maximus · assisting: gluteus medius, foot",
      ],
      ["нижняя точка; баланс на одной ноге", "нижня точка; баланс на одній нозі", "bottom position; balancing on one leg"],
    ],
    gm: [
      [
        "бицепс бедра, разгибатели спины; помогают: большая ягодичная",
        "біцепс стегна, розгиначі спини; допомагають: велика сіднична",
        "hamstrings, back extensors · assisting: gluteus maximus",
      ],
      [
        "нижняя точка: гриф на плечах — самый длинный рычаг до поясницы",
        "нижня точка: гриф на плечах — найдовший важіль до попереку",
        "bottom position: bar on the shoulders gives the longest lever to the lower back",
      ],
    ],
    hyp: [
      [
        "разгибатели спины, большая ягодичная, бицепс бедра",
        "розгиначі спини, велика сіднична, біцепс стегна",
        "back extensors, gluteus maximus, hamstrings",
      ],
      [
        "горизонталь корпуса: максимальный момент веса тела",
        "корпус горизонтально: максимальний момент ваги тіла",
        "torso horizontal: peak body-weight moment",
      ],
    ],
    sup: [
      [
        "разгибатели спины, ягодицы; помогают: задняя дельта",
        "розгиначі спини, сідниці; допомагають: задня дельта",
        "back extensors, glutes · assisting: rear delts",
      ],
      [
        "верхняя точка: поясница в разгибании под сжатием",
        "верхня точка: поперек у розгинанні під стисненням",
        "top position: lower back extended under compression",
      ],
    ],
    nord: [
      [
        "бицепс бедра (уступающая работа); помогают: икроножная",
        "біцепс стегна (поступальна робота); допомагають: литковий",
        "hamstrings (eccentric work) · assisting: gastrocnemius",
      ],
      [
        "горизонталь корпуса: максимальная растягивающая нагрузка на бицепс бедра",
        "корпус горизонтально: максимальне розтягувальне навантаження на біцепс стегна",
        "torso horizontal: peak stretching load on the hamstrings",
      ],
    ],
    lc: [
      ["бицепс бедра; помогают: икроножная", "біцепс стегна; допомагають: литковий", "hamstrings · assisting: gastrocnemius"],
      ["середина амплитуды", "середина амплітуди", "mid-range"],
    ],
    slc2: [
      ["бицепс бедра; помогают: икроножная", "біцепс стегна; допомагають: литковий", "hamstrings · assisting: gastrocnemius"],
      [
        "начало сгибания при согнутом тазобедренном: мышца растянута — больше роста, чем лёжа (Maeo 2021)",
        "початок згинання при зігнутому кульшовому суглобі: м’яз розтягнутий — більше росту, ніж лежачи (Maeo 2021)",
        "start of the curl with the hip flexed: the muscle is stretched, more growth than lying (Maeo 2021)",
      ],
    ],
    slc: [
      ["бицепс бедра, ягодицы", "біцепс стегна, сідниці", "hamstrings, glutes"],
      ["конец сгибания, таз поднят", "кінець згинання, таз піднятий", "end of the curl, hips raised"],
    ],
    ht: [
      [
        "большая ягодичная; помогают: бицепс бедра, квадрицепс",
        "велика сіднична; допомагають: біцепс стегна, квадрицепс",
        "gluteus maximus · assisting: hamstrings, quads",
      ],
      ["верхняя точка: таз полностью разогнут", "верхня точка: таз повністю розігнутий", "top position: hips fully extended"],
    ],
    mht: [
      [
        "большая ягодичная; помогают: бицепс бедра",
        "велика сіднична; допомагають: біцепс стегна",
        "gluteus maximus · assisting: hamstrings",
      ],
      ["верхняя точка", "верхня точка", "top position"],
    ],
    gbr: [
      [
        "большая ягодичная; помогают: бицепс бедра",
        "велика сіднична; допомагають: біцепс стегна",
        "gluteus maximus · assisting: hamstrings",
      ],
      ["верхняя точка", "верхня точка", "top position"],
    ],
    sgbr: [
      [
        "большая ягодичная; помогают: средняя ягодичная, бицепс бедра",
        "велика сіднична; допомагають: середня сіднична, біцепс стегна",
        "gluteus maximus · assisting: gluteus medius, hamstrings",
      ],
      ["верхняя точка на одной ноге", "верхня точка на одній нозі", "top position on one leg"],
    ],
    abd: [
      ["средняя и малая ягодичные", "середня й мала сідничні", "gluteus medius and minimus"],
      ["крайнее отведение", "крайнє відведення", "end of abduction"],
    ],
    abdh: [
      ["средняя ягодичная", "середня сіднична", "gluteus medius"],
      ["верхняя точка", "верхня точка", "top position"],
    ],
    kick: [
      [
        "большая ягодичная; помогают: бицепс бедра",
        "велика сіднична; допомагають: біцепс стегна",
        "gluteus maximus · assisting: hamstrings",
      ],
      [
        "крайнее разгибание бедра (тянет поясницу в прогиб)",
        "крайнє розгинання стегна (тягне поперек у прогин)",
        "end of hip extension (pulls the lower back into an arch)",
      ],
    ],
    kickh: [
      ["большая ягодичная", "велика сіднична", "gluteus maximus"],
      ["верхняя точка", "верхня точка", "top position"],
    ],
    mkick: [
      ["большая ягодичная", "велика сіднична", "gluteus maximus"],
      ["верхняя точка", "верхня точка", "top position"],
    ],
    cal: [
      ["икроножная, камбаловидная", "литковий, камбалоподібний", "gastrocnemius, soleus"],
      ["нижняя точка — растяжение ахилла", "нижня точка — розтягнення ахілла", "bottom position, Achilles stretched"],
    ],
    scal: [
      ["камбаловидная; помогают: икроножная", "камбалоподібний; допомагають: литковий", "soleus · assisting: gastrocnemius"],
      ["нижняя точка", "нижня точка", "bottom position"],
    ],
    lpcal: [
      ["икроножная; помогают: камбаловидная", "литковий; допомагають: камбалоподібний", "gastrocnemius · assisting: soleus"],
      ["нижняя точка", "нижня точка", "bottom position"],
    ],
    bp: [
      ["большая грудная, передняя дельта, трицепс", "великий грудний, передня дельта, трицепс", "pecs, front delts, triceps"],
      [
        "нижняя точка у груди: растяжение грудных и нагрузка на переднюю часть плеча",
        "нижня точка біля грудей: розтягнення грудних і навантаження на передню частину плеча",
        "bottom position at the chest: pecs stretched, load on the front of the shoulder",
      ],
    ],
    dbp: [
      ["большая грудная, передняя дельта, трицепс", "великий грудний, передня дельта, трицепс", "pecs, front delts, triceps"],
      [
        "нижняя точка: гантели свободно идут по удобной траектории",
        "нижня точка: гантелі вільно йдуть зручною траєкторією",
        "bottom position: the dumbbells move freely along a comfortable path",
      ],
    ],
    idb: [
      [
        "верх грудных, передняя дельта; помогают: трицепс",
        "верх грудних, передня дельта; допомагають: трицепс",
        "upper chest, front delts · assisting: triceps",
      ],
      ["нижняя точка", "нижня точка", "bottom position"],
    ],
    bbi: [
      [
        "верх грудных, передняя дельта; помогают: трицепс",
        "верх грудних, передня дельта; допомагають: трицепс",
        "upper chest, front delts · assisting: triceps",
      ],
      ["нижняя точка", "нижня точка", "bottom position"],
    ],
    smbp: [
      [
        "большая грудная; помогают: передняя дельта, трицепс",
        "великий грудний; допомагають: передня дельта, трицепс",
        "pecs · assisting: front delts, triceps",
      ],
      ["нижняя точка; траектория задана", "нижня точка; траєкторія задана", "bottom position; fixed path"],
    ],
    smi: [
      ["верх грудных; помогают: передняя дельта", "верх грудних; допомагають: передня дельта", "upper chest · assisting: front delts"],
      ["нижняя точка", "нижня точка", "bottom position"],
    ],
    cp: [
      [
        "большая грудная; помогают: передняя дельта, трицепс",
        "великий грудний; допомагають: передня дельта, трицепс",
        "pecs · assisting: front delts, triceps",
      ],
      ["начало жима из растяжения", "початок жиму з розтягнення", "start of the press from the stretch"],
    ],
    icp: [
      ["верх грудных; помогают: передняя дельта", "верх грудних; допомагають: передня дельта", "upper chest · assisting: front delts"],
      ["начало жима", "початок жиму", "start of the press"],
    ],
    cgbp: [
      [
        "трицепс, грудные; помогают: передняя дельта",
        "трицепс, грудні; допомагають: передня дельта",
        "triceps, chest · assisting: front delts",
      ],
      [
        "нижняя точка: нагрузка на локоть и запястье выше",
        "нижня точка: навантаження на лікоть і зап’ястя вище",
        "bottom position: more load on the elbow and wrist",
      ],
    ],
    pdk: [
      ["большая грудная; помогают: передняя дельта", "великий грудний; допомагають: передня дельта", "pecs · assisting: front delts"],
      [
        "крайнее разведение: длинный рычаг руки, плечо в горизонтальном отведении",
        "крайнє розведення: довгий важіль руки, плече в горизонтальному відведенні",
        "widest point: long arm lever, shoulder in horizontal abduction",
      ],
    ],
    fly: [
      ["большая грудная; помогают: передняя дельта", "великий грудний; допомагають: передня дельта", "pecs · assisting: front delts"],
      ["крайнее разведение", "крайнє розведення", "widest point"],
    ],
    pu: [
      [
        "большая грудная, трицепс, передняя дельта; помогают: пресс",
        "великий грудний, трицепс, передня дельта; допомагають: прес",
        "pecs, triceps, front delts · assisting: abs",
      ],
      ["нижняя точка", "нижня точка", "bottom position"],
    ],
    ipu: [
      ["большая грудная, трицепс", "великий грудний, трицепс", "pecs, triceps"],
      [
        "нижняя точка; чем выше опора, тем легче",
        "нижня точка; що вища опора, то легше",
        "bottom position; the higher the support, the easier",
      ],
    ],
    dcpu: [
      [
        "верх грудных, передняя дельта; помогают: трицепс",
        "верх грудних, передня дельта; допомагають: трицепс",
        "upper chest, front delts · assisting: triceps",
      ],
      ["нижняя точка, голова ниже таза", "нижня точка, голова нижче таза", "bottom position, head below the hips"],
    ],
    dpu: [
      ["трицепс, грудные", "трицепс, грудні", "triceps, chest"],
      ["нижняя точка: локти вдоль корпуса", "нижня точка: лікті вздовж корпусу", "bottom position: elbows along the body"],
    ],
    ppu: [
      [
        "передняя дельта, трицепс; помогают: верх грудных",
        "передня дельта, трицепс; допомагають: верх грудних",
        "front delts, triceps · assisting: upper chest",
      ],
      ["нижняя точка, голова вниз", "нижня точка, голова вниз", "bottom position, head down"],
    ],
    dip: [
      [
        "нижняя часть грудных, трицепс; помогают: передняя дельта",
        "нижня частина грудних, трицепс; допомагають: передня дельта",
        "lower chest, triceps · assisting: front delts",
      ],
      [
        "нижняя точка: плечо в глубоком разгибании — нагрузка на переднюю капсулу (Kolber 2010)",
        "нижня точка: плече в глибокому розгинанні — навантаження на передню капсулу (Kolber 2010)",
        "bottom position: shoulder in deep extension, load on the front capsule (Kolber 2010)",
      ],
    ],
    cdip: [
      ["трицепс; помогают: передняя дельта", "трицепс; допомагають: передня дельта", "triceps · assisting: front delts"],
      [
        "нижняя точка: плечо в глубоком разгибании и внутренней ротации",
        "нижня точка: плече в глибокому розгинанні й внутрішній ротації",
        "bottom position: shoulder in deep extension and internal rotation",
      ],
    ],
    row: [
      [
        "широчайшие, середина трапеций, ромбовидные; помогают: бицепс, задняя дельта, разгибатели спины",
        "найширші, середина трапецій, ромбоподібні; допомагають: біцепс, задня дельта, розгиначі спини",
        "lats, mid traps, rhomboids · assisting: biceps, rear delts, back extensors",
      ],
      [
        "корпус в наклоне держит вес: постоянный сгибающий момент на пояснице",
        "корпус у нахилі тримає вагу: постійний згинальний момент на попереку",
        "torso bent over holding the weight: a constant bending moment on the lower back",
      ],
    ],
    pndl: [
      [
        "широчайшие, середина спины; помогают: разгибатели спины",
        "найширші, середина спини; допомагають: розгиначі спини",
        "lats, mid back · assisting: back extensors",
      ],
      ["отрыв от пола в наклоне", "відрив від підлоги в нахилі", "lift-off from the floor while bent over"],
    ],
    tbar: [
      [
        "широчайшие, середина спины; помогают: разгибатели спины",
        "найширші, середина спини; допомагають: розгиначі спини",
        "lats, mid back · assisting: back extensors",
      ],
      ["наклон корпуса под весом", "нахил корпусу під вагою", "torso bent under load"],
    ],
    mrow: [
      [
        "широчайшие, середина спины; помогают: бицепс",
        "найширші, середина спини; допомагають: біцепс",
        "lats, mid back · assisting: biceps",
      ],
      ["конец тяги: лопатки сведены", "кінець тяги: лопатки зведені", "end of the pull: shoulder blades together"],
    ],
    crow: [
      [
        "широчайшие, середина спины; помогают: бицепс",
        "найширші, середина спини; допомагають: біцепс",
        "lats, mid back · assisting: biceps",
      ],
      ["конец тяги", "кінець тяги", "end of the pull"],
    ],
    drow: [
      [
        "широчайшие; помогают: задняя дельта, бицепс",
        "найширші; допомагають: задня дельта, біцепс",
        "lats · assisting: rear delts, biceps",
      ],
      [
        "верхняя точка; упор рукой разгружает поясницу",
        "верхня точка; упор рукою розвантажує поперек",
        "top position; the supporting hand unloads the lower back",
      ],
    ],
    irow: [
      [
        "середина спины, широчайшие; помогают: бицепс, задняя дельта",
        "середина спини, найширші; допомагають: біцепс, задня дельта",
        "mid back, lats · assisting: biceps, rear delts",
      ],
      ["верхняя точка", "верхня точка", "top position"],
    ],
    irowu: [
      ["широчайшие, бицепс", "найширші, біцепс", "lats, biceps"],
      ["верхняя точка", "верхня точка", "top position"],
    ],
    lat: [
      [
        "широчайшие; помогают: бицепс, большая круглая",
        "найширші; допомагають: біцепс, великий круглий",
        "lats · assisting: biceps, teres major",
      ],
      [
        "верхняя точка — растяжение широчайших; тянуть к груди, не за голову",
        "верхня точка — розтягнення найширших; тягнути до грудей, не за голову",
        "top position, lats stretched; pull to the chest, not behind the head",
      ],
    ],
    pull: [
      [
        "широчайшие; помогают: бицепс, большая круглая, предплечья",
        "найширші; допомагають: біцепс, великий круглий, передпліччя",
        "lats · assisting: biceps, teres major, forearms",
      ],
      [
        "вис: плечо в полном подъёме под весом тела",
        "вис: плече в повному підйомі під вагою тіла",
        "hang: shoulder fully raised under body weight",
      ],
    ],
    apul: [
      ["широчайшие; помогают: бицепс", "найширші; допомагають: біцепс", "lats · assisting: biceps"],
      ["нижняя точка", "нижня точка", "bottom position"],
    ],
    chin: [
      ["широчайшие, бицепс", "найширші, біцепс", "lats, biceps"],
      ["вис; супинация нагружает локоть", "вис; супінація навантажує лікоть", "hang; the supinated grip loads the elbow"],
    ],
    spd: [
      [
        "широчайшие; помогают: трицепс (длинная головка)",
        "найширші; допомагають: трицепс (довга головка)",
        "lats · assisting: triceps (long head)",
      ],
      ["верхняя точка — руки над головой", "верхня точка — руки над головою", "top position, arms overhead"],
    ],
    ytw: [
      [
        "нижняя и средняя трапеция, задняя дельта; помогают: ротаторы",
        "нижня й середня трапеція, задня дельта; допомагають: ротатори",
        "lower and mid traps, rear delts · assisting: rotator cuff",
      ],
      ["верхняя точка", "верхня точка", "top position"],
    ],
    dsp: [
      [
        "передняя и средняя дельта; помогают: трицепс, верх грудных",
        "передня й середня дельта; допомагають: трицепс, верх грудних",
        "front and side delts · assisting: triceps, upper chest",
      ],
      [
        "нижняя точка у плеч и выход над головой",
        "нижня точка біля плечей і вихід над головою",
        "bottom position at the shoulders and the lockout overhead",
      ],
    ],
    smp: [
      [
        "передняя и средняя дельта; помогают: трицепс",
        "передня й середня дельта; допомагають: трицепс",
        "front and side delts · assisting: triceps",
      ],
      ["нижняя точка", "нижня точка", "bottom position"],
    ],
    smohp: [
      [
        "передняя и средняя дельта; помогают: трицепс",
        "передня й середня дельта; допомагають: трицепс",
        "front and side delts · assisting: triceps",
      ],
      ["нижняя точка", "нижня точка", "bottom position"],
    ],
    lat2: [
      ["средняя дельта; помогают: трапеции", "середня дельта; допомагають: трапеції", "side delts · assisting: traps"],
      [
        "руки на уровне плеч: максимальное плечо силы",
        "руки на рівні плечей: максимальне плече сили",
        "arms at shoulder height: longest lever arm",
      ],
    ],
    mlr: [
      ["средняя дельта", "середня дельта", "side delts"],
      ["верхняя точка", "верхня точка", "top position"],
    ],
    clr: [
      ["средняя дельта", "середня дельта", "side delts"],
      [
        "блок даёт нагрузку и внизу, где гантель почти не работает",
        "блок дає навантаження й унизу, де гантель майже не працює",
        "the cable keeps load at the bottom, where a dumbbell does almost nothing",
      ],
    ],
    rd: [
      [
        "задняя дельта, середина трапеций; помогают: ромбовидные",
        "задня дельта, середина трапецій; допомагають: ромбоподібні",
        "rear delts, mid traps · assisting: rhomboids",
      ],
      ["конец разведения", "кінець розведення", "end of the raise"],
    ],
    fp: [
      [
        "задняя дельта, наружные ротаторы, середина трапеций",
        "задня дельта, зовнішні ротатори, середина трапецій",
        "rear delts, external rotators, mid traps",
      ],
      ["конец тяги, руки разведены", "кінець тяги, руки розведені", "end of the pull, arms apart"],
    ],
    fr: [
      ["передняя дельта; помогают: верх грудных", "передня дельта; допомагають: верх грудних", "front delts · assisting: upper chest"],
      ["руки на уровне плеч", "руки на рівні плечей", "arms at shoulder height"],
    ],
    bc: [
      [
        "бицепс; помогают: плечевая, плечелучевая",
        "біцепс; допомагають: плечовий, плечопроменевий",
        "biceps · assisting: brachialis, brachioradialis",
      ],
      ["локоть под 90°: максимальное плечо силы", "лікоть під 90°: максимальне плече сили", "elbow at 90°: longest lever arm"],
    ],
    hcurl: [
      [
        "плечелучевая, плечевая; помогают: бицепс",
        "плечопроменевий, плечовий; допомагають: біцепс",
        "brachioradialis, brachialis · assisting: biceps",
      ],
      ["локоть под 90°", "лікоть під 90°", "elbow at 90°"],
    ],
    cbc: [
      ["бицепс; помогают: плечевая", "біцепс; допомагають: плечовий", "biceps · assisting: brachialis"],
      [
        "блок держит нагрузку по всей амплитуде",
        "блок тримає навантаження по всій амплітуді",
        "the cable keeps load through the whole range",
      ],
    ],
    mbc: [
      ["бицепс, плечевая", "біцепс, плечовий", "biceps, brachialis"],
      [
        "нижняя точка: бицепс растянут под нагрузкой",
        "нижня точка: біцепс розтягнутий під навантаженням",
        "bottom position: biceps stretched under load",
      ],
    ],
    bbc: [
      ["бицепс; помогают: плечевая", "біцепс; допомагають: плечовий", "biceps · assisting: brachialis"],
      [
        "локоть под 90°; прямой гриф жёстко фиксирует запястья",
        "лікоть під 90°; прямий гриф жорстко фіксує зап’ястя",
        "elbow at 90°; a straight bar locks the wrists",
      ],
    ],
    tri: [
      ["трицепс", "трицепс", "triceps"],
      ["середина амплитуды", "середина амплітуди", "mid-range"],
    ],
    mtri: [
      ["трицепс", "трицепс", "triceps"],
      ["середина амплитуды", "середина амплітуди", "mid-range"],
    ],
    skull: [
      ["трицепс (длинная головка)", "трицепс (довга головка)", "triceps (long head)"],
      [
        "нижняя точка у лба: локоть максимально согнут",
        "нижня точка біля лоба: лікоть максимально зігнутий",
        "bottom position at the forehead: elbow fully bent",
      ],
    ],
    otd: [
      ["трицепс (длинная головка)", "трицепс (довга головка)", "triceps (long head)"],
      [
        "нижняя точка за головой: длинная головка растянута — больше роста (Maeo 2023)",
        "нижня точка за головою: довга головка розтягнута — більше росту (Maeo 2023)",
        "bottom position behind the head: long head stretched, more growth (Maeo 2023)",
      ],
    ],
    ab: [
      ["прямая мышца живота; помогают: косые", "прямий м’яз живота; допомагають: косі", "rectus abdominis · assisting: obliques"],
      ["верх скручивания", "верх скручування", "top of the crunch"],
    ],
    mab: [
      ["прямая мышца живота; помогают: косые", "прямий м’яз живота; допомагають: косі", "rectus abdominis · assisting: obliques"],
      ["конец скручивания", "кінець скручування", "end of the crunch"],
    ],
    llr: [
      ["прямая мышца живота, сгибатели бедра", "прямий м’яз живота, згиначі стегна", "rectus abdominis, hip flexors"],
      [
        "ноги низко у пола: сгибатели бедра тянут поясницу в прогиб",
        "ноги низько біля підлоги: згиначі стегна тягнуть поперек у прогин",
        "legs low near the floor: hip flexors pull the lower back into an arch",
      ],
    ],
    pl: [
      ["пресс, косые; помогают: ягодицы, плечи", "прес, косі; допомагають: сідниці, плечі", "abs, obliques · assisting: glutes, shoulders"],
      ["статика", "статика", "isometric hold"],
    ],
    spl: [
      [
        "косые, квадратная мышца поясницы; помогают: средняя ягодичная",
        "косі, квадратний м’яз попереку; допомагають: середня сіднична",
        "obliques, quadratus lumborum · assisting: gluteus medius",
      ],
      ["статика", "статика", "isometric hold"],
    ],
    dbug: [
      ["пресс", "прес", "abs"],
      [
        "руки и ноги вытянуты: поясница прижата",
        "руки й ноги витягнуті: поперек притиснутий",
        "arms and legs extended: lower back pressed down",
      ],
    ],
  },
  KbNM = new Map();
function KbId(n) {
  if (!KbNM.size) for (const [k, v] of Object.entries(xs)) for (const x of v) KbNM.set(String(x).toLowerCase().trim(), k);
  return (
    KbNM.get(
      String(n || "")
        .toLowerCase()
        .trim(),
    ) || null
  );
}
function KbPr(w) {
  const J = k => {
      try {
        return JSON.parse(localStorage.getItem(k) || "{}") || {};
      } catch {
        return {};
      }
    },
    M = J("tb_genp"),
    G = w ? null : J("tb_gen"),
    p = (w ? M["c:" + String(w).trim().toLowerCase()] : G && Array.isArray(G.health) ? G : M["@me"]) || {};
  return { h: Array.isArray(p.health) ? p.health : [], pl: p.home == 2 ? "b" : p.home ? "d" : "g" };
}
function KbB(n, t) {
  const id = KbId(n),
    D = id && KBM[id];
  if (!D) return "";
  const i = bn[Q] ?? 0,
    L = (r, u, e) => [r, u, e][i],
    P = KbPr(t && t.who),
    B = JuB[P.pl] || JuB.g,
    C = [],
    H = [];
  for (const [c, lb] of Xu) {
    const sw = (B[c] || {})[id] || (JuB.g[c] || {})[id],
      ad = HMD[id] && HMD[id][c] != null;
    if (!sw && !ad) continue;
    C.push(a(lb));
    if (P.h.includes(c)) {
      const tx = sw && xs[sw] ? L("лучше заменить — ", "краще замінити — ", "better swap for ") + y(xs[sw][i]) : y(HMT[HMD[id][c]][i]),
        q = H.find(h => h[1] === tx);
      q ? q[0].push(a(lb)) : H.push([[a(lb)], tx]);
    }
  }
  return (
    '<div class="kbx3" onclick="this.classList.toggle(\'kbo\')" role="button"><p><b>' +
    L("Что работает", "Що працює", "What works") +
    ":</b> " +
    y(D[0][i]) +
    "</p><p><b>" +
    L("Где тяжелее всего", "Де найважче", "Hardest point") +
    ":</b> " +
    y(D[1][i]) +
    "</p><p" +
    (H.length ? ' class="kbc"' : "") +
    "><b>" +
    L("Кому осторожно", "Кому обережно", "Take care with") +
    ":</b> " +
    (C.length ? y(C.join(" · ")) : L("особых ограничений нет", "особливих обмежень немає", "no special limits")) +
    "</p>" +
    H.map(h => '<p class="kbh"><b>' + y(h[0].join(" · ")) + ":</b> " + h[1] + "</p>").join("") +
    '<span class="kbcl">' +
    L("Свернуть", "Згорнути", "Collapse") +
    " ▴</span></div>"
  );
}
