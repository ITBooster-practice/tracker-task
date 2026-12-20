'use client'

import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { useEffect, useId, useRef, useState } from 'react'

import {
	Button,
	cn,
	Input,
	Label,
	Tooltip,
	TooltipContent,
	TooltipProvider,
	TooltipTrigger,
} from '@repo/ui'
import {
	ArrowDown,
	ArrowUp,
	Check,
	ChevronsDown,
	ChevronsUp,
	GripVertical,
	Palette,
	Pencil,
	Trash2,
	X,
} from '@repo/ui/icons'

import type { ColumnDraft } from '../model/board-editor'
import { columnColors } from '../model/column-colors'
import { formatBoardTaskCount } from '../model/task-count'
import { ColumnColorPicker } from './board-column-color-picker'

const newColumnHint =
	'Порядок можно изменить сейчас: перетащите колонку за значок слева от названия.'

function ColumnTaskCount({ current, total }: { current: number; total: number }) {
	const incoming = total - current
	return (
		<span className='inline-flex shrink-0 items-center gap-1.5 text-xs leading-4'>
			{(current > 0 || incoming === 0) && (
				<span className='text-muted-foreground'>{formatBoardTaskCount(current)}</span>
			)}
			{incoming > 0 && (
				<span
					className='font-semibold text-choice-success'
					title={`Прибавится после сохранения: ${formatBoardTaskCount(incoming)}`}
				>
					+ ещё {current > 0 ? incoming : formatBoardTaskCount(incoming)}
				</span>
			)}
		</span>
	)
}

