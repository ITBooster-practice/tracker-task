import '@/test/mocks/api/boards-service.mock'

import { boardsServiceMock } from '@/test/mocks/api/boards-service.mock'
import {
	createBoardListItemFixture,
	createBoardTaskFixture,
	createBoardViewFixture,
} from '@/test/mocks/api/boards.fixtures'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import {
	act,
	cleanup,
	fireEvent,
	render,
	screen,
	waitFor,
	within,
} from '@testing-library/react'
import { StrictMode, useState } from 'react'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'

import type { BoardView } from '@repo/types'
import { toast } from '@repo/ui'

import { toBoardColumnsViewModel } from '@/views/boards/model/adapters'
import { BoardAddColumn } from '@/views/boards/ui/board-add-column'
import { BoardColumn } from '@/views/boards/ui/board-column'
import { BoardEditorDialog } from '@/views/boards/ui/board-editor-dialog'
import { boardsKeys, useBoardsList } from '@/shared/api/use-boards'

let client: QueryClient
beforeEach(() => {
	vi.stubGlobal('matchMedia', () => ({
		matches: true,
		addEventListener: vi.fn(),
		removeEventListener: vi.fn(),
	}))
	vi.stubGlobal(
		'ResizeObserver',
		class {
			observe() {}
			unobserve() {}
			disconnect() {}
		},
	)
	Object.values(boardsServiceMock).forEach((mock) => mock.mockReset())
	client = new QueryClient({
		defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
	})
})
afterEach(() => {
	cleanup()
	client.clear()
	vi.unstubAllGlobals()
})
const Wrapper = ({ children }: React.PropsWithChildren) => (
	<QueryClientProvider client={client}>{children}</QueryClientProvider>
)
const view = () => {
	const value = createBoardViewFixture()
	value.columns.push({
		...value.columns[0]!,
		id: 'done',
		key: 'DONE',
		title: 'Готово',
		position: 1,
		tasks: [],
	})
	return value
}
const chainView = () => {
	const board = view()
	board.columns[1]!.title = 'В работе'
	board.columns[1]!.key = 'IN_PROGRESS'
	board.columns[1]!.tasks = [
		createBoardTaskFixture({ id: 'second-task', boardColumnId: 'done' }),
	]
	board.columns.push({
		...board.columns[1]!,
		id: 'final',
		key: 'DONE',
		title: 'Готово',
		position: 2,
		tasks: [],
	})
	return board
}
const click = async (element: HTMLElement) => {
	await act(async () => {
		fireEvent.click(element)
	})
}
const change = async (element: HTMLElement, value: string) => {
	await act(async () => {
		fireEvent.change(element, { target: { value } })
	})
}
const keyDown = async (element: HTMLElement, key: string) => {
	await act(async () => {
		fireEvent.keyDown(element, { key })
	})
}
const renderEditor = (board: BoardView = view(), onClose = vi.fn()) => {
	render(
		<BoardEditorDialog
			teamId='team-1'
			projectId='project-1'
			view={board}
			onClose={onClose}
		/>,
		{ wrapper: Wrapper },
	)
	return onClose
}

function holdOverlayExit() {
	const getStyles = window.getComputedStyle.bind(window)
	vi.stubGlobal('CSS', { ...globalThis.CSS, escape: (value: string) => value })
	vi.stubGlobal('getComputedStyle', (element: Element, pseudo?: string | null) => {
		const styles = getStyles(element, pseudo)
		if (element.matches('[data-slot="dialog-content"], [data-slot="sheet-content"]'))
			Object.defineProperty(styles, 'animationName', {
				get: () =>
					element.getAttribute('data-state') === 'closed' ? 'board-exit' : 'board-enter',
			})
		return styles
	})
}

function completeOverlayExit(content: HTMLElement) {
	const event = new Event('animationend', { bubbles: true })
	Object.defineProperty(event, 'animationName', { value: 'board-exit' })
	fireEvent(content, event)
}

it.each([true, false])(
	'завершает закрытие настроек только после exit-анимации (desktop=%s)',
	async (desktop) => {
		vi.stubGlobal('matchMedia', () => ({
			matches: desktop,
			addEventListener: vi.fn(),
			removeEventListener: vi.fn(),
		}))
		holdOverlayExit()
		const onClose = renderEditor()
		const content = screen.getByRole('dialog')
		await click(screen.getByRole('button', { name: 'Отмена' }))
		expect(content.getAttribute('data-state')).toBe('closed')
		expect(content.isConnected).toBe(true)
		expect(onClose).not.toHaveBeenCalled()
		completeOverlayExit(content)
		await waitFor(() => expect(onClose).toHaveBeenCalledOnce())
	},
)

it('сохраняет доску в кэше до закрытия подтверждения архивации', async () => {
	holdOverlayExit()
	const board = view()
	const key = boardsKeys.list('team-1', 'project-1')
	client.setQueryData(key, [board.board])
	boardsServiceMock.archive.mockResolvedValue(undefined)
	const onClose = renderEditor(board)
	await click(screen.getByRole('button', { name: 'Архивировать доску' }))
	await click(screen.getByRole('button', { name: 'Архивировать доску' }))
	const content = screen.getByRole('dialog')
	await waitFor(() => expect(content.getAttribute('data-state')).toBe('closed'))
	expect(client.getQueryData(key)).toEqual([board.board])
	expect(onClose).not.toHaveBeenCalled()
	completeOverlayExit(content)
	await waitFor(() => expect(onClose).toHaveBeenCalledOnce())
	await waitFor(() => expect(client.getQueryData(key)).toEqual([]))
})

