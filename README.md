# NestJS Homework Project

## 📌 Опис проєкту
Цей репозиторій містить базовий NestJS-проєкт, створений як фундамент для подальшої розробки серверного застосунку.


## 🛠 Технології
- **Node.js**: LTS версія  
- **NestJS**: фреймворк для побудови серверних застосунків
- **TypeScript**: основна мова розробки
- **dotenv / ConfigModule**: робота з environment variables


## 📂 Структура проєкту
src/
├─ main.ts # Точка входу, налаштування ValidationPipe та глобальних ExceptionFilter

├─ app.module.ts # Головний модуль

├─ users/ # UsersModule — окремий feature-модуль

│ ├─ users.module.ts # Декларація та експорт залежностей

│ ├─ users.controller.ts # Обробка HTTP-запитів

│ ├─ users.service.ts # Бізнес-логіка

## ⚙️ Конфігурація середовища
Для роботи з конфігурацією використовується `@nestjs/config` з глобальним доступом.


### Файли середовища:
- `.env.local` — локальне середовище  
- `.env.dev` — dev середовище  
- `.env.prod` — production середовище  
- `.env.example` — приклад змінних середовища 


## ▶️ Запуск проєкту
```bash
npm install
```

```bash
npm run start:dev
```

Застосунок буде доступний за адресою: http://localhost:PORT


## 🧠 Бачення
- Модульність — кожна бізнес-область виділена в окремий модуль
- Масштабованість — легко додавати нові feature-модулі
- Типізація — TypeScript забезпечує безпечну роботу з даними
- Конфігурація середовища — централізована та зрозуміла структура


### Concurrency & Data Consistency

- Oversell protection is implemented using pessimistic locking.
- Product rows are locked inside a database transaction before stock updates
- This guarantees consistency under concurrent requests and prevents overselling
- All write operations are executed inside a transaction with: automatic rollback on error and guaranteed queryRunner release

### Error Handling & Idempotency
- 409 Conflict is returned when there is insufficient stock
(business rule violation)
- Duplicate idempotencyKey requests return the existing order
(idempotent behavior)
- Transaction safety ensures no partial writes or leaked connections

### Performance Optimization
! EXPLAIN ANALYZE was executed before and after index creation to validate query performance.
Hot query identified: order listing with filters and multiple JOINs, heavily used in the admin panel.
Optimization applied:
- Added a composite index: orders (status, created_at DESC)
- This optimizes:
  - - filtering by order status
  - - sorting by creation date (latest first)

## SQL Optimization: orders query

### EXPLAIN ANALYZE (before index):
Limit  (cost=13.01..13.02 rows=1 width=310) (actual time=3.871..3.873 rows=2 loops=1)
  ->  Sort  (cost=13.01..13.02 rows=1 width=310) (actual time=3.869..3.870 rows=2 loops=1)
        Sort Key: created_at DESC
        Sort Method: quicksort  Memory: 25kB
        ->  Seq Scan on orders  (cost=0.00..13.00 rows=1 width=310) (actual time=0.029..0.029 rows=2 loops=1)
              Filter: (status = 'CREATED'::orders_status_enum)
Planning Time: 4.354 ms
Execution Time: 6.584 ms

### EXPLAIN ANALYZE (after index):
Limit  (cost=1.03..1.04 rows=1 width=310) (actual time=0.039..0.040 rows=2 loops=1)
  ->  Sort  (cost=1.03..1.04 rows=1 width=310) (actual time=0.038..0.039 rows=2 loops=1)
        Sort Key: created_at DESC
        Sort Method: quicksort  Memory: 25kB
        ->  Seq Scan on orders  (cost=0.00..1.02 rows=1 width=310) (actual time=0.015..0.016 rows=2 loops=1)
              Filter: (status = 'CREATED'::orders_status_enum)
Planning Time: 4.494 ms
Execution Time: 0.071 ms

- **Execution Time зменшився**:  ~ у 93 рази (6.584 → 0.071 ms)
- **Estimated cost зменшився**: (13 → 1)

## Інтеграція Avatar Files (аватари користувачів  )

