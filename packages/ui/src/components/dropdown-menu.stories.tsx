import type { Meta, StoryObj } from '@storybook/react-vite'
import { Check, List, Users } from 'lucide-react'
import { useState } from 'react'

import { Button } from './button'
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuRadioGroup,
	DropdownMenuRadioItem,
	DropdownMenuTrigger,
} from './dropdown-menu'

const meta = {
	title: 'Shared/UI/DropdownMenu',
	component: DropdownMenu,
	tags: ['autodocs'],
} satisfies Meta<typeof DropdownMenu>

export default meta
type Story = StoryObj<typeof DropdownMenu>

export const MenuSelection: Story = {
	render: function Render() {
		const [value, setValue] = useState('none')
		return (
			<DropdownMenu defaultOpen>
				<DropdownMenuTrigger asChild>
					<Button variant='outline'>Вид</Button>
				</DropdownMenuTrigger>
				<DropdownMenuContent className='w-80 p-4'>
					<DropdownMenuRadioGroup
						value={value}
						onValueChange={setValue}
						className='space-y-1'
					>
						{(
							[
								['none', 'Без группировки', List],
								['assignee', 'По исполнителю', Users],
							] as const
						).map(([itemValue, label, Icon]) => (
							<DropdownMenuRadioItem
								key={itemValue}
								value={itemValue}
								className='h-11 gap-2 rounded-lg px-3 py-2 font-normal text-foreground focus:bg-menu-selection focus:text-foreground data-[state=checked]:bg-menu-selection [&>span:first-child]:hidden'
							>
								<Icon aria-hidden className='size-[18px] text-muted-foreground' />
								<span className='flex-1'>{label}</span>
								{itemValue === value && (
									<Check
										aria-hidden
										className='size-[18px] text-menu-selection-indicator'
									/>
								)}
							</DropdownMenuRadioItem>
						))}
					</DropdownMenuRadioGroup>
				</DropdownMenuContent>
			</DropdownMenu>
		)
	},
}
