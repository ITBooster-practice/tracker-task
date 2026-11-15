'use client'

import React from 'react'

import { FEATURE_KEYS } from '@repo/types'
import { Button, useMediaQuery } from '@repo/ui'
import { Bell } from '@repo/ui/icons'

import { ThemeToggle } from '@/features/theme'
import { useFeature } from '@/shared/lib/feature-flags/context'

import { sidebarWorkspace } from '../../model/sidebar'
import { useWorkspaceContext } from '../../model/use-workspace-context'
import { MobileSidebarTrigger } from './mobile-sidebar-trigger'
import { ProfileLink } from './profile-link'
import { SidebarToggle } from './sidebar-toggle'

function MobileHeader({ notificationsEnabled }: { notificationsEnabled: boolean }) {
	const { currentProject, currentTeam } = useWorkspaceContext()
	return (
		<div className='flex h-14 min-w-0 items-center gap-3 bg-sidebar px-4 text-sidebar-foreground'>
			<span className='min-w-0 flex-1 truncate text-base font-semibold leading-6'>
				{currentProject?.name ?? currentTeam?.name ?? sidebarWorkspace.title}
			</span>
			<div className='flex shrink-0 items-center gap-3'>
				{notificationsEnabled && (
					<Button
						variant='ghost'
						size='icon'
						type='button'
						aria-label='Уведомления (заглушка)'
					>
						<Bell className='size-6' />
					</Button>
				)}
				<ThemeToggle size='icon' className='size-11' iconClassName='size-6' />
				<MobileSidebarTrigger />
			</div>
		</div>
	)
}

const Header = () => {
	const notificationsEnabled = useFeature(FEATURE_KEYS.NOTIFICATIONS)
	const tabletOrLarger = useMediaQuery('(min-width: 768px)')
	if (!tabletOrLarger) return <MobileHeader notificationsEnabled={notificationsEnabled} />
	return (
		<div className='flex h-14 min-w-0 items-center justify-between gap-3 bg-sidebar px-3 text-sidebar-foreground'>
			<div className='flex shrink-0 items-center gap-2'>
				<div className='hidden xl:block'>
					<SidebarToggle />
				</div>

				<MobileSidebarTrigger />
			</div>

			<span className='hidden min-w-0 flex-1 truncate text-base font-semibold leading-6 text-foreground md:block xl:hidden'>
				{sidebarWorkspace.title}
			</span>

			<div className='ml-auto flex min-w-0 items-center gap-3'>
				{notificationsEnabled && (
					<Button
						variant='ghost'
						size='icon'
						className='size-11'
						type='button'
						aria-label='Уведомления (заглушка)'
					>
						<Bell className='size-6' />
					</Button>
				)}
				<ThemeToggle size='icon' className='size-11' iconClassName='size-6' />
				<ProfileLink />
			</div>
		</div>
	)
}

export { Header }
