import { boardQuerySchema } from '@repo/types'

import type { z } from 'zod'

export const boardQueryDtoSchema = boardQuerySchema
export type BoardQueryDto = z.infer<typeof boardQueryDtoSchema>
