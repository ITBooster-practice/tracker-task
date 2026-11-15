'use client'

import React from 'react'

import {
	Button,
	cn,
	Sheet,
	SheetContent,
	SheetDescription,
	SheetHeader,
	SheetTitle,
	SheetTrigger,
	useMediaQuery,
} from '@repo/ui'
import { PanelRightOpen, SidebarOpen, X } from '@repo/ui/icons'

import { ThemeToggle } from '@/features/theme'

import { Sidebar } from '../sidebar'

const MobileSidebarTrigger = () => {
	const [isOpen, setIsOpen] = React.useState(false)
	const tabletOrLarger = useMediaQuery('(min-width: 768px)')

	return (
		<Sheet open={isOpen} onOpenChange={setIsOpen}>
			<SheetTrigger asChild>
				<Button
					size='icon'
					variant='outline'
					type='button'
					className='size-11 xl:hidden'
					aria-label='Открыть sidebar'
					aria-expanded={isOpen}
				>
					{tabletOrLarger ? (
						<SidebarOpen className='size-6' />
					) : (
						<PanelRightOpen className='size-6' />
					)}
				</Button>
			</SheetTrigger>

			<SheetContent
				side={tabletOrLarger ? 'left' : 'right'}
				className={cn(
					'border-sidebar-border bg-sidebar p-0 text-sidebar-foreground',
					tabletOrLarger ? 'w-[260px]' : 'w-full max-w-none border-0 sm:max-w-none',
				)}
				showCloseButton={false}
			>
				<SheetHeader className='sr-only'>
					<SheetTitle>Навигация</SheetTitle>
					<SheetDescription>
						Выбор команды, проекта и переход между разделами приложения.
					</SheetDescription>
				</SheetHeader>
				<Sidebar
					forceOpen
					className='w-full'
					onNavigate={() => setIsOpen(false)}
					headerActions={
						!tabletOrLarger ? (
							<>
								<ThemeToggle size='icon' className='size-11' iconClassName='size-6' />
								<Button
									type='button'
									size='icon'
									variant='outline'
									aria-label='Закрыть навигацию'
									onClick={() => setIsOpen(false)}
								>
									<X aria-hidden className='size-6' />
								</Button>
							</>
						) : undefined
					}
				/>
			</SheetContent>
		</Sheet>
	)
}

export { MobileSidebarTrigger }
