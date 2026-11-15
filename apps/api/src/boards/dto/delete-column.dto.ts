import { deleteColumnSchema } from '@repo/types'

import type { z } from 'zod'

export const deleteColumnDtoSchema = deleteColumnSchema.meta({ id: 'DeleteColumnDto' })
export type DeleteColumnDto = z.infer<typeof deleteColumnDtoSchema>
