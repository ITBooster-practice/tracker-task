'use client'

import * as React from 'react'
import { cn } from '@repo/ui/lib/utils'
import { Popover as PopoverPrimitive } from 'radix-ui'

function Popover({ ...props }: React.ComponentProps<typeof PopoverPrimitive.Root>) {
	return <PopoverPrimitive.Root data-slot='popover' {...props} />
}

function PopoverTrigger({
	...props
}: React.ComponentProps<typeof PopoverPrimitive.Trigger>) {
	return <PopoverPrimitive.Trigger data-slot='popover-trigger' {...props} />
}

function PopoverContent({
	className,
	portalContainer,
	centered = false,
	align = 'center',
	avoidCollisions,
	sideOffset = 4,
	...props
}: React.ComponentProps<typeof PopoverPrimitive.Content> & {
	portalContainer?: React.ComponentProps<typeof PopoverPrimitive.Portal>['container']
	centered?: boolean
}) {
	return (
		<>
			{centered && (
				<PopoverAnchor className='pointer-events-none fixed top-1/2 left-1/2 size-0' />
			)}
			{centered && (
				<PopoverPrimitive.Portal container={portalContainer}>
					<div
						data-slot='popover-overlay'
						data-vaul-no-drag
						aria-hidden='true'
						className='pointer-events-auto fixed inset-0 z-40 bg-black/25 supports-backdrop-filter:backdrop-blur-xs'
					/>
				</PopoverPrimitive.Portal>
			)}
			<PopoverPrimitive.Portal container={portalContainer}>
				<PopoverPrimitive.Content
					data-slot='popover-content'
					data-centered={centered || undefined}
					align={centered ? 'center' : align}
					sideOffset={centered ? 0 : sideOffset}
					avoidCollisions={centered ? false : avoidCollisions}
					className={cn(
						'z-50 w-72 origin-(--radix-popover-content-transform-origin) rounded-md border bg-popover p-4 text-popover-foreground shadow-md outline-hidden data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95 data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95',
						className,
						centered &&
							'pointer-events-auto max-h-[calc(var(--drawer-height,100dvh)-2rem)] -translate-y-1/2 overflow-auto overscroll-contain',
					)}
					{...props}
				/>
			</PopoverPrimitive.Portal>
		</>
	)
}

function PopoverAnchor({
	...props
}: React.ComponentProps<typeof PopoverPrimitive.Anchor>) {
	return <PopoverPrimitive.Anchor data-slot='popover-anchor' {...props} />
}

function PopoverHeader({ className, ...props }: React.ComponentProps<'div'>) {
	return (
		<div
			data-slot='popover-header'
			className={cn('flex flex-col gap-1 text-sm', className)}
			{...props}
		/>
	)
}

function PopoverTitle({ className, ...props }: React.ComponentProps<'h2'>) {
	return (
		<div data-slot='popover-title' className={cn('font-medium', className)} {...props} />
	)
}

function PopoverDescription({ className, ...props }: React.ComponentProps<'p'>) {
	return (
		<p
			data-slot='popover-description'
			className={cn('text-muted-foreground', className)}
			{...props}
		/>
	)
}

export {
	Popover,
	PopoverTrigger,
	PopoverContent,
	PopoverAnchor,
	PopoverHeader,
	PopoverTitle,
	PopoverDescription,
}
