import { networkInterfaces } from 'node:os'
import process from 'node:process'
import path from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const dev = process.env.NODE_ENV === 'development'
const apiUrl = process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, '')
const proxyLocalApi =
	dev && apiUrl && /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(apiUrl)
const devApiPath = '/api'

/** @satisfies {import('next').NextConfig} */
const nextConfig = {
	// Разрешаем HMR только для адресов этой машины, без маски на всю локальную сеть.
	allowedDevOrigins: dev
		? Object.values(networkInterfaces())
				.flat()
				.filter((address) => address?.family === 'IPv4' && !address.internal)
				.map((address) => address.address)
		: [],

	// Браузер телефона обращается к Next.js, а сервер продолжает ходить к локальному API напрямую.
	env: { NEXT_PUBLIC_DEV_API_PATH: proxyLocalApi ? devApiPath : '' },
	async rewrites() {
		return proxyLocalApi
			? [{ source: devApiPath + '/:path*', destination: apiUrl + '/:path*' }]
			: []
	},

	// Транспилируем workspace-пакеты с TypeScript-исходниками.
	transpilePackages: ['@repo/ui', '@repo/types'],

	// Формирует самодостаточный серверный bundle в .next/standalone/.
	// Как он используется — смотри apps/web/Dockerfile.
	output: 'standalone',

	// Указывает Next.js трассировать файлы от корня монорепо, чтобы общие
	// пакеты (packages/ui, packages/types и др.) попали в standalone-bundle.
	// Без этого симлинки воркспейс-пакетов отсутствовали бы в production-образе.
	outputFileTracingRoot: path.join(__dirname, '../../'),
}

export default nextConfig
