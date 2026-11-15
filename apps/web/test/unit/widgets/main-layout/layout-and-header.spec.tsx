import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { Header } from '@/widgets/main-layout/ui/header/header'
import { Layout } from '@/widgets/main-layout/ui/layout'
import { MainLayout } from '@/widgets/main-layout/ui/main-layout'
import { FeatureFlagsContext } from '@/shared/lib/feature-flags/context'

const workspace = vi.hoisted(() => ({
	currentProject: null as { name: string } | null,
	currentTeam: null as { name: string } | null,
}))
vi.mock('@/widgets/main-layout/model/use-workspace-context', () => ({
	useWorkspaceContext: () => workspace,
}))

// ─── Мок: ThemeToggle ────────────────────────────────────────────
vi.mock('@/features/theme', () => ({
	ThemeToggle: () => <button data-testid='theme-toggle' />,
}))

// ─── Мок: sub-компоненты Header ──────────────────────────────────
vi.mock('@/widgets/main-layout/ui/header/mobile-sidebar-trigger', () => ({
	MobileSidebarTrigger: () => <div data-testid='mobile-trigger' />,
}))

vi.mock('@/widgets/main-layout/ui/header/profile-link', () => ({
	ProfileLink: () => <div data-testid='profile-link' />,
}))

vi.mock('@/widgets/main-layout/ui/header/sidebar-toggle', () => ({
	SidebarToggle: () => <div data-testid='sidebar-toggle' />,
}))

// ─── Мок: sub-компоненты MainLayout ──────────────────────────────
vi.mock('@/widgets/main-layout/ui/sidebar', () => ({
	Sidebar: () => <div data-testid='sidebar' />,
}))

vi.mock('@/widgets/main-layout/ui/header', () => ({
	Header: () => <div data-testid='header' />,
}))

vi.mock('@/widgets/main-layout/ui/layout', () => ({
	Layout: ({
		sidebar,
		header,
		children,
	}: {
		sidebar: React.ReactNode
		header: React.ReactNode
		children: React.ReactNode
	}) => (
		<div>
			<div data-testid='slot-sidebar'>{sidebar}</div>
			<div data-testid='slot-header'>{header}</div>
			<div data-testid='slot-children'>{children}</div>
		</div>
	),
}))

// ─── Мок: @repo/ui ───────────────────────────────────────────────
vi.mock('@repo/ui', async (importOriginal) => ({
	...(await importOriginal<typeof import('@repo/ui')>()),
	Button: ({
		children,
		...props
	}: React.PropsWithChildren<React.ButtonHTMLAttributes<HTMLButtonElement>>) => (
		<button {...props}>{children}</button>
	),
}))

vi.mock('@repo/ui/icons', () => ({
	Bell: () => <span data-testid='icon-bell' />,
}))

beforeEach(() => {
	workspace.currentProject = null
	workspace.currentTeam = null
	vi.stubGlobal('matchMedia', () => ({
		matches: true,
		addEventListener() {},
		removeEventListener() {},
	}))
})
afterEach(() => {
	cleanup()
	vi.unstubAllGlobals()
})

// ─── Layout ──────────────────────────────────────────────────────
describe('Layout', () => {
	it('рендерит sidebar, header и children слоты', () => {
		const { unmount } = render(
			<Layout
				sidebar={<div data-testid='test-sidebar' />}
				header={<div data-testid='test-header' />}
			>
				<div data-testid='test-content'>Контент</div>
			</Layout>,
		)

		expect(screen.getByTestId('test-sidebar')).toBeDefined()
		expect(screen.getByTestId('test-header')).toBeDefined()
		expect(screen.getByTestId('test-content')).toBeDefined()

		unmount()
	})
})

// ─── Header ──────────────────────────────────────────────────────
describe('Header', () => {
	it.each([
		[{ name: 'Проект' }, { name: 'Команда' }, 'Проект'],
		[null, { name: 'Команда' }, 'Команда'],
		[null, null, 'Tracker Task'],
	] as const)(
		'на мобильном показывает текущий контекст и меню после темы (%s)',
		(project, team, title) => {
			workspace.currentProject = project
			workspace.currentTeam = team
			vi.stubGlobal('matchMedia', () => ({
				matches: false,
				addEventListener() {},
				removeEventListener() {},
			}))
			render(<Header />)
			expect(screen.getByText(title)).toBeDefined()
			expect(screen.queryByTestId('profile-link')).toBeNull()
			const theme = screen.getByTestId('theme-toggle')
			const menu = screen.getByTestId('mobile-trigger')
			expect(
				theme.compareDocumentPosition(menu) & Node.DOCUMENT_POSITION_FOLLOWING,
			).not.toBe(0)
		},
	)
	it('сохраняет прежний хедер с аккаунтом от 768px', () => {
		workspace.currentProject = { name: 'Выбранный проект' }
		render(<Header />)
		expect(screen.getByTestId('profile-link')).toBeDefined()
		expect(screen.queryByText('Выбранный проект')).toBeNull()
	})
	it('скрывает уведомления до загрузки флагов', () => {
		render(<Header />)

		expect(screen.queryByRole('button', { name: 'Уведомления (заглушка)' })).toBeNull()
	})

	it('рендерит кнопку при включённом флаге уведомлений', () => {
		render(
			<FeatureFlagsContext.Provider
				value={{
					snapshot: {
						version: 1,
						flags: [
							{
								key: 'notifications',
								enabled: true,
								updatedAt: '2026-10-30T00:00:00.000Z',
							},
						],
					},
					status: 'ready',
					connection: 'connected',
					canManage: false,
					retry: () => {},
				}}
			>
				<Header />
			</FeatureFlagsContext.Provider>,
		)
		expect(screen.getByRole('button', { name: 'Уведомления (заглушка)' })).toBeDefined()
	})

	it('рендерит название приложения и компоненты навигации', () => {
		render(<Header />)

		expect(screen.getByText('Tracker Task')).toBeDefined()
		expect(screen.getByTestId('mobile-trigger')).toBeDefined()
		expect(screen.getByTestId('profile-link')).toBeDefined()
	})
})

// ─── MainLayout ──────────────────────────────────────────────────
describe('MainLayout', () => {
	it('рендерит children в нужном слоте', () => {
		render(
			<MainLayout>
				<div data-testid='page-content'>Страница</div>
			</MainLayout>,
		)

		expect(screen.getByTestId('slot-children')).toBeDefined()
		expect(screen.getByTestId('page-content')).toBeDefined()
	})
})
