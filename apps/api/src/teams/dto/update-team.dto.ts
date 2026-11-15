import { updateTeamSchema } from '@repo/types'

import type { z } from 'zod'

export const updateTeamDtoSchema = updateTeamSchema
	.safeExtend({
		name: updateTeamSchema.shape.name.meta({
			examples: ['New Name'],
			description: 'Новое название команды',
		}),
		description: updateTeamSchema.shape.description.meta({
			examples: ['Новое описание'],
			description: 'Новое описание команды (до 100 символов)',
		}),
		avatarUrl: updateTeamSchema.shape.avatarUrl.meta({
			examples: [null],
			description:
				'Новый URL аватара. Если не указан — на клиенте используются инициалы названия',
		}),
	})
	.meta({ id: 'UpdateTeamDto' })
export type UpdateTeamDto = z.infer<typeof updateTeamDtoSchema>
