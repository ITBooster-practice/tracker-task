import { createTeamSchema } from '@repo/types'

import type { z } from 'zod'

export const createTeamDtoSchema = createTeamSchema
	.safeExtend({
		name: createTeamSchema.shape.name.meta({
			examples: ['Dream Team'],
			description: 'Название команды (2–50 символов)',
		}),
		description: createTeamSchema.shape.description.meta({
			examples: ['Наша крутая команда'],
			description: 'Описание команды (до 100 символов)',
		}),
		avatarUrl: createTeamSchema.shape.avatarUrl.meta({
			examples: [null],
			description:
				'URL аватара команды. Если не указан — на клиенте используются инициалы названия',
		}),
	})
	.meta({ id: 'CreateTeamDto' })
export type CreateTeamDto = z.infer<typeof createTeamDtoSchema>