const save = () => click(screen.getByRole('button', { name: 'Сохранить изменения' }))

it('открывает ровно один новый черновик, сохраняет его только после ввода названия', async () => {
	const board = view()
	const onClose = vi.fn()
	boardsServiceMock.update.mockResolvedValue(createBoardListItemFixture())
	const props = {
		teamId: 'team-1',
		projectId: 'project-1',
		view: board,
		addColumnOnOpen: true,
		onClose,
	}
	const { rerender } = render(
		<StrictMode>
			<BoardEditorDialog {...props} />
		</StrictMode>,
		{ wrapper: Wrapper },
	)
	const name = screen.getByRole('textbox', { name: 'Название новой колонки' })
	await waitFor(() => expect(document.activeElement).toBe(name))
	expect(name).toHaveProperty('value', '')
	expect(screen.getByRole('button', { name: 'Сохранить изменения' })).toHaveProperty(
		'disabled',
		true,
	)
	expect(boardsServiceMock.update).not.toHaveBeenCalled()
	rerender(
		<StrictMode>
			<BoardEditorDialog {...props} view={structuredClone(board)} />
		</StrictMode>,
	)
	expect(screen.getAllByRole('textbox', { name: 'Название новой колонки' })).toHaveLength(
		1,
	)
	await change(name, 'Релиз')
	await save()
	await waitFor(() => expect(onClose).toHaveBeenCalledOnce())
	const payload = boardsServiceMock.update.mock.calls[0]![3]
	expect(payload.columns).toHaveLength(board.columns.length + 1)
	expect(payload.columns?.filter((column) => !column.id)).toEqual([
		expect.objectContaining({
			title: 'Релиз',
			key: expect.stringMatching(/^column_/),
			color: 'gray',
		}),
	])
	expect(boardsServiceMock.update).toHaveBeenCalledOnce()
})

it.each([true, false])(
	'возвращает фокус на блок добавления после отмены (desktop=%s)',
	async (desktop) => {
		vi.stubGlobal('matchMedia', () => ({
			matches: desktop,
			addEventListener: vi.fn(),
			removeEventListener: vi.fn(),
		}))
		const board = view()
		const original = structuredClone(board)
		function Harness() {
			const [open, setOpen] = useState(false)
			return (
				<>
					<BoardAddColumn disabled={open} onAdd={() => setOpen(true)} />
					{open && (
						<BoardEditorDialog
							teamId='team-1'
							projectId='project-1'
							view={board}
							addColumnOnOpen
							onClose={() => setOpen(false)}
						/>
					)}
				</>
			)
		}
		render(<Harness />, { wrapper: Wrapper })
		const trigger = screen.getByRole('button', { name: 'Добавить колонку' })
		await click(trigger)
		const name = screen.getByRole('textbox', { name: 'Название новой колонки' })
		await waitFor(() => expect(document.activeElement).toBe(name))
		await click(screen.getByRole('button', { name: 'Отмена' }))
		await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
		await waitFor(() => expect(document.activeElement).toBe(trigger))
		expect(board).toEqual(original)
		expect(boardsServiceMock.update).not.toHaveBeenCalled()
	},
)

it('не добавляет стартовый черновик сверх лимита 50 колонок', () => {
	const board = view()
	board.columns = Array.from({ length: 50 }, (_, index) => ({
		...board.columns[0]!,
		id: `column-${index}`,
		key: `COLUMN_${index}`,
		title: `Колонка ${index}`,
		position: index,
		tasks: [],
	}))
	render(
		<BoardEditorDialog
			teamId='team-1'
			projectId='project-1'
			view={board}
			addColumnOnOpen
			onClose={vi.fn()}
		/>,
		{ wrapper: Wrapper },
	)
	expect(screen.queryByRole('textbox', { name: 'Название новой колонки' })).toBeNull()
	expect(screen.getByRole('button', { name: 'Добавить колонку' })).toHaveProperty(
		'disabled',
		true,
	)
})
const markForRemoval = async (title: string, destination: string) => {
	await click(screen.getByRole('button', { name: `Удалить колонку «${title}»` }))
	await click(screen.getByRole('radio', { name: destination }))
	await click(screen.getByRole('button', { name: 'Удалить при сохранении' }))
}

it('переводит фокус из меню в настройки и возвращает его после отмены', async () => {
	const board = view()
	function Harness() {
		const [open, setOpen] = useState(false)
		return (
			<>
				<BoardColumn
					headerOnly
					column={toBoardColumnsViewModel(board)[0]!}
					onOpenTask={vi.fn()}
					activeDragTaskId={null}
					onConfigure={() => setOpen(true)}
				/>
				{open && (
					<BoardEditorDialog
						teamId='team-1'
						projectId='project-1'
						view={board}
						selectedColumnId={board.columns[0]!.id}
						onClose={() => setOpen(false)}
					/>
				)}
			</>
		)
	}
	render(<Harness />, { wrapper: Wrapper })
	const trigger = screen.getByRole('button', { name: 'Меню колонки «To do»' })
	await keyDown(trigger, 'Enter')
	await click(screen.getByRole('menuitem', { name: 'Настроить колонку' }))
	await waitFor(() =>
		expect(document.activeElement).toBe(
			screen.getByRole('textbox', { name: 'Название доски' }),
		),
	)
	await click(screen.getByRole('button', { name: 'Отмена' }))
	await waitFor(() => expect(document.activeElement).toBe(trigger))
})

