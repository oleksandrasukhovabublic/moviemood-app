# MovieMood

Веб-застосунок для підбору фільмів під настрій. Навчальний проєкт (лабораторні роботи 3–7).

**Стек:** React 18, Vite, React Router 6, CSS Modules (без CSS-фреймворків), бекенд на Node.js + Express.

## Запуск

```bash
npm install        # встановлює залежності фронтенду та бекенду (server/) і підключає git-хуки
npm run dev:all    # бекенд (порт 3001) + фронтенд → http://localhost:5173
# або у двох терміналах: npm run server  та  npm run dev
npm run build      # збірка у папку dist
npm run preview    # перегляд зібраної версії
```

## Якість коду

| Команда                | Що робить                                                           |
| ---------------------- | ------------------------------------------------------------------- |
| `npm run lint`         | перевірка ESLint (без помилок і попереджень)                        |
| `npm run format`       | автоформатування Prettier                                           |
| `npm run format:check` | лише перевірка форматування (нічого не змінює)                      |
| `npm run cypress:open` | e2e-тести Cypress (потрібно, щоб паралельно працював `npm run dev`) |

**Husky.** Перед кожним `git commit` автоматично виконується `.husky/pre-commit`:
`npm run lint` та `npm run format:check`. Якщо є помилка, коміт скасовується.
Якщо скасовано через форматування, виконай `npm run format`, потім `git add -A` і повтори коміт.
Хук можна пропустити лише у крайньому разі: `git commit --no-verify`.

Хуки підключає `npm install` (скрипт `prepare` → `scripts/setup-husky.mjs`).
Скрипт працює і тоді, коли папка `.git` лежить на рівень вище за проєкт.

## Маршрутизація (лабораторна №5)

Використано `react-router-dom`. Усі адреси описані в `src/router/routes.js`,
а таблиця «адреса → сторінка» — в `src/router/AppRouter.jsx`.

| Адреса            | Сторінка           | Примітка                                       |
| ----------------- | ------------------ | ---------------------------------------------- |
| `/`               | `HomePage`         | головна                                        |
| `/catalog`        | `CatalogPage`      | каталог з фільтрами                            |
| `/movie/:movieId` | `MovieDetailsPage` | `:movieId` береться з адреси (`useParams`)     |
| `/profile`        | `ProfilePage`      | гість бачить запрошення увійти                 |
| `*` (усе інше)    | `NotFoundPage`     | сторінка 404; також для неіснуючого `:movieId` |

Усі сторінки вкладені в `AppLayout` (шапка, фон, `<Outlet />`), тому шапка не перемальовується
під час переходів. Меню в шапці побудоване на `NavLink`, тож активний пункт підсвічується сам.

> Для продакшн-хостингу сервер має віддавати `index.html` на будь-яку адресу
> (SPA fallback), інакше оновлення сторінки на `/catalog` дасть 404 від сервера.
> `npm run dev` і `npm run preview` це роблять самі.

## Структура `src`

```
src/
├── main.jsx            # точка входу: <BrowserRouter><App/></BrowserRouter>
├── App.jsx             # спільний стан (мова, тема, обране...) + <AppRouter/> + модальні вікна
├── router/             # routes.js (адреси), AppRouter.jsx (таблиця маршрутів)
├── pages/              # Home, Catalog, MovieDetails, Profile, NotFound
├── components/         # layout, common, movie, mood, home, filters, profile, modals
├── data/               # мок-дані
├── utils/              # допоміжні функції
└── styles/             # reset, змінні (теми), глобальні утиліти
```

## Бізнес-логіка та API (лабораторна №6)

Бекенд — папка `server/` (Node.js + Express, див. лабораторну №7 нижче). Дані зберігаються у
`server/data/db.json`, який створюється при першому запуску. Vite проксує `/api/*` на `http://localhost:3001`.

**Демо-акаунт:** `demo@moviemood.com` / `demo1234`. Інші акаунти створюються через реєстрацію
(пароль від 6 символів, паролі хешуються `scrypt`).

| Метод і адреса                          | Призначення                                      |
| --------------------------------------- | ------------------------------------------------ |
| `POST /api/auth/register`, `/login`     | реєстрація / вхід → `{ token, user }`            |
| `GET /api/auth/me`, `POST /logout`      | поточний користувач / вихід                      |
| `PATCH /api/profile`                    | редагування профілю                              |
| `GET /api/movies?search&mood&genre&…`   | каталог: пошук, фільтри, сортування на сервері   |
| `GET /api/movies/:id`, `/recommendations` | фільм / рекомендації під настрій               |
| `/api/favorites`, `/watchlist`, `/watched` | списки користувача (GET, POST/DELETE `/:id`)  |
| `/api/collections` (+ `/:id/movies`)    | добірки: створення, видалення, фільми в добірці  |

