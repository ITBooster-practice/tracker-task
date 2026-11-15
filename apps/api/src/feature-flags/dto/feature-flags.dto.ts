import {
	updateFeatureFlagSchema,
	featureFlagsSnapshotSchema,
	featureFlagsListSchema,
	featureFlagsAccessSchema,
	featureFlagMutationSchema,
} from '@repo/types'

import type { z } from 'zod'

export const updateFeatureFlagDtoSchema = updateFeatureFlagSchema.meta({
	id: 'UpdateFeatureFlagDto',
})
export type UpdateFeatureFlagDto = z.infer<typeof updateFeatureFlagDtoSchema>

export const featureFlagsSnapshotDtoSchema = featureFlagsSnapshotSchema.meta({
	id: 'FeatureFlagsSnapshotDto',
})
export type FeatureFlagsSnapshotDto = z.infer<typeof featureFlagsSnapshotDtoSchema>

export const featureFlagsListDtoSchema = featureFlagsListSchema.meta({
	id: 'FeatureFlagsListDto',
})
export type FeatureFlagsListDto = z.infer<typeof featureFlagsListDtoSchema>

export const featureFlagsAccessDtoSchema = featureFlagsAccessSchema.meta({
	id: 'FeatureFlagsAccessDto',
})
export type FeatureFlagsAccessDto = z.infer<typeof featureFlagsAccessDtoSchema>

export const featureFlagMutationDtoSchema = featureFlagMutationSchema.meta({
	id: 'FeatureFlagMutationDto',
})
export type FeatureFlagMutationDto = z.infer<typeof featureFlagMutationDtoSchema>
