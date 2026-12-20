# Swagger API Документация

API публикует OpenAPI через `@nestjs/swagger` 12. Настройка документа и общие декораторы ответов находятся в `apps/api/src/utils/swagger.util.ts`, описание API — в `apps/api/src/auth/config/swagger.config.ts`.

## Быстрый старт

| URL                                  | Описание     |
| ------------------------------------ | ------------ |
| <http://localhost:3000/api/docs>     | Swagger UI   |
| <http://localhost:3000/swagger.json> | OpenAPI JSON |
| <http://localhost:3000/swagger.yaml> | OpenAPI YAML |

## Архитектура Swagger

Swagger разбит на два файла:

```text
src/
├── utils/swagger.util.ts       # setupSwagger(app) + reusable helpers для Swagger response
└── auth/config/swagger.config.ts  # getSwaggerConfig() — DocumentBuilder
```

### `swagger.config.ts`

```typescript
import { DocumentBuilder } from '@nestjs/swagger'

export function getSwaggerConfig() {
	return new DocumentBuilder()
		.setTitle('Tracker Task API')
		.setDescription('API для управления проектами и задачами')
		.setVersion('1.0.0')
		.addBearerAuth() // Включает поле для JWT в Swagger UI
		.build()
}
```

### `swagger.util.ts`

```typescript
import type { INestApplication } from '@nestjs/common'
import { SwaggerModule } from '@nestjs/swagger'
import { getSwaggerConfig } from 'src/auth/config/swagger.config'

export function setupSwagger(app: INestApplication) {
	const config = getSwaggerConfig()
	const document = SwaggerModule.createDocument(app, config)
	SwaggerModule.setup('api/docs', app, document, {
		jsonDocumentUrl: '/swagger.json',
		yamlDocumentUrl: '/swagger.yaml',
		swaggerOptions: { withCredentials: true }, // Передаёт cookie (refreshToken)
	})
}
```

### Пагинированные ответы

Для list endpoint-ов используется единый helper `ApiPaginatedOkResponse(...)` из `src/utils/swagger.util.ts`.

Он нужен, чтобы Swagger корректно показывал:

- `data` как массив конкретного DTO
- `meta` как объект с полями `page`, `limit`, `total`, `totalPages`

Пример использования:

```typescript
@ApiPaginatedOkResponse(TeamListItemResponse, 'Пагинированный список команд')
@Get()
getUserTeams(
	@Authorized('id') userId: string,
	@Query({ schema: paginationQueryDtoSchema }) pagination: PaginationQueryDto,
) {
	return this.teamsService.getUserTeams(userId, pagination)
}
```

Если описывать paginated response вручную без `ApiExtraModels(...)` и `getSchemaPath(...)`, Swagger UI может отобразить `data` как `string[]` или показать пустой `meta`.

### `main.ts`

```typescript
import { setupSwagger } from './utils/swagger.util'

const app = await NestFactory.create(AppModule)
setupSwagger(app)
```

## Схемы входных данных