**Клієнт** (`src/`):

- `services/api.js` — єдиний `fetch`-клієнт (токен, помилки `ApiError`, подія про закінчення сесії);
  `authService`, `movieService`, `profileService`, `collectionService`, `storageService` — шар сервісів.
- Хуки: `useFetch` (GET), `usePost` (POST/PATCH), `useAuth`, `useMovies`/`useMovie`/`useRecommendations`,
  `useMovieFilters`, `useFavorites`/`useWatchlist`/`useWatched` (оптимістичне оновлення), `useCollections`,
  `useDebounce`, `useLocalStorage`, `useModal`, `useLanguage`, `useToast`.
- Контексти: `LanguageContext`, `ToastContext`, `AuthContext` (сесія зберігається токеном у `localStorage`),
  `ModalContext`, `MovieContext` (списки й добірки з перевіркою авторизації).
- Гість бачить сайт, але лайк / список / добірка відкривають вікно входу; `/profile` закритий маршрутом
  `ProtectedRoute` (див. нижче).

Тести: `npm run cypress:open` (потрібні запущені `npm run server` і `npm run dev`).

## Бекенд (лабораторна №7)

Власний REST API на **Node.js + Express** у папці `server/` (повна документація: `server/README.md`).

```bash
npm run server        # запуск API → http://localhost:3001/api
npm run server:dev    # те саме, з перезапуском при змінах
npm run server:test   # 13 інтеграційних тестів (node:test)
```

Структура `server/src`: `routes/` (адреси) → `controllers/` (обробка запиту) → `services/` (бізнес-логіка),
`middleware/` (авторизація, помилки, логер), `utils/` (JWT, паролі, валідація), `db.js` (сховище-JSON).

- **Авторизація:** пароль хешується `scrypt`, після входу сервер видає JWT (HS256) з терміном дії;
  захищені маршрути перевіряє middleware `authRequired`; при виході токен відкликається;
  після 5 невдалих входів поспіль вхід блокується на 15 хвилин (429).
- **Дані користувачів ізольовані:** списки та добірки доступні лише їхньому власнику.
- **Помилки:** єдиний формат `{ "message": "..." }` та коректні коди (400, 401, 404, 409, 413, 429).

### Захист сторінки `/profile`

`src/router/ProtectedRoute.jsx` огортає закриті маршрути в `AppRouter`:

- авторизований користувач бачить профіль;
- гостя перекидає на головну, відкривається вікно входу, а після входу його повертає на `/profile`;
- сесія відновлюється за токеном, тому оновлення сторінки `/profile` не викидає з акаунта;
- якщо токен закінчився, користувача автоматично виводить з акаунта і просить увійти знову.

## Тестування (лабораторна №8)

Юніт- та компонентні тести написано на **Vitest** + **React Testing Library** (середовище — jsdom),
покриття рахує `@vitest/coverage-v8`. Кожен компонент має файл `*.test.jsx` поруч із собою.

```bash
npm install               # встановлює і нові залежності для тестів
npm run test              # одноразовий запуск усіх тестів
npm run test:watch        # режим спостереження (перезапуск при змінах)
npm run test:coverage     # тести + звіт покриття (таблиця в терміналі та coverage/index.html)
npx vitest run src/hooks  # запустити лише тести з однієї папки
```

| Що тестується | Приклади |
| --- | --- |
| Компоненти (51 файл) | відображення, події (клік, введення), стани (loading, error, disabled), обидві мови |
| Сторінки (5) | Home, Catalog, MovieDetails, Profile, NotFound з підміненими запитами |
| Роутер (3) | `ProtectedRoute`, таблиця маршрутів, адреси |
| Контексти (5) | Auth, Language, Toast, Modal, Movie: вхід, вихід, відновлення сесії, списки, добірки |
| Хуки (10) | `useFetch`, `usePost`, `useMovieList`, `useCollections`, `useDebounce` та інші |
| Сервіси й утиліти (14) | `api.js` (токен, помилки, 401), валідація, форматування, переклад |
| Застосунок | інтеграційні сценарії: вхід, захист `/profile`, вихід, улюблене, переходи |

Допоміжні файли тестів — `src/test/`: `setup.js` (налаштування й очищення після кожного тесту),
`fixtures.js` (тестові фільми й користувач), `mockFetch.js` (підміна запитів до сервера),
`utils.jsx` (рендер із потрібними провайдерами). Тести не звертаються до справжнього сервера:
глобальний `fetch` підміняється функцією `mockFetch`.

