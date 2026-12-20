'use client'

import { useId, useRef, useState, type ReactNode } from 'react'

import {
	Button,
	cn,
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuLabel,
	DropdownMenuTrigger,
} from '@repo/ui'
import { Ellipsis, Settings2, X } from '@repo/ui/icons'

import { taskInLane, type BoardGrouping, type BoardLane } from '../model/board-swimlanes'
import { formatBoardTaskCount } from '../model/task-count'
import type { BoardColumn, BoardTask, PendingBoardTask } from '../model/types'
import { BoardCard, PendingBoardCard } from './board-card'
import { BoardLaneSection } from './board-lane-section'

interface MobileBoardColumnProps {
	column: BoardColumn
	pendingTasks: PendingBoardTask[]
	grouping: BoardGrouping
	lanes: BoardLane[]
	onOpenTask: (id: string) => void
	onCreateTask?: () => void
	onConfigure?: () => void
	totalTasks?: number
	onClearFilters?: () => void
	hasFilters?: boolean
	emptyState?: ReactNode
	disabled?: boolean
}

export function MobileBoardColumn({
	column,
	pendingTasks,
	grouping,
	lanes,
	onOpenTask,
	onCreateTask,
	onConfigure,
	totalTasks = column.tasks.length,
	onClearFilters,
	hasFilters,
	emptyState,
	disabled = false,
}: MobileBoardColumnProps) {
	const id = useId()
	const [collapsed, setCollapsed] = useState<Set<string>>(() => new Set())
	const [menuOpen, setMenuOpen] = useState(false)
	const openingEditor = useRef(false)
	const pending = pendingTasks.filter((task) => task.boardColumnId === column.id)
	const count = column.tasks.length + pending.length
	const totalCount = totalTasks + pending.length
	const context = `${column.title} · ${count === totalCount ? formatBoardTaskCount(count) : `${count} из ${formatBoardTaskCount(totalCount, 'genitive')}`}`
	const cards = (tasks: BoardTask[], pendingCards: PendingBoardTask[]) => (
		<>
			{tasks.map((task) => (
				<BoardCard
					key={task.id}
					task={task}
					boardColumnId={column.id}
					onOpenTask={(taskId) => {
						if (!disabled) onOpenTask(taskId)
					}}
					disabled
				/>
			))}
			{pendingCards.map((task) => (
				<PendingBoardCard key={task.localId} task={task} />
			))}
		</>
	)
	return (
		<section
			key={column.id}
			aria-labelledby={`${id}-column`}
			className={cn(
				'h-full overflow-y-auto px-4 pt-4 pb-5',
				// Если не помещаются заголовок и карточка, прокручиваем колонку вместе с фильтрами.
				'[@container(height<16rem)]:h-auto [@container(height<16rem)]:overflow-visible',
				emptyState && 'flex flex-col',
			)}
		>
			<div className='mb-3 flex min-w-0 shrink-0 items-center justify-between gap-3'>
				<h2
					id={`${id}-column`}
					className='min-w-0 text-sm font-semibold leading-5 break-words'
				>
					{column.title}
				</h2>
				<span
					role='status'
					aria-live='polite'
					className='shrink-0 text-xs leading-4 text-muted-foreground'
				>
					{formatBoardTaskCount(count)}
				</span>
				{onConfigure && (
					<DropdownMenu open={menuOpen} onOpenChange={setMenuOpen}>
						<DropdownMenuTrigger asChild>
							<Button
								id={`board-column-menu-${column.id}`}
								type='button'
								variant='ghost'
								size='icon'
								disabled={disabled}
								aria-label={`Меню колонки «${column.title}»`}
								className='rounded-lg border border-transparent data-[state=open]:border-primary data-[state=open]:bg-primary/10 data-[state=open]:text-primary'
							>
								<Ellipsis aria-hidden className='size-[18px]' />
							</Button>
						</DropdownMenuTrigger>
						<DropdownMenuContent
							align='end'
							sideOffset={8}
							collisionPadding={16}
							className='w-[calc(100vw-2rem)] space-y-2 rounded-[var(--radius-control)] p-4'
							onCloseAutoFocus={(event) => {
								if (openingEditor.current) {
									event.preventDefault()
									openingEditor.current = false
									onConfigure()
								}
							}}
						>
							<div className='flex items-center gap-3'>
								<DropdownMenuLabel className='min-w-0 flex-1 p-0 text-base leading-6 font-semibold text-muted-foreground'>
									{context}
								</DropdownMenuLabel>
								<Button
									type='button'
									variant='ghost'
									size='icon'
									aria-label='Закрыть меню колонки'
									onClick={() => setMenuOpen(false)}
								>
									<X aria-hidden className='size-6 text-muted-foreground' />
								</Button>
							</div>
							<DropdownMenuItem
								className='min-h-11 gap-2.5 px-3 py-2 text-base leading-6'
								onSelect={() => {
									openingEditor.current = true
								}}
							>
								<Settings2 aria-hidden className='size-5' />
								Настроить колонку
							</DropdownMenuItem>
						</DropdownMenuContent>
					</DropdownMenu>
				)}
			</div>
			{count > 0 ? (
				grouping === 'none' ? (
					<div className='space-y-3'>{cards(column.tasks, pending)}</div>
				) : (
					lanes.map((lane, index) => {
						const tasks = column.tasks.filter((task) => taskInLane(task, lane))
						const pendingCards = pending.filter((task) => taskInLane(task, lane))
						const laneCount = tasks.length + pendingCards.length
						return (
							<BoardLaneSection
								key={lane.key}
								labelId={`${id}-lane-${index}`}
								label={lane.label}
								count={laneCount}
								expanded={!collapsed.has(lane.key)}
								disabled={disabled}
								onExpandedChange={(expanded) =>
									setCollapsed((current) => {
										const next = new Set(current)
										if (expanded) next.delete(lane.key)
										else next.add(lane.key)
										return next
									})
								}
							>
								{laneCount ? (
									cards(tasks, pendingCards)
								) : (
									<p className='py-4 text-center text-sm leading-5 text-muted-foreground'>
										Нет задач в группе
									</p>
								)}
							</BoardLaneSection>
						)
					})
				)
			) : emptyState ? (
				<div className='my-auto shrink-0 py-4'>{emptyState}</div>
			) : (
				<div className='space-y-3 rounded-[var(--radius-control)] border border-dashed border-border p-5 text-center'>
					<p className='text-sm leading-5 text-muted-foreground'>
						{hasFilters
							? 'В этой колонке нет задач по выбранным условиям.'
							: 'В этой колонке пока нет задач.'}
					</p>
					{hasFilters && onClearFilters ? (
						<Button
							type='button'
							variant='outline'
							onClick={onClearFilters}
							disabled={disabled}
						>
							Сбросить фильтры
						</Button>
					) : (
						onCreateTask && (
							<Button
								type='button'
								variant='outline'
								onClick={onCreateTask}
								disabled={disabled}
							>
								Создать задачу
							</Button>
						)
					)}
				</div>
			)}
		</section>
	)
}
