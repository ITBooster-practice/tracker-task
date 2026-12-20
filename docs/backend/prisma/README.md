# Prisma ORM

## Установка

```bash
cd apps/api
pnpm add -D prisma @types/pg
pnpm add @prisma/client @prisma/adapter-pg pg dotenv
```

## Структура файлов

```text
apps/api/
├── prisma/
│   ├── schema.prisma         # Схема БД
│   ├── prisma.service.ts     # PrismaService с адаптером pg
│   ├── prisma.module.ts      # Глобальный NestJS-модуль
│   ├── seed.ts               # Сидирование
│   └── migrations/           # Миграции
├── prisma.config.ts          # Конфиг CLI при локальной разработке
├── prisma.config.mjs         # Конфиг CLI в собранном Docker-образе
└── generated/
    └── prisma/               # Сгенерированный Prisma Client
```

## Конфигурация Prisma 7.x

### `prisma/schema.prisma`

```prisma
generator client {
  provider = "prisma-client"   // Новый генератор Prisma 7
  output   = "../generated/prisma"
}

datasource db {
  provider = "postgresql"
  // URL не указывается здесь — он в prisma.config.ts
}
```

### `prisma.config.ts`

```typescript
import 'dotenv/config'

import { defineConfig } from 'prisma/config'

export default defineConfig({
	schema: 'prisma/schema.prisma',
	migrations: { path: 'prisma/migrations' },
	datasource: { url: process.env['DATABASE_URL'] },
})
```

## Модели

Источник полного состава полей и ограничений — [schema.prisma](../../../apps/api/prisma/schema.prisma). Примеры ниже показывают связи, существенные для задач и досок.

### User

```prisma
model User {
  id              String    @id @default(uuid())
  email           String    @unique
  name            String?
  password        String
  createdProjects Project[]
  assignedTasks   Task[]
  createdAt       DateTime  @default(now())
  updatedAt       DateTime  @updatedAt
}
```

### Project

```prisma
model Project {
  id          String   @id @default(uuid())
  name        String
  description String?
  createdById String
  createdBy   User     @relation(fields: [createdById], references: [id])
  tasks       Task[]
  boards      Board[]
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt
}
```

### Task

```prisma
model Task {
  id            String      @id @default(uuid())
  title         String
  description   String?
  status        TaskStatus  @default(TODO)
  priority      Priority    @default(MEDIUM)
  position      Int         @default(0)
  version       Int         @default(0)
  projectId     String
  project       Project     @relation(fields: [projectId], references: [id], onDelete: Cascade)
  boardColumnId String
  boardColumn   BoardColumn @relation(fields: [boardColumnId, projectId], references: [id, projectId], onDelete: NoAction)
  assigneeId    String?
  assignee      User?       @relation(fields: [assigneeId], references: [id])
  createdById   String
  createdBy     User        @relation("CreatedTasks", fields: [createdById], references: [id])
  createdAt     DateTime    @default(now())
  updatedAt     DateTime    @updatedAt
}
```

### Board и BoardColumn

`Board` принадлежит проекту, содержит название, описание, `isDefault`, nullable `archivedAt` и колонки. Имя уникально внутри проекта, включая архивные записи.

`BoardColumn` принадлежит доске через составной ключ `(boardId, projectId)` и содержит `key`, отображаемые `title` и `color`, `position` и `isSystem`. Ключ, название и позиция колонки уникальны внутри доски. Правила изменения ключей и системных колонок приведены в [контрактах досок](../boards.md).

Обязательная связь задачи `(boardColumnId, projectId)` с `BoardColumn(id, projectId)` сохраняет границу проекта. Удаление занятой колонки ограничено `NoAction`, поэтому приложение сначала переносит задачи в транзакции. Архивация доски сохраняет колонки и задачи.

