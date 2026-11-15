'use client'

import { useId, useState } from 'react'

import { Button } from '@repo/ui'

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
	onClearFilters?: () => void
	hasFilters?: boolean
	disabled?: boolean
}

export function MobileBoardColumn({
	column,
	pendingTasks,
	grouping,
	lanes,
	onOpenTask,
	onCreateTask,
	onClearFilters,
	hasFilters,
	disabled = false,
}: MobileBoardColumnProps) {
	const id = useId()
	const [collapsed, setCollapsed] = useState<Set<string>>(() => new Set())
	const pending = pendingTasks.filter((task) => task.boardColumnId === column.id)
	const count = column.tasks.length + pending.length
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
			className='min-h-0 flex-1 overflow-y-auto px-4 pt-4 pb-5'
		>
			<div className='mb-3 flex min-w-0 items-start justify-between gap-3'>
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
