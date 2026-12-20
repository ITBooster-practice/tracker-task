# Быстрый старт проекта

## Предварительные требования

- Node.js 24.x
- pnpm 12.30.1 (версия `packageManager` в корневом `package.json`)
- Docker и Docker Compose (для Redis и Mailpit)
- PostgreSQL >= 17+
- pgAdmin (для управления PostgreSQL)

## Установка и запуск

### 1. Получить последние изменения

```bash
git pull origin main
```

Если работаешь в ветке:

- Обновить main

```bash
git checkout main
git pull origin main
```

- Переключиться обратно на свою ветку и слить изменения

```bash
git checkout <твоя-ветка>
git rebase main
```

### 2. Установить зависимости

```bash
pnpm install
```

### 3. Настройка переменных окружения

Скопируйте файлы окружения:

```bash
# Для API
cp apps/api/.env.example apps/api/.env

# Для Web
cp apps/web/.env.example apps/web/.env
```

Отредактируйте `.env` файлы согласно вашим настройкам.

**Пример `apps/api/.env`:**

```env
DATABASE_URL="postgresql://user:password@localhost:5432/mydb?schema=public"

# Mail (dev → Mailpit, поднимается через pnpm dev)
MAIL_TRANSPORT=smtp
MAIL_HOST=127.0.0.1
MAIL_PORT=1025
MAIL_FROM=noreply@tracker-task.local
MAIL_FROM_NAME=Tracker Task
```

> На Windows используй `MAIL_HOST=127.0.0.1` вместо `localhost` — это
> обходит проблему IPv6-резолва, из-за которой nodemailer может зависать.

### 4. Настроить базу данных

#### Первый раз: Настройка pgAdmin

1. **Открыть [pgAdmin](https://www.pgadmin.org/)**

2. **Создать подключение к серверу PostgreSQL:**
   - Правый клик на "Servers" → Register → Server
   - Вкладка General:
     - Name: `Local PostgreSQL` (или любое имя)
   - Вкладка Connection:
     - Host: `localhost`
     - Port: `5432`
     - Username: `postgres`
     - Password: (твой пароль от PostgreSQL)
   - Save

3. **Создать базу данных:**
   - Раскрыть сервер → правый клик на Databases → Create → Database
   - Database: `tracker-task`
   - Owner: `postgres`
   - Save

4. **Проверить подключение:**
   - Выбрать БД `tracker-task`
   - правый клик на `tracker-task` → Query Tool
   - Выполнить: `SELECT 1;` (F5)
   - Если вернулось `1` - всё работает ✅

### 5. Запуск Redis и Mailpit через Docker

```bash
pnpm docker:redis-up
```

Или просто запусти `pnpm dev` — он сам поднимет оба контейнера
(redis + mailpit) перед стартом API/web.

Проверить статус:

```bash
pnpm docker:redis-status
```

Mailpit-UI (входящие письма в dev): <http://localhost:8025>

### 6. Настройка Prisma

```bash
# Применение миграций к уже существующей БД
pnpm prisma:db:update

# (Опционально) Открыть Prisma Studio для просмотра данных
pnpm prisma:studio
```

> **Примечание:** `prisma:generate` запустится автоматически при `pnpm dev`, но обновление схемы существующей БД нужно запускать отдельно через `pnpm prisma:db:update`.

### 7. Запустить проект в dev-режиме

#### Backend (API)

```bash
pnpm --filter api dev
```

API использует `nest-cli.dev.json` и `tsconfig.dev.json`. Watch-сборка сохраняет результат в `apps/api/dist-dev`, включает incremental-компиляцию и хранит `tsconfig.dev.tsbuildinfo` в том же каталоге. Файлы declarations и declaration maps отключены. Production-сборка использует отдельный `dist`, который очищает `nest-cli.json` при сборке.

Если нужно пересоздать dev-сборку, остановите API и из корня удалите её результат следующей командой. Она удаляет `apps/api/dist-dev` вместе с incremental-кэшем.

```bash
pnpm --filter api dev:clean
pnpm --filter api dev
```

#### Frontend (Web)

```bash
pnpm --filter web dev
```

#### Всё сразу

```bash
pnpm dev
```

Приложение будет доступно:

- Frontend (Web): <http://localhost:3001>
- Backend (API): <http://localhost:3000>

## Полезные команды

### Разработка

```bash
pnpm dev              # Запуск всех приложений в dev режиме
pnpm build            # Сборка всех приложений
pnpm lint             # Проверка кода линтером
pnpm format           # Форматирование кода
pnpm type-check       # Проверка типов TypeScript
```

Команды проверки типов вызывают TypeScript 7 CLI (`tsc`) через пакет `typescript-cli`, установленный как alias `npm:typescript@7.1.2`. Пакет с именем `typescript` — alias `npm:@typescript/typescript6@6.0.2`, который предоставляет compiler API для Nest builder `tsc`, Next.js и ESLint. При обновлении зависимостей сохраняйте эти назначения. API и web записывают отдельный кэш проверки TS7 в `node_modules/.cache/typescript/check-ts7.tsbuildinfo` своего приложения.

Настройки workspace-зависимостей находятся в `pnpm-workspace.yaml`. `injectWorkspacePackages: true` размещает workspace-пакеты в `node_modules`, а `syncInjectedDepsAfterScripts: [build]` синхронизирует их после сборки. Эти настройки используются и при `pnpm deploy` для production-пакета API.

### Тестирование

```bash
pnpm test             # Запуск юнит-тестов
pnpm test:e2e         # Запуск E2E тестов
```

### Prisma

```bash
pnpm prisma:generate  # Генерация Prisma Client
pnpm prisma:migrate   # Создание и применение миграций
pnpm prisma:studio    # Открыть Prisma Studio
```

### Docker

```bash
pnpm docker:redis-up       # Запуск Redis
pnpm docker:redis-status   # Проверка статуса Redis
pnpm docker:redis-down     # Остановка Redis
```

## Структура проекта

```text
tracker-task/
├── apps/
│   ├── api/          # Backend API (NestJS + Prisma)
│   └── web/          # Frontend (Next.js)
├── packages/
│   ├── api/          # Shared API types
│   ├── eslint-config/
│   ├── typescript-config/
│   ├── ui/           # Shared UI components
│   └── vitest-config/
└── docs/             # Документация
```

## Troubleshooting

### Проблемы с базой данных

Если возникают проблемы с подключением к БД:

1. Проверьте `DATABASE_URL` в `apps/api/.env`
2. Убедитесь, что PostgreSQL запущен
3. Попробуйте пересоздать миграции:

   ```bash
   pnpm prisma:migrate
   ```

Если при `pnpm prisma:db:update` появляется ошибка `P3009` (есть failed migration):

1. Пометить упавшую миграцию как откатанную:

   ```bash
   pnpm --filter api exec prisma migrate resolve --rolled-back <migration_id>
   ```

2. Повторно применить миграции:

   ```bash
   pnpm prisma:db:update
   ```

### Проблемы с Redis

```bash
# Перезапуск Redis
pnpm docker:redis-down
pnpm docker:redis-up
```

### Проблемы с зависимостями

```bash
# Очистка и переустановка
rm -rf node_modules
rm pnpm-lock.yaml
pnpm install
```

## Дополнительная информация

- [Работа с Git](./git.md)
- [Общие соглашения](./common.md)
- [Prisma и работа с БД](../backend/prisma/README.md)

<!-- - [Документация Backend](../backend/README.md)
- [Документация Frontend](../frontend/README.md) -->

---

💡 **Совет**: Держи Redis и PostgreSQL запущенными в фоне, чтобы не перезапускать каждый раз.
