# Подключение валидации запроса

Общие ограничения данных находятся в `packages/types`, а API добавляет к ним метаданные и передаёт схемы встроенному pipe NestJS 12. Глобальный pipe уже зарегистрирован в `apps/api/src/app.module.ts`. Ниже показано, где добавить схему и как подключить её к контроллеру.

## Добавить общую схему и экспорт

Создайте схему в `packages/types/src/<область>/schemas/`. Повторно используйте существующие ограничения полей. Например, [схема регистрации](../../packages/types/src/auth/schemas/register.schema.ts) использует общие `userNameSchema` и `userEmailSchema`.

```typescript
import { z } from 'zod'

import { userEmailSchema, userNameSchema } from './user-fields.schema'

export const registerRequestSchema = z.object({
	name: userNameSchema.optional(),
	email: userEmailSchema,
	password: z
		.string({ message: 'Пароль должен быть строкой' })
		.min(6, { message: 'Пароль должен быть не менее 6 символов' })
		.max(128, { message: 'Пароль должен быть не длиннее 128 символов' }),
})

export type RegisterRequest = z.infer<typeof registerRequestSchema>
```

Экспортируйте файл из `packages/types/src/<область>/index.ts`. Если область новая, добавьте её экспорт в `packages/types/src/entry.ts`. Например, `auth/index.ts` экспортирует `./schemas/register.schema`, а `entry.ts` — `./auth`.

## Подготовить схему API

В `apps/api/src/<область>/dto/` добавьте описание полей и выведите тип из схемы. Runtime-экспорт называется `*DtoSchema`, тип — `*Dto`. Например, [register.dto.ts](../../apps/api/src/auth/dto/register.dto.ts) расширяет общую схему через `safeExtend`.

```typescript
import type { z } from 'zod'

import { registerRequestSchema } from '@repo/types'

export const registerRequestDtoSchema = registerRequestSchema
	.safeExtend({
		name: registerRequestSchema.shape.name.meta({
			examples: ['Иван Иванов'],
			description: 'Имя пользователя',
		}),
		email: registerRequestSchema.shape.email.meta({
			examples: ['user@example.com'],
			description: 'Email пользователя',
		}),
		password: registerRequestSchema.shape.password.meta({
			examples: ['123456'],
			description: 'Пароль',
		}),
	})
	.meta({ id: 'RegisterRequestDto' })
export type RegisterRequestDto = z.infer<typeof registerRequestDtoSchema>
```

Правила `meta.id` для body и query приведены в [документации Swagger](../backend/swagger/README.md#схемы-входных-данных).

## Передать схему в контроллер

Импортируйте runtime-схему и тип отдельно. В [AuthController](../../apps/api/src/auth/auth.controller.ts) метод регистрации получает уже проверенные данные.

```typescript
import {
	type RegisterRequestDto,
	registerRequestDtoSchema,
} from './dto/register.dto'

// Внутри AuthController
@Post('register')
@HttpCode(HttpStatus.CREATED)
async register(
	@Res({ passthrough: true }) res: Response,
	@Body({ schema: registerRequestDtoSchema }) dto: RegisterRequestDto,
) {
	return this.authService.register(res, dto)
}
```

Для query-параметров используйте тот же способ передачи схемы. Например, список команд принимает [paginationQueryDtoSchema](../../apps/api/src/common/dto/pagination-query.dto.ts).

```typescript
// Внутри TeamsController
@Get()
getUserTeams(
	@Authorized('id') userId: string,
	@Query({ schema: paginationQueryDtoSchema }) pagination: PaginationQueryDto,
) {
	return this.teamsService.getUserTeams(userId, pagination)
}
```

Проверку и преобразование данных выполняет общий `schemaValidationPipe`. Регистрация и точки изменения описаны в [backend-валидации](../backend/validation/README.md), ответ при ошибке — в [формате ошибок](../backend/validation/custom-errors.md).
