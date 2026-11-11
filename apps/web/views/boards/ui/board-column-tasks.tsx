import { useDroppable } from '@dnd-kit/core'
import { SortableContext, type SortingStrategy } from '@dnd-kit/sortable'

import { cn } from '@repo/ui'

import { boardCellId, type BoardLane } from '../model/board-swimlanes'
import { getBoardColumnContainerId } from '../model/constants'
import type { BoardColumn, PendingBoardTask } from '../model/types'
import { BoardCard, PendingBoardCard } from './board-card'

// Board already projects the insertion slot into the rendered task order.
const projectedTaskSortingStrategy: SortingStrategy = () => null

interface BoardColumnTasksProps {
	column: BoardColumn
	onOpenTask: (id: string) => void
	activeDragTaskId: string | null
	disabled?: boolean
	showDropHint?: boolean
	lane?: BoardLane
	dropDisabled?: boolean
	pendingTasks?: PendingBoardTask[]
}

export function BoardColumnTasks({
	column,
	onOpenTask,
	activeDragTaskId,
	disabled = false,
	showDropHint = !disabled,
	lane,
	dropDisabled = false,
	pendingTasks = [],
}: BoardColumnTasksProps) {
	const { isOver, setNodeRef } = useDroppable({
		id: lane ? boardCellId(lane, column.id) : getBoardColumnContainerId(column.id),
		data: { type: 'column', boardColumnId: column.id, laneKey: lane?.key },
		disabled: disabled || dropDisabled,
	})
	return (
		<div
			ref={setNodeRef}
			role={lane ? 'group' : undefined}
			aria-label={lane ? `${lane.label}: ${column.title}` : undefined}
			className={cn(
				'flex flex-1 flex-col rounded-[var(--radius-surface)] transition-colors duration-200',
				lane ? 'min-h-[112px]' : 'min-h-[320px]',
				isOver && 'bg-primary/5',
			)}
		>
			<SortableContext
				items={column.tasks.map((task) => task.id)}
				strategy={projectedTaskSortingStrategy}
			>
				<div className='flex min-h-full flex-col gap-3'>
					{pendingTasks.map((task) => (
						<PendingBoardCard key={task.localId} task={task} />
					))}
					{column.tasks.length
						? column.tasks.map((task) => (
								<BoardCard
									key={task.id}
									task={task}
									boardColumnId={column.id}
									laneKey={lane?.key}
									onOpenTask={onOpenTask}
									disabled={disabled}
									isActiveDragItem={activeDragTaskId === task.id}
								/>
							))
						: !pendingTasks.length && (
								<div className='flex min-h-[100px] flex-1 items-center justify-center rounded-[var(--radius-surface)] border border-dashed border-border bg-background/40 px-4 text-center text-sm leading-5 text-muted-foreground'>
									{showDropHint && !dropDisabled
										? 'Перетащите карточку сюда'
										: 'Нет задач'}
								</div>
							)}
				</div>
			</SortableContext>
		</div>
	)
}
