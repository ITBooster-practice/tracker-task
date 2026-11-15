import { Skeleton } from '@repo/ui'

export function MobileBoardLoading() {
	return (
		<div
			role='status'
			aria-label='Загрузка доски'
			aria-busy='true'
			className='flex min-h-0 flex-1 flex-col'
		>
			<div className='flex shrink-0 gap-2 px-4 pb-3.5'>
				<Skeleton className='h-11 min-w-0 flex-1' />
				<Skeleton className='h-11 w-28' />
			</div>
			<div className='min-h-0 flex-1 space-y-3 overflow-hidden p-4'>
				<Skeleton className='h-5 w-28' />
				{[0, 1, 2].map((index) => (
					<Skeleton key={index} className='h-32 w-full rounded-[var(--radius-control)]' />
				))}
			</div>
			<div className='shrink-0 space-y-5 px-4 pt-2.5 pb-[max(16px,env(safe-area-inset-bottom))]'>
				<Skeleton className='h-11 w-full' />
				<Skeleton className='h-16 w-full' />
			</div>
			<span className='sr-only'>Загружаем задачи…</span>
		</div>
	)
}
