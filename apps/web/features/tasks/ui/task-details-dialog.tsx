'use client'

import { useEffect, useRef, useState } from 'react'

import { formatTaskCode, type Task, type UpdateTask } from '@repo/types'
import {
	Button,
	cn,
	Collapsible,
	CollapsibleContent,
	Skeleton,
	toast,
	Tooltip,
	TooltipContent,
	TooltipProvider,
	TooltipTrigger,
	useMediaQuery,
	useOverlayClose,
} from '@repo/ui'
import { Copy, Trash2, TriangleAlert } from '@repo/ui/icons'

import { useMe } from '@/shared/api/use-auth'
import { useDeleteTask, useTaskDetail, useUpdateTask } from '@/shared/api/use-tasks'
import { useTeamMemberOptions } from '@/shared/api/use-team-members'
import { isApiError } from '@/shared/lib/api/utils'

import { TASK_TYPE_OPTIONS } from '../model/form'
import { taskChoiceToneClasses, taskTypeChoices } from './task-choice-options'
import { TaskDetailsProperties, TaskSystemDates } from './task-details-properties'
import { TaskDialog } from './task-dialog'
import { TaskEditDialog } from './task-edit-dialog'

interface TaskDetailsDialogProps {
	teamId: string
	projectId: string
	taskId: string
	projectName?: string
	boardName?: string
	onClose: () => void
	onPendingChange?: (pending: boolean) => void
}

function TaskIdentity({ task, mobile }: { task: Task; mobile: boolean }) {
	const type = taskTypeChoices[task.type]
	const TypeIcon = type.Icon
	const code = formatTaskCode(task.id)
	return (
		<>
			<TooltipProvider>
				<Tooltip>
					<TooltipTrigger asChild>
						<Button
							type='button'
							variant='outline'
							size='default'
							className='max-w-full gap-2 bg-muted/50 px-2 py-0 text-muted-foreground'
							aria-label='Скопировать код задачи'
							onClick={async () => {
								try {
									await navigator.clipboard.writeText(code)
									toast.success('Код задачи скопирован')
								} catch {
									toast.error('Не удалось скопировать код задачи')
								}
							}}
						>
							<span className='truncate font-mono font-normal'>{code}</span>
							<Copy aria-hidden className='size-4 shrink-0' />
						</Button>
					</TooltipTrigger>
					<TooltipContent sideOffset={8}>
						<p>Скопировать {code}</p>
						<p>ID: {task.id}</p>
					</TooltipContent>
				</Tooltip>
			</TooltipProvider>
			{!mobile && (
				<span
					className={cn(
						'inline-flex h-11 min-w-0 items-center gap-1.5 text-xs leading-4',
						taskChoiceToneClasses[type.tone],
					)}
				>
					<TypeIcon aria-hidden className='size-4 shrink-0' />
					<span className='truncate'>
						{TASK_TYPE_OPTIONS.find((option) => option.value === task.type)?.label}
					</span>
				</span>
			)}
		</>
	)
}

