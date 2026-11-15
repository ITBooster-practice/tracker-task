import { archiveBoardSchema } from '@repo/types'

import type { z } from 'zod'

export const archiveBoardDtoSchema = archiveBoardSchema.meta({ id: 'ArchiveBoardDto' })
export type ArchiveBoardDto = z.infer<typeof archiveBoardDtoSchema>
