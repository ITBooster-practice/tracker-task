import { describe, expect, it } from 'vitest'
import { z } from 'zod'
import { schemaValidationPipe } from '../../../src/common/providers/schema-validation.provider'
import { featureFlagValidationPipe } from '../../../src/feature-flags/feature-flags-validation.pipe'

describe('Контракт валидации API', () => {
	it('возвращает прежние массивы path и message для вложенных ошибок', async () => {
		const schema = z.object({
			items: z.array(z.object({ name: z.string().min(1, 'Введите имя') })),
		})
		await expect(
			schemaValidationPipe.transform({ items: [{ name: '' }] }, { type: 'body', schema }),
		).rejects.toMatchObject({
			status: 400,
			response: { statusCode: 400, path: ['items.0.name'], message: ['Введите имя'] },
		})
	})

	it('передаёт обработчику преобразованные query и значения по умолчанию', async () => {
		const schema = z.object({
			page: z.coerce.number().min(1).default(1),
			search: z.string().trim(),
		})
		await expect(
			schemaValidationPipe.transform(
				{ search: '  задача  ', extra: true },
				{ type: 'query', schema },
			),
		).resolves.toEqual({ page: 1, search: 'задача' })
	})

	it('не изменяет параметры без схемы', async () => {
		await expect(
			schemaValidationPipe.transform('team-id', { type: 'param' }),
		).resolves.toBe('team-id')
	})

	it('сохраняет 422 для изменения флагов', async () => {
		await expect(
			featureFlagValidationPipe.transform(
				{ enabled: 'yes', expectedVersion: 1 },
				{ type: 'body' },
			),
		).rejects.toMatchObject({
			status: 422,
			response: { statusCode: 422, path: ['enabled'], message: [expect.any(String)] },
		})
	})

	it('отклоняет лишние поля в изменении флагов', async () => {
		await expect(
			featureFlagValidationPipe.transform(
				{ enabled: true, expectedVersion: 1, extra: true },
				{ type: 'body' },
			),
		).rejects.toMatchObject({ status: 422 })
	})
})
