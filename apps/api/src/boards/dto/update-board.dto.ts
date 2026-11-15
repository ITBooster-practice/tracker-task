import { updateBoardSchema } from '@repo/types'

import type { z } from 'zod'

export const updateBoardDtoSchema = updateBoardSchema.meta({ id: 'UpdateBoardDto' })
export type UpdateBoardDto = z.infer<typeof updateBoardDtoSchema>
