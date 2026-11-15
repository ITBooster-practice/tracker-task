import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { MobileSidebarTrigger } from '@/widgets/main-layout/ui/header/mobile-sidebar-trigger'

vi.mock('@repo/ui/icons', () => ({
	SidebarOpen: () => <span data-testid='sidebar-open-icon' />,
	PanelRightOpen: () => <span />,
	X: () => <span />,
}))

vi.mock('@/features/theme', () => ({
	ThemeToggle: () => <button>Переключить тему</button>,
}))

vi.mock('@/widgets/main-layout/ui/sidebar', () => ({
	Sidebar: ({ headerActions }: { headerActions?: React.ReactNode }) => (
		<nav data-testid='sidebar'>{headerActions}</nav>
	),
}))

describe('MobileSidebarTrigger', () => {
	beforeEach(() => {
		vi.stubGlobal('matchMedia', () => ({
			matches: true,
			addEventListener() {},
			removeEventListener() {},
		}))
	})
	afterEach(() => {
		cleanup()
		vi.restoreAllMocks()
		vi.unstubAllGlobals()
	})

	it('рендерит кнопку с aria-label', () => {
		render(<MobileSidebarTrigger />)

		expect(screen.getByRole('button', { name: 'Открыть sidebar' })).toBeDefined()
	})

	it('начальное состояние — aria-expanded=false', () => {
		render(<MobileSidebarTrigger />)

		const button = screen.getByRole('button', { name: 'Открыть sidebar' })
		expect(button.getAttribute('aria-expanded')).toBe('false')
	})

	it('клик по триггеру открывает sheet — aria-expanded=true', () => {
		render(<MobileSidebarTrigger />)

		const button = screen.getByRole('button', { name: 'Открыть sidebar' })
		fireEvent.click(button)

		expect(button.getAttribute('aria-expanded')).toBe('true')
	})

	it('связывает меню с доступным описанием без предупреждений', async () => {
		const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined)
		render(<MobileSidebarTrigger />)

		fireEvent.click(screen.getByRole('button', { name: 'Открыть sidebar' }))

		const dialog = await screen.findByRole('dialog', { name: 'Навигация' })
		expect(warn).not.toHaveBeenCalled()
		const descriptionId = dialog.getAttribute('aria-describedby')
		expect(descriptionId).toBeTruthy()
		expect(document.getElementById(descriptionId!)?.textContent).toBe(
			'Выбор команды, проекта и переход между разделами приложения.',
		)
	})
	it('на мобильном показывает тему и закрывает меню отдельной кнопкой', async () => {
		vi.stubGlobal('matchMedia', () => ({
			matches: false,
			addEventListener() {},
			removeEventListener() {},
		}))
		render(<MobileSidebarTrigger />)
		fireEvent.click(screen.getByRole('button', { name: 'Открыть sidebar' }))
		expect(await screen.findByRole('button', { name: 'Переключить тему' })).toBeDefined()
		fireEvent.click(screen.getByRole('button', { name: 'Закрыть навигацию' }))
		expect(
			screen
				.getByRole('button', { name: 'Открыть sidebar' })
				.getAttribute('aria-expanded'),
		).toBe('false')
	})
})
