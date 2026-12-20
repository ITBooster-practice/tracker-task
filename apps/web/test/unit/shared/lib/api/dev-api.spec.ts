import { afterEach, describe, expect, it, vi } from 'vitest'

vi.mock('node:os', () => ({
	networkInterfaces: () => ({
		loopback: [{ family: 'IPv4', internal: true, address: '127.0.0.1' }],
		wifi: [{ family: 'IPv4', internal: false, address: '192.168.10.42' }],
	}),
}))

async function configure(mode: string, apiUrl: string) {
	vi.stubEnv('NODE_ENV', mode)
	vi.stubEnv('NEXT_PUBLIC_API_URL', apiUrl)
	const { default: config } = await import('../../../../../next.config.js')
	vi.stubEnv('NEXT_PUBLIC_DEV_API_PATH', config.env.NEXT_PUBLIC_DEV_API_PATH)
	const { axiosConfig } = await import('@/shared/lib/api/axios-config')
	return { config, axiosConfig }
}

describe('API в локальной сети', () => {
	afterEach(() => {
		vi.unstubAllEnvs()
		vi.unstubAllGlobals()
		vi.resetModules()
	})

	it('браузер использует тот же адрес, Next.js проксирует запрос к локальному API', async () => {
		const { config, axiosConfig } = await configure(
			'development',
			'http://localhost:3100/',
		)
		expect(config.allowedDevOrigins).toEqual(['192.168.10.42'])
		expect(axiosConfig.baseURL).toBe('/api')
		expect(await config.rewrites()).toEqual([
			{ source: '/api/:path*', destination: 'http://localhost:3100/:path*' },
		])
	})

	it('серверные запросы сохраняют абсолютный адрес API', async () => {
		vi.stubGlobal('window', undefined)
		const { axiosConfig } = await configure('development', 'http://localhost:3000')
		expect(axiosConfig.baseURL).toBe('http://localhost:3000')
	})

	it.each([
		['production', 'http://localhost:3000'],
		['production', 'https://stage.example.test/api'],
		['development', 'https://api.example.test'],
	])('сохраняет адрес %s %s без прокси', async (mode, url) => {
		const { config, axiosConfig } = await configure(mode, url)
		expect(axiosConfig.baseURL).toBe(url)
		expect(await config.rewrites()).toEqual([])
	})
})
