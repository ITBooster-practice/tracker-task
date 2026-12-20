import GlobalError from '@/app/error'
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

afterEach(() => {
	cleanup()
	vi.restoreAllMocks()
})

describe('Страница ошибки', () => {
	it('показывает ход загрузки и позволяет повторить запрос после неудачи', async () => {
		vi.spyOn(console, 'error').mockImplementation(() => {})
		let resolve!: () => void
		const request = new Promise<void>((done) => {
			resolve = done
		})
		const retry = vi.fn(() => request)
		render(<GlobalError error={new Error('Сбой загрузки')} retry={retry} />)

		const button = screen.getByRole('button', { name: 'Попробовать снова' })
		fireEvent.click(button)
		expect(screen.getByRole('status').textContent).toContain('Загружаем')
		expect(button.hasAttribute('disabled')).toBe(true)
		fireEvent.click(button)
		expect(retry).toHaveBeenCalledTimes(1)
		expect(screen.getByRole('link', { name: 'На главную' }).getAttribute('href')).toBe(
			'/',
		)

		await act(async () => resolve())
		expect(screen.getByRole('status').textContent).toContain('Снова не удалось')
		expect(button.hasAttribute('disabled')).toBe(false)
	})

	it('сообщает о повторном сбое и не переносит его в следующую загрузку', async () => {
		vi.spyOn(console, 'error').mockImplementation(() => {})
		const retry = vi.fn()
		const { rerender } = render(
			<GlobalError key='first' error={new Error()} retry={retry} />,
		)

		await act(async () => {
			fireEvent.click(screen.getByRole('button', { name: 'Попробовать снова' }))
		})
		rerender(<GlobalError key='second' error={new Error()} retry={retry} />)
		expect(screen.getByRole('status').textContent).toContain('Снова не удалось')

		rerender(<div>Страница загружена</div>)
		rerender(<GlobalError error={new Error()} retry={retry} />)
		expect(screen.getByRole('status').textContent).toContain('Произошла ошибка')
	})
})
