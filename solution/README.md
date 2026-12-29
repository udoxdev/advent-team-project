# 🎄 Адвент-календар — командний проєкт

Creator IT Academy · React. Кожне виконане завдання з дошки команди додає в календар нове віконце чи функцію.

## Запуск

Потрібен **Node.js 22.22+**.

```
npm install
npm run dev
```

Відкрийте http://localhost:5173. Щоб побачити всі віконця одразу (зручно для перевірки) — додайте до адреси `?all`: http://localhost:5173/?all

## Як ми працюємо

1. Кожне завдання — **в окремій гілці**: `git checkout -b task/назва`.
2. Свій код кладемо у свою папку `src/features/<завдання>/`.
3. Щоб підключити свою функцію — розкоментовуємо рядки з **своєю** міткою, наприклад `✏️ [snow]`. Чужі рядки не чіпаємо.
4. Свою картку в команді — окремим файлом `src/data/team/<ваш-github>.json`.
5. Commit → push → **pull request** на GitHub. Головний перевіряє і зливає в `main`.

## Структура

```
src/
├─ config.js            ⚙️ назва команди, місто, дата старту, репозиторій
├─ data/
│  ├─ days.json         24 віконця: emoji, type, title, text
│  └─ team/             по файлу на кожного учасника
├─ lib/dates.js         коли відкривається віконце
├─ components/          Header, DayCard
├─ pages/               CalendarPage, DayPage, TeamPage
└─ features/            ✏️ сюди — ваші завдання
```

## Публікація на Render

Static Site → репозиторій → **Build Command** `npm install && npm run build` → **Publish Directory** `dist`.
Потім **Redirects/Rewrites**: Source `/*`, Destination `/index.html`, Action **Rewrite** — щоб працювали адреси на кшталт `/day/5`.
