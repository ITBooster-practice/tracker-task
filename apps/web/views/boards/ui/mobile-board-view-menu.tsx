'use client'

import { useRef, useState } from 'react'

import {
	Button,
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuLabel,
	DropdownMenuRadioGroup,
	DropdownMenuRadioItem,
	DropdownMenuSeparator,
	DropdownMenuTrigger,
} from '@repo/ui'
import {
	ArrowUpDown,
	Check,
	ChevronRight,
	List,
	Settings2,
	Users,
	X,
} from '@repo/ui/icons'

import type { BoardGrouping } from '../model/board-swimlanes'

interface MobileBoardViewMenuProps {
	grouping: BoardGrouping
	onGroupingChange: (mode: BoardGrouping) => void
	canManage: boolean
	onConfigureBoard: () => void
	disabled?: boolean
}

export function MobileBoardViewMenu({
	grouping,
	onGroupingChange,
	canManage,
	onConfigureBoard,
	disabled,
}: MobileBoardViewMenuProps) {
	const [open, setOpen] = useState(false)
	const triggerRef = useRef<HTMLButtonElement>(null)
	const nextAction = useRef<{ run: () => void; opensDialog: boolean } | null>(null)
	const choose = (run: () => void, opensDialog = false) => {
		nextAction.current = { run, opensDialog }
		setOpen(false)
	}
	return (
		<DropdownMenu open={open} onOpenChange={setOpen}>
			<DropdownMenuTrigger asChild>
				<Button
					ref={triggerRef}
					type='button'
					variant='outline'
					disabled={disabled}
					className='shrink-0 gap-2 rounded-lg px-3 data-[state=open]:border-menu-selection-indicator data-[state=open]:bg-primary/10'
				>
					<Settings2 aria-hidden />
					Вид
				</Button>
			</DropdownMenuTrigger>
			<DropdownMenuContent
				aria-label='Вид доски'
				align='end'
				sideOffset={8}
				collisionPadding={16}
				className='w-[calc(100vw-2rem)] space-y-3 rounded-[var(--radius-control)] p-4'
				onCloseAutoFocus={(event) => {
					const action = nextAction.current
					nextAction.current = null
					if (action) {
						if (action.opensDialog) {
							event.preventDefault()
							triggerRef.current?.focus({ preventScroll: true })
						}
						action.run()
					}
				}}
			>
				<div className='flex min-w-0 items-center justify-between gap-3'>
					<DropdownMenuLabel className='p-0 text-lg leading-6 font-semibold'>
						Вид доски
					</DropdownMenuLabel>
					<Button
						type='button'
						variant='ghost'
						size='icon'
						aria-label='Закрыть настройки вида'
						onClick={() => setOpen(false)}
					>
						<X aria-hidden className='size-6 text-muted-foreground' />
					</Button>
				</div>
				<DropdownMenuLabel className='p-0 text-sm leading-5 font-medium text-muted-foreground'>
					Группировка
				</DropdownMenuLabel>
				<DropdownMenuRadioGroup
					aria-label='Группировка'
					value={grouping}
					className='space-y-1'
				>
					{(
						[
							['none', 'Без группировки', List],
							['priority', 'По приоритету', ArrowUpDown],
							['assignee', 'По исполнителю', Users],
						] as const
					).map(([value, label, Icon]) => (
						<DropdownMenuRadioItem
							key={value}
							value={value}
							className='h-11 gap-2 rounded-lg px-3 py-2 font-normal text-foreground focus:bg-menu-selection focus:text-foreground data-[state=checked]:bg-menu-selection [&>span:first-child]:hidden'
							onSelect={() => choose(() => onGroupingChange(value))}
						>
							<Icon aria-hidden className='size-[18px] text-muted-foreground' />
							<span className='flex-1'>{label}</span>
							{grouping === value && (
								<Check
									aria-hidden
									className='size-[18px] text-menu-selection-indicator'
								/>
							)}
						</DropdownMenuRadioItem>
					))}
				</DropdownMenuRadioGroup>
				{canManage && (
					<>
						<DropdownMenuSeparator className='mx-0 my-0' />
						<DropdownMenuItem
							className='h-11 gap-2 rounded-lg px-3 py-2 font-normal focus:bg-menu-selection focus:text-foreground'
							onSelect={() => choose(onConfigureBoard, true)}
						>
							<Settings2 aria-hidden className='size-[18px]' />
							<span className='flex-1'>Настроить доску</span>
							<ChevronRight aria-hidden className='size-[18px]' />
						</DropdownMenuItem>
					</>
				)}
			</DropdownMenuContent>
		</DropdownMenu>
	)
}
