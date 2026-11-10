'use client'

import React from 'react'

import { FEATURE_KEYS } from '@repo/types'
import { Button } from '@repo/ui'
import { Bell } from '@repo/ui/icons'

import { ThemeToggle } from '@/features/theme'
import { useFeature } from '@/shared/lib/feature-flags/context'

import { sidebarWorkspace } from '../../model/sidebar'
import { MobileSidebarTrigger } from './mobile-sidebar-trigger'
import { ProfileLink } from './profile-link'
import { SidebarToggle } from './sidebar-toggle'

const Header = ({ wideNavigation = false }: { wideNavigation?: boolean }) => {
	const notificationsEnabled = useFeature(FEATURE_KEYS.NOTIFICATIONS)
	return (
		<div className='flex h-14 min-w-0 items-center justify-between gap-3 bg-sidebar px-3 text-sidebar-foreground'>
			<div className='flex shrink-0 items-center gap-2'>
				<div className={wideNavigation ? 'hidden xl:block' : 'hidden md:block'}>
					<SidebarToggle />
				</div>

				<MobileSidebarTrigger wideNavigation={wideNavigation} />
			</div>

			{wideNavigation && (
				<span className='hidden min-w-0 flex-1 truncate text-base font-semibold leading-6 text-foreground md:block xl:hidden'>
					{sidebarWorkspace.title}
				</span>
			)}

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
