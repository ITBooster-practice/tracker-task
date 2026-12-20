import { dehydrate, HydrationBoundary, QueryClient } from '@tanstack/react-query'

import { ProjectBoardPageView } from '@/views/boards'
import { boardsKeys } from '@/shared/api/boards-keys'
import { boardsService } from '@/shared/lib/api/boards-service'

export default async function ProjectBoardPage({
	params,
	searchParams,
}: {
	params: Promise<{ id: string; projectId: string }>
	searchParams?: Promise<{ boardId?: string | string[] }>
}) {
	const { id, projectId } = await params
	const queryClient = new QueryClient()
	await queryClient.prefetchQuery({
		queryKey: boardsKeys.list(id, projectId),
		queryFn: ({ signal }) => boardsService.getAll(id, projectId, signal),
		retry: false,
	})
	const query = await searchParams
	const boardId =
		query?.boardId === undefined
			? undefined
			: typeof query.boardId === 'string'
				? query.boardId
				: ''
	return (
		<HydrationBoundary state={dehydrate(queryClient)}>
			<ProjectBoardPageView teamId={id} projectId={projectId} boardId={boardId} />
		</HydrationBoundary>
	)
}
