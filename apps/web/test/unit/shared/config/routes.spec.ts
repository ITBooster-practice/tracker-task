import { describe, expect, it } from 'vitest'

import {
	buildLoginHref,
	buildRegisterHref,
	getAuthRedirectPath,
	getSidebarRouteId,
	invitationRoutes,
	isAuthRoute,
	isProtectedRoute,
	SIDEBAR_ROUTE_IDS,
	teamRoutes,
} from '@/shared/config/routes'

describe('buildLoginHref', () => {
	it('без параметра from', () => {
		const result = buildLoginHref()

		expect(result).toBe('/login')
	})

	it('с параметром from', () => {
		const result = buildLoginHref('/teams')

		expect(result).toBe('/login?from=%2Fteams')
	})

	it("buildLoginHref('/teams/1') → /login?from=%2Fteams%2F1", () => {
		expect(buildLoginHref('/teams/1')).toBe('/login?from=%2Fteams%2F1')
	})

	it("buildLoginHref('/a b') → корректный URL-encode пробела", () => {
		expect(buildLoginHref('/a b')).toBe('/login?from=%2Fa+b')
	})

	it('from со спецсимволами', () => {
		const result = buildLoginHref('/teams?foo=bar')

		expect(result).toBe('/login?from=%2Fteams%3Ffoo%3Dbar')
	})

	it('from = null', () => {
		const result = buildLoginHref(null)

		expect(result).toBe('/login')
	})

	it('from = пустая строка', () => {
		const result = buildLoginHref('')

		expect(result).toBe('/login')
	})
})

describe('buildRegisterHref', () => {
	it('без параметра from', () => {
		expect(buildRegisterHref()).toBe('/register')
	})

	it('с параметром from', () => {
		expect(buildRegisterHref('/invitations/token-1')).toBe(
			'/register?from=%2Finvitations%2Ftoken-1',
		)
	})
})

describe('getAuthRedirectPath', () => {
	it('возвращает fallback без from', () => {
		expect(getAuthRedirectPath(null)).toBe('/teams')
	})

	it('возвращает внутренний путь', () => {
		expect(getAuthRedirectPath('/invitations/token-1')).toBe('/invitations/token-1')
	})

	it.each([
		'https://example.test',
		'//example.test',
		'/\\example.test',
		'/\t/example.test',
	])('отклоняет внешний адрес %j', (from) => {
		expect(getAuthRedirectPath(from)).toBe('/teams')
	})
})

describe('invitationRoutes', () => {
	it('строит ссылку по токену', () => {
		expect(invitationRoutes.token('token-1')).toBe('/invitations/token-1')
	})
})

describe('teamRoutes', () => {
	it('projectBoard сохраняет ID выбранной доски в query и кодирует его один раз', () => {
		expect(teamRoutes.projectBoard('team /1', 'proj%2', 'board /?%')).toBe(
			'/teams/team%20%2F1/projects/proj%252/board?boardId=board%20%2F%3F%25',
		)
	})
	it('projectBoard сохраняет контекст и кодирует оба параметра', () => {
		expect(teamRoutes.projectBoard('team /1', 'proj%2')).toBe(
			'/teams/team%20%2F1/projects/proj%252/board',
		)
	})
	it('projectTasksNew строит корректный URL', () => {
		expect(teamRoutes.projectTasksNew('team-1', 'proj-1')).toBe(
			'/teams/team-1/projects/proj-1/tasks/new',
		)
	})

	it('projectTasks строит корректный URL', () => {
		expect(teamRoutes.projectTasks('team-1', 'proj-1')).toBe(
			'/teams/team-1/projects/proj-1/tasks',
		)
	})

	it('settings строит корректный URL', () => {
		expect(teamRoutes.settings('team-1')).toBe('/teams/team-1/settings')
	})
})

