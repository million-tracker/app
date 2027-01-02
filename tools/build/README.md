# Исходники и сборка

`index.html` **не правится руками**. Правим файлы в `src/`, потом собираем. Telegram и GitHub Pages получают собранный `index.html` и рядом `biomech.txt`, `src/` на сайт не публикуется.

```
cd tools/build && npm ci          # один раз
node tools/build/build.js --stamp  # версия = текущее время Киева (src/app/home/footer.js и CLAUDE.md) + сборка index.html, 2 секунды
node tools/build/build.js          # только сборка
node tools/build/build.js --check  # index.html совпадает с src/? (это же делает задание «build» в GitHub Actions на каждом PR)
node tools/build/format.js         # привести src/ к одному виду (перед коммитом)
node tools/build/same.js old.html new.html  # доказать, что два index.html делают одно и то же (код, стили, разметка)
```

В PR коммитим и `src/`, и собранные `index.html` и `biomech.txt`. Тесты, аудит кнопок и тестовый стенд работают с `index.html`, поэтому сначала сборка, потом тесты.

## Как устроено

- Сборка убирает только пробелы и комментарии. Имена не меняются, код не переставляется и не выбрасывается. Комментарии пишем в `src/`, в `index.html` их нет.
- `src/page.html` — разметка страницы, `{{файл}}` = место стиля или скрипта.
- `src/app/main.js` — список файлов приложения **в порядке выполнения**. Все они живут в одной общей области, как раньше: `import` не нужен. Функции можно вызывать из любого файла, а `const`/`let` при запуске видны только файлам ниже, поэтому порядок в списке не менять без причины.
- Новый файл → строка в `src/app/main.js`; забытый файл, повтор имени (`function`, `const`, `let`) и синтаксическая ошибка останавливают сборку с именем файла и строкой.
- Одна верхнеуровневая конструкция = одна строка `index.html`.
- `src/biomech/` — экран биомеханики и 3D-сцены: отдельная страница внутри iframe, с 22.12 собирается в отдельный файл `biomech.txt` рядом с `index.html`, байт в байт (`format.js` её не трогает). Приложение берёт его через 4 с после старта или при открытии экрана (`BioLd` в `src/app/biomech/screen.js`), в адресе — отпечаток содержимого `?v=…`, поэтому новая версия не читает старый файл из кэша.

## Где что лежит

| Папка | Отдел | Что внутри |
|---|---|---|
| `src/app/core/` | общее | `storage` (облако, `nt`, `o`), `load-save` (`jt`/`An`/`an`, журнал планов), `phone-first` (`Cq…`), `merge` (`Sy…`: правки двух устройств), `broken` (`Br…`, `Cp…`: пропавшие части), `data-check` (`Dv…`), `format` (вес, единицы, слова), `sheets` (`H`, `bg`), `actions` и `actions-more` (`G` — обработчики кнопок), `tariff`, `errors`, `start` |
| `src/app/i18n/` | дизайн и переводы | словари `g.uk` / `g.en` |
| `src/app/generator/` | генератор | `exercises` (справочник, шаблоны), `program` (сборка, веса), `screen`, `exercise-picker` |
| `src/app/workout/` | тренировка | `active`, `sets`, `set-rows`, `keyboard` (клавиатура Million), `name-fields`, `drag`, `reminders`, `lock-screen` |
| `src/app/coach/` | тренер ↔ клиент | `clients`, `client-ids` (`Ci…`, `Ck…`), `links-report`, `plan-inbox`, `plan-accept` (`nc`, `RcD`), `booking` (`Zap…`), `program-journal` (`JP…`, `JK…`, `JC…`), `restore-sent`, `restore-cards` (`CR…`) (`JR…`), `plan-editor`, `access`, `cases`, `catalog`, `coach-link`, `wellbeing` |
| `src/app/nutrition/` | питание | `products`, `diary`, `menu`, `weight-hint` (`Cw…`) |
| `src/app/labs/` | анализы | `data`, `screens`, `markers` (`LBK` и др.), `advice`, `upload` |
| `src/app/progress/` | прогресс | `charts`, `fix-sets`, `meta-analysis`, `measurements`, `measure-help`, `odometer` |
| `src/app/home/` | дизайн | `splash`, `home`, `footer` (версия `Hi`), `settings`, `launch`, `calendar`, `hints`, `start-tips`, `render` (`A`) |
| `src/app/biomech/`, `src/biomech/` | дизайн | окно симулятора и разбора техники; сама страница и 3D |
| `src/styles/`, `src/scripts/` | дизайн | стили; темы, фон «Матрица», иконки вместо эмодзи, анимация ввода |

Границы файлов проведены по порядку старого кода, поэтому отдельная функция может лежать у соседа: ищите `grep -rn "function Имя" src/app`.
Когда работаете в зоне, функцию можно перенести в подходящий файл (функции `function` — свободно, `const` — только с учётом порядка).

## Конфликт в `index.html` при слиянии `main`

Разрешаем только `src/`, а `index.html` собираем заново: `git checkout --ours index.html biomech.txt; node tools/build/build.js; git add index.html biomech.txt`.
Ветка, начатая до 22.12 (правки прямо в `index.html`): перенести правку в `src/` руками.
