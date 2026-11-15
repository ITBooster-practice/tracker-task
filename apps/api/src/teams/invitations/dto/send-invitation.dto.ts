import { sendInvitationSchema } from '@repo/types'

import type { z } from 'zod'

export const sendInvitationDtoSchema = sendInvitationSchema
	.safeExtend({
		email: sendInvitationSchema.shape.email.meta({
			examples: ['user@example.com'],
			description: 'Email пользователя для приглашения',
		}),
		role: sendInvitationSchema.shape.role.meta({
			examples: ['MEMBER'],
			description: 'Роль в команде после принятия приглашения',
		}),
	})
	.meta({ id: 'SendInvitationDto' })
export type SendInvitationDto = z.infer<typeof sendInvitationDtoSchema>
