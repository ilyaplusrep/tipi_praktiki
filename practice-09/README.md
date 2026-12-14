# Практическая работа №9. Собственный HTTP API

Автор: Преснухин Илья Владимирович. Группа: ЭФБО-12-25.
Учебный вариант: **2**. Дата проверки: 14.12.2026.
Окружение: Windows, Node.js v24.20.0, npm 11.19.0.

Условие: [ЗАДАНИЕ.md](ЗАДАНИЕ.md).

## Запуск

Из папки `practice-09`:

```powershell
npm.cmd ci
npm.cmd start
```

API: http://127.0.0.1:5505/api . Проверка: `/api/health`. Перед запуском остановить API ПР8, если он занимает 5505.

## Реализация

- `validation.js` — `parsePositiveId` (регулярное выражение `/^[1-9]\d*$/` и `Number.isSafeInteger`), `parseFilters` (неизвестные и повторяющиеся параметры → 400, `completed` только `true`/`false`), `validateTaskDraft`.
- `task-service.js` — отбор задач без изменения исходного массива. Незаданный фильтр — `null`, поэтому значение `false` не теряется.
- `store.js` — данные в памяти, `routes.js` — маршруты, `errors.js` — `ApiError` и общий обработчик ошибок, `app.js` — порядок middleware.
- Маршруты: `GET /api/health`, `GET /api/categories`, `GET /api/tasks`, `GET /api/tasks/:id`. Остальные методы → 405 с заголовком `Allow`.

## Индивидуальный вариант 2

| Запрос | Ожидание | Фактический результат |
|---|---|---|
| `GET /api/tasks?completed=true` | 200, id 1, 10, 16, 25, 31 | 200, id 1, 10, 16, 25, 31, `meta.total = 5` |
| `GET /api/tasks?completed=True` | 400 | 400 `INVALID_QUERY`: «completed должен быть true или false.» |
| `GET /api/tasks/16` | 200 | 200, «Проверить учебный API», `completed: true` |
| `GET /api/tasks/999` | 404 | 404 `TASK_NOT_FOUND`, `details.id = 999` |

## Проверки

| Набор | Результат |
|---|---|
| `npm run check:unit` | pass 38, fail 0 |
| `npm run check:api` | pass 51, fail 1 — см. ниже |

## Дополнение для КР3 (задание 4)

По заданию КР3 добавлен `POST /api/tasks`: `express.json()` разбирает тело, `validateTaskDraft` проверяет `title` (строка, после `trim()` не пустая, до 100 символов), `priority` и `categoryId`.
При ошибке выбрасывается `ApiError(400, 'VALIDATION_ERROR', ...)`, общий обработчик отвечает JSON. Битый JSON → 400 `INVALID_JSON`. Корректное тело → 201.

Из-за этого единственный непрошедший HTTP-тест — «POST /api/tasks: 405 и Allow». Он проверяет границу ПР9, где запись ещё запрещена; по курсу создание задач относится к ПР10.

Повторить запросы КР3: `kr3-task3.cmd` (GET `?completed=true`) и `kr3-task4.cmd` (два невалидных POST и health), при запущенном сервере.

## Исправленный дефект

Симптом: после добавления `POST` в `Access-Control-Allow-Methods` упал тест preflight OPTIONS.
Причина: контракт фиксирует список методов CORS, а `POST` и так относится к безопасным методам CORS.
Исправление: заголовок возвращён к `GET, HEAD, OPTIONS`. Повторная проверка: тест OPTIONS проходит.
