import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { useState } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { ChoiceGroup, ChoiceGroupItem } from '@repo/ui'
import { Bug, CircleDot } from '@repo/ui/icons'

beforeEach(() => {
	vi.stubGlobal(
		'ResizeObserver',
		class {
			observe = vi.fn()
			unobserve = vi.fn()
			disconnect = vi.fn()
		},
	)
})
afterEach(() => {
	cleanup()
	vi.unstubAllGlobals()
})

function Example({
	disabled = false,
	initialValue = 'task',
	reserveIndicatorSpace = true,
	onChange = vi.fn(),
	onSubmit = vi.fn(),
}: {
	disabled?: boolean
	initialValue?: string
	reserveIndicatorSpace?: boolean
	onChange?: (value: string) => void
	onSubmit?: () => void
}) {
	const [value, setValue] = useState(initialValue)
	return (
		<form onSubmit={onSubmit}>
			<ChoiceGroup
				aria-label='Тип задачи'
				name='type'
				value={value}
				disabled={disabled}
				onValueChange={(next) => {
					setValue(next)
					onChange(next)
				}}
			>
				<ChoiceGroupItem
					value='task'
					icon={<CircleDot />}
					reserveIndicatorSpace={reserveIndicatorSpace}
				>
					Задача
				</ChoiceGroupItem>
				<ChoiceGroupItem
					value='bug'
					tone='danger'
					icon={<Bug />}
					reserveIndicatorSpace={reserveIndicatorSpace}
				>
					Баг
				</ChoiceGroupItem>
			</ChoiceGroup>
		</form>
	)
}

describe('ChoiceGroup', () => {
	it('mounts the check only for the selected option when space is not reserved', () => {
		const onChange = vi.fn()
		render(<Example initialValue='' reserveIndicatorSpace={false} onChange={onChange} />)
		const task = screen.getByRole('radio', { name: 'Задача', checked: false })
		const bug = screen.getByRole('radio', { name: 'Баг', checked: false })
		const indicator = '[data-slot="choice-group-indicator"]'
		expect(task.querySelector(indicator)).toBeNull()
		expect(bug.querySelector(indicator)).toBeNull()
		fireEvent.click(bug)
		expect(task.querySelector(indicator)).toBeNull()
		expect(bug.querySelector(indicator)).not.toBeNull()
		expect(screen.getByRole('radio', { name: 'Баг', checked: true })).toBe(bug)
		fireEvent.click(task)
		expect(task.querySelector(indicator)).not.toBeNull()
		expect(bug.querySelector(indicator)).toBeNull()
		expect(onChange.mock.calls).toEqual([['bug'], ['task']])
	})

	it('keeps reserved indicators mounted by default', () => {
		render(<Example />)
		for (const radio of screen.getAllByRole('radio')) {
			expect(radio.querySelector('[data-slot="choice-group-indicator"]')).not.toBeNull()
		}
	})

	it('selects one visible option with one click without submitting the form', () => {
		const onChange = vi.fn(),
			onSubmit = vi.fn()
		render(<Example onChange={onChange} onSubmit={onSubmit} />)
		fireEvent.click(screen.getByRole('radio', { name: 'Баг' }))
		expect(screen.getByRole('radio', { name: 'Баг', checked: true })).toBeDefined()
		expect(screen.getByRole('radio', { name: 'Задача', checked: false })).toBeDefined()
		expect(onChange).toHaveBeenCalledExactlyOnceWith('bug')
		fireEvent.click(screen.getByRole('radio', { name: 'Баг' }))
		expect(onChange).toHaveBeenCalledOnce()
		expect(onSubmit).not.toHaveBeenCalled()
	})
	it.each([true, false])(
		'moves focus and selection with arrow keys (reserve=%s)',
		async (reserveIndicatorSpace) => {
			render(<Example reserveIndicatorSpace={reserveIndicatorSpace} />)
			const first = screen.getByRole('radio', { name: 'Задача' })
			act(() => first.focus())
			fireEvent.keyDown(first, { key: 'ArrowRight' })
			await waitFor(() =>
				expect(document.activeElement).toBe(screen.getByRole('radio', { name: 'Баг' })),
			)
			expect(screen.getByRole('radio', { name: 'Баг', checked: true })).toBeDefined()
			fireEvent.keyDown(document.activeElement!, { key: 'ArrowRight' })
			await waitFor(() => expect(document.activeElement).toBe(first))
			expect(screen.getByRole('radio', { name: 'Задача', checked: true })).toBeDefined()
		},
	)
	it('disables every option while the form is submitting', () => {
		const onChange = vi.fn()
		render(<Example disabled onChange={onChange} />)
		for (const radio of screen.getAllByRole('radio'))
			expect(radio).toHaveProperty('disabled', true)
		fireEvent.click(screen.getByRole('radio', { name: 'Баг' }))
		expect(onChange).not.toHaveBeenCalled()
		expect(screen.getByRole('radio', { name: 'Задача', checked: true })).toBeDefined()
	})
})
