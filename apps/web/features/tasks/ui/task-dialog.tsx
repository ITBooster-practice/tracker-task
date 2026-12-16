'use client'

import { useRef, useState, useSyncExternalStore, type ReactNode } from 'react'

import {
	Button,
	cn,
	Dialog,
	DialogContent,
	DialogDescription,
	DialogHeader,
	DialogTitle,
	Drawer,
	DrawerContent,
	DrawerDescription,
	DrawerHeader,
	DrawerTitle,
	Sheet,
	SheetContent,
	SheetDescription,
	SheetHeader,
	SheetTitle,
	useMediaQuery,
} from '@repo/ui'
import { X } from '@repo/ui/icons'

const subscribe = () => () => undefined
const clientReady = () => true
const serverReady = () => false

interface TaskDialogProps {
	title: string
	description: string
	children: ReactNode
	headerMeta?: ReactNode
	footer?: ReactNode
	variant?: 'form' | 'edit' | 'details'
	pending?: boolean
	open?: boolean
	onClose: () => void
	onClosed?: () => void
	headerClose?: { label: string; onClick: () => void }
	returnFocus?: HTMLElement | null
	mobileDrawer?: boolean
}

export function TaskDialog({
	title,
	description,
	children,
	headerMeta,
	footer,
	variant = 'details',
	pending = false,
	open = true,
	onClose,
	onClosed,
	headerClose,
	returnFocus,
	mobileDrawer = false,
}: TaskDialogProps) {
	const desktop = useMediaQuery('(min-width: 1280px)')
	const ready = useSyncExternalStore(subscribe, clientReady, serverReady)
	const titleRef = useRef<HTMLHeadingElement>(null)
	const contentRef = useRef<HTMLDivElement>(null)
	const [opener] = useState(() =>
		typeof document !== 'undefined' && document.activeElement instanceof HTMLElement
			? document.activeElement
			: null,
	)
	if (!ready) return null
	const mobile = mobileDrawer && !desktop
	const form = variant !== 'details'
	const mobileForm = mobile && form
	const mobileEdit = mobile && variant === 'edit'
	const mobileDetails = mobile && !form
	const focusTitle = mobileEdit || mobileDetails
	// У Drawer и вложенных контролов разные стеки слоёв. Сначала закрываем верхний слой.
	const preventDrawerDismiss = (event: Event) => {
		if (
			contentRef.current?.querySelector(
				'[data-slot=calendar-overlay], [data-slot=select-content], [data-slot=select-trigger][aria-expanded=true]',
			)
		)
			event.preventDefault()
	}
	const Root = desktop ? Dialog : mobile ? Drawer : Sheet
	const Content = desktop ? DialogContent : mobile ? DrawerContent : SheetContent
	const Header = desktop ? DialogHeader : mobile ? DrawerHeader : SheetHeader
	const Title = desktop ? DialogTitle : mobile ? DrawerTitle : SheetTitle
	const Description = desktop
		? DialogDescription
		: mobile
			? DrawerDescription
			: SheetDescription
	return (
		<Root
			open={open}
			{...(mobile ? { dismissible: !pending, autoFocus: focusTitle } : {})}
			onOpenChange={(open) => {
				if (!open && !pending) onClose()
			}}
		>
			<Content
				ref={mobile ? contentRef : undefined}
				{...(!desktop && !mobile ? { side: 'right' as const } : {})}
				{...(!mobile ? { showCloseButton: form } : {})}
				className={cn(
					'grid grid-cols-1 gap-0 overflow-hidden bg-popover p-0',
					mobileForm
						? 'grid-rows-[auto_auto_minmax(0,1fr)]'
						: mobile
							? 'grid-rows-[auto_auto_minmax(0,1fr)_auto]'
							: form
								? 'grid-rows-[auto_minmax(0,1fr)]'
								: 'grid-rows-[auto_minmax(0,1fr)_auto]',
					desktop
						? 'max-h-[calc(100dvh-2rem)]'
						: mobile
							? 'w-full data-[vaul-drawer-direction=bottom]:mt-0 data-[vaul-drawer-direction=bottom]:max-h-[calc(100dvh-72px)] data-[vaul-drawer-direction=bottom]:rounded-t-2xl [&>div:first-child]:my-2.5 [&>div:first-child]:w-9 [&>div:first-child]:bg-muted-foreground/40'
							: 'h-dvh w-full sm:max-w-[640px]',
					desktop && (form ? 'sm:max-w-[800px]' : 'sm:max-w-[1040px]'),
				)}
				onOpenAutoFocus={
					focusTitle
						? (event) => {
								if (!titleRef.current) return
								event.preventDefault()
								titleRef.current.focus({ preventScroll: true })
							}
						: undefined
				}
				onCloseAutoFocus={(event) => {
					event.preventDefault()
					const target = returnFocus ?? opener
					if (target?.isConnected) target.focus()
					onClosed?.()
				}}
				onPointerDownOutside={mobileForm ? preventDrawerDismiss : undefined}
				onEscapeKeyDown={mobile ? preventDrawerDismiss : undefined}
			>
				<Header
					className={cn(
						'text-left',
						mobile &&
							'group-data-[vaul-drawer-direction=bottom]/drawer-content:text-left',
						form
							? mobileForm
								? 'relative gap-2 px-4 pt-6 pb-5'
								: 'px-6 pt-7 pb-5 sm:px-8'
							: cn(
									'min-w-0 gap-3 border-b border-border',
									mobile ? 'px-4 pt-1 pb-5' : 'px-6 py-6 sm:px-7',
								),
					)}
				>
					{mobileForm && (
						<Button
							type='button'
							variant='ghost'
							size='icon'
							className='absolute top-6 right-4'
							disabled={pending}
							aria-label={
								mobileEdit ? 'Закрыть редактирование задачи' : 'Закрыть создание задачи'
							}
							onClick={onClose}
						>
							<X aria-hidden className='size-5' />
						</Button>
					)}
					{!form && (
						<div className='flex h-11 min-w-0 items-center justify-between gap-3'>
							<div className='flex h-11 min-w-0 items-center gap-2.5'>{headerMeta}</div>
							<Button
								type='button'
								variant='ghost'
								size='icon-lg'
								className='shrink-0'
								disabled={pending}
								aria-label={headerClose?.label ?? 'Закрыть просмотр задачи'}
								onClick={headerClose?.onClick ?? onClose}
							>
								<X aria-hidden className='size-5' />
							</Button>
						</div>
					)}
					<Title
						ref={focusTitle ? titleRef : undefined}
						tabIndex={focusTitle ? -1 : undefined}
						className={cn(
							'break-words',
							form ? 'pr-6 text-2xl leading-8' : 'text-[28px] leading-9',
							mobileForm && 'pr-14 font-semibold',
							focusTitle && 'text-[22px] leading-7 font-semibold outline-none',
						)}
					>
						{title}
					</Title>
					<Description
						className={cn(
							form ? 'text-sm leading-5 font-normal' : 'text-xs leading-4 font-normal',
							mobileForm && 'pr-14',
							focusTitle && 'break-words',
						)}
					>
						{description}
					</Description>
				</Header>
				{children}
				{footer}
			</Content>
		</Root>
	)
}