`Task.status` остаётся отдельным полем. Системная колонка задаёт статус, пользовательская его сохраняет. `Task.position` индексируется вместе с `boardColumnId`, `version` используется для проверки конкурентных изменений. Порядок блокировок описан в [документации перемещения задач](../tasks.md#перемещение-задачи-movetask).

### Перечисления (enum)

```prisma
enum TaskStatus { TODO  IN_PROGRESS  IN_REVIEW  DONE }
enum Priority   { LOW   MEDIUM       HIGH       CRITICAL }
```

## PrismaService

[PrismaService](../../../apps/api/prisma/prisma.service.ts) расширяет сгенерированный `PrismaClient` из `../generated/prisma/client`. Конструктор создаёт `pg.Pool` с `DATABASE_URL` и передаёт его в адаптер `PrismaPg`. При инициализации модуля сервис вызывает `$connect()`. [PrismaModule](../../../apps/api/prisma/prisma.module.ts) предоставляет сервис для внедрения в модули приложения.

## Команды

```bash
# Создать миграцию схемы и применить её локально
pnpm prisma:migrate -- --name <name>

# Применить схему к уже существующей БД без потери данных
pnpm prisma:db:update

# Сгенерировать Prisma Client
pnpm prisma:generate

# Открыть Prisma Studio
pnpm prisma:studio

# Заполнить БД тестовыми данными
pnpm prisma:seed
```

## Обновление существующей БД без потери данных

Prisma в этом проекте используется так:

1. `pnpm prisma:migrate` - для разработки новых изменений схемы.
2. `pnpm prisma:db:update` - для применения уже готовых миграций к существующей БД на dev / stage / prod.
3. Данные, нужные для совместимости со старой историей, должны заполняться в миграции через backfill SQL или отдельный data-migration шаг, а не через массовый seed.

Правило для обязательных колонок и новых связей:

1. Сначала добавить колонку как nullable.
2. Заполнить существующие строки.
3. Только потом сделать колонку `NOT NULL` и добавить или усилить внешний ключ.

Если преобразование нельзя выразить одной SQL-миграцией, его нужно выделять в отдельный явно названный data-migration шаг и запускать его контролируемо в CI/CD, а не через общий seed.

### Несовместимые изменения схемы

Старый API может не подходить новой схеме БД. Остановите его до применения миграций. Запускайте новый API только после проверки обновлённых данных по процедуре ниже.

При ошибке оставьте API остановленным и разберите причину. Сброс БД и seed не заменяют применение миграций. Восстановление резервной копии и возврат совместимого образа планируйте вместе.

### Проверка существующих данных до и после обновления

Сначала пройдите процедуру на восстановленной обезличенной копии существующей БД с характерными проектами и задачами. Команды Compose ниже предназначены для такой локальной копии и выполняются из корня репозитория. PostgreSQL должен быть запущен, подключение сервиса `api` настроено. SQL выполняется в клиенте этой же БД и только читает данные.

Для целевой среды сохраните тот же порядок действий с её средствами управления контейнерами. До обновления подготовьте проверенную резервную копию целевой БД.

1. Соберите образ с новым кодом и миграциями, затем остановите старый API и другие процессы записи в эту БД.

   ```bash
   docker compose -f docker-compose.local.yml build api
   docker compose -f docker-compose.local.yml stop api
   ```

2. Сохраните результаты запросов для сверки после обновления.

   ```sql
   SELECT "projectId", "status", COUNT(*) AS task_count
   FROM "Task"
   GROUP BY "projectId", "status"
   ORDER BY "projectId", "status";

   SELECT "id", "projectId", "title", "description", "status", "priority", "assigneeId"
   FROM "Task"
   ORDER BY "id";
   ```

   Если в исходной схеме уже есть `Task.position`, дополнительно сохраните результат `SELECT "id", "position" FROM "Task" ORDER BY "id";`. В более старой схеме этого поля может не быть. Если задачи уже распределены по колонкам, сохраните также их `boardColumnId`.

3. Проверьте историю миграций из нового образа. Ожидающие миграции допустимы. Ошибки подключения, неуспешные миграции или расхождение истории устраните до продолжения.

   ```bash
   docker compose -f docker-compose.local.yml run --rm api node_modules/.bin/prisma migrate status --config prisma.config.mjs
   ```

4. Примените готовые миграции и повторите проверку истории. После успешного применения ожидающих и неуспешных миграций быть не должно.

   ```bash
   docker compose -f docker-compose.local.yml run --rm api node_modules/.bin/prisma migrate deploy --config prisma.config.mjs
   docker compose -f docker-compose.local.yml run --rm api node_modules/.bin/prisma migrate status --config prisma.config.mjs
   ```

   `migrate deploy` включает заполнение связей существующих задач. Ручной seed не нужен. Не заменяйте готовую историю командами `prisma migrate dev`, `prisma migrate reset` или `db push`.

5. До запуска API повторите запросы из шага 2 и сравните результаты. Если сохраняли позиции и ID колонок, проверьте их отдельно. Затем проверьте связи и основную доску.

   ```sql
   SELECT COUNT(*) AS invalid_task_links
   FROM "Task" AS task
   LEFT JOIN "BoardColumn" AS column_row
     ON column_row."id" = task."boardColumnId"
    AND column_row."projectId" = task."projectId"
   LEFT JOIN "Board" AS board
     ON board."id" = column_row."boardId"
    AND board."projectId" = column_row."projectId"
   WHERE task."boardColumnId" IS NULL
      OR column_row."id" IS NULL
      OR board."id" IS NULL;

   SELECT "projectId", COUNT(*) FILTER (WHERE "isDefault") AS default_board_count
   FROM "Board"
   WHERE "archivedAt" IS NULL
   GROUP BY "projectId"
   HAVING COUNT(*) FILTER (WHERE "isDefault") <> 1;
   ```

   Ожидаются ноль некорректных связей и пустой результат второго запроса. У каждого проекта с активными досками должна быть ровно одна основная. Проект без активных досок допустим после архивации всех досок.

   При первом заполнении связей, если задачи ещё не были распределены по колонкам, выполните дополнительный запрос.

   ```sql
   SELECT task."id", task."status", column_row."key"
   FROM "Task" AS task
   JOIN "BoardColumn" AS column_row ON column_row."id" = task."boardColumnId"
   JOIN "Board" AS board ON board."id" = column_row."boardId"
   WHERE NOT column_row."isSystem"
      OR column_row."key" <> task."status"::text
      OR NOT board."isDefault";
   ```

   Ожидается пустой результат. Если в БД уже используются пользовательские колонки или переносы между досками, эта проверка неприменима. Такие размещения допустимы.

6. Только после успешной сверки данных запустите новый API.

   ```bash
   docker compose -f docker-compose.local.yml up -d api
   ```

   Под участником команды запросите список досок и `tasks/board?boardId=UUID` контрольного проекта. Колонки и задачи должны совпадать с проверенными данными.

   На локальной копии под `OWNER` или `ADMIN` проверьте сохранение колонок и перемещение задачи с актуальной версией. Для проверки конфликта повторите перемещение той же задачи с прежней `expectedVersion`, но актуальной исходной колонкой. Ожидается `409`. Маршруты и права приведены в [контрактах досок](../boards.md).
