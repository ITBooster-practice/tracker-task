'use client'

import { useRef, useState } from 'react'

import {
	Button,
	ChoiceGroup,
	ChoiceGroupItem,
	Drawer,
	DrawerClose,
	DrawerContent,
	DrawerDescription,
	DrawerHeader,
	DrawerTitle,
	DrawerTrigger,
} from '@repo/ui'
import { Plus, Settings2, X } from '@repo/ui/icons'

import type { BoardGrouping } from '../model/board-swimlanes'

interface MobileBoardViewMenuProps {
	grouping: BoardGrouping
	onGroupingChange: (mode: BoardGrouping) => void
	canManage: boolean
	onConfigureBoard: () => void
	onAddColumn: () => void
	disabled?: boolean
}

export function MobileBoardViewMenu({
	grouping,
	onGroupingChange,
	canManage,
	onConfigureBoard,
	onAddColumn,
	disabled,
}: MobileBoardViewMenuProps) {
	const [open, setOpen] = useState(false)
	const nextAction = useRef<{ run: () => void; opensDialog: boolean } | null>(null)
	const choose = (run: () => void, opensDialog = false) => {
		nextAction.current = { run, opensDialog }
		setOpen(false)
	}
	return (
		<Drawer open={open} onOpenChange={setOpen}>
			<DrawerTrigger asChild>
				<Button
					type='button'
					variant='outline'
					disabled={disabled}
					className='shrink-0 gap-2 px-3'
				>
					<Settings2 aria-hidden />
					Вид
				</Button>
			</DrawerTrigger>
			<DrawerContent
				className='min-h-0 bg-popover data-[vaul-drawer-direction=bottom]:max-h-[calc(100dvh-72px)] [&>div:first-child]:mt-2 [&>div:first-child]:w-9'
				onCloseAutoFocus={(event) => {
					const action = nextAction.current
					nextAction.current = null
					if (action) {
						if (action.opensDialog) event.preventDefault()
						action.run()
					}
				}}
			>
				<DrawerHeader className='shrink-0 border-b border-border p-4 text-left'>
					<div className='flex min-w-0 items-center gap-3'>
						<DrawerTitle className='flex-1 text-[22px] leading-7 font-semibold'>
							Вид доски
						</DrawerTitle>
						<DrawerClose asChild>
							<Button
								type='button'
								variant='ghost'
								size='icon'
								aria-label='Закрыть настройки вида'
							>
								<X aria-hidden />
							</Button>
						</DrawerClose>
					</div>
					<DrawerDescription className='text-sm leading-5'>
						Группировка задач выбранной колонки и настройки доски.
					</DrawerDescription>
				</DrawerHeader>
				<div className='min-h-0 space-y-5 overflow-y-auto p-4 pb-[max(20px,env(safe-area-inset-bottom))]'>
					<div className='space-y-2'>
						<p className='text-base leading-6 font-semibold'>Группировка</p>
						<ChoiceGroup
							aria-label='Группировка'
							value={grouping}
							onValueChange={(value) =>
								choose(() => onGroupingChange(value as BoardGrouping))
							}
							className='flex-col'
						>
							{[
								['none', 'Без группировки'],
								['priority', 'По приоритету'],
								['assignee', 'По исполнителю'],
							].map(([value, label]) => (
								<ChoiceGroupItem key={value} value={value!} reserveIndicatorSpace={false}>
									{label}
								</ChoiceGroupItem>
							))}
						</ChoiceGroup>
					</div>
					{canManage && (
						<div className='flex flex-col gap-2 border-t border-border pt-4'>
							<Button
								type='button'
								variant='outline'
								className='justify-start'
								onClick={() => choose(onConfigureBoard, true)}
							>
								<Settings2 aria-hidden />
								Настроить доску
							</Button>
							<Button
								type='button'
								variant='outline'
								className='justify-start'
								onClick={() => choose(onAddColumn, true)}
							>
								<Plus aria-hidden />
								Добавить колонку
							</Button>
						</div>
					)}
				</div>
			</DrawerContent>
		</Drawer>
	)
}
