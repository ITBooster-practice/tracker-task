import { createColumnSchema } from '@repo/types'

import type { z } from 'zod'

export const createColumnDtoSchema = createColumnSchema.meta({ id: 'CreateColumnDto' })
export type CreateColumnDto = z.infer<typeof createColumnDtoSchema>
