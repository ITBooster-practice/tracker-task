import { changeRoleSchema } from '@repo/types'

import type { z } from 'zod'

export const changeRoleDtoSchema = changeRoleSchema
	.safeExtend({
		role: changeRoleSchema.shape.role.meta({
			examples: ['ADMIN'],
			description: 'Новая роль участника. OWNER назначить нельзя',
		}),
	})
	.meta({ id: 'ChangeRoleDto' })
export type ChangeRoleDto = z.infer<typeof changeRoleDtoSchema>
