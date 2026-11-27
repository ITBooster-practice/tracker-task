'use client'

import { useState, type Ref } from 'react'

import {
	Button,
	ChoiceGroup,
	ChoiceGroupItem,
	cn,
	Collapsible,
	CollapsibleContent,
	CollapsibleTrigger,
	Label,
} from '@repo/ui'
import { UserRound, UserRoundMinus } from '@repo/ui/icons'

import { mobileTaskChoiceClassName } from './task-choice-options'

const visibleLimit = 10

interface TaskAssigneeChoicesProps {
	mobile?: boolean
	value: string | null | undefined
	onChange: (value: string | null) => void
	onBlur: () => void
	inputRef: Ref<HTMLButtonElement>
	members: { userId: string; name: string | null }[]
	disabled: boolean
}

export function TaskAssigneeChoices({
	mobile = false,
	value,
	onChange,
	onBlur,
	inputRef,
	members,
	disabled,
}: TaskAssigneeChoicesProps) {
	const [expanded, setExpanded] = useState(false)
	const choices =
		value && !members.some((member) => member.userId === value)
			? [...members, { userId: value, name: 'Назначенный участник' }]
			: members
	const showAll = expanded && choices.length > visibleLimit
	let visible = choices.slice(0, visibleLimit)
	if (value && !showAll && !visible.some((member) => member.userId === value)) {
		const selected = choices.find((member) => member.userId === value)!
		visible = [...visible.slice(0, visibleLimit - 1), selected]
	}
	const visibleIds = new Set(visible.map((member) => member.userId))
	const additional = choices.filter((member) => !visibleIds.has(member.userId))
	return (
		<Collapsible open={showAll} onOpenChange={setExpanded} asChild>
			<div className='space-y-2'>
				<Label
					id='task-assignee-label'
					className={cn(
						'text-sm leading-5',
						mobile && 'flex justify-between text-base leading-6 font-semibold',
					)}
				>
					Исполнитель
					{mobile && (
						<span
							aria-hidden
							className='text-xs leading-4 font-normal text-muted-foreground'
						>
							{choices.length}
						</span>
					)}
				</Label>
				<ChoiceGroup
					id='task-assignee-options'
					aria-labelledby='task-assignee-label'
					name='assigneeId'
					className='block'
					value={value || '__unassigned__'}
					onValueChange={(next) => onChange(next === '__unassigned__' ? null : next)}
					onBlur={onBlur}
					disabled={disabled}
				>
					<div
						className={cn(
							'min-w-0 gap-2',
							mobile ? 'grid grid-cols-2' : 'flex flex-wrap',
						)}
					>
						<ChoiceGroupItem
							className={mobile ? cn(mobileTaskChoiceClassName, 'col-span-2') : undefined}
							reserveIndicatorSpace={!mobile}
							value='__unassigned__'
							tone='neutral'
							icon={<UserRoundMinus />}
							ref={!value ? inputRef : undefined}
						>
							Без исполнителя
						</ChoiceGroupItem>
						{visible.map((member) => (
							<ChoiceGroupItem
								className={mobile ? mobileTaskChoiceClassName : undefined}
								reserveIndicatorSpace={!mobile}
								key={member.userId}
								value={member.userId}
								icon={<UserRound />}
								ref={value === member.userId ? inputRef : undefined}
							>
								{member.name ?? member.userId}
							</ChoiceGroupItem>
						))}
					</div>
					<CollapsibleContent
						className='-mx-1 px-1'
						aria-hidden={!showAll}
						inert={!showAll}
					>
						<div
							className={cn(
								'min-w-0 gap-2 pt-2 pb-1',
								mobile ? 'grid grid-cols-2' : 'flex flex-wrap',
							)}
						>
							{additional.map((member) => (
								<ChoiceGroupItem
									className={mobile ? mobileTaskChoiceClassName : undefined}
									reserveIndicatorSpace={!mobile}
									key={member.userId}
									value={member.userId}
									icon={<UserRound />}
									ref={value === member.userId ? inputRef : undefined}
									disabled={disabled || !showAll}
								>
									{member.name ?? member.userId}
								</ChoiceGroupItem>
							))}
						</div>
					</CollapsibleContent>
				</ChoiceGroup>
				{choices.length > visibleLimit && (
					<CollapsibleTrigger asChild>
						<Button
							type='button'
							variant='link'
							className='h-auto min-h-8 px-0 py-1'
							disabled={disabled}
						>
							{showAll ? 'Свернуть список' : `Показать всех (${choices.length})`}
						</Button>
					</CollapsibleTrigger>
				)}
			</div>
		</Collapsible>
	)
}
