import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { SidebarUser } from '@/widgets/main-layout/ui/sidebar/sidebar-user'

const logout = vi.hoisted(() => vi.fn())
let tabletOrLarger = true
beforeEach(() => {
	tabletOrLarger = true
	vi.stubGlobal('matchMedia', () => ({
		matches: tabletOrLarger,
		addEventListener() {},
		removeEventListener() {},
	}))
})
vi.mock('@/widgets/main-layout/model/use-account-summary', () => ({
	useAccountSummary: () => ({
		name: 'Дмитрий Колотуша',
		initials: 'ДК',
		roleLabel: 'Администратор команды',
		pending: false,
	}),
}))
vi.mock('@/features/auth', () => ({
	LogoutButton: ({ iconOnly }: { iconOnly: boolean }) => (
		<button aria-label='Выйти' onClick={logout}>
			{!iconOnly && 'Выйти'}
		</button>
	),
}))

afterEach(() => {
	cleanup()
	vi.clearAllMocks()
	vi.unstubAllGlobals()
})

describe('SidebarUser', () => {
	it('в открытом мобильном меню показывает профиль рядом с выходом', () => {
		tabletOrLarger = false
		render(<SidebarUser isOpen />)
		expect(
			screen.getAllByRole('link', { name: 'Личный кабинет: Дмитрий Колотуша' }).length,
		).toBeGreaterThan(0)
		fireEvent.click(screen.getByRole('button', { name: 'Выйти' }))
		expect(logout).toHaveBeenCalledOnce()
	})
	it.each([true, false])('сохраняет выход из аккаунта (expanded: %s)', (isOpen) => {
		render(<SidebarUser isOpen={isOpen} />)
		const button = screen.getByRole('button', { name: 'Выйти' })
		button.focus()
		expect(document.activeElement).toBe(button)
		fireEvent.click(button)
		expect(logout).toHaveBeenCalledOnce()
	})
})
