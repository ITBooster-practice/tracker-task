import { updateProjectSchema } from '@repo/types'

import type { z } from 'zod'

export const updateProjectDtoSchema = updateProjectSchema
	.safeExtend({
		name: updateProjectSchema.shape.name.meta({
			examples: ['Dream Project'],
			description: 'Название проекта (1–100 символов)',
		}),
		description: updateProjectSchema.shape.description.meta({
			examples: ['My cool project'],
			description: 'Описание проекта (до 500 символов)',
		}),
	})
	.meta({ id: 'UpdateProjectDto' })
export type UpdateProjectDto = z.infer<typeof updateProjectDtoSchema>
