'use client'

import { createContext, useContext, useState, type ComponentProps } from 'react'
import { useDayPicker, type MonthCaptionProps } from 'react-day-picker'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './select'

type PortalContainer = ComponentProps<typeof SelectContent>['portalContainer']

export const CalendarSelectContainer = createContext<PortalContainer>(undefined)

function CalendarSelect({
	label,
	width,
	children,
	...props
}: ComponentProps<typeof Select> & { label: string; width: string }) {
	const portalContainer = useContext(CalendarSelectContainer)
	const [open, setOpen] = useState(false)
	return (
		<Select
			{...props}
			open={portalContainer ? open : undefined}
			onOpenChange={portalContainer ? setOpen : undefined}
		>
			<SelectTrigger size='sm' className={`${width} gap-1 px-2`} aria-label={label}>
				<SelectValue />
			</SelectTrigger>
			<SelectContent
				portalContainer={portalContainer}
				data-vaul-no-drag={portalContainer ? true : undefined}
				onEscapeKeyDown={(event) => {
					// Drawer уже отменил Escape, поэтому Radix сам не закроет список.
					if (portalContainer && event.defaultPrevented) setOpen(false)
				}}
				className='h-60'
			>
				{children}
			</SelectContent>
		</Select>
	)
}

export function CalendarMonthYear({
	calendarMonth,
	className,
	displayIndex,
	...props
}: MonthCaptionProps) {
	const { goToMonth, dayPickerProps } = useDayPicker()
	const month = calendarMonth.date
	const start = dayPickerProps.startMonth ?? new Date(month.getFullYear() - 100, 0)
	const end = dayPickerProps.endMonth ?? new Date(month.getFullYear() + 20, 11)
	const years = Array.from(
		{ length: end.getFullYear() - start.getFullYear() + 1 },
		(_, i) => start.getFullYear() + i,
	)
	const change = (year: number, index: number) => {
		const next = new Date(year, index)
		goToMonth(next < start ? start : next > end ? end : next)
	}
	return (
		<div className={className} data-month-index={displayIndex} {...props}>
			<div className='relative flex items-center gap-1'>
				<CalendarSelect
					label='Месяц'
					width='w-28'
					value={String(month.getMonth())}
					onValueChange={(value) => change(month.getFullYear(), Number(value))}
				>
					{Array.from({ length: 12 }, (_, index) => (
						<SelectItem
							key={index}
							value={String(index)}
							disabled={
								new Date(month.getFullYear(), index + 1, 0) < start ||
								new Date(month.getFullYear(), index) > end
							}
						>
							{new Date(2000, index).toLocaleString('ru-RU', { month: 'long' })}
						</SelectItem>
					))}
				</CalendarSelect>
				<CalendarSelect
					label='Год'
					width='w-21'
					value={String(month.getFullYear())}
					onValueChange={(value) => change(Number(value), month.getMonth())}
				>
					{years.map((year) => (
						<SelectItem key={year} value={String(year)}>
							{year}
						</SelectItem>
					))}
				</CalendarSelect>
			</div>
		</div>
	)
}
