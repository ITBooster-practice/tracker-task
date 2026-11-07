'use client'

import { cn } from '@repo/ui'

import { LogoutButton } from '@/features/auth'

interface SidebarUserProps {
	isOpen: boolean
}

function SidebarUser({ isOpen }: SidebarUserProps) {
	return (
		<div
			className={cn(
				'mt-auto shrink-0 border-t border-sidebar-border py-3',
				isOpen ? 'px-3' : 'px-1.5',
			)}
		>
			<LogoutButton
				iconOnly={!isOpen}
				variant='ghost'
				className={cn(
					'text-muted-foreground hover:bg-sidebar-accent/60 hover:text-sidebar-accent-foreground dark:hover:bg-sidebar-accent/60',
					isOpen && 'h-11 w-full font-normal',
				)}
			/>
		</div>
	)
}

export { SidebarUser }
