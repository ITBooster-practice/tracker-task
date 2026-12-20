import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'

import {
	Drawer,
	DrawerDescription,
	DrawerFooter,
	DrawerHeader,
	DrawerTitle,
} from '@repo/ui'

import { MobileDrawerContent } from '@/shared/ui/mobile-drawer-content'

afterEach(() => {
	cleanup()
	vi.unstubAllGlobals()
})

function renderDrawer() {
	const observers = new Map<Element, () => void>()
	vi.stubGlobal(
		'ResizeObserver',
		class {
			constructor(private notify: () => void) {}
			observe = (element: Element) => observers.set(element, this.notify)
			disconnect = () => {
				for (const [element, notify] of observers)
					if (notify === this.notify) observers.delete(element)
			}
		},
	)
	const { unmount } = render(
		<Drawer open>
			<MobileDrawerContent>
				<DrawerHeader>
					<DrawerTitle>Задача</DrawerTitle>
					<DrawerDescription>Описание</DrawerDescription>
				</DrawerHeader>
				<div data-drawer-body>Свойства</div>
				<DrawerFooter>
					<button type='button'>Отмена</button>
				</DrawerFooter>
			</MobileDrawerContent>
		</Drawer>,
	)
	const header = screen.getByText('Задача').parentElement!
	const viewport = header.parentElement!
	const cancel = screen.getByRole('button', { name: 'Отмена' })
	const footer = cancel.parentElement!
	function resize(element: HTMLElement, height: number) {
		Object.defineProperty(
			element,
			element === viewport ? 'clientHeight' : 'offsetHeight',
			{
				configurable: true,
				value: height,
			},
		)
		observers.get(element)!()
	}
	resize(viewport, 440)
	resize(header, 104)
	resize(footer, 80)
	return { header, viewport, footer, cancel, resize, observers, unmount }
}

it('включает общую прокрутку при остатке меньше 16rem и возвращает прокрутку содержимого при увеличении высоты', () => {
	const { header, viewport, resize, observers, unmount } = renderDrawer()
	expect(viewport.hasAttribute('data-compact')).toBe(false)
	resize(header, 105)
	expect(viewport.hasAttribute('data-compact')).toBe(true)
	expect(viewport.hasAttribute('data-pinned')).toBe(true)
	expect(viewport.style.scrollPaddingBottom).toBe('80px')
	resize(viewport, 441)
	expect(viewport.hasAttribute('data-compact')).toBe(false)
	expect(viewport.hasAttribute('data-pinned')).toBe(false)
	expect(viewport.style.scrollPaddingBottom).toBe('')
	unmount()
	expect(observers.has(header)).toBe(false)
})

it('прокручивает к раскрытому подтверждению, если оно занимает больше половины панели', () => {
	const { viewport, footer, cancel, resize } = renderDrawer()
	Object.defineProperty(viewport, 'scrollHeight', { value: 580 })
	cancel.focus()
	resize(footer, 220)
	expect(viewport.hasAttribute('data-pinned')).toBe(true)
	resize(footer, 221)
	expect(viewport.hasAttribute('data-pinned')).toBe(false)
	expect(viewport.scrollTop).toBe(580)
	expect(document.activeElement).toBe(cancel)
})

it('обновляет высоту открытой панели после поворота и возврата в портретный режим', () => {
	const visible = Object.assign(new EventTarget(), { height: 844, scale: 1 })
	vi.stubGlobal('visualViewport', visible)
	const { viewport, unmount } = renderDrawer()
	const height = () => viewport.parentElement?.style.getPropertyValue('--drawer-height')
	expect(height()).toBe('844px')
	visible.height = 375
	visible.dispatchEvent(new Event('resize'))
	expect(height()).toBe('375px')
	visible.height = 844
	visible.dispatchEvent(new Event('resize'))
	expect(height()).toBe('844px')
	unmount()
})