it('сохраняет название, цвета, новую колонку и перенос задач одним запросом', async () => {
	const board = view(),
		original = structuredClone(board)
	boardsServiceMock.update.mockResolvedValue(createBoardListItemFixture())
	const close = renderEditor(board)
	await click(screen.getByRole('button', { name: 'Переименовать колонку «To do»' }))
	await change(screen.getByRole('textbox', { name: 'Название колонки' }), 'План')
	await keyDown(screen.getByRole('textbox', { name: 'Название колонки' }), 'Enter')
	await click(screen.getByRole('button', { name: 'Изменить цвет колонки «Готово»' }))
	await click(screen.getByRole('radio', { name: 'Красный' }))
	await click(screen.getByRole('button', { name: 'Добавить колонку' }))
	await change(screen.getByRole('textbox', { name: 'Название новой колонки' }), 'Релиз')
	await click(screen.getByRole('button', { name: 'Изменить цвет колонки «Релиз»' }))
	await click(screen.getByRole('radio', { name: 'Фиолетовый' }))
	await markForRemoval('План', 'Релиз')
	expect(boardsServiceMock.update).not.toHaveBeenCalled()
	expect(board).toEqual(original)
	await save()
	await waitFor(() => expect(close).toHaveBeenCalledOnce())
	expect(boardsServiceMock.update).toHaveBeenCalledExactlyOnceWith(
		'team-1',
		'project-1',
		board.board.id,
		expect.objectContaining({
			expectedUpdatedAt: board.board.updatedAt,
			columnSnapshot: board.columns.map(({ id, updatedAt }) => ({ id, updatedAt })),
			columns: [
				expect.objectContaining({ id: 'done', title: 'Готово', color: 'red' }),
				expect.objectContaining({
					title: 'Релиз',
					key: expect.stringMatching(/^column_/),
					color: 'violet',
				}),
			],
			removedColumns: [
				{ id: board.columns[0]!.id, targetKey: expect.stringMatching(/^column_/) },
			],
		}),
	)
	const payload = boardsServiceMock.update.mock.calls[0]![3]
	expect(payload.removedColumns?.[0]?.targetKey).toBe(payload.columns?.[1]?.key)
})

it('подтверждает переименование по Enter и Check, восстанавливает исходное имя по Escape', async () => {
	const onClose = renderEditor()
	await click(screen.getByRole('button', { name: 'Переименовать колонку «To do»' }))
	await change(screen.getByRole('textbox', { name: 'Название колонки' }), 'План')
	await keyDown(screen.getByRole('textbox', { name: 'Название колонки' }), 'Enter')
	await click(screen.getByRole('button', { name: 'Переименовать колонку «План»' }))
	await change(screen.getByRole('textbox', { name: 'Название колонки' }), 'Спринт')
	await click(
		screen.getByRole('button', { name: 'Завершить переименование колонки «Спринт»' }),
	)
	await click(screen.getByRole('button', { name: 'Переименовать колонку «Спринт»' }))
	await change(screen.getByRole('textbox', { name: 'Название колонки' }), 'Не сохранять')
	await keyDown(screen.getByRole('textbox', { name: 'Название колонки' }), 'Escape')
	expect(
		screen.getByRole('button', { name: 'Переименовать колонку «Спринт»' }),
	).toBeDefined()
	expect(screen.getByRole('dialog')).toBeDefined()
	expect(onClose).not.toHaveBeenCalled()
	expect(boardsServiceMock.update).not.toHaveBeenCalled()
})

it('оставляет новую колонку раскрытым черновиком после ввода, Enter и выбора цвета', async () => {
	renderEditor()
	await click(screen.getByRole('button', { name: 'Добавить колонку' }))
	const input = screen.getByRole('textbox', { name: 'Название новой колонки' })
	await change(input, 'Релиз')
	await keyDown(input, 'Enter')
	expect(screen.getByRole('textbox', { name: 'Название новой колонки' })).toHaveProperty(
		'value',
		'Релиз',
	)
	await click(screen.getByRole('button', { name: 'Изменить цвет колонки «Релиз»' }))
	expect(screen.getByRole('radiogroup', { name: 'Цвет колонки «Релиз»' })).toBeDefined()
	await click(screen.getByRole('radio', { name: 'Зелёный' }))
	expect(screen.getByRole('textbox', { name: 'Название новой колонки' })).toHaveProperty(
		'value',
		'Релиз',
	)
	await click(screen.getByRole('button', { name: 'Отменить добавление колонки «Релиз»' }))
	expect(screen.queryByRole('textbox', { name: 'Название новой колонки' })).toBeNull()
	expect(boardsServiceMock.update).not.toHaveBeenCalled()
})

