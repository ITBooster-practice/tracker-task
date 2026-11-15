import { loginRequestSchema } from '@repo/types'

import type { z } from 'zod'

export const loginRequestDtoSchema = loginRequestSchema
	.safeExtend({
		email: loginRequestSchema.shape.email.meta({
			examples: ['user@example.com'],
			description: 'Email пользователя',
		}),
		password: loginRequestSchema.shape.password.meta({
			examples: ['123456'],
			description: 'Пароль',
		}),
	})
	.meta({ id: 'LoginRequestDto' })
export type LoginRequestDto = z.infer<typeof loginRequestDtoSchema>
