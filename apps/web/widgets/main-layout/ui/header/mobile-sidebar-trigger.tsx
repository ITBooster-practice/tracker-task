'use client'

import React from 'react'

import {
	Button,
	Sheet,
	SheetContent,
	SheetDescription,
	SheetHeader,
	SheetTitle,
	SheetTrigger,
} from '@repo/ui'
import { SidebarOpen } from '@repo/ui/icons'

import { Sidebar } from '../sidebar'

const MobileSidebarTrigger = ({
	wideNavigation = false,
}: {
	wideNavigation?: boolean
}) => {
	const [isOpen, setIsOpen] = React.useState(false)

	return (
		<Sheet open={isOpen} onOpenChange={setIsOpen}>
			<SheetTrigger asChild>
				<Button
					size='icon'
					variant='outline'
					type='button'
					className={`size-11 ${wideNavigation ? 'xl:hidden' : 'md:hidden'}`}
					aria-label='Открыть sidebar'
					aria-expanded={isOpen}
				>
					<SidebarOpen className='size-6' />
				</Button>
			</SheetTrigger>

			<SheetContent
				side='left'
				className='w-[260px] border-sidebar-border bg-sidebar p-0 text-sidebar-foreground'
				showCloseButton={false}
			>
				<SheetHeader className='sr-only'>
					<SheetTitle>Навигация</SheetTitle>
					<SheetDescription>
						Выбор команды, проекта и переход между разделами приложения.
					</SheetDescription>
				</SheetHeader>
				<Sidebar forceOpen className='w-full' onNavigate={() => setIsOpen(false)} />
			</SheetContent>
		</Sheet>
	)
}

export { MobileSidebarTrigger }