NestJS получает Zod-схему через `@Body({ schema })` или `@Query({ schema })`. `@nestjs/swagger` использует эти же метаданные для описания входных данных. Порядок создания `*DtoSchema` и выведения типа приведён в [настройке валидации](../../validation/setup.md#подготовить-схему-api).

Для body-схем задавайте `.meta({ id: 'RegisterRequestDto' })`, чтобы сохранить имя компонента OpenAPI. Описания и примеры полей задавайте через `.meta({ description, examples })`. Источник — [register.dto.ts](../../../apps/api/src/auth/dto/register.dto.ts).

Query-схемы оставляйте без `meta.id`, чтобы Swagger развернул поля в отдельные query-параметры. Описания и примеры на самих полях сохраняйте. Например, [paginationQueryDtoSchema](../../../apps/api/src/common/dto/pagination-query.dto.ts) описывает `page` и `limit` через `safeExtend` общей схемы.

```typescript
import type { z } from 'zod'

import { DEFAULT_PAGE, paginationQuerySchema } from '@repo/types'

export const paginationQueryDtoSchema = paginationQuerySchema.safeExtend({
	page: paginationQuerySchema.shape.page.meta({
		examples: [DEFAULT_PAGE],
		description: 'Номер страницы, начиная с 1',
	}),
})
export type PaginationQueryDto = z.infer<typeof paginationQueryDtoSchema>
```

## Документирование эндпоинтов

```typescript
@ApiTags('Auth')
@Controller('auth')
export class AuthController {

    @ApiOperation({ summary: 'Регистрация аккаунта' })
    @ApiOkResponse({ type: AuthResponse })
    @ApiConflictResponse({ description: 'Email уже занят' })
    @ApiBadRequestResponse({ description: 'Ошибка валидации' })
    @Post('register')
    async register(@Body({ schema: registerRequestDtoSchema }) dto: RegisterRequestDto) { ... }

    // Защищённый маршрут — кнопка Authorize в UI
    @Authorization()
    @ApiBearerAuth()
    @Get('me')
    async me(@Authorized() user: User) { ... }
}
```

### Декораторы ответов

| Декоратор                  | HTTP код | Когда использовать     |
| -------------------------- | -------- | ---------------------- |
| `@ApiOkResponse`           | 200      | Успешный ответ         |
| `@ApiCreatedResponse`      | 201      | Ресурс создан          |
| `@ApiBadRequestResponse`   | 400      | Ошибка валидации       |
| `@ApiUnauthorizedResponse` | 401      | Не авторизован         |
| `@ApiNotFoundResponse`     | 404      | Ресурс не найден       |
| `@ApiConflictResponse`     | 409      | Конфликт (дубль email) |

## Доски и колонки в OpenAPI

Группа `Boards` описывает список, создание, сохранение, архивацию и удаление досок по пути `/teams/:teamId/projects/:projectId/boards`. Маршруты и декораторы ответов находятся в [BoardsController](../../../apps/api/src/boards/boards.controller.ts), тела запросов — в [DTO досок](../../../apps/api/src/boards/dto/). Входные схемы расширяют [общие Zod-контракты](../../../packages/types/src/boards/schemas/board.schema.ts). PATCH доски позволяет сохранить весь состав колонок вместе с настройками.

Группа `Board columns` содержит отдельные операции создания, изменения, перестановки и удаления колонок по пути `/boards/:boardId/columns`. Их объявляет [BoardColumnsController](../../../apps/api/src/boards/board-columns.controller.ts), входные DTO используют [column.schema.ts](../../../packages/types/src/boards/schemas/column.schema.ts). Поля запросов и различие `targetColumnId` и `targetKey` описаны в [контрактах досок](../boards.md).

[BoardListItemResponseDto](../../../apps/api/src/boards/dto/board-response.dto.ts) описывает поля доски, `columns: BoardColumnResponseDto[]` и `taskCount`. Обновляя контракт, синхронизируйте общие типы, входные DTO и DTO ответов. Учитывайте перечисление цветов, nullable `description` и `archivedAt`, ISO-даты и массив колонок.

В группе `Tasks` находятся `GET /teams/:teamId/projects/:projectId/tasks/board?boardId=UUID` и `PATCH /teams/:teamId/projects/:projectId/tasks/:taskId/move`. Их описывает [TasksController](../../../apps/api/src/tasks/tasks.controller.ts). Чтение возвращает `BoardViewResponseDto`, перемещение — `BoardTaskResponseDto`, конфликт перемещения — `TaskMoveConflictResponseDto`.

После изменения DTO откройте Swagger UI на запущенном API или его `/swagger.json`. Проверьте операции групп `Boards`, `Board columns` и `Tasks`, коды ответов и вложенные схемы колонок и задач.

Условная обязательность `columnSnapshot` и `expectedUpdatedAt` при передаче `columns` проверяется через Zod `superRefine` и может не отражаться в статической OpenAPI-схеме. Проверьте её запросом PATCH доски с `columns` без снимка. Ожидается `400`. Отдельные операции колонок снимок не принимают.

Права, принадлежность проекту и конкурентные изменения проверяйте запросами под подходящими ролями. Поведение ошибок описано в [контрактах досок](../boards.md) и [Tasks](../tasks.md).

## AuthResponse DTO

```typescript
// src/auth/dto/auth.dto.ts
export class AuthResponse {
	@ApiProperty({ description: 'JWT access токен', example: 'eyJ...' })
	accessToken: string
}
```

`refreshToken` не возвращается в теле — он устанавливается как HTTP-only cookie.
