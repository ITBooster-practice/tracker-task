'use client'

import { useState } from 'react'

import {
	Button,
	cn,
	Drawer,
	DrawerClose,
	DrawerDescription,
	DrawerHeader,
	DrawerTitle,
	DrawerTrigger,
} from '@repo/ui'
import {
	Check,
	CircleCheck,
	CirclePlay,
	Columns3,
	Ellipsis,
	Eye,
	Inbox,
	ListTodo,
	Plus,
	X,
} from '@repo/ui/icons'

import { MobileDrawerContent } from '@/shared/ui/mobile-drawer-content'

import { formatBoardTaskCount } from '../model/task-count'
import type { BoardColumn, PendingBoardTask } from '../model/types'

interface MobileBoardNavigationProps {
	columns: BoardColumn[]
	pendingTasks: PendingBoardTask[]
	selectedColumnId: string | undefined
	onSelect: (id: string) => void
	onCreateTask?: () => void
	onAddColumn?: () => void
	disabled?: boolean
}

const columnIcons = {
	BACKLOG: Inbox,
	TODO: ListTodo,
	IN_PROGRESS: CirclePlay,
	IN_REVIEW: Eye,
	DONE: CircleCheck,
}

function shortColumnTitle(column: BoardColumn) {
	if (column.key === 'TODO' && column.title === 'К выполнению') return 'К работе'
	if (column.key === 'IN_REVIEW' && column.title === 'На проверке') return 'Проверка'
	return column.title
}

export function MobileBoardNavigation({
	columns,
	pendingTasks,
	selectedColumnId,
	onSelect,
	onCreateTask,
	onAddColumn,
	disabled,
}: MobileBoardNavigationProps) {
	const [moreOpen, setMoreOpen] = useState(false)
	const visibleColumns = columns.slice(0, 4)
	const otherColumns = columns.slice(4)
	const extraSelected = otherColumns.some((column) => column.id === selectedColumnId)
	const taskCount = (column: BoardColumn) =>
		column.tasks.length +
		pendingTasks.filter((task) => task.boardColumnId === column.id).length
	return (
		<div className='shrink-0 bg-background'>
			{(onCreateTask || onAddColumn) && (
				<div className='flex gap-2 px-4 pt-2.5 pb-3'>
					{onCreateTask && (
						<Button
							type='button'
							onClick={onCreateTask}
							disabled={disabled || !selectedColumnId}
							className='min-w-0 flex-1'
						>
							<Plus aria-hidden />
							Задача
						</Button>
					)}
					{onAddColumn && (
						<Button
							type='button'
							variant='outline'
							onClick={onAddColumn}
							disabled={disabled}
							aria-label='Добавить колонку'
							className='min-w-0 flex-1'
						>
							<Plus aria-hidden />
							Колонка
						</Button>
					)}
				</div>
			)}
			<nav
				aria-label='Колонки доски'
				className='border-t border-border px-3 pt-2 pb-[max(16px,env(safe-area-inset-bottom))]'
			>
				<div className='flex h-16 min-w-0 gap-1 rounded-[10px] bg-background p-1'>
					{visibleColumns.map((column) => {
						const selected = column.id === selectedColumnId
						const Icon = columnIcons[column.key as keyof typeof columnIcons] ?? Columns3
						const count = taskCount(column)
						return (
							<Button
								key={column.id}
								type='button'
								variant='ghost'
								aria-pressed={selected}
								aria-label={`${column.title}: ${formatBoardTaskCount(count)}`}
								title={column.title}
								disabled={disabled}
								onClick={() => onSelect(column.id)}
								className={cn(
									'h-full min-w-0 flex-1 flex-col gap-1 rounded-[var(--radius-control)] px-1 py-1.5 text-muted-foreground focus-visible:ring-inset',
									selected &&
										'bg-primary/10 text-primary hover:bg-primary/15 hover:text-primary',
								)}
							>
								<span className='flex h-5 min-w-0 items-center justify-center gap-1'>
									<Icon aria-hidden className='size-5 shrink-0' />
									<span
										aria-hidden
										className={cn(
											'inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-muted px-1 text-xs font-normal leading-4 text-muted-foreground',
											selected && 'bg-primary text-primary-foreground',
										)}
									>
										{count}
									</span>
								</span>
								<span className='w-full truncate text-center text-xs font-normal leading-4'>
									{shortColumnTitle(column)}
								</span>
							</Button>
						)
					})}
					{otherColumns.length > 0 && (
						<Drawer open={moreOpen} onOpenChange={setMoreOpen}>
							<DrawerTrigger asChild>
								<Button
									type='button'
									variant='ghost'
									disabled={disabled}
									aria-label='Ещё колонки'
									aria-pressed={extraSelected}
									className={cn(
										'h-full min-w-0 flex-1 flex-col gap-1 rounded-[var(--radius-control)] px-1 py-1.5 text-muted-foreground focus-visible:ring-inset',
										extraSelected &&
											'bg-primary/10 text-primary hover:bg-primary/15 hover:text-primary',
									)}
								>
									<Ellipsis aria-hidden className='size-5' />
									<span className='text-xs font-normal leading-4'>Ещё</span>
								</Button>
							</DrawerTrigger>
							<MobileDrawerContent className='[&>div:first-child]:mt-2 [&>div:first-child]:w-9'>
								<DrawerHeader className='shrink-0 border-b border-border p-4 text-left'>
									<div className='flex min-w-0 items-center gap-3'>
										<DrawerTitle className='flex-1 text-[22px] font-semibold leading-7'>
											Остальные колонки
										</DrawerTitle>
										<DrawerClose asChild>
											<Button
												type='button'
												variant='ghost'
												size='icon'
												aria-label='Закрыть список колонок'
											>
												<X aria-hidden />
											</Button>
										</DrawerClose>
									</div>
									<DrawerDescription className='text-sm leading-5'>
										Выберите колонку, чтобы показать её задачи.
									</DrawerDescription>
								</DrawerHeader>
								<div
									data-drawer-body
									className='min-h-0 space-y-2 overflow-y-auto p-4 pb-[max(20px,env(safe-area-inset-bottom))]'
								>
									{otherColumns.map((column) => {
										const selected = column.id === selectedColumnId
										const Icon =
											columnIcons[column.key as keyof typeof columnIcons] ?? Columns3
										return (
											<Button
												key={column.id}
												type='button'
												variant='outline'
												aria-pressed={selected}
												onClick={() => {
													onSelect(column.id)
													setMoreOpen(false)
												}}
												className={cn(
													'w-full justify-start gap-2 text-left',
													selected &&
														'border-primary bg-primary/10 text-primary dark:border-primary dark:bg-primary/10',
												)}
											>
												<Icon aria-hidden className='size-5 shrink-0' />
												<span className='min-w-0 flex-1 truncate'>{column.title}</span>
												<span className='shrink-0 text-xs font-normal leading-4'>
													{formatBoardTaskCount(taskCount(column))}
												</span>
												{selected && <Check aria-hidden className='size-4 shrink-0' />}
											</Button>
										)
									})}
								</div>
							</MobileDrawerContent>
						</Drawer>
					)}
				</div>
			</nav>
		</div>
	)
}
