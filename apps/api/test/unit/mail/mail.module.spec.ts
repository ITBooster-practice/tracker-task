import { ConfigModule } from '@nestjs/config'
import { Test } from '@nestjs/testing'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { MAIL_PROVIDER } from '../../../src/mail/mail.constants'
import { MailModule } from '../../../src/mail/mail.module'
import type { MailProvider } from '../../../src/mail/mail.provider'

const sdk = vi.hoisted(() => ({
	smtp: vi.fn(),
	resend: vi.fn(),
	sendMail: vi.fn().mockResolvedValue(undefined),
	sendResend: vi.fn().mockResolvedValue({ error: null }),
}))
vi.mock('nodemailer', () => ({ createTransport: sdk.smtp }))
vi.mock('resend', () => ({ Resend: sdk.resend }))

beforeEach(() => {
	vi.clearAllMocks()
	sdk.smtp.mockReturnValue({ sendMail: sdk.sendMail })
	sdk.resend.mockImplementation(function () {
		return { emails: { send: sdk.sendResend } }
	})
})

const payload = {
	from: 'audit@example.test',
	to: 'recipient@example.test',
	subject: 'Проверка',
	html: '<p>Проверка</p>',
}

async function createModule(settings: Record<string, unknown>) {
	return Test.createTestingModule({
		imports: [
			ConfigModule.forRoot({
				isGlobal: true,
				ignoreEnvFile: true,
				ignoreEnvVars: true,
				load: [() => settings],
			}),
			MailModule,
		],
	}).compile()
}

describe('Выбор почтового транспорта', () => {
	it('отправляет через SMTP без ключа Resend', async () => {
		const module = await createModule({
			MAIL_TRANSPORT: 'smtp',
			MAIL_HOST: 'localhost',
			MAIL_PORT: 1025,
		})
		try {
			await module.get<MailProvider>(MAIL_PROVIDER).send(payload)
			expect(sdk.smtp).toHaveBeenCalledWith(
				expect.objectContaining({ host: 'localhost', port: 1025 }),
			)
			expect(sdk.sendMail).toHaveBeenCalledWith(expect.objectContaining(payload))
			expect(sdk.resend).not.toHaveBeenCalled()
		} finally {
			await module.close()
		}
	})
	it('отправляет через Resend без настройки SMTP', async () => {
		const module = await createModule({
			MAIL_TRANSPORT: 'resend',
			RESEND_API_KEY: 'local-test-key',
		})
		try {
			await module.get<MailProvider>(MAIL_PROVIDER).send(payload)
			expect(sdk.resend).toHaveBeenCalledWith('local-test-key')
			expect(sdk.sendResend).toHaveBeenCalledWith(payload)
			expect(sdk.smtp).not.toHaveBeenCalled()
		} finally {
			await module.close()
		}
	})
})
