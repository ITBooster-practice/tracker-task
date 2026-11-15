import { defineConfig } from 'vitest/config'
import swc from 'unplugin-swc'

export default defineConfig({
	resolve: { tsconfigPaths: true },
	plugins: [swc.vite()],
	test: {
		root: './test',
		include: ['**/*.e2e-spec.ts'],
		environment: 'node',
		globals: true,
		setupFiles: ['../vitest.setup.ts'],
		// e2e тесты делят одну БД и Redis — запускаем файлы последовательно
		fileParallelism: false,
	},
})
