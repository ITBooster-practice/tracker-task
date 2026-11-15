'use client'

import Link from 'next/link'

import { cn, useMediaQuery, UserSummary } from '@repo/ui'

import { LogoutButton } from '@/features/auth'
import { ROUTES } from '@/shared/config'

import { useAccountSummary } from '../../model/use-account-summary'

interface SidebarUserProps {
	isOpen: boolean
}

function SidebarUser({ isOpen }: SidebarUserProps) {
	const mobile = !useMediaQuery('(min-width: 768px)')
	return (
		<div
			className={cn(
				'mt-auto shrink-0 border-t border-sidebar-border py-3',
				isOpen ? 'px-3' : 'px-0.5',
			)}
		>
			{mobile && isOpen ? (
				<MobileSidebarAccount />
			) : (
				<LogoutButton
					iconOnly={!isOpen}
					variant='ghost'
					className={cn(
						'text-muted-foreground hover:bg-sidebar-accent/60 hover:text-sidebar-accent-foreground dark:hover:bg-sidebar-accent/60',
						isOpen && 'h-11 w-full font-normal',
					)}
				/>
			)}
		</div>
	)
}

function MobileSidebarAccount() {
	const { name, initials, roleLabel, pending } = useAccountSummary()
	return (
		<div className='flex min-w-0 items-center gap-2'>
			<UserSummary
				name={name}
				initials={initials}
				roleLabel={roleLabel}
				pending={pending}
				neutral
				className='min-w-0 flex-1 [&_[data-slot=avatar]]:size-9'
				renderProfileLink={(children, className) => (
					<Link
						href={ROUTES.profile}
						className={cn(
							className,
							typeof children !== 'string' &&
								'inline-flex size-11 items-center justify-center',
						)}
						aria-label={`Личный кабинет: ${name}`}
					>
						{children}
					</Link>
				)}
			/>
			<LogoutButton
				iconOnly
				variant='ghost'
				className='size-11 shrink-0 text-muted-foreground hover:bg-sidebar-accent/60 hover:text-sidebar-accent-foreground dark:hover:bg-sidebar-accent/60'
			/>
		</div>
	)
}

export { SidebarUser }
