import type { PipeTransform } from '@nestjs/common'
import { createSchemaValidationPipe } from '../common/providers/schema-validation.provider'
import { updateFeatureFlagDtoSchema } from './dto/feature-flags.dto'

const validationPipe = createSchemaValidationPipe(422)

// Схема передаётся локально, чтобы глобальный pipe не заменил контракт 422 на 400.
export const featureFlagValidationPipe: PipeTransform = {
	transform(value: unknown, metadata) {
		return validationPipe.transform(value, {
			...metadata,
			schema: updateFeatureFlagDtoSchema,
		})
	},
}
