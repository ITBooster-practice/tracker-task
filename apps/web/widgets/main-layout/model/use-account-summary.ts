import type { TeamRole } from '@repo/types'

import { useMe } from '@/shared/api/use-auth'
import { useProjectDetail } from '@/shared/api/use-projects'
import { useTeamDetail } from '@/shared/api/use-teams'
import { getNameInitials, getUserDisplayName } from '@/shared/lib/user'

import { useWorkspaceContext } from './use-workspace-context'

const ROLE_LABELS: Record<TeamRole, string> = {
	OWNER: 'Владелец команды',
	ADMIN: 'Администратор команды',
	MEMBER: 'Участник команды',
}

export function useAccountSummary() {
	const { teamId, projectId } = useWorkspaceContext()
	const profileQuery = useMe()
	const options = {
		accountId: profileQuery.data?.id ?? '',
		enabled: Boolean(profileQuery.data?.id),
	}
	const teamQuery = useTeamDetail(teamId ?? '', options)
	const projectQuery = useProjectDetail(teamId ?? '', projectId ?? '', options)
	const pending = Boolean(
		profileQuery.isPending ||
		(teamId && (teamQuery.isPending || teamQuery.isFetching)) ||
		(projectId && (projectQuery.isPending || projectQuery.isFetching)),
	)
	const team = teamQuery.data?.id === teamId ? teamQuery.data : null
	const project =
		projectQuery.data?.id === projectId && projectQuery.data?.teamId === teamId
			? projectQuery.data
			: null
	const hasContext = Boolean(
		!pending &&
		!profileQuery.isError &&
		!teamQuery.isError &&
		team &&
		(!projectId || (!projectQuery.isError && project)),
	)
	const role = hasContext
		? team?.members.find((member) => member.userId === profileQuery.data?.id)?.role
		: undefined
	const name = getUserDisplayName(profileQuery.isError ? null : profileQuery.data)
	const roleLabel = role ? ROLE_LABELS[role] : 'Роль не определена'

	return { name, initials: getNameInitials(name), roleLabel, pending }
}