it.each([767, 768])(
	'размещает палитру внутри области прокрутки только у нижней панели при ширине %spx',
	async (width) => {
		vi.stubGlobal('matchMedia', (query: string) => ({
			matches: query === '(max-width: 767px)' && width < 768,
			addEventListener: vi.fn(),
			removeEventListener: vi.fn(),
		}))
		const onClose = renderEditor()
		const editor = screen.getByRole('dialog', { name: 'Настроить доску' })
		const trigger = screen.getByRole('button', { name: 'Изменить цвет колонки «To do»' })
		await click(trigger)
		const palette = screen.getByRole('dialog', { name: 'Цвет колонки' })
		expect(editor.contains(palette)).toBe(width < 768)
		expect(palette.hasAttribute('data-centered')).toBe(width < 768)
		expect(Boolean(document.querySelector('[data-slot=popover-overlay]'))).toBe(
			width < 768,
		)
		if (width < 768) {
			expect(palette.hasAttribute('data-vaul-no-drag')).toBe(true)
			await keyDown(
				within(palette).getByRole('button', { name: 'Закрыть палитру' }),
				'Escape',
			)
			await waitFor(() => expect(trigger.getAttribute('aria-expanded')).toBe('false'))
			expect(editor.getAttribute('data-state')).toBe('open')
			expect(onClose).not.toHaveBeenCalled()
		}
	},
)

it('закрывает палитру без изменения выбранного цвета', async () => {
	boardsServiceMock.update.mockResolvedValue(createBoardListItemFixture())
	renderEditor()
	const trigger = screen.getByRole('button', { name: 'Изменить цвет колонки «To do»' })
	await click(trigger)
	expect(trigger.getAttribute('aria-expanded')).toBe('true')
	expect(screen.getByRole('radio', { name: 'Синий' }).getAttribute('aria-checked')).toBe(
		'true',
	)
	await click(screen.getByRole('button', { name: 'Закрыть палитру' }))
	await waitFor(() =>
		expect(screen.queryByRole('radiogroup', { name: 'Цвет колонки «To do»' })).toBeNull(),
	)
	expect(trigger.getAttribute('aria-expanded')).toBe('false')
	await waitFor(() => expect(document.activeElement).toBe(trigger))
	await save()
	await waitFor(() => expect(boardsServiceMock.update).toHaveBeenCalledOnce())
	expect(boardsServiceMock.update.mock.calls[0]![3].columns?.[0]).toMatchObject({
		color: 'blue',
	})
})

it('не подтверждает непустое удаление до выбора назначения и не записывает изменения сразу', async () => {
	const board = view(),
		baseline = structuredClone(board)
	renderEditor(board)
	await click(screen.getByRole('button', { name: 'Удалить колонку «To do»' }))
	const panel = screen.getByRole('group', { name: 'Подтверждение удаления колонки' })
	expect(
		within(panel).getByRole('button', { name: 'Удалить при сохранении' }),
	).toHaveProperty('disabled', true)
	expect(screen.getByRole('button', { name: 'Сохранить изменения' })).toHaveProperty(
		'disabled',
		true,
	)
	await click(within(panel).getByRole('radio', { name: 'Готово' }))
	await click(within(panel).getByRole('button', { name: 'Удалить при сохранении' }))
	expect(screen.getByText(/To do · будет удалена/)).toBeDefined()
	expect(
		screen.getByRole('button', { name: 'Отменить удаление колонки «To do»' }),
	).toBeDefined()
	expect(boardsServiceMock.update).not.toHaveBeenCalled()
	expect(board).toEqual(baseline)
})

it.each(['пустую', 'непустую'])(
	'отменяет пометку удаления: %s колонку снова сохраняет активной',
	async (kind) => {
		const board = view(),
			title = kind === 'пустую' ? 'Готово' : 'To do'
		boardsServiceMock.update.mockResolvedValue(createBoardListItemFixture())
		renderEditor(board)
		if (kind === 'пустую')
			await click(screen.getByRole('button', { name: `Удалить колонку «${title}»` }))
		else await markForRemoval(title, 'Готово')
		await click(
			screen.getByRole('button', { name: `Отменить удаление колонки «${title}»` }),
		)
		expect(
			screen.getByRole('button', { name: `Удалить колонку «${title}»` }),
		).toHaveProperty('disabled', false)
		await save()
		await waitFor(() => expect(boardsServiceMock.update).toHaveBeenCalledOnce())
		expect(boardsServiceMock.update.mock.calls[0]![3]).toMatchObject({
			columns: board.columns.map(({ id, key, title, color }) => ({
				id,
				key,
				title,
				color,
			})),
			removedColumns: [],
		})
	},
)

it('помечает пустую колонку до сохранения и отправляет защиту от появления задач', async () => {
	const board = view()
	boardsServiceMock.update.mockResolvedValue(createBoardListItemFixture())
	const close = renderEditor(board)
	await click(screen.getByRole('button', { name: 'Удалить колонку «Готово»' }))
	expect(
		screen.queryByRole('radiogroup', { name: 'Колонка для переноса задач' }),
	).toBeNull()
	expect(screen.getByText(/Готово · будет удалена/)).toBeDefined()
	expect(boardsServiceMock.update).not.toHaveBeenCalled()
	await save()
	await waitFor(() => expect(close).toHaveBeenCalledOnce())
	expect(boardsServiceMock.update.mock.calls[0]![3].removedColumns).toEqual([
		{ id: 'done', targetKey: board.columns[0]!.key, requireEmpty: true },
	])
})

