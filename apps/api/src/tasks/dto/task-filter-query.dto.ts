import { taskFilterQuerySchema } from '@repo/types'

import type { z } from 'zod'

export const taskFilterQueryDtoSchema = taskFilterQuerySchema.safeExtend({
	page: taskFilterQuerySchema.shape.page.meta({
		examples: [1],
		description: 'Номер страницы',
	}),
	limit: taskFilterQuerySchema.shape.limit.meta({
		examples: [10],
		description: 'Количество элементов на странице',
	}),
	status: taskFilterQuerySchema.shape.status.meta({
		examples: ['TODO'],
		description: 'Фильтр по статусу задачи',
	}),
	priority: taskFilterQuerySchema.shape.priority.meta({
		examples: ['HIGH'],
		description: 'Фильтр по приоритету задачи',
	}),
	assigneeId: taskFilterQuerySchema.shape.assigneeId.meta({
		examples: ['user-uuid'],
		description: 'Фильтр по ID исполнителя',
	}),
	type: taskFilterQuerySchema.shape.type.meta({
		examples: ['BUG'],
		description: 'Фильтр по типу задачи',
	}),
	search: taskFilterQuerySchema.shape.search.meta({
		examples: ['login'],
		description:
			'Поиск по ID задачи и буквальной подстроке в названии или метках без учёта регистра. Пробелы по краям удаляются; пустое значение не фильтрует список.',
	}),
	sortBy: taskFilterQuerySchema.shape.sortBy.meta({
		description:
			'Поле сортировки. Порядок по возрастанию: priority — LOW, MEDIUM, HIGH, CRITICAL; status — TODO, IN_PROGRESS, IN_REVIEW, DONE.',
	}),
	sortOrder: taskFilterQuerySchema.shape.sortOrder.meta({
		description:
			'Направление сортировки. При равных значениях выбранного поля задачи упорядочиваются по id в том же направлении.',
	}),
})
export type TaskFilterQueryDto = z.infer<typeof taskFilterQueryDtoSchema>
