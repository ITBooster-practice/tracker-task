'use client'

import { useId, useRef, useState, type ReactNode } from 'react'

import {
	cn,
	Select,
	SelectContent,
	SelectGroup,
	SelectLabel,
	SelectTrigger,
} from '@repo/ui'

export function TaskPropertySelect({
	label,
	labelId,
	value,
	disabled,
	onValueChange,
	triggerClassName,
	triggerContent,
	describedBy,
	children,
}: {
	label: string
	labelId: string
	value: string
	disabled?: boolean
	onValueChange: (value: string) => void
	triggerClassName?: string
	triggerContent: ReactNode
	describedBy?: string
	children: ReactNode
}) {
	const triggerRef = useRef<HTMLButtonElement>(null)
	const [contentWidth, setContentWidth] = useState<number>()
	const hintId = useId()

	return (
		<Select
			value={value}
			disabled={disabled}
			onValueChange={onValueChange}
			onOpenChange={(open) => {
				if (open) {
					const width = triggerRef.current?.getBoundingClientRect().width
					setContentWidth(width ? width - 2 : undefined)
				}
			}}
		>
			<SelectTrigger
				ref={triggerRef}
				aria-labelledby={labelId}
				aria-describedby={describedBy}
				className={cn(
					'min-w-0 px-2.5 shadow-none *:data-[slot=select-value]:min-w-0',
					triggerClassName,
				)}
			>
				{triggerContent}
			</SelectTrigger>
			{/* Текст пункта отстоит на 10px, SelectValue — на 11px: Radix оставляет рамку 1px. */}
			<SelectContent
				position='item-aligned'
				aria-describedby={hintId}
				className='[&_[data-slot=select-item]]:pl-[5px]'
				style={{ width: contentWidth, maxWidth: 'calc(100vw - 20px)' }}
			>
				<SelectGroup className='flex flex-col gap-0.5'>
					<SelectLabel className='border-b border-border px-3 pt-2 pb-3 font-semibold tracking-wider uppercase'>
						{label}
					</SelectLabel>
					{children}
				</SelectGroup>
				<p
					id={hintId}
					className='mt-2 border-t border-border px-2.5 py-2 text-xs leading-4 text-muted-foreground'
				>
					Сохранится после выбора
				</p>
			</SelectContent>
		</Select>
	)
}
