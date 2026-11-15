import { updateTaskSchema } from '@repo/types'

import type { z } from 'zod'

export const updateTaskDtoSchema = updateTaskSchema
	.safeExtend({
		labels: updateTaskSchema.shape.labels.meta({
			examples: [['Backend', 'Срочно']],
			description:
				'Полный набор меток. Пустой массив очищает метки; отсутствие поля сохраняет их',
		}),
		title: updateTaskSchema.shape.title.meta({
			examples: ['Fix login bug'],
			description: 'Название задачи (1–255 символов)',
		}),
		description: updateTaskSchema.shape.description.meta({
			examples: ['The login form breaks on mobile Safari'],
			description: 'Описание задачи (до 5000 символов)',
		}),
		type: updateTaskSchema.shape.type.meta({
			examples: ['BUG'],
			description: 'Тип задачи; если не указан, текущее значение сохраняется',
		}),
		status: updateTaskSchema.shape.status.meta({
			examples: ['TODO'],
			description: 'Статус задачи',
		}),
		boardColumnId: updateTaskSchema.shape.boardColumnId.meta({
			examples: ['column-uuid'],
			description: 'Колонка текущей доски; задача переносится в конец выбранной колонки',
		}),
		priority: updateTaskSchema.shape.priority.meta({
			examples: ['MEDIUM'],
			description: 'Приоритет задачи',
		}),
		assigneeId: updateTaskSchema.shape.assigneeId.meta({
			examples: ['user-uuid'],
			description: 'ID исполнителя; null снимает назначение',
		}),
		dueDate: updateTaskSchema.shape.dueDate.meta({
			examples: ['2025-12-31T23:59:59.000Z'],
			description: 'Дедлайн задачи в формате ISO 8601; null удаляет дедлайн',
		}),
	})
	.meta({ id: 'UpdateTaskDto' })
export type UpdateTaskDto = z.infer<typeof updateTaskDtoSchema>
