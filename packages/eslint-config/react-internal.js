import pluginReact from 'eslint-plugin-react'
import pluginReactHooks from 'eslint-plugin-react-hooks'
import globals from 'globals'

import { config as baseConfig } from './base.js'

/**
 * Пользовательская конфигурация ESLint для библиотек, использующих React.
 *
 * @type {import("eslint").Linter.Config[]} */
export const config = [
	...baseConfig,
	pluginReact.configs.flat.recommended,
	{
		languageOptions: {
			...pluginReact.configs.flat.recommended.languageOptions,
			globals: {
				...globals.serviceworker,
				...globals.browser,
			},
		},
	},
	{
		plugins: {
			'react-hooks': pluginReactHooks,
		},
		settings: { react: { version: 'detect' } },
		rules: {
			// Сохраняем правила Hooks проекта; рекомендации React Compiler подключаются отдельно.
			'react-hooks/rules-of-hooks': 'error',
			'react-hooks/exhaustive-deps': 'warn',
			// React scope больше не требуется с новым JSX трансформом.
			'react/react-in-jsx-scope': 'off',
		},
	},
]
