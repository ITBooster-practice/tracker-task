import { createTaskSchema } from '@repo/types'

import type { z } from 'zod'

export const createTaskDtoSchema = createTaskSchema
	.safeExtend({
		labels: createTaskSchema.shape.labels.meta({
			examples: [['Backend', 'Срочно']],
			description: 'Метки проекта: до 20 имён длиной 1–40 символов',
		}),
		title: createTaskSchema.shape.title.meta({
			examples: ['Fix login bug'],
			description: 'Название задачи (1–255 символов)',
		}),
		description: createTaskSchema.shape.description.meta({
			examples: ['The login form breaks on mobile Safari'],
			description: 'Описание задачи (до 5000 символов)',
		}),
		type: createTaskSchema.shape.type.meta({
			examples: ['TASK'],
			description: 'Тип задачи; если не указан, используется TASK',
		}),
		status: createTaskSchema.shape.status.meta({
			examples: ['TODO'],
			description: 'Статус задачи',
		}),
		priority: createTaskSchema.shape.priority.meta({
			examples: ['MEDIUM'],
			description: 'Приоритет задачи',
		}),
		assigneeId: createTaskSchema.shape.assigneeId.meta({
			examples: ['user-uuid'],
			description: 'ID исполнителя',
		}),
		boardColumnId: createTaskSchema.shape.boardColumnId.meta({
			examples: ['column-uuid'],
			description:
				'Колонка проекта, в которой создаётся задача; без неё используется основная доска',
		}),
		dueDate: createTaskSchema.shape.dueDate.meta({
			examples: ['2025-12-31T23:59:59.000Z'],
			description: 'Дедлайн задачи в формате ISO 8601',
		}),
	})
	.meta({ id: 'CreateTaskDto' })
export type CreateTaskDto = z.infer<typeof createTaskDtoSchema>
