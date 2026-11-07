'use client'

import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'

import {
	Avatar,
	AvatarFallback,
	Tooltip,
	TooltipContent,
	TooltipProvider,
	TooltipTrigger,
} from '@repo/ui'

import { ROUTES } from '@/shared/config'

import { useAccountSummary } from '../../model/use-account-summary'

export function ProfileLink() {
	const { name, initials, roleLabel, pending } = useAccountSummary()
	const nameRef = useRef<HTMLSpanElement>(null)
	const roleRef = useRef<HTMLSpanElement>(null)
	const [truncated, setTruncated] = useState({ name: false, role: false })
	const [tooltipOpen, setTooltipOpen] = useState(false)
	const hasTruncatedText = truncated.name || truncated.role

	useEffect(() => {
		const measure = () => {
			const nameElement = nameRef.current
			const roleElement = roleRef.current
			const next = {
				name: Boolean(nameElement && nameElement.scrollWidth > nameElement.clientWidth),
				role: Boolean(roleElement && roleElement.scrollWidth > roleElement.clientWidth),
			}
			setTruncated((current) =>
				current.name === next.name && current.role === next.role ? current : next,
			)
			if (!next.name && !next.role) setTooltipOpen(false)
		}
		measure()
		const observer = new ResizeObserver(measure)
		if (nameRef.current) observer.observe(nameRef.current)
		if (roleRef.current) observer.observe(roleRef.current)
		return () => observer.disconnect()
	}, [name, roleLabel])

	return (
		<TooltipProvider delayDuration={500} skipDelayDuration={0}>
			<Tooltip
				open={tooltipOpen && hasTruncatedText}
				onOpenChange={(open) => setTooltipOpen(open && hasTruncatedText)}
			>
				<TooltipTrigger asChild>
					<Link
						href={ROUTES.profile}
						aria-label={`Личный кабинет: ${name}`}
						aria-busy={pending}
						className='inline-flex h-11 min-w-0 max-w-72 items-center gap-2 rounded-[var(--radius-control)] pr-3 text-sidebar-foreground outline-none transition-colors hover:bg-sidebar-accent/60 focus-visible:ring-ring/50 focus-visible:ring-[3px]'
					>
						<span className='inline-flex size-11 shrink-0 items-center justify-center'>
							<Avatar className='size-9' aria-hidden='true'>
								<AvatarFallback className='text-foreground'>{initials}</AvatarFallback>
							</Avatar>
						</span>
						<span className='flex min-w-0 flex-col gap-0.5'>
							<span ref={nameRef} className='truncate text-sm font-medium leading-5'>
								{name}
							</span>
							<span
								ref={roleRef}
								className='truncate text-xs leading-4 text-muted-foreground'
							>
								{roleLabel}
							</span>
						</span>
					</Link>
				</TooltipTrigger>
				{hasTruncatedText && (
					<TooltipContent side='bottom' align='end' sideOffset={8}>
						{truncated.name && <p>{name}</p>}
						{truncated.role && <p>{roleLabel}</p>}
					</TooltipContent>
				)}
			</Tooltip>
		</TooltipProvider>
	)
}
