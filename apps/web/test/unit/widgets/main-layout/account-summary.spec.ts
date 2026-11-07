import { cleanup, renderHook } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { useAccountSummary } from '@/widgets/main-layout/model/use-account-summary'

const queries = vi.hoisted(() => ({
	profile: vi.fn(),
	team: vi.fn(),
	project: vi.fn(),
	workspace: vi.fn(),
}))
vi.mock('@/shared/api/use-auth', () => ({ useMe: queries.profile }))
vi.mock('@/shared/api/use-teams', () => ({ useTeamDetail: queries.team }))
vi.mock('@/shared/api/use-projects', () => ({ useProjectDetail: queries.project }))
vi.mock('@/widgets/main-layout/model/use-workspace-context', () => ({
	useWorkspaceContext: queries.workspace,
}))

const user = { id: 'user-1', name: 'Ирина Иванова', email: 'irina@example.test' }
const team = {
	id: 'team-1',
	name: 'Разработка',
	members: [{ userId: user.id, role: 'OWNER' }],
}
const project = { id: 'project-1', teamId: team.id, name: 'Трекер' }

describe('useAccountSummary', () => {
	beforeEach(() => {
		vi.clearAllMocks()
		queries.profile.mockReturnValue({ data: user })
		queries.team.mockReturnValue({ data: team })
		queries.project.mockReturnValue({ data: project })
		queries.workspace.mockReturnValue({ teamId: team.id, projectId: project.id })
	})
	afterEach(cleanup)

	it.each([
		['OWNER', 'Владелец команды'],
		['ADMIN', 'Администратор команды'],
		['MEMBER', 'Участник команды'],
	])('показывает подтверждённую командную роль %s', (role, label) => {
		queries.team.mockReturnValue({
			data: { ...team, members: [{ userId: user.id, role }] },
		})
		const { result } = renderHook(useAccountSummary)
		expect(result.current).toMatchObject({ name: user.name, roleLabel: label })
		expect(queries.team).toHaveBeenCalledWith(team.id, {
			accountId: user.id,
			enabled: true,
		})
	})

	it('не переносит прежнюю роль в новый выбранный контекст до его загрузки', () => {
		const { result, rerender } = renderHook(useAccountSummary)
		expect(result.current.roleLabel).toBe('Владелец команды')
		queries.workspace.mockReturnValue({ teamId: 'team-2', projectId: 'project-2' })
		rerender()
		expect(result.current.roleLabel).toBe('Роль не определена')
		queries.team.mockReturnValue({
			data: { ...team, id: 'team-2', members: [{ userId: user.id, role: 'MEMBER' }] },
		})
		queries.project.mockReturnValue({
			data: { ...project, id: 'project-2', teamId: 'team-2' },
		})
		rerender()
		expect(result.current.roleLabel).toBe('Участник команды')
	})

	it.each(['team', 'project'] as const)(
		'не показывает закэшированные права при ошибке или загрузке %s',
		(query) => {
			for (const status of ['isPending', 'isFetching', 'isError']) {
				queries[query].mockReturnValue({
					data: query === 'team' ? team : project,
					[status]: true,
				})
				const { result, unmount } = renderHook(useAccountSummary)
				expect(result.current.roleLabel).toBe('Роль не определена')
				unmount()
			}
		},
	)

	it('не использует проект другой команды', () => {
		queries.project.mockReturnValue({ data: { ...project, teamId: 'another-team' } })
		const { result } = renderHook(useAccountSummary)
		expect(result.current.roleLabel).toBe('Роль не определена')
	})

	it('не выдаёт права другого аккаунта за текущие', () => {
		queries.profile.mockReturnValue({ data: { ...user, id: 'another-user' } })
		const { result } = renderHook(useAccountSummary)
		expect(result.current.roleLabel).toBe('Роль не определена')
	})

	it('сохраняет командную роль вне проекта и скрывает её вне команды', () => {
		queries.workspace.mockReturnValue({ teamId: team.id, projectId: null })
		const { result, rerender } = renderHook(useAccountSummary)
		expect(result.current.roleLabel).toBe('Владелец команды')
		queries.workspace.mockReturnValue({ teamId: null, projectId: null })
		rerender()
		expect(result.current.roleLabel).toBe('Роль не определена')
	})

	it('показывает email вместо отсутствующего имени и нейтральный аккаунт при загрузке', () => {
		queries.profile.mockReturnValue({ data: { ...user, name: null } })
		const { result, rerender } = renderHook(useAccountSummary)
		expect(result.current.name).toBe(user.email)
		queries.profile.mockReturnValue({ isPending: true })
		rerender()
		expect(result.current).toMatchObject({
			name: 'Пользователь',
			roleLabel: 'Роль не определена',
			pending: true,
		})
	})
})
