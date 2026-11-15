import { registerRequestSchema } from '@repo/types'

import type { z } from 'zod'

export const registerRequestDtoSchema = registerRequestSchema
	.safeExtend({
		name: registerRequestSchema.shape.name.meta({
			examples: ['Иван Иванов'],
			description: 'Имя пользователя',
		}),
		email: registerRequestSchema.shape.email.meta({
			examples: ['user@example.com'],
			description: 'Email пользователя',
		}),
		password: registerRequestSchema.shape.password.meta({
			examples: ['123456'],
			description: 'Пароль',
		}),
	})
	.meta({ id: 'RegisterRequestDto' })
export type RegisterRequestDto = z.infer<typeof registerRequestDtoSchema>
