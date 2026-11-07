import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { ProfileLink } from '@/widgets/main-layout/ui/header/profile-link'

const account = vi.hoisted(() => ({
	name: 'Тест Юзер',
	initials: 'ТЮ',
	roleLabel: 'Администратор команды',
	pending: false,
}))
vi.mock('@/widgets/main-layout/model/use-account-summary', () => ({
	useAccountSummary: () => account,
}))

let nameTruncated = false
let roleTruncated = false
let notifyResize: (() => void) | undefined

beforeEach(() => {
	account.name = 'Тест Юзер'
	nameTruncated = false
	roleTruncated = false
	notifyResize = undefined
	vi.useFakeTimers()
	vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(100)
	vi.spyOn(HTMLElement.prototype, 'scrollWidth', 'get').mockImplementation(function (
		this: HTMLElement,
	) {
		const clipped =
			this.classList.contains('truncate') &&
			((this.textContent === account.name && nameTruncated) ||
				(this.textContent === account.roleLabel && roleTruncated))
		return clipped ? 200 : 100
	})
	vi.stubGlobal(
		'ResizeObserver',
		class {
			constructor(callback: ResizeObserverCallback) {
				this.notify = () => callback([], this as unknown as ResizeObserver)
			}
			notify: () => void
			observe(target: Element) {
				if (target.classList.contains('truncate')) notifyResize = this.notify
			}
			unobserve() {}
			disconnect() {
				if (notifyResize === this.notify) notifyResize = undefined
			}
		},
	)
})
afterEach(() => {
	cleanup()
	vi.useRealTimers()
	vi.restoreAllMocks()
	vi.unstubAllGlobals()
})

describe('ProfileLink', () => {
	it('открывает профиль из блока имени и роли текущего аккаунта', () => {
		render(<ProfileLink />)
		const link = screen.getByRole('link', { name: 'Личный кабинет: Тест Юзер' })
		expect(link.getAttribute('href')).toBe('/profile')
		expect(link.textContent).toContain('Тест Юзер')
		expect(link.textContent).toContain('Администратор команды')
		expect(screen.getByText('ТЮ')).toBeDefined()
		link.focus()
		expect(document.activeElement).toBe(link)
	})

	it('оставляет полностью видимые строки без подсказки при наведении и фокусе', () => {
		render(<ProfileLink />)
		const link = screen.getByRole('link')
		fireEvent.pointerMove(link, { pointerType: 'mouse' })
		act(() => vi.advanceTimersByTime(1000))
		expect(screen.queryByRole('tooltip')).toBeNull()
		fireEvent.focus(link)
		expect(screen.queryByRole('tooltip')).toBeNull()
	})

	it.each([
		[true, false, 'Тест Юзер'],
		[false, true, 'Администратор команды'],
		[true, true, 'Тест ЮзерАдминистратор команды'],
	] as const)(
		'показывает только обрезанные строки через 500 мс (имя: %s, роль: %s)',
		(name, role, text) => {
			nameTruncated = name
			roleTruncated = role
			render(<ProfileLink />)
			fireEvent.pointerMove(screen.getByRole('link'), { pointerType: 'mouse' })
			act(() => vi.advanceTimersByTime(499))
			expect(screen.queryByRole('tooltip')).toBeNull()
			act(() => vi.advanceTimersByTime(1))
			expect(screen.getByRole('tooltip').textContent).toBe(text)
		},
	)

	it('сразу раскрывает обрезанное имя при фокусе с клавиатуры', () => {
		nameTruncated = true
		render(<ProfileLink />)
		fireEvent.focus(screen.getByRole('link'))
		expect(screen.getByRole('tooltip').textContent).toBe(account.name)
	})

	it('закрывает подсказку после расширения и не открывает её сам при новом сужении', () => {
		nameTruncated = true
		render(<ProfileLink />)
		fireEvent.focus(screen.getByRole('link'))
		expect(screen.getByRole('tooltip')).toBeDefined()
		nameTruncated = false
		act(() => notifyResize?.())
		expect(screen.queryByRole('tooltip')).toBeNull()
		nameTruncated = true
		act(() => notifyResize?.())
		expect(screen.queryByRole('tooltip')).toBeNull()
	})

	it('повторно измеряет текст после изменения данных аккаунта', () => {
		nameTruncated = true
		const { rerender } = render(<ProfileLink />)
		fireEvent.focus(screen.getByRole('link'))
		expect(screen.getByRole('tooltip')).toBeDefined()
		account.name = 'Новое имя'
		nameTruncated = false
		rerender(<ProfileLink />)
		expect(screen.queryByRole('tooltip')).toBeNull()
		expect(screen.getByRole('link').textContent).toContain('Новое имя')
	})
})