it.each([0, 4])(
	'показывает ожидаемую прибавку отдельно от исходных %i задач и убирает её при отмене',
	async (existing) => {
		const board = view()
		board.columns[0]!.tasks = Array.from({ length: 4 }, (_, index) =>
			createBoardTaskFixture({
				id: `source-${index}`,
				boardColumnId: board.columns[0]!.id,
			}),
		)
		board.columns[1]!.tasks = Array.from({ length: existing }, (_, index) =>
			createBoardTaskFixture({ id: `target-${index}`, boardColumnId: 'done' }),
		)
		renderEditor(board)
		await markForRemoval('To do', 'Готово')
		const destination = within(document.getElementById('column-draft-done')!)
		expect(destination.getByText(existing ? '+ ещё 4' : '+ ещё 4 задачи')).toBeDefined()
		if (existing) expect(destination.getByText('4 задачи')).toBeDefined()
		await click(screen.getByRole('button', { name: 'Отменить удаление колонки «To do»' }))
		expect(destination.getByText(existing ? '4 задачи' : '0 задач')).toBeDefined()
		expect(boardsServiceMock.update).not.toHaveBeenCalled()
	},
)

it('отмена удаления промежуточной колонки сохраняет перенос в восстановленную колонку', async () => {
	const board = chainView()
	boardsServiceMock.update.mockResolvedValue(createBoardListItemFixture())
	renderEditor(board)
	await markForRemoval('To do', 'В работе')
	await markForRemoval('В работе', 'Готово')
	expect(
		within(document.getElementById('column-draft-final')!).getByText('+ ещё 2 задачи'),
	).toBeDefined()
	await click(
		within(document.getElementById('column-draft-done')!).getByRole('button', {
			name: 'Отменить удаление колонки «В работе»',
		}),
	)
	const restored = within(document.getElementById('column-draft-done')!)
	expect(restored.getByText('1 задача')).toBeDefined()
	expect(restored.getByText('+ ещё 1')).toBeDefined()
	expect(
		within(document.getElementById('column-draft-final')!).getByText('0 задач'),
	).toBeDefined()
	await save()
	await waitFor(() => expect(boardsServiceMock.update).toHaveBeenCalledOnce())
	expect(boardsServiceMock.update.mock.calls[0]![3]).toMatchObject({
		columns: [
			expect.objectContaining({ id: 'done', key: 'IN_PROGRESS' }),
			expect.objectContaining({ id: 'final', key: 'DONE' }),
		],
		removedColumns: [{ id: board.columns[0]!.id, targetKey: 'IN_PROGRESS' }],
	})
})

it('сохраняет оба переноса цепочки в конечную активную колонку', async () => {
	const board = chainView()
	boardsServiceMock.update.mockResolvedValue(createBoardListItemFixture())
	renderEditor(board)
	await markForRemoval('To do', 'В работе')
	await markForRemoval('В работе', 'Готово')
	await save()
	await waitFor(() => expect(boardsServiceMock.update).toHaveBeenCalledOnce())
	expect(boardsServiceMock.update.mock.calls[0]![3]).toMatchObject({
		columns: [expect.objectContaining({ id: 'final', key: 'DONE' })],
		removedColumns: [
			{ id: board.columns[0]!.id, targetKey: 'DONE' },
			{ id: 'done', targetKey: 'DONE' },
		],
	})
})

it('при отмене новой колонки с входящим переносом требует новое назначение задач', async () => {
	const board = view()
	boardsServiceMock.update.mockResolvedValue(createBoardListItemFixture())
	renderEditor(board)
	await click(screen.getByRole('button', { name: 'Добавить колонку' }))
	await change(screen.getByRole('textbox', { name: 'Название новой колонки' }), 'Релиз')
	await markForRemoval('To do', 'Релиз')
	expect(screen.getByText('+ ещё 1 задача')).toBeDefined()
	await click(screen.getByRole('button', { name: 'Отменить добавление колонки «Релиз»' }))
	const panel = screen.getByRole('group', { name: 'Подтверждение удаления колонки' })
	expect(
		within(panel).getByRole('button', { name: 'Удалить при сохранении' }),
	).toHaveProperty('disabled', true)
	expect(screen.getByRole('textbox', { name: 'Название новой колонки' })).toHaveProperty(
		'value',
		'Релиз',
	)
	await click(within(panel).getByRole('radio', { name: 'Готово' }))
	await click(within(panel).getByRole('button', { name: 'Удалить при сохранении' }))
	expect(screen.queryByRole('textbox', { name: 'Название новой колонки' })).toBeNull()
	expect(boardsServiceMock.update).not.toHaveBeenCalled()
	await save()
	await waitFor(() => expect(boardsServiceMock.update).toHaveBeenCalledOnce())
	expect(boardsServiceMock.update.mock.calls[0]![3]).toMatchObject({
		columns: [expect.objectContaining({ id: 'done', key: 'DONE' })],
		removedColumns: [{ id: board.columns[0]!.id, targetKey: 'DONE' }],
	})
})

it('отмена окна оставляет настройки на сервере и исходные данные без изменений', async () => {
	const board = view(),
		original = structuredClone(board)
	const close = renderEditor(board)
	await change(screen.getByRole('textbox', { name: 'Название доски' }), 'Черновик')
	await click(screen.getByRole('button', { name: 'Удалить колонку «Готово»' }))
	await click(screen.getByRole('button', { name: 'Добавить колонку' }))
	await change(screen.getByRole('textbox', { name: 'Название новой колонки' }), 'Релиз')
	await click(screen.getByRole('button', { name: 'Отмена' }))
	await waitFor(() => expect(close).toHaveBeenCalledOnce())
	expect(boardsServiceMock.update).not.toHaveBeenCalled()
	expect(board).toEqual(original)
})

