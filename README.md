# Центр дозвілля — REST API (лабораторна робота №5)

Бекенд-додаток на базі boilerplate [mkosir/typeorm-express-typescript](https://github.com/mkosir/typeorm-express-typescript)
(TypeScript, Express 4, TypeORM 0.2, PostgreSQL 14), розширений сутностями курсової роботи
з проєктування бази даних «Центр дозвілля».

Вимоги середовища: Node.js 16+, Docker Desktop (WSL 2). Оригінальний README boilerplate збережено у `misc/README-boilerplate.md`.

## 1. Сутності та зв'язки

| Сутність (клас)     | Таблиця в БД          | Поля                                                                                                         | Зв'язки                                                                           |
| ------------------- | --------------------- | ------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------- |
| `Hall`              | `halls`               | `name` (унікальне), `capacity`, `description`, `created_at`, `updated_at`                                    | `OneToMany` → `Event`, `OneToMany` → `HallRental`                                 |
| `Event`             | `events`              | `name`, `type`, `start_datetime`, `end_datetime`, `hall_id`, `created_at`, `updated_at`                      | `ManyToOne` → `Hall`; `OneToMany` → `EventRegistration`, `Feedback`               |
| `Client`            | `clients`             | `full_name`, `email` (унікальний), `phone`, `created_at`, `updated_at`                                       | `OneToMany` → `HallRental`, `EventRegistration`, `Feedback`                       |
| `EventRegistration` | `event_registrations` | `event_id`, `client_id`, `seats`, `created_at`                                                               | `ManyToOne` → `Event`, `ManyToOne` → `Client`; унікальна пара (`event`, `client`) |
| `HallRental`        | `hall_rentals`        | `hall_id`, `client_id`, `start_datetime`, `end_datetime`, `total_cost`, `status`, `created_at`, `updated_at` | `ManyToOne` → `Hall`, `ManyToOne` → `Client`                                      |
| `Feedback`          | `feedback`            | `client_id`, `event_id`, `rating`, `comment`, `created_at`                                                   | `ManyToOne` → `Client`, `ManyToOne` → `Event`                                     |

Зв'язок many-to-many між `Client` і `Event` реалізовано через проміжну таблицю
`event_registrations`, яка одночасно зберігає додаткову колонку `seats`.

Типи-перелічнення винесено в `src/orm/entities/leisure/types.ts`:
`EventType` (`MASTER_CLASS`, `CONCERT`, `EXHIBITION`, `TOURNAMENT`, `LESSON`) та
`RentalStatus` (`RESERVED`, `CONFIRMED`, `COMPLETED`, `CANCELED`) — у БД це `character varying`
зі значенням за замовчуванням.

Зовнішні ключі, створені міграцією (7 FK):

```
hall_rentals.hall_id          → halls.id              hall_rentals.client_id        → clients.id
events.hall_id                → halls.id              event_registrations.event_id  → events.id
event_registrations.client_id → clients.id            feedback.client_id            → clients.id
feedback.event_id             → events.id
```

Усі FK-колонки оголошені `NOT NULL`, тому база не приймає записи без посилання.

## 2. Міграції

- `src/orm/migrations/1792341345014-CreateLeisureEntities.ts` — створення шести таблиць,
  унікальних індексів і зовнішніх ключів. Згенеровано CLI
  `npm run migration:generate -- CreateLeisureEntities` та застосовано `npm run migration:run:dev`.
- `src/orm/seeds/1791734236000-SeedLeisure.ts` — демо-дані (3 приміщення, 3 клієнти, 3 заходи,
  4 реєстрації, 2 оренди, 3 відгуки), застосовується `npm run seed:run:dev`. Метод `down()`
  видаляє дані у зворотному порядку залежностей.

## 3. Архітектура

Поділ на шари згідно зі структурою проєкту:

```
Router (src/routes/v1/*.ts)
  → middleware/validation/leisure/validateDto.ts   (перевірка тіла запиту за DTO)
    → controllers/leisure/*                        (createCrudControllers → HTTP-код, CustomError)
      → services/leisure/CrudService.ts            (repository, relations, перевірка FK)
        → orm/entities/leisure/*                   (декоратори TypeORM)
```

- `services/leisure/CrudService.ts` — узагальнений CRUD-сервіс; конфігурація кожної сутності
  (список `relations`, допустимі скалярні та дата-поля, перелік зовнішніх ключів) описана в `services/leisure/definitions.ts`.
- `controllers/leisure/createCrudControllers.ts` — фабрика контролерів `list / show / create / edit / destroy`,
  яка мапує помилки БД на відповіді API: `23505` → 409 (порушення унікальності), `23503` → 409
  (зв'язані записи), відсутній запис → 404, неіснуючий `*_id` → 400 `Validation`.
- `dtos/leisure/*.dto.ts` — інтерфейси `Create…Dto` / `Update…Dto` та валідатори, що повертають
  `ErrorValidation[]` у форматі відповідей boilerplate (`{ errorType, errorMessage, errorsValidation }`).

## 4. Ендпоінти

Усі запити з префіксом `/v1`. Для кожної сутності — повний набір CRUD-операцій:

| Метод  | Ендпоінт                      | Опис                                                                  |
| ------ | ----------------------------- | --------------------------------------------------------------------- |
| GET    | `/v1/halls`                   | список приміщень із вкладеними `events`                               |
| GET    | `/v1/halls/:id`               | приміщення за id (з `events`)                                         |
| POST   | `/v1/halls`                   | створення приміщення                                                  |
| PATCH  | `/v1/halls/:id`               | часткове оновлення                                                    |
| DELETE | `/v1/halls/:id`               | видалення (409, якщо існують залежні записи)                          |
| GET    | `/v1/clients`                 | список клієнтів із вкладеними `rentals`                               |
| GET    | `/v1/clients/:id`             | клієнт за id (з `rentals`)                                            |
| POST   | `/v1/clients`                 | створення клієнта                                                     |
| PATCH  | `/v1/clients/:id`             | оновлення ПІБ, email або телефону                                     |
| DELETE | `/v1/clients/:id`             | видалення                                                             |
| GET    | `/v1/events`                  | заходи з `hall`, `registrations`, `registrations.client`, `feedbacks` |
| GET    | `/v1/events/:id`              | захід разом із приміщенням, реєстраціями й відгуками                  |
| POST   | `/v1/events`                  | створення заходу за `hall_id`                                         |
| PATCH  | `/v1/events/:id`              | оновлення, зокрема перенесення в інше приміщення                      |
| DELETE | `/v1/events/:id`              | видалення                                                             |
| GET    | `/v1/event-registrations`     | реєстрації з вкладеними `event`, `event.hall`, `client`               |
| GET    | `/v1/event-registrations/:id` | реєстрація за id                                                      |
| POST   | `/v1/event-registrations`     | запис клієнта на захід (`event_id`, `client_id`, `seats`)             |
| PATCH  | `/v1/event-registrations/:id` | зміна кількості місць або пари клієнт/захід                           |
| DELETE | `/v1/event-registrations/:id` | скасування реєстрації                                                 |
| GET    | `/v1/hall-rentals`            | оренди з вкладеними `hall` та `client`                                |
| GET    | `/v1/hall-rentals/:id`        | оренда за id                                                          |
| POST   | `/v1/hall-rentals`            | створення оренди                                                      |
| PATCH  | `/v1/hall-rentals/:id`        | оновлення дати, статусу чи суми                                       |
| DELETE | `/v1/hall-rentals/:id`        | видалення оренди                                                      |
| GET    | `/v1/feedbacks`               | відгуки з вкладеними `client`, `event`, `event.hall`                  |
| GET    | `/v1/feedbacks/:id`           | відгук за id                                                          |
| POST   | `/v1/feedbacks`               | створення відгуку                                                     |
| PATCH  | `/v1/feedbacks/:id`           | зміна оцінки чи коментаря                                             |
| DELETE | `/v1/feedbacks/:id`           | видалення                                                             |

**Ключова вимога — JOIN.** Відповіді не обмежуються сурогатними `*_id`: сервіс завантажує
`relations`, тому, наприклад, `GET /v1/hall-rentals/1` повертає оренду з вкладеними об'єктами
`hall` і `client`, а `GET /v1/events/1` — із вкладеним `hall`, списком `registrations` (кожна з
вкладеним `client`) і `feedbacks`. Той самий JOIN видно у відповідях `POST`/`PATCH`: після
створення чи оновлення запис повертається вже з зв'язаними даними.

## 5. Запуск (Windows)

```bat
docker compose --file docker-compose.yml --file docker-compose.dev.yml --compatibility up -d db_boilerplate
npm install
npm run migration:run:dev
npm run seed:run:dev
npm run dev
```

База працює у Docker Desktop (WSL 2) на порту `8432` (`PG_HOST=localhost`, `PG_PORT=8432` у `.env`),
додаток — на хості: `http://localhost:4000`. Перевірка: `GET http://localhost:4000/v1/halls`.

### Примітка щодо git-хуків на Windows

Перед-коміт-хук із `lint-staged` у початковому boilerplate на Windows + Git Bash не міг спавнити
`.bin`-шимули (`eslint`, `pretty-quick`, `tsc-files`): задача зависала без використання CPU.
У `.lintstagedrc` команди викликаються напряму через `node node_modules/<пакет>/...`, тому хуки
працюють і локально, і в CI. Для `eslint` додано `--no-ignore`, щоб точкові конфіг-файли
(`.commitlintrc.ts`, `.eslintrc.js`) не генерували попередження «File ignored by default»,
яке ломало `--max-warnings 0`.

## 6. Тестування через Postman

Колекція: [`postman/lab5-leisure-centre.postman_collection.json`](postman/lab5-leisure-centre.postman_collection.json)
(змінна `baseUrl = http://localhost:4000/v1`). Це послідовний сценарій: створення сутностей →
отримання списків і окремих записів → оновлення → кейси JOIN → негативні кейси (невалідні DTO,
неіснуючий FK, дубль унікального значення, 404) → видалення створених записів.

Ті самі запити можна прогнати без GUI:

```bat
npx newman run postman/lab5-leisure-centre.postman_collection.json
```

Результат прогону (повний лог — `postman/newman-run.txt`): 38 запитів, 63 твердження, 0 помилок.

Для зйомки ілюстрацій є друга, коротша колекція —
[`postman/lab5-screenshots.postman_collection.json`](postman/lab5-screenshots.postman_collection.json):
7 запитів під сім кадрів нижче, кожен із готовим тілом і перевірками на вкладці Tests, плюс тека
`Cleanup`, яка повертає базу до стану сидів. Прогін без GUI: 9 запитів, 21 твердження, 0 помилок.

### Скріншоти Postman

| Ендпоінт                                      | Що демонструує                                            | Файл                                    |
| --------------------------------------------- | --------------------------------------------------------- | --------------------------------------- |
| `POST /v1/hall-rentals`                       | 201 та вкладені `hall` і `client`                         | `docs/screenshots/01-rental-create.png` |
| `GET /v1/hall-rentals/:id`                    | JOIN оренди з приміщенням і клієнтом                      | `docs/screenshots/02-rental-show.png`   |
| `GET /v1/events/:id`                          | JOIN заходу з `hall`, `registrations.client`, `feedbacks` | `docs/screenshots/03-event-join.png`    |
| `GET /v1/event-registrations`                 | вкладені `event.hall` і `client`                          | `docs/screenshots/04-registrations.png` |
| `PATCH /v1/events/:id`                        | оновлення запису з поверненням JOIN                       | `docs/screenshots/05-event-patch.png`   |
| `POST /v1/hall-rentals` (`client_id: 999999`) | 400 `Validation` на неіснуючий зовнішній ключ             | `docs/screenshots/06-unknown-fk.png`    |
| `DELETE /v1/halls/:id` (наявні залежності)    | 409 через зовнішній ключ                                  | `docs/screenshots/07-delete-409.png`    |

## 7. Висновки

Реалізовано шість пов'язаних сутностей курсової бази даних із декларативними зв'язками TypeORM
(`ManyToOne` / `OneToMany`, many-to-many через `event_registrations`), зміну схеми проваджено
міграцією з сімома зовнішніми ключами, та побудовано повний CRUD-інтерфейс із окремим шаром DTO.
Ключову вимогу роботи — отримання даних із зв'язаних таблиць — покрито конфігурацією `relations`
в сервісному шарі, що підтверджено прогоном колекції Postman (38 запитів, 63 твердження, без помилок).
