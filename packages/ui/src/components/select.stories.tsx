import type { Meta, StoryObj } from '@storybook/react-vite'

import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './select'

const meta = {
	title: 'Shared/UI/Select',
	component: Select,
	tags: ['autodocs'],
} satisfies Meta<typeof Select>

export default meta

type Story = StoryObj<typeof meta>

export const Default: Story = {
	render: () => (
		<div className='w-64 max-w-full'>
			<Select defaultValue='task'>
				<SelectTrigger aria-label='Тип задачи'>
					<SelectValue />
				</SelectTrigger>
				<SelectContent>
					<SelectItem value='task'>Задача</SelectItem>
					<SelectItem value='bug'>Баг</SelectItem>
					<SelectItem value='story'>История</SelectItem>
					<SelectItem value='epic'>Эпик</SelectItem>
					<SelectItem value='debt'>Технический долг</SelectItem>
				</SelectContent>
			</Select>
		</div>
	),
}

export const LongOptions: Story = {
	render: () => (
		<div className='w-52 max-w-full'>
			<Select defaultValue='column-1'>
				<SelectTrigger aria-label='Колонка'>
					<SelectValue />
				</SelectTrigger>
				<SelectContent>
					{Array.from({ length: 30 }, (_, index) => (
						<SelectItem key={index} value={`column-${index + 1}`}>
							{index === 0
								? 'Колонка с длинным названием для проверки ширины'
								: `Колонка ${index + 1}`}
						</SelectItem>
					))}
				</SelectContent>
			</Select>
		</div>
	),
}
