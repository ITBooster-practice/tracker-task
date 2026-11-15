# Ошибки валидации

API возвращает ошибки входных данных в формате, который связывает сообщение с полем формы. [schema-validation.provider.ts](../../../apps/api/src/common/providers/schema-validation.provider.ts) настраивает `exceptionFactory` встроенного `StandardSchemaValidationPipe` NestJS.

## Формат ответа

```json
{
	"statusCode": 400,
	"path": ["email", "password"],
	"message": ["Email некорректный", "Пароль должен быть не менее 6 символов"]
}
```

`path[i]` и `message[i]` описывают одну ошибку. Путь собирается через точку из сегментов Standard Schema, например `items.0.name`. Для ошибки без пути возвращается пустая строка. Потребитель сопоставляет известный путь с полем формы, а сообщение без пути показывает на уровне формы.

## Где изменить обработку

Фабрика `createSchemaValidationPipe(statusCode)` принимает 400 или 422. Она преобразует `issues` Standard Schema в `HttpException` с полями `statusCode`, `path: string[]` и `message: string[]`. Глобальный экземпляр `schemaValidationPipe` использует 400.

Для PATCH административных флагов [локальный adapter](../../../apps/api/src/feature-flags/feature-flags-validation.pipe.ts) вызывает `createSchemaValidationPipe(422)` и передаёт схему в `metadata.schema` внутри `transform`. Контроллер подключает adapter через `@Body(featureFlagValidationPipe)`. Так HTTP-код этой операции задаёт локальный pipe. При расширении adapter сохраняйте формат массивов ошибок.

Регистрация глобального экземпляра описана в [backend-валидации](./README.md#глобальный-pipe), подключение схемы к новому запросу — в [настройке валидации](../../validation/setup.md).
