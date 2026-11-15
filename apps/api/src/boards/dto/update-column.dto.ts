import { updateColumnSchema } from '@repo/types'

import type { z } from 'zod'

export const updateColumnDtoSchema = updateColumnSchema.meta({ id: 'UpdateColumnDto' })
export type UpdateColumnDto = z.infer<typeof updateColumnDtoSchema>
