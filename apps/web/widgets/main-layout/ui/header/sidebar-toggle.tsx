'use client'

import React from 'react'

import { Button } from '@repo/ui'
import { SidebarClose, SidebarOpen } from '@repo/ui/icons'

import { useSideBarStore } from '../../model/sidebar'

const SidebarToggle = () => {
	const { toggle, isOpen } = useSideBarStore()

	return (
		<Button
			size='icon'
			variant='outline'
			className='size-11'
			type='button'
			aria-label='Toggle sidebar'
			aria-expanded={isOpen}
			onClick={toggle}
		>
			{isOpen ? <SidebarClose className='size-6' /> : <SidebarOpen className='size-6' />}
		</Button>
	)
}

export { SidebarToggle }
