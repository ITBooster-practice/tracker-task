import { moveTaskToColumnSchema } from '@repo/types'

import type { z } from 'zod'

export const moveTaskToColumnDtoSchema = moveTaskToColumnSchema.meta({
	id: 'MoveTaskToColumnDto',
})
export type MoveTaskToColumnDto = z.infer<typeof moveTaskToColumnDtoSchema>
