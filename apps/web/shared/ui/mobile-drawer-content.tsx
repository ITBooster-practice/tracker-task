'use client'

import { useLayoutEffect, useRef, type ComponentProps, type ReactNode } from 'react'

import { cn, DrawerContent } from '@repo/ui'

import styles from './mobile-drawer-content.module.css'

function DrawerViewport({ children }: { children: ReactNode }) {
	const viewportRef = useRef<HTMLDivElement>(null)

	useLayoutEffect(() => {
		const viewport = viewportRef.current
		const header = viewport?.querySelector<HTMLElement>('[data-slot="drawer-header"]')
		if (!viewport || !header) return
		const actions = viewport.querySelector<HTMLElement>(
			'footer, [data-slot="drawer-footer"]',
		)

		// Vaul сдвигает панель над клавиатурой, но после поворота может вернуть устаревшую высоту.
		const screen = window.visualViewport
		const syncHeight = () => {
			const height = screen && screen.scale === 1 ? `${screen.height}px` : '100dvh'
			viewport.parentElement?.style.setProperty('--drawer-height', height)
		}

		const measure = () => {
			const height = viewport.clientHeight
			const actionsHeight = actions?.offsetHeight ?? 0
			const rem = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16
			const compact = height - header.offsetHeight - actionsHeight < 16 * rem
			// Длинное подтверждение должно прокручиваться вместе с формой.
			const pinned = compact && actionsHeight > 0 && actionsHeight <= height / 2
			viewport.toggleAttribute('data-compact', compact)
			viewport.toggleAttribute('data-pinned', pinned)
			viewport.toggleAttribute('data-vaul-no-drag', compact)
			viewport.style.scrollPaddingBottom = pinned ? `${actionsHeight}px` : ''

			const focused = document.activeElement
			if (compact && !pinned && actions?.contains(focused)) {
				viewport.scrollTop = viewport.scrollHeight
			} else if (focused?.matches('input, textarea') && viewport.contains(focused)) {
				focused.scrollIntoView?.({ block: 'nearest' })
			}
		}

		syncHeight()
		screen?.addEventListener('resize', syncHeight)
		measure()
		const observer = new ResizeObserver(measure)
		observer.observe(viewport)
		observer.observe(header)
		if (actions) observer.observe(actions)
		return () => {
			screen?.removeEventListener('resize', syncHeight)
			observer.disconnect()
		}
	}, [])

	return (
		<div ref={viewportRef} data-slot='drawer-viewport' className={styles.viewport}>
			{children}
		</div>
	)
}

export function MobileDrawerContent({
	children,
	className,
	viewportKey,
	...props
}: ComponentProps<typeof DrawerContent> & { viewportKey?: string }) {
	return (
		<DrawerContent
			{...props}
			className={cn(
				className,
				'flex min-h-0 flex-col overflow-clip bg-popover',
				styles.drawer,
			)}
		>
			<DrawerViewport key={viewportKey}>{children}</DrawerViewport>
		</DrawerContent>
	)
}
