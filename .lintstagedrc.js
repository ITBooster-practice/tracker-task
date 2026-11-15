module.exports = {
	// Линт и форматирование TS/TSX файлов в apps и packages
	'{apps,packages}/**/*.{ts,tsx}': (stagedFiles) => {
		// Убираем prisma
		const validFiles = stagedFiles.filter(
			(filePath) => !filePath.includes('/prisma/') && !filePath.includes('\\prisma\\'),
		)

		if (validFiles.length === 0) return []

		// Экранируем пути (важно для Windows)
		const escapedFiles = validFiles.map((file) => `"${file}"`).join(' ')

		return [
			// ESLint сам найдёт eslint.config.mjs в корне
			`eslint --fix ${escapedFiles}`,

			// Форматирование
			`prettier --write ${escapedFiles}`,
		]
	},

	// Отдельная обработка JS/JSX без повторного запуска задач для TypeScript
	// ESLint и Prettier будут применяться только к staged файлам
	'{apps,packages}/*/**/*.{js,jsx}': ['prettier --write', 'eslint --fix'],

	// Единый Markdown: форматирование и исправляемые правила структуры.
	'**/*.md': ['prettier --write --ignore-path .gitignore', 'markdownlint-cli2 --fix'],

	// Форматирование остальных JSON и YML файлов.
	'*.{json,yml}': ['prettier --write'],
}
