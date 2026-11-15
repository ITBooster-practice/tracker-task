import { taskLabelsQuerySchema } from '@repo/types'

import type { z } from 'zod'

export const taskLabelsQueryDtoSchema = taskLabelsQuerySchema.safeExtend({
	search: taskLabelsQuerySchema.shape.search.meta({
		examples: ['backend'],
		description: 'Буквальная подстрока в имени метки без учёта регистра',
	}),
})
export type TaskLabelsQueryDto = z.infer<typeof taskLabelsQueryDtoSchema>
