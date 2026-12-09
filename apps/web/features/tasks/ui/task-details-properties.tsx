import type { Task, TeamMember, UpdateTask } from '@repo/types'
import { Avatar, AvatarFallback, Button, cn, SelectItem, SelectValue } from '@repo/ui'
import { CalendarDays } from '@repo/ui/icons'

import { TASK_PRIORITY_OPTIONS, TASK_TYPE_OPTIONS } from '../model/form'
import { useTaskBoardColumns } from '../model/use-task-board-columns'
import {
	taskChoiceToneClasses,
	taskPriorityChoices,
	taskTypeChoices,
} from './task-choice-options'
import { TaskLabels } from './task-labels'
import { TaskPropertySelect } from './task-property-select'

const coloredSelectClassName =
	'border-current bg-current/5 hover:bg-current/10 dark:border-current dark:bg-current/5 dark:hover:bg-current/10'

function TaskDate({ value }: { value: string | null }) {
	if (!value) return <>Не указан</>
	return (
		<time dateTime={value}>
			{new Intl.DateTimeFormat('ru-RU', { dateStyle: 'medium', timeZone: 'UTC' }).format(
				new Date(value),
			)}
		</time>
	)
}

export function TaskSystemDates({
	task,
}: {
	task: Pick<Task, 'createdAt' | 'updatedAt'>
}) {
	return (
		<dl
			aria-label='Даты задачи'
			className='space-y-3 border-t border-border pt-4 text-xs leading-4 max-md:space-y-3.5 max-md:pt-3.5'
		>
			<div className='space-y-1 max-md:space-y-1.5'>
				<dt className='text-muted-foreground'>Создана</dt>
				<dd className='max-md:text-[13px]'>
					<TaskDate value={task.createdAt} />
				</dd>
			</div>
			<div className='space-y-1 max-md:space-y-1.5'>
				<dt className='text-muted-foreground'>Обновлена</dt>
				<dd className='max-md:text-[13px]'>
					<TaskDate value={task.updatedAt} />
				</dd>
			</div>
		</dl>
	)
}