export function ColumnDraftRow({
	column,
	taskCount,
	selected,
	disabled,
	sortingDisabled = false,
	mobile,
	position,
	columnCount,
	moveDisabled,
	onMove,
	deleting = false,
	canDelete,
	onSelect,
	onChange,
	onDelete,
}: {
	column: ColumnDraft
	taskCount: number
	selected: boolean
	disabled: boolean
	sortingDisabled?: boolean
	mobile: boolean
	position: number
	columnCount: number
	moveDisabled: boolean
	onMove: (position: number) => void
	deleting?: boolean
	canDelete: boolean
	onSelect: () => void
	onChange: (patch: Partial<ColumnDraft>) => void
	onDelete: () => void
}) {
	const [editing, setEditing] = useState(!column.title && !column.isNew)
	const input = useRef<HTMLInputElement>(null)
	const row = useRef<HTMLDivElement>(null)
	const mobilePosition = mobile ? position : null
	const previousMobilePosition = useRef<number | null>(null)
	const originalTitle = useRef(column.title)
	const fieldId = useId()
	const errorId = `${fieldId}-error`
	const isNew = column.isNew === true
	const title = column.title.trim() || 'Новая колонка'
	const color = columnColors[column.color]
	const invalidTitle = !column.title.trim()
	const selectedControlClassName =
		mobile && selected
			? 'border max-md:border-board-column-control-border max-md:bg-board-column-control max-md:text-foreground max-md:hover:border-board-column-ring max-md:hover:bg-board-column-control max-md:hover:text-foreground max-md:focus-visible:border-board-column-ring max-md:focus-visible:ring-board-column-ring/50 max-md:disabled:opacity-40 max-md:dark:border-board-column-control-border max-md:dark:bg-board-column-control max-md:dark:hover:bg-board-column-control'
			: undefined
	const deleteReason = column.isSystem
		? 'Системная колонка используется статусами задач'
		: !canDelete
			? 'На доске должна оставаться хотя бы одна колонка'
			: undefined
	const {
		attributes,
		listeners,
		setNodeRef,
		setActivatorNodeRef,
		transform,
		transition,
		isDragging,
	} = useSortable({
		id: column.localId,
		disabled: disabled || sortingDisabled,
	})

	useEffect(() => {
		// На телефоне прокручиваем к колонке при открытии и перемещении.
		// Прокрутка при выборе сдвигает кнопку между касанием и кликом.
		const reveal =
			mobilePosition === null || previousMobilePosition.current !== mobilePosition
		previousMobilePosition.current = mobilePosition
		if (selected && reveal) row.current?.scrollIntoView?.({ block: 'nearest' })
	}, [mobilePosition, selected])

	useEffect(() => {
		if (!editing && !isNew) return
		const frame = requestAnimationFrame(() => {
			input.current?.focus()
			if (editing) input.current?.select()
		})
		return () => cancelAnimationFrame(frame)
	}, [editing, isNew])

	const finishRenaming = (value = column.title) => {
		const nextTitle = value.trim()
		if (!nextTitle) return
		if (nextTitle !== column.title) onChange({ title: nextTitle })
		setEditing(false)
	}

	const grip = (
		<Button
			ref={setActivatorNodeRef}
			type='button'
			variant='ghost'
			size='icon'
			className='touch-none cursor-grab text-muted-foreground active:cursor-grabbing'
			disabled={disabled || sortingDisabled}
			{...attributes}
			{...listeners}
			aria-label={`Переместить колонку «${title}»`}
		>
			<GripVertical aria-hidden />
		</Button>
	)

	return (
		<div
			ref={(element) => {
				row.current = element
				setNodeRef(element)
			}}
			style={{ transform: CSS.Transform.toString(transform), transition }}
			onPointerDownCapture={() => {
				if (!disabled) onSelect()
			}}
			onFocusCapture={() => {
				if (!disabled) onSelect()
			}}
			className={cn(
				'relative min-w-0 motion-reduce:transition-none',
				isNew
					? mobile
						? 'flex flex-col gap-3 bg-primary/5 p-3'
						: 'flex flex-col gap-3 bg-primary/5 p-4'
					: mobile
						? 'flex flex-col gap-3 bg-card p-3'
						: 'flex min-h-16 flex-wrap items-center gap-2 px-3 py-2.5',
				selected &&
					(mobile
						? 'bg-board-column-selected ring-2 ring-board-column-ring ring-inset'
						: 'ring-1 ring-primary ring-inset'),
				selected && !isNew && !mobile && 'bg-primary/10',
				isDragging && 'z-10 opacity-40',
			)}
		>
			{isNew ? (
				<>
					<div className='flex min-w-0 items-center gap-2'>
						{!mobile && grip}
						<p
							className={cn(
								'min-w-0 text-sm leading-5 font-semibold',
								mobile && 'text-lg leading-6',
							)}
						>
							Новая колонка
						</p>
						<div className='ml-auto flex min-w-0 flex-wrap items-center justify-end gap-2'>
							{taskCount > 0 && (
								<ColumnTaskCount current={column.taskCount} total={taskCount} />
							)}
							<span className='text-xs leading-4 text-primary'>Не сохранена</span>
						</div>
					</div>
					<div
						className={cn(
							'min-w-0 items-end gap-3',
							mobile ? 'grid grid-cols-[minmax(0,1fr)_44px]' : 'flex flex-wrap',
						)}
					>
						<div
							className={cn(
								'min-w-0 space-y-1.5',
								mobile ? 'col-span-2' : 'flex-1 basis-48',
							)}
						>
							<Label htmlFor={fieldId} required className='leading-5'>
								Название
							</Label>
							<Input
								ref={input}
								id={fieldId}
								aria-label='Название новой колонки'
								className={cn(
									mobile ? 'h-11 bg-background' : 'h-10',
									selectedControlClassName,
								)}
								value={column.title}
								maxLength={100}
								disabled={disabled}
								aria-required
								placeholder='Название колонки'
								onChange={(event) => onChange({ title: event.target.value })}
								onKeyDown={(event) => {
									if (event.key === 'Enter') event.preventDefault()
								}}
							/>
						</div>
						<div
							className={mobile ? 'flex min-w-0 flex-col gap-1.5' : 'min-w-0 space-y-1.5'}
						>
							<Label htmlFor={`${fieldId}-color`} className='leading-5'>
								Цвет
							</Label>
							<ColumnColorPicker
								id={`${fieldId}-color`}
								className={cn(selectedControlClassName, mobile && 'w-full')}
								column={column}
								disabled={disabled}
								onChange={(color) => onChange({ color })}
							/>
						</div>
						<Button
							type='button'
							variant='outline'
							size='icon-lg'
							className={selectedControlClassName}
							disabled={disabled || !canDelete}
							onClick={onDelete}
							aria-label={`Отменить добавление колонки «${title}»`}
						>
							<X aria-hidden />
						</Button>
					</div>
					<p className='text-xs leading-4 text-muted-foreground'>
						{mobile
							? 'Измените порядок кнопками ниже. Колонка добавится после сохранения настроек.'
							: newColumnHint}
					</p>
				</>
			) : (
				<>
					{!mobile && grip}
					<div className={mobile ? 'flex min-w-0 items-center gap-2' : 'contents'}>
						<TooltipProvider>
							<Tooltip>
								<TooltipTrigger asChild>
									<span
										role='img'
										aria-label={`Цвет колонки: ${color.label}`}
										tabIndex={0}
										className={cn(
											'size-2 shrink-0 rounded-full outline-none focus-visible:ring-2 focus-visible:ring-ring',
											color.className,
										)}
									/>
								</TooltipTrigger>
								<TooltipContent side='top' sideOffset={8}>
									{color.label}
								</TooltipContent>
							</Tooltip>
						</TooltipProvider>
						<div className='min-w-0 flex-1 basis-24'>
							{editing ? (
								<div className='space-y-1'>
									<Input
										ref={input}
										aria-label='Название колонки'
										data-board-column-rename
										className={cn(mobile && 'bg-background', selectedControlClassName)}
										aria-invalid={invalidTitle || undefined}
										aria-describedby={invalidTitle ? errorId : undefined}
										value={column.title}
										maxLength={100}
										disabled={disabled}
										placeholder='Название колонки'
										onChange={(event) => onChange({ title: event.target.value })}
										onBlur={(event) => finishRenaming(event.currentTarget.value)}
										onKeyDown={(event) => {
											if (event.key === 'Enter') {
												event.preventDefault()
												finishRenaming(event.currentTarget.value)
											}
											if (event.key === 'Escape') {
												event.preventDefault()
												event.stopPropagation()
												onChange({ title: originalTitle.current })
												setEditing(false)
											}
										}}
									/>
									{invalidTitle && (
										<p id={errorId} className='text-xs leading-4 text-destructive'>
											Укажите название колонки.
										</p>
									)}
								</div>
							) : (
								<p
									className='truncate text-sm leading-5 font-normal max-md:text-lg max-md:leading-6 max-md:font-semibold'
									title={column.title}
								>
									{column.title}
								</p>
							)}
						</div>
						<ColumnTaskCount current={column.taskCount} total={taskCount} />
					</div>
					<div className='ml-auto flex items-center gap-1 max-md:ml-0 max-md:w-full max-md:gap-2'>
						<ColumnColorPicker
							column={column}
							className={cn(
								'max-md:min-w-0 max-md:flex-1 max-md:px-2.5 max-md:font-normal max-md:text-muted-foreground max-md:[&_svg]:size-5',
								selectedControlClassName,
							)}
							disabled={disabled}
							onChange={(color) => onChange({ color })}
						/>
						<Button
							type='button'
							variant={mobile ? 'outline' : 'ghost'}
							size='icon'
							className={cn(
								'max-md:w-auto max-md:min-w-0 max-md:flex-1 max-md:gap-2 max-md:px-2.5 max-md:font-normal max-md:text-muted-foreground max-md:[&_svg]:size-5',
								selectedControlClassName,
							)}
							disabled={disabled}
							onPointerDown={(event) => {
								if (editing) event.preventDefault()
							}}
							onClick={() => {
								if (editing) finishRenaming()
								else {
									originalTitle.current = column.title
									setEditing(true)
								}
							}}
							aria-label={
								editing
									? `Завершить переименование колонки «${title}»`
									: `Переименовать колонку «${title}»`
							}
						>
							{editing ? <Check aria-hidden /> : <Pencil aria-hidden />}
							{mobile && <span>{editing ? 'Готово' : 'Название'}</span>}
						</Button>
						<TooltipProvider>
							<Tooltip>
								<TooltipTrigger asChild>
									<span
										className='inline-flex'
										tabIndex={deleteReason && !disabled ? 0 : undefined}
										aria-label={deleteReason}
									>
										<Button
											type='button'
											variant='ghost'
											size='icon'
											disabled={disabled || !!deleteReason}
											onClick={onDelete}
											aria-label={`Удалить колонку «${title}»`}
											className={cn(
												selectedControlClassName,
												'border border-transparent text-destructive hover:bg-destructive/10 hover:text-destructive max-md:[&_svg]:size-5',
												mobile &&
													selected &&
													'max-md:text-destructive max-md:hover:text-destructive',
												deleting &&
													'border-destructive bg-destructive/10 text-destructive',
											)}
										>
											<Trash2 aria-hidden />
										</Button>
									</span>
								</TooltipTrigger>
								<TooltipContent>
									{deleteReason ?? `Удалить колонку «${title}»`}
								</TooltipContent>
							</Tooltip>
						</TooltipProvider>
					</div>
				</>
			)}
			{mobile && (
				<div
					className='grid grid-cols-2 gap-2 border-t border-border pt-3'
					role='group'
					aria-label={`Порядок колонки «${title}»`}
				>
					{[
						{ label: 'Выше', Icon: ArrowUp, target: position - 1 },
						{ label: 'Ниже', Icon: ArrowDown, target: position + 1 },
						{ label: 'В начало', Icon: ChevronsUp, target: 0 },
						{ label: 'В конец', Icon: ChevronsDown, target: columnCount - 1 },
					].map(({ label, Icon, target }) => (
						<Button
							key={label}
							type='button'
							variant='outline'
							className={cn('min-w-0 gap-2 px-2.5 font-normal', selectedControlClassName)}
							disabled={
								moveDisabled || target < 0 || target >= columnCount || target === position
							}
							onClick={() => onMove(target)}
						>
							<Icon
								aria-hidden
								className={cn(
									'size-5 text-muted-foreground',
									selected && 'text-foreground',
								)}
							/>
							{label}
						</Button>
					))}
				</div>
			)}
		</div>
	)
}

