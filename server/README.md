# MovieMood Server

REST API для MovieMood на **Node.js + Express** (лабораторна робота №7).

## Запуск

```bash
cd server
npm install
npm start          # http://localhost:3001/api
npm run dev        # з перезапуском при змінах (node --watch)
npm test           # інтеграційні тести (node:test)
```

З кореня проєкту ті самі команди: `npm run server`, `npm run server:dev`, `npm run server:test`.

Налаштування задаються змінними оточення (див. `.env.example`): `PORT`, `JWT_SECRET`,
`JWT_EXPIRES_IN`, `CORS_ORIGIN`. Якщо їх не задано, використовуються значення для розробки.
Демо-акаунт створюється автоматично: `demo@moviemood.com` / `demo1234`.

## Структура

```
server/
├── package.json
├── .env.example
├── src/
│   ├── index.js              # запуск: app.listen(...)
│   ├── app.js                # Express-застосунок: middleware, маршрути, обробка помилок
│   ├── config/index.js       # налаштування з env
│   ├── db.js                 # сховище: JSON-файл data/db.json
│   ├── data/                 # каталог фільмів
│   ├── routes/               # які адреси існують
│   ├── controllers/          # що робить кожен запит
│   ├── services/             # бізнес-логіка: пошук, фільтри, рекомендації
│   ├── middleware/           # auth (JWT), errorHandler, logger
│   └── utils/                # jwt, password, validate, loginAttempts, HttpError, asyncHandler
└── test/api.test.js
```

## Ендпоінти

Захищені маршрути вимагають заголовок `Authorization: Bearer <token>`.
Усі помилки мають вигляд `{ "message": "..." }`.

| Метод | Адреса | Доступ | Опис |
| --- | --- | --- | --- |
| GET | `/api/health` | усі | перевірка роботи сервера |
| POST | `/api/auth/register` | усі | реєстрація → 201 `{ token, user }` |
| POST | `/api/auth/login` | усі | вхід → `{ token, user }` |
| GET | `/api/auth/me` | токен | поточний користувач (відновлення сесії) |
| POST | `/api/auth/logout` | усі | відкликає токен → 204 |
| PATCH | `/api/profile` | токен | зміна `name`, `handle`, `bio`, `avatar` |
| GET | `/api/movies` | усі | каталог: `search`, `mood`, `genre`, `year`, `rating`, `sort` |
| GET | `/api/movies/recommendations?mood=` | усі | топ-5 під настрій (з токеном — з урахуванням смаків) |
| GET | `/api/movies/:id` | усі | один фільм |
| GET | `/api/favorites`, `/watchlist`, `/watched` | токен | список id фільмів |
| POST / DELETE | `/api/favorites/:movieId` (так само `/watchlist`, `/watched`) | токен | додати / прибрати фільм |
| GET / POST | `/api/collections` | токен | добірки / створити `{ title }` |
| DELETE | `/api/collections/:id` | токен | видалити добірку → 204 |
| POST | `/api/collections/:id/movies` | токен | додати фільм `{ movieId }` |
| DELETE | `/api/collections/:id/movies/:movieId` | токен | прибрати фільм з добірки |

## Коди відповідей

| Код | Коли |
| --- | --- |
| 200 / 201 / 204 | успіх / створено / успіх без тіла |
| 400 | некоректні дані (порожнє поле, поганий email, короткий пароль) |
| 401 | немає токена, він недійсний, прострочений або відкликаний; невірний email чи пароль |
| 404 | немає фільму, добірки або адреси |
| 409 | email або назва добірки вже існують |
| 413 | запит завеликий (аватар більше 6 МБ) |
| 429 | забагато невдалих спроб входу |
| 500 | внутрішня помилка (деталі лише в консолі сервера) |

## Безпека

- Паролі зберігаються як хеш `scrypt` з унікальною сіллю, у відповідях пароля немає.
- JWT (HS256) має термін дії, при виході його `jti` потрапляє у список відкликаних.
- Повідомлення про помилку входу однакове для «немає email» і «невірний пароль».
- Захист від підбору пароля: 5 невдалих спроб → блокування на 15 хвилин.
- Користувач бачить лише власні списки та добірки.
- CORS: можна обмежити змінною `CORS_ORIGIN`.
