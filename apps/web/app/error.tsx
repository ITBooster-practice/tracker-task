'use client'

import Link from 'next/link'
import { useEffect, useState, useTransition } from 'react'

import { Button, EmptyState } from '@repo/ui'

import { ROUTES } from '@/shared/config'

type GlobalErrorProps = {
	error: unknown
	retry: () => void
}

// При повторной ошибке Next.js заново монтирует экран с тем же обработчиком границы.
const pendingRetries = new WeakSet<GlobalErrorProps['retry']>()

export default function GlobalError({ error, retry }: GlobalErrorProps) {
	const [isPending, startTransition] = useTransition()
	const [hasRetried, setHasRetried] = useState(() => pendingRetries.has(retry))

	useEffect(() => {
		return () => {
			pendingRetries.delete(retry)
		}
	}, [retry])

	useEffect(() => {
		console.error(error)
	}, [error])

	const retryPage = () => {
		pendingRetries.add(retry)
		setHasRetried(true)
		startTransition(retry)
	}

	return (
		<main className='flex min-h-screen items-center justify-center bg-slate-950 px-4 text-slate-100'>
			<EmptyState
				className='border-slate-800 bg-slate-900'
				icon='!'
				title='Что-то пошло не так'
				action={
					<div className='flex w-full flex-col gap-4'>
						<p role='status' className='text-sm leading-5'>
							{isPending
								? 'Загружаем страницу заново…'
								: hasRetried
									? 'Снова не удалось загрузить страницу. Попробуйте позже или вернитесь на главную.'
									: 'Произошла ошибка. Попробуйте повторить действие или вернуться на главную.'}
						</p>
						<div className='flex flex-col justify-center gap-2 sm:flex-row'>
							<Button onClick={retryPage} disabled={isPending}>
								{isPending ? 'Загрузка…' : 'Попробовать снова'}
							</Button>
							<Button
								asChild
								variant='ghost'
								className='border border-slate-700 !bg-slate-800 !text-slate-100 hover:!bg-slate-700 hover:!text-white'
							>
								<Link href={ROUTES.home}>На главную</Link>
							</Button>
						</div>
					</div>
				}
			/>
		</main>
	)
}
