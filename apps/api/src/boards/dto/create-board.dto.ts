import { createBoardSchema } from '@repo/types'

import type { z } from 'zod'

export const createBoardDtoSchema = createBoardSchema.meta({ id: 'CreateBoardDto' })
export type CreateBoardDto = z.infer<typeof createBoardDtoSchema>