it('защищает системную колонку от удаления', async () => {
	const board = view()
	board.columns[0]!.isSystem = true
	renderEditor(board)
	expect(screen.getByRole('button', { name: 'Удалить колонку «To do»' })).toHaveProperty(
		'disabled',
		true,
	)
	expect(boardsServiceMock.update).not.toHaveBeenCalled()
})

it('защищает последнюю активную колонку после пометки других на удаление', async () => {
	renderEditor()
	await click(screen.getByRole('button', { name: 'Удалить колонку «Готово»' }))
	expect(screen.getByRole('button', { name: 'Удалить колонку «To do»' })).toHaveProperty(
		'disabled',
		true,
	)
	expect(
		screen.queryByRole('group', { name: 'Подтверждение удаления колонки' }),
	).toBeNull()
})

it('проверяет дубли названий до записи и сохраняет черновик при конфликте API', async () => {
	boardsServiceMock.update.mockRejectedValue({ statusCode: 409, message: 'Conflict' })
	renderEditor()
	await click(screen.getByRole('button', { name: 'Переименовать колонку «To do»' }))
	await change(screen.getByRole('textbox', { name: 'Название колонки' }), 'Готово')
	await keyDown(screen.getByRole('textbox', { name: 'Название колонки' }), 'Enter')
	expect(screen.getByRole('button', { name: 'Сохранить изменения' })).toHaveProperty(
		'disabled',
		true,
	)
	await act(async () => {
		fireEvent.submit(
			screen.getByRole('textbox', { name: 'Название доски' }).closest('form')!,
		)
	})
	await screen.findByRole('alert')
	expect(boardsServiceMock.update).not.toHaveBeenCalled()
	await click(
		screen.getAllByRole('button', { name: 'Переименовать колонку «Готово»' })[0]!,
	)
	await change(screen.getByRole('textbox', { name: 'Название колонки' }), 'Новый этап')
	await keyDown(screen.getByRole('textbox', { name: 'Название колонки' }), 'Enter')
	await save()
	await waitFor(() =>
		expect(screen.getByRole('alert').textContent).toContain('Настройки изменились'),
	)
	expect(
		screen.getByRole('button', { name: 'Переименовать колонку «Новый этап»' }),
	).toBeDefined()
})

it('блокирует повторную отправку и закрытие до окончания сохранения', async () => {
	let resolve!: (value: ReturnType<typeof createBoardListItemFixture>) => void
	boardsServiceMock.create.mockReturnValue(
		new Promise((yes) => {
			resolve = yes
		}),
	)
	const close = vi.fn()
	render(<BoardEditorDialog teamId='team-1' projectId='project-1' onClose={close} />, {
		wrapper: Wrapper,
	})
	await change(screen.getByRole('textbox', { name: 'Название доски' }), 'Итерация')
	const form = screen.getByRole('textbox', { name: 'Название доски' }).closest('form')!
	await act(async () => {
		fireEvent.submit(form)
		fireEvent.submit(form)
	})
	await waitFor(() => expect(boardsServiceMock.create).toHaveBeenCalledOnce())
	await click(screen.getByRole('button', { name: 'Close' }))
	expect(close).not.toHaveBeenCalled()
	expect(screen.getByRole('button', { name: 'Сохраняем…' })).toHaveProperty(
		'disabled',
		true,
	)
	await act(async () => resolve(createBoardListItemFixture()))
	await waitFor(() => expect(close).toHaveBeenCalledOnce())
})

it.each([0, 21])(
	'показывает последствия архивации с сохранёнными счётчиками для %s задач',
	async (count) => {
		const board = view()
		board.board.isDefault = true
		board.columns[0]!.tasks = Array.from({ length: count }, (_, index) =>
			createBoardTaskFixture({ id: `task-${index}` }),
		)
		renderEditor(board)
		await change(screen.getByRole('textbox', { name: 'Название доски' }), 'Черновик')
		await click(screen.getByRole('button', { name: 'Удалить колонку «Готово»' }))
		await click(screen.getByRole('button', { name: 'Архивировать доску' }))
		expect(screen.getByRole('dialog', { name: 'Архивировать доску' })).toBeDefined()
		expect(
			screen.getByText(`2 колонки · ${count === 21 ? '21 задача' : '0 задач'}`),
		).toBeDefined()
		expect(
			screen.getByText(
				count === 0
					? 'В архив перейдёт пустая доска'
					: 'В архив перейдут доска и 21 задача',
			),
		).toBeDefined()
		expect(screen.getByText(/Доска «Board».*её 2 колонки/)).toBeDefined()
		expect(
			screen.getByText('Несохранённые изменения настроек не будут применены.'),
		).toBeDefined()
		expect(boardsServiceMock.archive).not.toHaveBeenCalled()
		expect(boardsServiceMock.update).not.toHaveBeenCalled()
	},
)

it.each(['Отмена', 'Вернуться к настройкам', 'Escape'])(
	'возвращает черновик после %s в подтверждении архивации',
	async (action) => {
		const close = renderEditor()
		await change(screen.getByRole('textbox', { name: 'Название доски' }), 'Черновик')
		await click(screen.getByRole('button', { name: 'Удалить колонку «Готово»' }))
		await click(screen.getByRole('button', { name: 'Архивировать доску' }))
		if (action === 'Escape') await keyDown(screen.getByRole('dialog'), 'Escape')
		else await click(screen.getByRole('button', { name: action }))
		expect(screen.getByRole('textbox', { name: 'Название доски' })).toHaveProperty(
			'value',
			'Черновик',
		)
		expect(screen.getByText(/Будет удалено колонок: 1/)).toBeDefined()
		await waitFor(() =>
			expect(document.activeElement).toBe(
				screen.getByRole('button', { name: 'Архивировать доску' }),
			),
		)
		expect(close).not.toHaveBeenCalled()
		expect(boardsServiceMock.archive).not.toHaveBeenCalled()
	},
)