export function TaskDetailsProperties({
	teamId,
	projectId,
	task,
	members,
	canEdit,
	busy,
	showSystemDates,
	onUpdate,
}: {
	teamId: string
	projectId: string
	task: Task
	members: readonly Pick<TeamMember, 'userId' | 'name' | 'email'>[]
	canEdit: boolean
	busy: boolean
	showSystemDates: boolean
	onUpdate: (data: UpdateTask) => void
}) {
	const columns = useTaskBoardColumns(teamId, projectId, task.boardColumnId)
	const column = columns.columns.find((item) => item.id === task.boardColumnId)
	const type = taskTypeChoices[task.type]
	const TypeIcon = type.Icon
	const assignee = members.find((member) => member.userId === task.assigneeId)
	const assigneeName = task.assigneeId
		? assignee?.name || assignee?.email || 'Назначенный участник'
		: 'Без исполнителя'
	const initials = task.assigneeId
		? assigneeName
				.split(/\s+/)
				.slice(0, 2)
				.map((part) => part[0])
				.join('')
				.toUpperCase()
		: '—'
	const priority = taskPriorityChoices[task.priority]
	const PriorityIcon = priority.Icon
	return (
		<aside
			aria-label='Свойства задачи'
			className='min-w-0 space-y-3.5 xl:space-y-5 xl:border-l xl:border-border xl:pl-6'
		>
			{canEdit && (
				<p className='text-xs leading-4 text-muted-foreground'>
					Тип, приоритет и колонка сохраняются сразу.
				</p>
			)}
			<div className='grid min-w-0 grid-cols-2 gap-3.5 xl:grid-cols-1 xl:gap-5'>
				<div className='min-w-0 space-y-2'>
					<p
						id='task-detail-type-label'
						className='text-xs leading-4 text-muted-foreground'
					>
						Тип задачи
					</p>
					{canEdit ? (
						<TaskPropertySelect
							label='Тип задачи'
							labelId='task-detail-type-label'
							value={task.type}
							disabled={busy}
							onValueChange={(value) => onUpdate({ type: value as Task['type'] })}
							triggerClassName={cn(
								coloredSelectClassName,
								taskChoiceToneClasses[type.tone],
							)}
							triggerContent={
								<SelectValue>
									<span className='flex min-w-0 items-center gap-1.5'>
										<TypeIcon aria-hidden className='size-4 shrink-0 text-current' />
										<span className='truncate'>
											{
												TASK_TYPE_OPTIONS.find((option) => option.value === task.type)
													?.label
											}
										</span>
									</span>
								</SelectValue>
							}
						>
							{TASK_TYPE_OPTIONS.map((option) => (
								<SelectItem key={option.value} value={option.value}>
									{option.label}
								</SelectItem>
							))}
						</TaskPropertySelect>
					) : (
						<p
							className={cn(
								'flex items-center gap-1.5 text-sm leading-5',
								taskChoiceToneClasses[type.tone],
							)}
						>
							<TypeIcon aria-hidden className='size-4 shrink-0' />
							{TASK_TYPE_OPTIONS.find((option) => option.value === task.type)?.label}
						</p>
					)}
				</div>
				<div className='min-w-0 space-y-2'>
					<p
						id='task-detail-priority-label'
						className='text-xs leading-4 text-muted-foreground'
					>
						Приоритет
					</p>
					{canEdit ? (
						<TaskPropertySelect
							label='Приоритет'
							labelId='task-detail-priority-label'
							value={task.priority}
							disabled={busy}
							onValueChange={(value) => onUpdate({ priority: value as Task['priority'] })}
							triggerClassName={cn(
								coloredSelectClassName,
								taskChoiceToneClasses[priority.tone],
							)}
							triggerContent={
								<SelectValue>
									<span className='flex min-w-0 items-center gap-1.5'>
										<PriorityIcon aria-hidden className='size-4 shrink-0 text-current' />
										<span className='truncate'>
											{
												TASK_PRIORITY_OPTIONS.find(
													(option) => option.value === task.priority,
												)?.label
											}
										</span>
									</span>
								</SelectValue>
							}
						>
							{TASK_PRIORITY_OPTIONS.map((option) => (
								<SelectItem key={option.value} value={option.value}>
									{option.label}
								</SelectItem>
							))}
						</TaskPropertySelect>
					) : (
						<p
							className={cn(
								'flex items-center gap-1.5 text-sm leading-5',
								taskChoiceToneClasses[priority.tone],
							)}
						>
							<PriorityIcon aria-hidden className='size-4 shrink-0' />
							{
								TASK_PRIORITY_OPTIONS.find((option) => option.value === task.priority)
									?.label
							}
						</p>
					)}
				</div>
			</div>
			<div className='grid min-w-0 grid-cols-2 gap-3.5 xl:grid-cols-1 xl:gap-5'>
				<div className='min-w-0 space-y-2'>
					<p className='text-xs leading-4 text-muted-foreground'>Исполнитель</p>
					<div className='flex min-w-0 items-center gap-2'>
						<Avatar className='size-6 shrink-0'>
							<AvatarFallback className='bg-primary/10 text-xs font-normal text-primary'>
								{initials}
							</AvatarFallback>
						</Avatar>
						<p className='min-w-0 text-sm leading-5 break-words'>{assigneeName}</p>
					</div>
				</div>
				<div className='min-w-0 space-y-2'>
					<p className='text-xs leading-4 text-muted-foreground'>Срок</p>
					<p className='flex items-center gap-1.5 text-sm leading-5 text-muted-foreground'>
						<CalendarDays aria-hidden className='size-4 shrink-0' />
						<TaskDate value={task.dueDate} />
					</p>
				</div>
			</div>
			<div className='space-y-2'>
				<p
					id='task-detail-column-label'
					className='text-xs leading-4 text-muted-foreground'
				>
					Колонка
				</p>
				{canEdit ? (
					<TaskPropertySelect
						label='Колонка'
						labelId='task-detail-column-label'
						value={task.boardColumnId}
						disabled={busy || columns.isPending || Boolean(columns.error)}
						onValueChange={(boardColumnId) => onUpdate({ boardColumnId })}
						describedBy={columns.error ? 'task-detail-column-error' : undefined}
						triggerClassName='border-board-gray bg-board-gray/5 hover:bg-board-gray/10 dark:border-board-gray dark:bg-board-gray/5 dark:hover:bg-board-gray/10'
						triggerContent={
							<SelectValue>
								{column?.title ??
									(columns.isPending ? 'Загрузка…' : 'Колонка недоступна')}
							</SelectValue>
						}
					>
						{columns.columns.map((item) => (
							<SelectItem key={item.id} value={item.id}>
								{item.title}
							</SelectItem>
						))}
					</TaskPropertySelect>
				) : (
					<p className='text-sm leading-5'>
						{column?.title ?? (columns.isPending ? 'Загрузка…' : 'Колонка недоступна')}
					</p>
				)}
				{columns.error && (
					<div className='space-y-2'>
						<p
							id='task-detail-column-error'
							role='alert'
							className='text-xs text-destructive'
						>
							{columns.error}
						</p>
						<Button
							type='button'
							variant='outline'
							size='sm'
							disabled={busy}
							onClick={() => {
								void columns.refetch()
							}}
						>
							Обновить колонки
						</Button>
					</div>
				)}
			</div>
			<div className='space-y-2'>
				<p className='text-xs leading-4 text-muted-foreground'>Метки</p>
				{task.labels.length ? (
					<TaskLabels
						labels={task.labels}
						className='dark:[&_[data-slot=badge]]:bg-card'
					/>
				) : (
					<p className='text-sm leading-5 text-muted-foreground'>Нет меток</p>
				)}
			</div>
			{showSystemDates && <TaskSystemDates task={task} />}
		</aside>
	)
}
