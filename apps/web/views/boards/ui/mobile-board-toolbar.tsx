'use client'

import { useId, useRef, useState, type Ref } from 'react'

import {
	Button,
	ChoiceGroup,
	ChoiceGroupItem,
	cn,
	Drawer,
	DrawerClose,
	DrawerDescription,
	DrawerFooter,
	DrawerHeader,
	DrawerTitle,
	Input,
} from '@repo/ui'
import { Clock3, Search, SlidersHorizontal, User, UserRoundX, X } from '@repo/ui/icons'

import { MobileDrawerContent } from '@/shared/ui/mobile-drawer-content'

import {
	BOARD_FILTER_ALL,
	BOARD_PRIORITY_LABELS,
	BOARD_TYPE_OPTIONS,
} from '../model/constants'
import {
	BOARD_UNASSIGNED,
	emptyProjectBoardFilters,
	filterProjectBoardColumns,
	hasProjectBoardFilters,
	matchesProjectBoardFilters,
	type BoardPriorityFilter,
	type ProjectBoardFilters,
} from '../model/project-board-filters'
import { formatBoardTaskCount } from '../model/task-count'
import type { BoardColumn, BoardTypeFilter, PendingBoardTask } from '../model/types'

interface MobileBoardToolbarProps {
	filters: ProjectBoardFilters
	onChange: (patch: Partial<ProjectBoardFilters>, replace?: boolean) => void
	onReset: () => void
	searchRef?: Ref<HTMLInputElement>
	assigneeOptions: Array<{ label: string; value: string }>
	assigneesPending?: boolean
	assigneesError?: boolean
	onRetryAssignees?: () => void
	currentUserId?: string
	boardName: string
	columns: BoardColumn[]
	pendingTasks: PendingBoardTask[]
	selectedColumnId?: string
	now: number
	resultText?: string
}