it('архивирует основную доску одним запросом без сохранения черновика и блокирует закрытие', async () => {
	const board = view()
	board.board.isDefault = true
	let resolve!: () => void
	boardsServiceMock.archive.mockReturnValue(
		new Promise<void>((done) => {
			resolve = done
		}),
	)
	const archived = vi.fn()
	const close = vi.fn()
	render(
		<BoardEditorDialog
			teamId='team-1'
			projectId='project-1'
			view={board}
			onClose={close}
			onArchived={archived}
		/>,
		{ wrapper: Wrapper },
	)
	await change(
		screen.getByRole('textbox', { name: 'Название доски' }),
		'Несохранённое имя',
	)
	await click(screen.getByRole('button', { name: 'Архивировать доску' }))
	const confirm = screen.getByRole('button', { name: 'Архивировать доску' })
	await act(async () => {
		fireEvent.click(confirm)
		fireEvent.click(confirm)
	})
	await waitFor(() => expect(boardsServiceMock.archive).toHaveBeenCalledOnce())
	expect(screen.getByRole('button', { name: 'Архивируем…' })).toHaveProperty(
		'disabled',
		true,
	)
	expect(screen.getByRole('button', { name: 'Отмена' })).toHaveProperty('disabled', true)
	expect(screen.getByRole('button', { name: 'Вернуться к настройкам' })).toHaveProperty(
		'disabled',
		true,
	)
	await keyDown(screen.getByRole('dialog'), 'Escape')
	expect(screen.getByRole('dialog', { name: 'Архивировать доску' })).toBeDefined()
	expect(close).not.toHaveBeenCalled()
	await act(async () => resolve())
	await waitFor(() => expect(archived).toHaveBeenCalledOnce())
	expect(close).toHaveBeenCalledOnce()
	expect(boardsServiceMock.archive).toHaveBeenCalledExactlyOnceWith(
		'team-1',
		'project-1',
		board.board.id,
		{ expectedUpdatedAt: board.board.updatedAt },
	)
	expect(boardsServiceMock.update).not.toHaveBeenCalled()
	expect(boardsServiceMock.create).not.toHaveBeenCalled()
})

it.each([
	[403, 'Архивировать доску могут владелец и администратор команды.'],
	[404, 'Доска недоступна. Возможно, она уже архивирована или удалена.'],
	[409, 'Доска изменилась.'],
	[503, 'Не удалось архивировать доску.'],
])(
	'оставляет подтверждение при ошибке %s и позволяет повторить архивацию',
	async (statusCode, message) => {
		boardsServiceMock.archive
			.mockRejectedValueOnce({ statusCode, message: 'Ошибка' })
			.mockResolvedValueOnce(undefined)
		const close = renderEditor()
		await click(screen.getByRole('button', { name: 'Архивировать доску' }))
		await click(screen.getByRole('button', { name: 'Архивировать доску' }))
		await waitFor(() => expect(screen.getByRole('alert').textContent).toContain(message))
		expect(screen.getByRole('dialog', { name: 'Архивировать доску' })).toBeDefined()
		expect(close).not.toHaveBeenCalled()
		await click(screen.getByRole('button', { name: 'Архивировать доску' }))
		await waitFor(() => expect(close).toHaveBeenCalledOnce())
		expect(boardsServiceMock.archive).toHaveBeenCalledTimes(2)
	},
)

it('уведомляет об архивации до размонтирования редактора при обновлении списка досок', async () => {
	const board = view()
	const key = boardsKeys.list('team-1', 'project-1')
	client.setQueryDefaults(key, { staleTime: Infinity })
	client.setQueryData(key, [createBoardListItemFixture()])
	boardsServiceMock.getAll.mockResolvedValue([])
	boardsServiceMock.archive.mockResolvedValue(undefined)
	const archived = vi.fn()
	function Harness() {
		const boards = useBoardsList('team-1', 'project-1')
		return boards.data?.length ? (
			<BoardEditorDialog
				teamId='team-1'
				projectId='project-1'
				view={board}
				onClose={vi.fn()}
				onArchived={archived}
			/>
		) : (
			<p>Нет доски</p>
		)
	}
	render(<Harness />, { wrapper: Wrapper })
	await click(screen.getByRole('button', { name: 'Архивировать доску' }))
	await click(screen.getByRole('button', { name: 'Архивировать доску' }))
	await screen.findByText('Нет доски')
	expect(archived).toHaveBeenCalledOnce()
})

