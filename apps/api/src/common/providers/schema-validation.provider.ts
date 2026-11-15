import {
	HttpException,
	StandardSchemaValidationPipe,
	type StandardSchemaValidationPipeOptions,
} from '@nestjs/common'

type SchemaIssues = Parameters<
	NonNullable<StandardSchemaValidationPipeOptions['exceptionFactory']>
>[0]

export function createSchemaValidationPipe(statusCode: 400 | 422 = 400) {
	return new StandardSchemaValidationPipe({
		transform: true,
		exceptionFactory: (issues: SchemaIssues) =>
			new HttpException(
				{
					statusCode,
					path: issues.map((issue) =>
						(issue.path ?? [])
							.map((segment) =>
								String(typeof segment === 'object' ? segment.key : segment),
							)
							.join('.'),
					),
					message: issues.map((issue) => issue.message),
				},
				statusCode,
			),
	})
}

export const schemaValidationPipe = createSchemaValidationPipe()