describe('isAuthRoute', () => {
	it("isAuthRoute('/login') → true", () => {
		expect(isAuthRoute('/login')).toBe(true)
	})

	it("isAuthRoute('/register') → true", () => {
		expect(isAuthRoute('/register')).toBe(true)
	})

	it("isAuthRoute('/teams') → false", () => {
		expect(isAuthRoute('/teams')).toBe(false)
	})

	it('вложенный auth путь', () => {
		expect(isAuthRoute('/login/something')).toBe(false)
	})
})

describe('isProtectedRoute', () => {
	it("isProtectedRoute('/teams') → true", () => {
		expect(isProtectedRoute('/teams')).toBe(true)
	})

	it("isProtectedRoute('/profile') → true", () => {
		expect(isProtectedRoute('/profile')).toBe(true)
	})

	it("isProtectedRoute('/teams/1/projects') → true", () => {
		expect(isProtectedRoute('/teams/1/projects')).toBe(true)
	})

	it("isProtectedRoute('/boards') → true", () => {
		expect(isProtectedRoute('/boards')).toBe(true)
	})

	it("isProtectedRoute('/login') → false", () => {
		expect(isProtectedRoute('/login')).toBe(false)
	})

	it("isProtectedRoute('/register') → false", () => {
		expect(isProtectedRoute('/register')).toBe(false)
	})

	it("isProtectedRoute('/') → false", () => {
		expect(isProtectedRoute('/')).toBe(false)
	})

	it('частичное совпадение не срабатывает', () => {
		expect(isProtectedRoute('/teamsters')).toBe(false)
	})
})

describe('getSidebarRouteId', () => {
	it('null', () => {
		expect(getSidebarRouteId(null)).toBeNull()
	})

	it('undefined', () => {
		expect(getSidebarRouteId(undefined)).toBeNull()
	})

	it("getSidebarRouteId('/tasks') → 'tasks'", () => {
		expect(getSidebarRouteId('/tasks')).toBe(SIDEBAR_ROUTE_IDS.tasks)
	})

	it("getSidebarRouteId('/boards') → 'boards'", () => {
		expect(getSidebarRouteId('/boards')).toBe(SIDEBAR_ROUTE_IDS.boards)
	})

	it("getSidebarRouteId('/sprints') → legacy alias для 'boards'", () => {
		expect(getSidebarRouteId('/sprints')).toBe(SIDEBAR_ROUTE_IDS.boards)
	})

	it("getSidebarRouteId('/teams') → 'teams'", () => {
		expect(getSidebarRouteId('/teams')).toBe(SIDEBAR_ROUTE_IDS.teams)
	})

	it('/teams/new', () => {
		expect(getSidebarRouteId('/teams/new')).toBe(SIDEBAR_ROUTE_IDS.teams)
	})

	it('/teams/:id/projects/:projectId → team.project', () => {
		expect(getSidebarRouteId('/teams/1/projects/p')).toBe(SIDEBAR_ROUTE_IDS.teamProject)
	})

	it('отличает доску проекта от его обзора', () => {
		expect(getSidebarRouteId('/teams/1/projects/p/board')).toBe(SIDEBAR_ROUTE_IDS.boards)
		expect(getSidebarRouteId('/teams/1/projects/p/board/details')).toBe(
			SIDEBAR_ROUTE_IDS.boards,
		)
		expect(getSidebarRouteId('/teams/1/projects/p')).toBe(SIDEBAR_ROUTE_IDS.teamProject)
	})

	it('/teams/:id/projects', () => {
		expect(getSidebarRouteId('/teams/123/projects')).toBe(SIDEBAR_ROUTE_IDS.teamProjects)
	})

	it('/teams/:id/settings', () => {
		expect(getSidebarRouteId('/teams/123/settings')).toBe(SIDEBAR_ROUTE_IDS.teamSettings)
	})

	it('неизвестный третий сегмент', () => {
		expect(getSidebarRouteId('/teams/123/unknown')).toBeNull()
	})

	it('неизвестный путь', () => {
		expect(getSidebarRouteId('/unknown')).toBeNull()
	})
})