it('не закрывает новый проект и не уведомляет о старом после смены контекста во время архивации', async () => {
	let resolve!: () => void
	boardsServiceMock.archive.mockReturnValue(
		new Promise<void>((done) => {
			resolve = done
		}),
	)
	const close = vi.fn()
	const archived = vi.fn()
	const success = vi.spyOn(toast, 'success')
	const { rerender } = render(
		<BoardEditorDialog
			teamId='team-1'
			projectId='project-1'
			view={view()}
			onClose={close}
			onArchived={archived}
		/>,
		{ wrapper: Wrapper },
	)
	await click(screen.getByRole('button', { name: 'Архивировать доску' }))
	await click(screen.getByRole('button', { name: 'Архивировать доску' }))
	rerender(
		<BoardEditorDialog
			teamId='team-1'
			projectId='project-2'
			view={createBoardViewFixture('board-2', 'project-2')}
			onClose={close}
			onArchived={archived}
		/>,
	)
	await act(async () => resolve())
	expect(screen.getByRole('dialog', { name: 'Настроить доску' })).toBeDefined()
	expect(close).not.toHaveBeenCalled()
	expect(archived).not.toHaveBeenCalled()
	expect(success).not.toHaveBeenCalled()
	success.mockRestore()
})

it.each([767, 768])(
	'возвращает черновик из подтверждения при ширине %spx',
	async (width) => {
		vi.stubGlobal('matchMedia', (query: string) => ({
			matches: query === '(max-width: 767px)' && width < 768,
			addEventListener: vi.fn(),
			removeEventListener: vi.fn(),
		}))
		renderEditor()
		expect(screen.getByRole('dialog').getAttribute('data-slot')).toBe(
			width < 768 ? 'drawer-content' : 'sheet-content',
		)
		await change(
			screen.getByRole('textbox', { name: 'Название доски' }),
			'Мобильный черновик',
		)
		await click(screen.getByRole('button', { name: 'Архивировать доску' }))
		expect(screen.getAllByRole('dialog')).toHaveLength(1)
		expect(screen.getByRole('dialog', { name: 'Архивировать доску' })).toBeDefined()
		await click(screen.getByRole('button', { name: 'Отмена' }))
		expect(screen.getByRole('textbox', { name: 'Название доски' })).toHaveProperty(
			'value',
			'Мобильный черновик',
		)
		expect(boardsServiceMock.archive).not.toHaveBeenCalled()
	},
)

it.each([
	{ action: 'Выше', source: 1, order: [1, 0, 2] },
	{ action: 'Ниже', source: 1, order: [0, 2, 1] },
	{ action: 'В начало', source: 2, order: [2, 0, 1] },
	{ action: 'В конец', source: 0, order: [1, 2, 0] },
])(
	'сохраняет мобильный порядок после команды «$action»',
	async ({ action, source, order }) => {
		vi.stubGlobal('matchMedia', (query: string) => ({
			matches: query === '(max-width: 767px)',
			addEventListener: vi.fn(),
			removeEventListener: vi.fn(),
		}))
		const board = chainView()
		boardsServiceMock.update.mockResolvedValue(createBoardListItemFixture())
		renderEditor(board)
		const commands = (index: number) =>
			within(
				screen.getByRole('group', {
					name: `Порядок колонки «${board.columns[index]!.title}»`,
				}),
			)
		expect(commands(0).getByRole('button', { name: 'Выше' })).toHaveProperty(
			'disabled',
			true,
		)
		expect(commands(0).getByRole('button', { name: 'В начало' })).toHaveProperty(
			'disabled',
			true,
		)
		expect(commands(2).getByRole('button', { name: 'Ниже' })).toHaveProperty(
			'disabled',
			true,
		)
		expect(commands(2).getByRole('button', { name: 'В конец' })).toHaveProperty(
			'disabled',
			true,
		)
		const command = commands(source).getByRole('button', { name: action })
		const row = command.closest('[role="group"]')!.parentElement!
		const scrollIntoView = vi.fn()
		row.scrollIntoView = scrollIntoView
		command.setPointerCapture = vi.fn()
		fireEvent.pointerDown(command, { pointerType: 'touch' })
		fireEvent.focus(command)
		expect(scrollIntoView).not.toHaveBeenCalled()
		fireEvent.pointerUp(command, { pointerType: 'touch' })
		await click(command)
		expect(scrollIntoView).toHaveBeenCalledWith({ block: 'nearest' })
		expect(boardsServiceMock.update).not.toHaveBeenCalled()
		await save()
		await waitFor(() => expect(boardsServiceMock.update).toHaveBeenCalledOnce())
		expect(
			boardsServiceMock.update.mock.calls[0]![3].columns?.map((column) => column.id),
		).toEqual(order.map((index) => board.columns[index]!.id))
	},
)

it('перемещает мобильную колонку через удалённый черновик, сохраняя перенос задач', async () => {
	vi.stubGlobal('matchMedia', (query: string) => ({
		matches: query === '(max-width: 767px)',
		addEventListener: vi.fn(),
		removeEventListener: vi.fn(),
	}))
	const board = chainView()
	boardsServiceMock.update.mockResolvedValue(createBoardListItemFixture())
	renderEditor(board)
	await markForRemoval('В работе', 'Готово')
	await click(
		within(screen.getByRole('group', { name: 'Порядок колонки «Готово»' })).getByRole(
			'button',
			{ name: 'В начало' },
		),
	)
	await save()
	await waitFor(() => expect(boardsServiceMock.update).toHaveBeenCalledOnce())
	expect(boardsServiceMock.update.mock.calls[0]![3]).toMatchObject({
		columns: [
			expect.objectContaining({ id: 'final' }),
			expect.objectContaining({ id: board.columns[0]!.id }),
		],
		removedColumns: [{ id: 'done', targetKey: 'DONE' }],
	})
})
