# Backend-валидация (NestJS + Zod)

API проверяет входные данные общими Zod-схемами из `packages/types`. NestJS 12 передаёт схему из `@Body({ schema })` или `@Query({ schema })` встроенному `StandardSchemaValidationPipe`. Настройки pipe и формат ошибок находятся в [schema-validation.provider.ts](../../../apps/api/src/common/providers/schema-validation.provider.ts).

## Где менять валидацию

| Задача                              | Точка изменения                                                                                    |
| ----------------------------------- | -------------------------------------------------------------------------------------------------- |
| Изменить ограничения входных данных | Схема в `packages/types/src/<область>/schemas/` и её экспорт через индекс области и `src/entry.ts` |
| Добавить описание и примеры для API | Схема `*DtoSchema` в `apps/api/src/<область>/dto/`                                                 |
| Подключить проверку запроса         | `@Body({ schema })` или `@Query({ schema })` в контроллере                                         |
| Изменить преобразование или ошибки  | `apps/api/src/common/providers/schema-validation.provider.ts`                                      |

Порядок добавления схемы и пример контроллера приведены в [инструкции по настройке валидации](../../validation/setup.md). Метаданные body- и query-схем описаны в [интеграции со Swagger](../swagger/README.md#схемы-входных-данных).

## Глобальный pipe

[AppModule](../../../apps/api/src/app.module.ts) регистрирует готовый экземпляр через `APP_PIPE` и `useValue`.

```typescript
import { Module } from '@nestjs/common'
import { APP_PIPE } from '@nestjs/core'

import { schemaValidationPipe } from './common/providers/schema-validation.provider'

@Module({
	providers: [{ provide: APP_PIPE, useValue: schemaValidationPipe }],
})
export class AppModule {}
```

`createSchemaValidationPipe()` создаёт `StandardSchemaValidationPipe` с `transform: true`. Обработчик получает результат разбора схемы, включая заданные в ней преобразования. Невалидные данные дают HTTP 400 с массивами `path` и `message`. Формат и локальный контракт 422 описаны в [справке ошибок](./custom-errors.md).