export function ColumnDraftPreview({
	column,
	taskCount,
}: {
	column: ColumnDraft
	taskCount: number
}) {
	const color = columnColors[column.color]
	return (
		<div
			aria-hidden
			className={cn(
				'pointer-events-none min-w-0 rounded-[var(--radius-control)] bg-card shadow-lg ring-1 ring-primary',
				column.isNew
					? 'flex flex-col gap-3 p-4'
					: 'flex min-h-16 flex-wrap items-center gap-2 px-3 py-2.5',
			)}
		>
			{column.isNew ? (
				<>
					<div className='flex min-w-0 items-center gap-2'>
						<span className='flex size-11 shrink-0 items-center justify-center text-muted-foreground'>
							<GripVertical className='size-4' />
						</span>
						<p className='text-sm leading-5 font-semibold'>Новая колонка</p>
						<div className='ml-auto flex min-w-0 flex-wrap items-center justify-end gap-2'>
							{taskCount > 0 && (
								<ColumnTaskCount current={column.taskCount} total={taskCount} />
							)}
							<span className='text-xs leading-4 text-primary'>Не сохранена</span>
						</div>
					</div>
					<div className='flex min-w-0 flex-wrap items-end gap-3'>
						<div className='min-w-0 flex-1 basis-48 space-y-1.5'>
							<Label required className='leading-5'>
								Название
							</Label>
							<p className='h-10 truncate rounded-[var(--radius-control)] border border-input px-3 py-2 text-sm leading-6'>
								{column.title || 'Название колонки'}
							</p>
						</div>
						<div className='space-y-1.5'>
							<p className='text-sm leading-5 font-medium'>Цвет</p>
							<span className='flex h-11 items-center gap-2 rounded-[var(--radius-control)] border border-input px-3 text-sm font-medium'>
								<span className={cn('size-3 rounded-full', color.className)} />
								{color.label}
								<Palette className='size-4' />
							</span>
						</div>
						<span className='flex size-11 shrink-0 items-center justify-center rounded-[var(--radius-control)] border bg-background shadow-xs dark:border-input dark:bg-input/30'>
							<X className='size-4' />
						</span>
					</div>
					<p className='text-xs leading-4 text-muted-foreground'>{newColumnHint}</p>
				</>
			) : (
				<>
					<span className='flex size-11 shrink-0 items-center justify-center text-muted-foreground'>
						<GripVertical className='size-4' />
					</span>
					<span className={cn('size-2 shrink-0 rounded-full', color.className)} />
					<div className='min-w-0 flex-1 basis-24'>
						<p className='truncate text-sm leading-5'>{column.title}</p>
					</div>
					<ColumnTaskCount current={column.taskCount} total={taskCount} />
					<div className='ml-auto flex items-center gap-1'>
						<span className='flex h-11 shrink-0 items-center gap-2 rounded-[var(--radius-control)] border px-4 text-sm font-medium'>
							<Palette className='size-4' />
							Цвет
						</span>
						<span className='flex size-11 shrink-0 items-center justify-center'>
							<Pencil className='size-4' />
						</span>
						<span className='flex size-11 shrink-0 items-center justify-center'>
							<Trash2 className='size-4 text-destructive' />
						</span>
					</div>
				</>
			)}
		</div>
	)
}