### Завантаження файлів
1. **Presign** (POST на `/files/presign`)  
  - Параметри: `kind` (avatar / product-image), `sizeBytes`, `contentType`  
  - Сервіс повертає: `uploadUrl`, `fileId` та необхідні заголовки для PUT-завантаження  

2. **Upload** (PUT на `uploadUrl`)  
  - Файл завантажується у MinIO  
  - Необхідно вказати правильний `Content-Type` та не змінювати `objectKey`  

3. **Complete** (`POST /files/complete`)  
  - Після успішного завантаження користувач повідомляє бекенд, що файл готовий  
  - Бекенд перевіряє наявність файлу у сховищі та змінює статус на `ready`  

## Контроль доступу
- Файл може завершити завантаження або переглянути тільки **власник** або користувач з роллю `ADMIN` / `SUPPORT`.  
- Користувачі без потрібних ролей або скоупів не можуть взаємодіяти з чужими файлами.  

## Формування URL для перегляду
- Публічний URL формується через `s3Service.buildPublicUrl(objectKey)`  
- Приклад для аватара користувача: `http://127.0.0.1:9000/<AWS_S3_BUCKET>/avatar/<userId>/<timestamp>-<uuid>.<format>`

## 2. Docker 

| Файл | Призначення |
|------|-------------|
| `Dockerfile` | multi-stage build: deps → build → prod → prod-distroless |
| `Dockerfile.dev` | dev stage з hot reload та кешем deps |
| `compose.yml` | прод-like стек: API, PostgreSQL, migrate, seed, Minio |
| `compose.dev.yml` | dev стек з hot reload, bind mount, anon volume для node_modules |
| `.env.example` | шаблон змінних середовища без секретів |
| `.dockerignore` | ігнорує node_modules, .env, тестові файли та ін. |

### Команди запуску
**dev**:
```bash
docker compose -f docker-compose.dev.yml up --build
```
**prod-like**:
```bash
docker compose -f compose.yml up --build
```
**міграції/seed**:
```bash
docker compose run --rm migrate
```
```bash
docker compose run --rm seed
```

### Оптимізація образів
**Подивитися всі образи і їх розміри**
docker image ls | grep r_d_homework

**Подивитися, що всередині образу prod-distroless**
docker history r_d_homework:prod-distroless

- Dev образ — великий, бо містить весь код, node_modules і devDependencies

- Prod образ — менший, бо тільки build + production dependencies

- Prod-distroless — найменший, бо містить тільки те, що потрібно для запуску

- Менший образ → швидший старт

### Перевірка non-root
**Для dev/prod образів**:
```bash
docker compose run --rm api id
```

**Для prod-distroless**:
```bash
docker compose run --rm api cat /proc/self/status | grep Uid
```

## RabbitMQ
POST /api/orders 
↓ 
Замовлення зберігається в БД (status = PENDING) 
↓ 
Повідомлення відправляється в RabbitMQ (orders.process) 
↓ 
Воркер отримує повідомлення 
↓ 
Обробляє замовлення 
↓ 
Оновлює статус на PROCESSED

**Черги:**
- orders.process — основна черга для обробки замовлень
- orders.dlq — черга для повідомлень, які не вдалося обробити (Якщо обробка повідомлення кілька разів падає)

**Формат повідомлення:**
- messageId — унікальний ідентифікатор повідомлення
- orderId — id замовлення
- createdAt — час створення повідомлення
- attempt — номер спроби обробки

**Робота воркера**
- отримати повідомлення
- почати транзакцію в БД
- перевірити idempotency (таблиця processed_messages)
- виконати обробку замовлення
- оновити статус orders.status = PROCESSED
- зробити commit
- підтвердити повідомлення (ack)

**Idempotency**
RabbitMQ може доставити повідомлення більше одного разу, тому воркер має бути idempotent.
У таблиці processed_messages зберігається messageId з унікальним constraint.
Якщо те саме повідомлення приходить вдруге — воркер просто пропускає його.

### Сценарії демонстрації
**Happy path**
створити order
воркер обробляє повідомлення
статус замовлення → PROCESSED

**Retry**
симулювати помилку у воркері → повідомлення буде оброблятися повторно

**DLQ**
після максимальної кількості спроб повідомлення потрапляє в orders.dlq

**Idempotency**
якщо те саме messageId приходить вдруге — повторної обробки не відбувається