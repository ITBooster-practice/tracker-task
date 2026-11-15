import { reorderColumnsSchema } from '@repo/types'

import type { z } from 'zod'

export const reorderColumnsDtoSchema = reorderColumnsSchema.meta({
	id: 'ReorderColumnsDto',
})
export type ReorderColumnsDto = z.infer<typeof reorderColumnsDtoSchema>
