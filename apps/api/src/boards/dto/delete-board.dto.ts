import { deleteBoardSchema } from '@repo/types'

import type { z } from 'zod'

export const deleteBoardDtoSchema = deleteBoardSchema.meta({ id: 'DeleteBoardDto' })
export type DeleteBoardDto = z.infer<typeof deleteBoardDtoSchema>