export function TaskDetailsDialog({
	teamId,
	projectId,
	taskId,
	projectName,
	boardName,
	onClose,
	onPendingChange,
}: TaskDetailsDialogProps) {
	const mobile = !useMediaQuery('(min-width: 768px)')
	const desktop = useMediaQuery('(min-width: 1280px)')
	const { open, close: closeOverlay, completeClose } = useOverlayClose(onClose)
	const query = useTaskDetail(teamId, projectId, taskId)
	const profile = useMe()
	const members = useTeamMemberOptions(teamId, true)
	const updating = useUpdateTask()
	const deleting = useDeleteTask()
	const [editing, setEditing] = useState(false)
	const [confirming, setConfirming] = useState(false)
	const [editBusy, setEditBusy] = useState(false)
	const [error, setError] = useState<string | null>(null)
	const [returnFocus] = useState(() =>
		typeof document !== 'undefined' && document.activeElement instanceof HTMLElement
			? document.activeElement
			: null,
	)
	const inFlight = useRef(false)
	const deleteTrigger = useRef<HTMLButtonElement>(null)
	const deleteCancel = useRef<HTMLButtonElement>(null)
	const busy = !open || updating.isPending || deleting.isPending || editBusy
	useEffect(() => {
		if (confirming) deleteCancel.current?.focus({ preventScroll: true })
	}, [confirming])
	useEffect(() => {
		onPendingChange?.(busy)
		return () => onPendingChange?.(false)
	}, [busy, onPendingChange])
	const task = query.data
	const role = members.data?.find((member) => member.userId === profile.data?.id)?.role
	const canDelete = role === 'ADMIN' || role === 'OWNER'
	const confirmingDeletion = confirming && canDelete && Boolean(task)
	const canEdit = Boolean(
		task && profile.data && (task.createdById === profile.data.id || canDelete),
	)
	const showEditAction = task && !query.isError && canEdit
	const close = () => {
		if (!busy && !inFlight.current) void closeOverlay()
	}
	const cancelDeletion = () => {
		setConfirming(false)
		setError(null)
		requestAnimationFrame(() => deleteTrigger.current?.focus({ preventScroll: !mobile }))
	}
	const report = (reason: unknown, fallback: string) => {
		const message = isApiError(reason) ? reason.message : fallback
		setError(message)
		toast.error(message)
	}
	const update = async (data: UpdateTask) => {
		if (!canEdit || inFlight.current || busy) return
		inFlight.current = true
		setError(null)
		try {
			await updating.mutateAsync({ teamId, projectId, taskId, data })
		} catch (reason) {
			report(reason, 'Не удалось обновить задачу. Повторите попытку.')
		} finally {
			inFlight.current = false
		}
	}
	const remove = async () => {
		if (!canDelete || inFlight.current || busy) return
		inFlight.current = true
		setError(null)
		try {
			await deleting.mutateAsync({ teamId, projectId, taskId })
			toast.success('Задача удалена')
			await closeOverlay()
		} catch (reason) {
			report(reason, 'Не удалось удалить задачу. Повторите попытку.')
		} finally {
			inFlight.current = false
		}
	}
	if (editing && task && canEdit)
		return (
			<TaskEditDialog
				key={task.id}
				teamId={teamId}
				projectId={projectId}
				task={task}
				returnFocus={returnFocus}
				onPendingChange={setEditBusy}
				onClose={() => setEditing(false)}
			/>
		)
	const properties = task && (
		<TaskDetailsProperties
			teamId={teamId}
			projectId={projectId}
			task={task}
			members={members.data ?? []}
			canEdit={canEdit}
			busy={busy || confirmingDeletion}
			showSystemDates={desktop}
			onUpdate={(data) => {
				void update(data)
			}}
		/>
	)
	const description = task && (
		<div className='min-w-0 space-y-6'>
			<section aria-labelledby='task-description-heading' className='space-y-2.5'>
				<h2 id='task-description-heading' className='text-base leading-6 font-semibold'>
					Описание
				</h2>
				<p className='text-base leading-6 whitespace-pre-wrap break-words text-muted-foreground max-md:text-sm max-md:leading-5'>
					{task.description || 'Описание не добавлено.'}
				</p>
			</section>
			{error && !confirmingDeletion && (
				<p role='alert' className='text-sm text-destructive'>
					{error}
				</p>
			)}
		</div>
	)
	const deleteAction = task && !query.isError && canDelete && (
		<Button
			ref={deleteTrigger}
			type='button'
			variant={mobile ? 'outline' : 'ghost'}
			size='lg'
			disabled={busy || confirmingDeletion}
			className={cn(
				'text-destructive hover:bg-destructive/10 hover:text-destructive',
				mobile &&
					'w-full bg-transparent px-3 shadow-none dark:bg-transparent dark:hover:bg-destructive/10',
			)}
			onClick={() => {
				setError(null)
				setConfirming(true)
			}}
		>
			<Trash2 aria-hidden className={mobile ? 'size-5' : 'size-4'} />
			Удалить задачу
		</Button>
	)
	return (
		<TaskDialog
			mobileDrawer={mobile}
			open={open}
			onClosed={completeClose}
			title={task?.title ?? 'Задача'}
			description={
				[projectName, boardName].filter(Boolean).join(' / ') || 'Задача проекта'
			}
			headerMeta={task && <TaskIdentity task={task} mobile={mobile} />}
			headerClose={
				mobile && confirmingDeletion
					? {
							label: 'Отменить удаление и вернуться к просмотру',
							onClick: cancelDeletion,
						}
					: undefined
			}
			pending={busy}
			onClose={close}
			returnFocus={returnFocus}
			footer={
				<footer
					className={cn(
						'min-w-0 border-t transition-colors duration-200 motion-reduce:transition-none',
						confirmingDeletion
							? 'border-destructive/30 bg-destructive/5'
							: 'border-border',
					)}
				>
					<Collapsible open={confirmingDeletion}>
						<CollapsibleContent
							aria-hidden={!confirmingDeletion}
							inert={!confirmingDeletion}
						>
							{task && canDelete && (
								<div
									role='group'
									aria-labelledby='task-delete-title'
									className={cn(
										'space-y-3',
										mobile
											? 'px-4 pt-3 pb-[max(20px,env(safe-area-inset-bottom))]'
											: 'px-6 py-5 sm:px-7',
									)}
								>
									<h2
										id='task-delete-title'
										className='flex items-center gap-2 text-lg leading-7 font-semibold max-md:leading-6'
									>
										<TriangleAlert
											aria-hidden
											className='size-4 shrink-0 text-destructive'
										/>
										Удалить задачу {formatTaskCode(task.id)}?
									</h2>
									<p className='text-sm leading-5 text-muted-foreground'>
										«{task.title}» будет удалена
										{boardName ? ` с доски «${boardName}»` : ' из проекта'}. Подтвердите
										действие.
									</p>
									{error && (
										<p role='alert' className='text-sm text-destructive'>
											{error}
										</p>
									)}
									<div
										className={cn(
											'flex gap-2.5',
											mobile ? '*:flex-1' : 'flex-wrap justify-end',
										)}
									>
										<Button
											ref={deleteCancel}
											type='button'
											variant='outline'
											size='lg'
											disabled={busy || !confirmingDeletion}
											className={mobile ? 'min-w-0 px-2' : undefined}
											onClick={cancelDeletion}
										>
											Отмена
										</Button>
										<Button
											type='button'
											variant='destructive'
											size='lg'
											disabled={busy || !confirmingDeletion}
											className={mobile ? 'min-w-0 px-2 whitespace-normal' : undefined}
											onClick={() => {
												void remove()
											}}
										>
											{deleting.isPending ? 'Удаляем…' : 'Удалить задачу'}
										</Button>
									</div>
								</div>
							)}
						</CollapsibleContent>
					</Collapsible>
					<Collapsible open={!confirmingDeletion}>
						<CollapsibleContent
							aria-hidden={confirmingDeletion}
							inert={confirmingDeletion}
						>
							<div
								className={cn(
									'flex min-w-0 items-center',
									mobile
										? 'px-4 pt-3 pb-[max(24px,env(safe-area-inset-bottom))]'
										: 'flex-wrap gap-3 px-6 py-5 sm:px-7',
								)}
							>
								{!mobile && deleteAction}
								<div
									className={cn(
										'flex min-w-0 gap-2.5',
										mobile ? 'w-full' : 'ml-auto max-w-full flex-wrap justify-end',
									)}
								>
									<Button
										type='button'
										variant='outline'
										size='lg'
										disabled={busy || confirmingDeletion}
										className={
											mobile ? (showEditAction ? 'w-[100px] px-3' : 'w-full') : undefined
										}
										onClick={close}
									>
										Закрыть
									</Button>
									{showEditAction && (
										<Button
											type='button'
											size='lg'
											disabled={busy || confirmingDeletion}
											className={
												mobile ? 'min-w-0 flex-1 px-2 whitespace-normal' : undefined
											}
											onClick={() => {
												setError(null)
												setEditing(true)
											}}
										>
											Редактировать задачу
										</Button>
									)}
								</div>
							</div>
						</CollapsibleContent>
					</Collapsible>
				</footer>
			}
		>
			<div
				data-drawer-body={mobile || undefined}
				className={cn(
					'min-h-0 min-w-0 overflow-y-auto',
					mobile ? 'overscroll-contain p-4' : 'px-6 py-7 sm:px-7',
				)}
			>
				{query.isPending ? (
					<div role='status' aria-label='Загрузка задачи' className='space-y-4'>
						<Skeleton className='h-6 w-1/2' />
						<Skeleton className='h-28 w-full' />
					</div>
				) : query.isError || !task ? (
					<div role='alert' className='space-y-3'>
						<p>
							{isApiError(query.error) && query.error.statusCode === 404
								? 'Задача не найдена.'
								: 'Не удалось загрузить задачу.'}
						</p>
						<Button
							variant='outline'
							onClick={() => {
								void query.refetch()
							}}
						>
							Повторить
						</Button>
					</div>
				) : (
					<div className='grid min-w-0 gap-7 max-md:gap-6 xl:grid-cols-[minmax(0,1fr)_240px]'>
						{desktop ? description : properties}
						{desktop ? properties : description}
						{!desktop && <TaskSystemDates task={task} />}
						{mobile && deleteAction && (
							<section
								hidden={confirmingDeletion}
								aria-labelledby='task-delete-section-title'
								className='space-y-2.5 border-t border-border pt-4'
							>
								<h2
									id='task-delete-section-title'
									className='text-sm leading-5 font-semibold'
								>
									Удаление задачи
								</h2>
								<p className='text-sm leading-5 text-muted-foreground'>
									Перед удалением потребуется подтверждение.
								</p>
								{deleteAction}
							</section>
						)}
					</div>
				)}
			</div>
		</TaskDialog>
	)
}
