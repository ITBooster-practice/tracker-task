import type { Meta, StoryObj } from '@storybook/react-vite'
import { Rocket } from 'lucide-react'

import { Button } from './button'
import { ChoiceGroup, ChoiceGroupItem } from './choice-group'
import { Input } from './input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './select'

const meta = {
	title: 'Shared/UI/Button',
	component: Button,
	tags: ['autodocs'],
	argTypes: {
		variant: {
			control: 'select',
			options: ['default', 'destructive', 'outline', 'secondary', 'ghost', 'link'],
		},
		size: {
			control: 'select',
			options: ['default', 'xs', 'sm', 'lg', 'icon', 'icon-xs', 'icon-sm', 'icon-lg'],
		},
		asChild: {
			control: false,
		},
	},
} satisfies Meta<typeof Button>

export default meta

type Story = StoryObj<typeof Button>

export const Default: Story = {
	args: {
		children: 'Click me',
		variant: 'default',
		size: 'default',
		asChild: false,
	},
}

export const Destructive: Story = {
	args: {
		children: 'Click me',
		variant: 'destructive',
		size: 'default',
		asChild: false,
	},
}

export const Outline: Story = {
	args: {
		children: 'Click me',
		variant: 'outline',
		size: 'default',
		asChild: false,
	},
}

export const BoardColumnSelection: Story = {
	render: () => {
		const controlClassName =
			'border-board-column-control-border bg-board-column-control text-foreground hover:border-board-column-ring hover:bg-board-column-control hover:text-foreground focus-visible:border-board-column-ring focus-visible:ring-board-column-ring/50 disabled:opacity-40 dark:border-board-column-control-border dark:bg-board-column-control dark:hover:bg-board-column-control'
		return (
			<section
				className='w-[358px] max-w-full space-y-3 bg-board-column-selected p-3 text-foreground ring-2 ring-board-column-ring ring-inset'
				aria-label='Выбранная колонка'
			>
				<h2 className='text-lg leading-6 font-semibold'>Бэклог</h2>
				<div className='grid grid-cols-2 gap-2'>
					<Button variant='outline' className={controlClassName}>
						Цвет
					</Button>
					<Button variant='outline' className={controlClassName}>
						Название
					</Button>
					<Button variant='outline' className={controlClassName} disabled>
						Выше
					</Button>
					<Button variant='outline' className={controlClassName}>
						Ниже
					</Button>
				</div>
			</section>
		)
	},
}

export const Ghost: Story = {
	args: {
		children: 'Click me',
		variant: 'ghost',
		size: 'default',
		asChild: false,
	},
}

export const Link: Story = {
	args: {
		children: 'Click me',
		variant: 'link',
		size: 'default',
		asChild: false,
	},
}

export const Icon: Story = {
	args: {
		children: <Rocket />,
		variant: 'default',
		size: 'icon',
		asChild: false,
	},
}

export const AsChild: Story = {
	args: {
		children: <a>Click me</a>,
		variant: 'ghost',
		size: 'default',
		asChild: true,
	},
}

export const StandardControls: Story = {
	render: () => (
		<div className='flex w-full max-w-2xl flex-col gap-4'>
			<div className='flex flex-wrap items-center gap-2'>
				{(
					['default', 'secondary', 'outline', 'ghost', 'destructive', 'link'] as const
				).map((variant) => (
					<Button key={variant} variant={variant}>
						{variant}
					</Button>
				))}
				<Button size='icon' aria-label='Запустить'>
					<Rocket />
				</Button>
			</div>
			<div className='flex flex-wrap items-center gap-2'>
				<Input className='w-full sm:w-64' aria-label='Поиск' placeholder='Поиск задач' />
				<Select defaultValue='all'>
					<SelectTrigger className='w-full sm:w-64' aria-label='Исполнитель'>
						<SelectValue />
					</SelectTrigger>
					<SelectContent>
						<SelectItem value='all'>Все участники</SelectItem>
						<SelectItem value='unassigned'>Без исполнителя</SelectItem>
					</SelectContent>
				</Select>
			</div>
			<ChoiceGroup aria-label='Группировка' defaultValue='none'>
				<ChoiceGroupItem value='none'>Без группировки</ChoiceGroupItem>
				<ChoiceGroupItem value='priority'>По приоритету</ChoiceGroupItem>
				<ChoiceGroupItem value='assignee'>По исполнителю</ChoiceGroupItem>
			</ChoiceGroup>
		</div>
	),
}