export function MobileBoardToolbar({
	filters,
	onChange,
	onReset,
	searchRef,
	assigneeOptions,
	assigneesPending,
	assigneesError,
	onRetryAssignees,
	currentUserId,
	boardName,
	columns,
	pendingTasks,
	selectedColumnId,
	now,
	resultText,
}: MobileBoardToolbarProps) {
	const id = useId()
	const [open, setOpen] = useState(false)
	const [draft, setDraft] = useState(filters)
	const filterButton = useRef<HTMLButtonElement>(null)
	const onlyMine = Boolean(currentUserId && filters.assignee === currentUserId)
	const unassigned = filters.assignee === BOARD_UNASSIGNED
	const activeQuickFilterClass =
		'border-primary bg-primary/10 text-primary hover:bg-primary/15 hover:text-primary dark:border-primary dark:bg-primary/10 dark:hover:bg-primary/15'
	const previewFilters = { ...draft, query: filters.query }
	const previewColumns = filterProjectBoardColumns(columns, previewFilters, now)
	const previewPending = pendingTasks.filter((task) =>
		matchesProjectBoardFilters(task, previewFilters, now),
	)
	const total = columns.reduce(
		(sum, column) => sum + column.tasks.length,
		pendingTasks.length,
	)
	const found = previewColumns.reduce(
		(sum, column) => sum + column.tasks.length,
		previewPending.length,
	)
	const selectedColumn = previewColumns.find((column) => column.id === selectedColumnId)
	const selectedCount =
		(selectedColumn?.tasks.length ?? 0) +
		previewPending.filter((task) => task.boardColumnId === selectedColumnId).length
	const chips: Array<{ label: string; clear: Partial<ProjectBoardFilters> }> = []
	if (filters.type !== BOARD_FILTER_ALL)
		chips.push({
			label: BOARD_TYPE_OPTIONS.find((option) => option.value === filters.type)!.label,
			clear: { type: BOARD_FILTER_ALL },
		})
	if (filters.priority !== BOARD_FILTER_ALL)
		chips.push({
			label: BOARD_PRIORITY_LABELS[filters.priority],
			clear: { priority: BOARD_FILTER_ALL },
		})
	if (filters.assignee !== BOARD_FILTER_ALL)
		chips.push({
			label:
				filters.assignee === currentUserId
					? 'Только мои'
					: filters.assignee === BOARD_UNASSIGNED
						? 'Без исполнителя'
						: (assigneeOptions.find((option) => option.value === filters.assignee)
								?.label ?? 'Участник недоступен'),
			clear: { assignee: BOARD_FILTER_ALL },
		})
	if (filters.overdue) chips.push({ label: 'Просроченные', clear: { overdue: false } })
	const visibleCount = columns.reduce(
		(sum, column) =>
			sum +
			column.tasks.filter((task) => matchesProjectBoardFilters(task, filters, now))
				.length,
		pendingTasks.filter((task) => matchesProjectBoardFilters(task, filters, now)).length,
	)
	return (
		<section aria-label='Фильтры доски' className='min-w-0 space-y-3.5'>
			<div className='flex min-w-0 items-center gap-2'>
				<div className='relative min-w-0 flex-1'>
					<label htmlFor={`${id}-search`} className='sr-only'>
						Поиск задач
					</label>
					<Search
						aria-hidden
						className='pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground'
					/>
					<Input
						id={`${id}-search`}
						ref={searchRef}
						value={filters.query}
						onChange={(event) => onChange({ query: event.target.value }, true)}
						placeholder='Найти задачу'
						className='bg-card pl-9'
					/>
				</div>
				<Button
					ref={filterButton}
					type='button'
					variant='outline'
					aria-haspopup='dialog'
					aria-expanded={open}
					onClick={() => {
						setDraft(filters)
						setOpen(true)
					}}
					className={cn(
						'shrink-0 gap-2 px-3',
						chips.length > 0 &&
							'border-primary bg-primary/10 text-primary dark:border-primary dark:bg-primary/10',
					)}
				>
					<SlidersHorizontal aria-hidden />
					Фильтры{chips.length > 0 ? ` · ${chips.length}` : ''}
				</Button>
			</div>
			<div role='group' aria-label='Быстрые фильтры' className='space-y-2'>
				<div className='grid grid-cols-2 gap-2'>
					<Button
						type='button'
						variant='secondary'
						disabled={!currentUserId}
						aria-pressed={onlyMine}
						onClick={() => {
							if (currentUserId)
								onChange({ assignee: onlyMine ? BOARD_FILTER_ALL : currentUserId })
						}}
						className={cn(
							'min-w-0 border border-border px-3',
							onlyMine && activeQuickFilterClass,
						)}
					>
						<User
							aria-hidden
							className={onlyMine ? undefined : 'text-muted-foreground'}
						/>
						<span className='truncate'>Только мои</span>
					</Button>
					<Button
						type='button'
						variant='secondary'
						aria-pressed={unassigned}
						onClick={() =>
							onChange({ assignee: unassigned ? BOARD_FILTER_ALL : BOARD_UNASSIGNED })
						}
						className={cn(
							'min-w-0 border border-border px-3',
							unassigned && activeQuickFilterClass,
						)}
					>
						<UserRoundX
							aria-hidden
							className={unassigned ? undefined : 'text-muted-foreground'}
						/>
						<span className='truncate'>Без исполнителя</span>
					</Button>
				</div>
				<Button
					type='button'
					variant='secondary'
					aria-pressed={Boolean(filters.overdue)}
					onClick={() => onChange({ overdue: !filters.overdue })}
					className={cn(
						'w-full border border-border px-3',
						filters.overdue && activeQuickFilterClass,
					)}
				>
					<Clock3
						aria-hidden
						className={filters.overdue ? undefined : 'text-muted-foreground'}
					/>
					Просроченные
				</Button>
			</div>
			{chips.length > 0 && (
				<div
					aria-label='Активные фильтры'
					className='flex min-w-0 flex-wrap items-center gap-2'
				>
					{chips.map((chip) => (
						<Button
							key={chip.label}
							type='button'
							variant='outline'
							aria-label={`Снять фильтр: ${chip.label}`}
							onClick={() => onChange(chip.clear)}
							className='max-w-full border-primary bg-primary/10 px-2 text-primary dark:border-primary dark:bg-primary/10'
						>
							<span className='min-w-0 truncate'>{chip.label}</span>
							<X aria-hidden />
						</Button>
					))}
					<span className='text-xs leading-4 text-muted-foreground'>
						{visibleCount} из {formatBoardTaskCount(total, 'genitive')}
					</span>
					<Button type='button' variant='ghost' onClick={onReset} className='px-2'>
						Сбросить всё
					</Button>
				</div>
			)}
			{(resultText || (visibleCount === 0 && chips.length === 0)) && (
				<p role='status' className='text-xs leading-4 text-muted-foreground'>
					{resultText ??
						(total === 0
							? '0 задач на доске'
							: `0 из ${formatBoardTaskCount(total, 'genitive')}`)}
				</p>
			)}
			<Drawer
				open={open}
				onOpenChange={(nextOpen) => {
					if (nextOpen) setDraft(filters)
					setOpen(nextOpen)
				}}
			>
				<MobileDrawerContent
					className='[&>div:first-child]:mt-2 [&>div:first-child]:w-9'
					onCloseAutoFocus={(event) => {
						event.preventDefault()
						filterButton.current?.focus()
					}}
				>
					<DrawerHeader className='shrink-0 border-b border-border p-4 text-left'>
						<div className='flex min-w-0 items-center gap-2'>
							<DrawerTitle className='min-w-0 flex-1 text-left text-[22px] leading-7 font-semibold'>
								Фильтры
							</DrawerTitle>
							{hasProjectBoardFilters({ ...draft, query: '' }) && (
								<Button
									type='button'
									variant='ghost'
									className='px-2'
									onClick={() =>
										setDraft({
											...emptyProjectBoardFilters,
											query: filters.query,
											overdue: false,
										})
									}
								>
									Сбросить
								</Button>
							)}
							<DrawerClose asChild>
								<Button
									type='button'
									variant='ghost'
									size='icon'
									aria-label='Закрыть фильтры без применения'
								>
									<X aria-hidden />
								</Button>
							</DrawerClose>
						</div>
						<DrawerDescription className='sr-only'>
							Выберите условия и примените их кнопкой результата. Закрытие панели не
							меняет фильтры доски.
						</DrawerDescription>
					</DrawerHeader>
					<div data-drawer-body className='min-h-0 overflow-y-auto p-4'>
						<div className='space-y-4'>
							<p className='text-sm leading-5 text-muted-foreground'>
								Для всех колонок «{boardName}»
							</p>
							<div className='space-y-2'>
								<p id={`${id}-type`} className='text-base leading-6 font-semibold'>
									Тип задачи
								</p>
								<ChoiceGroup
									aria-labelledby={`${id}-type`}
									value={draft.type}
									onValueChange={(type) =>
										setDraft((current) => ({ ...current, type: type as BoardTypeFilter }))
									}
									className='grid grid-cols-2 min-[360px]:grid-cols-3'
								>
									{BOARD_TYPE_OPTIONS.map((option) => (
										<ChoiceGroupItem
											key={option.value}
											value={option.value}
											reserveIndicatorSpace={false}
										>
											{option.label}
										</ChoiceGroupItem>
									))}
								</ChoiceGroup>
							</div>
							<div className='space-y-2'>
								<p id={`${id}-priority`} className='text-base leading-6 font-semibold'>
									Приоритет
								</p>
								<ChoiceGroup
									aria-labelledby={`${id}-priority`}
									value={draft.priority}
									onValueChange={(priority) =>
										setDraft((current) => ({
											...current,
											priority: priority as BoardPriorityFilter,
										}))
									}
									className='grid grid-cols-2 min-[360px]:grid-cols-3'
								>
									<ChoiceGroupItem value={BOARD_FILTER_ALL} reserveIndicatorSpace={false}>
										Любой
									</ChoiceGroupItem>
									{Object.entries(BOARD_PRIORITY_LABELS).map(([value, label]) => (
										<ChoiceGroupItem
											key={value}
											value={value}
											reserveIndicatorSpace={false}
											className={value === 'CRITICAL' ? 'col-span-2' : undefined}
										>
											{label}
										</ChoiceGroupItem>
									))}
								</ChoiceGroup>
							</div>
							<div className='space-y-2'>
								<p id={`${id}-assignee`} className='text-base leading-6 font-semibold'>
									Исполнитель
								</p>
								<ChoiceGroup
									aria-labelledby={`${id}-assignee`}
									value={draft.assignee}
									onValueChange={(assignee) =>
										setDraft((current) => ({ ...current, assignee }))
									}
									className='grid grid-cols-2'
								>
									{assigneeOptions.map((option) => (
										<ChoiceGroupItem
											key={option.value}
											value={option.value}
											reserveIndicatorSpace={false}
										>
											{option.value === currentUserId
												? `${option.label} (я)`
												: option.value === BOARD_FILTER_ALL
													? 'Любой'
													: option.label}
										</ChoiceGroupItem>
									))}
								</ChoiceGroup>
								{assigneesPending && (
									<p role='status' className='text-sm text-muted-foreground'>
										Загружаем исполнителей…
									</p>
								)}
								{assigneesError && (
									<div className='space-y-2'>
										<p role='alert' className='text-sm text-destructive'>
											Не удалось загрузить исполнителей.
										</p>
										<Button type='button' variant='outline' onClick={onRetryAssignees}>
											Повторить
										</Button>
									</div>
								)}
							</div>
							<div className='space-y-2'>
								<p id={`${id}-due`} className='text-base leading-6 font-semibold'>
									Срок
								</p>
								<ChoiceGroup
									aria-labelledby={`${id}-due`}
									value={draft.overdue ? 'overdue' : 'any'}
									onValueChange={(value) =>
										setDraft((current) => ({ ...current, overdue: value === 'overdue' }))
									}
									className='grid grid-cols-2'
								>
									<ChoiceGroupItem value='any' reserveIndicatorSpace={false}>
										Любой срок
									</ChoiceGroupItem>
									<ChoiceGroupItem value='overdue' reserveIndicatorSpace={false}>
										Просроченные
									</ChoiceGroupItem>
								</ChoiceGroup>
							</div>
							<div className='space-y-1 rounded-[var(--radius-control)] bg-primary/10 p-3'>
								<p
									className='text-sm font-semibold leading-5 text-primary'
									aria-live='polite'
								>
									Найдено {found} из {formatBoardTaskCount(total, 'genitive')}
								</p>
								{selectedColumn && (
									<p className='text-xs leading-4 text-muted-foreground'>
										В колонке «{selectedColumn.title}» —{' '}
										{formatBoardTaskCount(selectedCount)}
									</p>
								)}
							</div>
						</div>
					</div>
					<DrawerFooter className='shrink-0 border-t border-border p-4 pb-[max(20px,env(safe-area-inset-bottom))]'>
						<Button
							type='button'
							onClick={() => {
								onChange({
									type: draft.type,
									priority: draft.priority,
									assignee: draft.assignee,
									overdue: Boolean(draft.overdue),
								})
								setOpen(false)
							}}
						>
							Показать {formatBoardTaskCount(found).replace(/задача$/, 'задачу')}
						</Button>
						<p className='text-center text-xs leading-4 text-muted-foreground'>
							Изменения применятся по нажатию кнопки
						</p>
					</DrawerFooter>
				</MobileDrawerContent>
			</Drawer>
		</section>
	)
}
