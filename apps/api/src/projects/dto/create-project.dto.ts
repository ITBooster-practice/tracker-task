import { createProjectSchema } from '@repo/types'

import type { z } from 'zod'

export const createProjectDtoSchema = createProjectSchema
	.safeExtend({
		name: createProjectSchema.shape.name.meta({
			examples: ['Dream Project'],
			description: 'Название проекта (1–100 символов)',
		}),
		description: createProjectSchema.shape.description.meta({
			examples: ['My cool project'],
			description: 'Описание проекта (до 500 символов)',
		}),
	})
	.meta({ id: 'CreateProjectDto' })
export type CreateProjectDto = z.infer<typeof createProjectDtoSchema>
