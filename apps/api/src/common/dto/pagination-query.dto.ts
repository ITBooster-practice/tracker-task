import { DEFAULT_LIMIT, DEFAULT_PAGE, paginationQuerySchema } from '@repo/types'

import type { z } from 'zod'

export const paginationQueryDtoSchema = paginationQuerySchema.safeExtend({
	page: paginationQuerySchema.shape.page.meta({
		examples: [DEFAULT_PAGE],
		description: 'Номер страницы, начиная с 1',
	}),
	limit: paginationQuerySchema.shape.limit.meta({
		examples: [DEFAULT_LIMIT],
		description: 'Количество элементов на странице',
	}),
})
export type PaginationQueryDto = z.infer<typeof paginationQueryDtoSchema>
