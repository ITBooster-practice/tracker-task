import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { SidebarUser } from '@/widgets/main-layout/ui/sidebar/sidebar-user'

const logout = vi.hoisted(() => vi.fn())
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
})

describe('SidebarUser', () => {
	it.each([true, false])('сохраняет выход из аккаунта (expanded: %s)', (isOpen) => {
		render(<SidebarUser isOpen={isOpen} />)
		const button = screen.getByRole('button', { name: 'Выйти' })
		button.focus()
		expect(document.activeElement).toBe(button)
		fireEvent.click(button)
		expect(logout).toHaveBeenCalledOnce()
	})
})
