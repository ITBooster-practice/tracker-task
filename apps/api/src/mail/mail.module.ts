import { Module } from '@nestjs/common'
import { ConfigService } from '@nestjs/config'
import { MAIL_PROVIDER } from './mail.constants'
import type { MailProvider } from './mail.provider'
import { MailService } from './mail.service'
import { ResendMailProvider } from './providers/resend-mail.provider'
import { SmtpMailProvider } from './providers/smtp-mail.provider'

@Module({
	providers: [
		MailService,
		{
			provide: MAIL_PROVIDER,
			useFactory: async (configService: ConfigService): Promise<MailProvider> => {
				const transport = configService.get<string>('MAIL_TRANSPORT', 'resend')
				if (transport === 'smtp') {
					const { createTransport } = await import('nodemailer')
					return new SmtpMailProvider(
						createTransport({
							host: configService.getOrThrow('MAIL_HOST'),
							port: configService.get<number>('MAIL_PORT', 1025),
							secure: false,
							connectionTimeout: 5000,
							greetingTimeout: 5000,
							socketTimeout: 5000,
						}),
					)
				}
				const { Resend } = await import('resend')
				return new ResendMailProvider(
					new Resend(configService.getOrThrow('RESEND_API_KEY')),
				)
			},
			inject: [ConfigService],
		},
	],
	exports: [MailService],
})
export class MailModule {}
