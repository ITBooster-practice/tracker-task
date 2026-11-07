import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { MobileSidebarTrigger } from '@/widgets/main-layout/ui/header/mobile-sidebar-trigger'

vi.mock('@repo/ui/icons', () => ({
	SidebarOpen: () => <span data-testid='sidebar-open-icon' />,
}))

vi.mock('@/widgets/main-layout/ui/sidebar', () => ({
	Sidebar: () => <nav data-testid='sidebar' />,
}))

describe('MobileSidebarTrigger', () => {
	afterEach(() => {
		cleanup()
		vi.restoreAllMocks()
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

	it.each([false, true])(
		'связывает меню с доступным описанием без предупреждений (wideNavigation: %s)',
		async (wideNavigation) => {
			const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined)
			render(<MobileSidebarTrigger wideNavigation={wideNavigation} />)

			fireEvent.click(screen.getByRole('button', { name: 'Открыть sidebar' }))

			const dialog = await screen.findByRole('dialog', { name: 'Навигация' })
			expect(warn).not.toHaveBeenCalled()
			const descriptionId = dialog.getAttribute('aria-describedby')
			expect(descriptionId).toBeTruthy()
			expect(document.getElementById(descriptionId!)?.textContent).toBe(
				'Выбор команды, проекта и переход между разделами приложения.',
			)
		},
	)
})
