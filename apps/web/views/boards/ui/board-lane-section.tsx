import type { ReactNode } from 'react'

import { Button, cn, Collapsible, CollapsibleContent, CollapsibleTrigger } from '@repo/ui'
import { ChevronDown } from '@repo/ui/icons'

export function BoardLaneSection({
	labelId,
	label,
	count,
	expanded,
	disabled,
	onExpandedChange,
	children,
}: {
	labelId: string
	label: string
	count: number
	expanded: boolean
	disabled: boolean
	onExpandedChange: (expanded: boolean) => void
	children: ReactNode
}) {
	const countId = `${labelId}-count`
	return (
		<Collapsible asChild open={expanded} onOpenChange={onExpandedChange}>
			<section aria-labelledby={labelId} className='mt-6'>
				<h2 aria-labelledby={labelId} className='border-b border-border'>
					<CollapsibleTrigger asChild>
						<Button
							type='button'
							variant='ghost'
							disabled={disabled}
							aria-label={`${expanded ? 'Свернуть' : 'Развернуть'} группу «${label}»`}
							aria-describedby={countId}
							className='sticky left-0 h-auto min-h-11 max-w-[min(100cqw,100%)] justify-start gap-2.5 px-2 py-1.5 text-base font-semibold leading-6 text-foreground focus-visible:ring-inset'
						>
							<ChevronDown
								aria-hidden
								className={cn(
									'size-4 shrink-0 text-muted-foreground transition-transform duration-200 motion-reduce:transition-none',
									!expanded && '-rotate-90',
								)}
							/>
							<span id={labelId} className='min-w-0 truncate'>
								{label}
							</span>
							<span
								id={countId}
								className='shrink-0 text-sm font-normal leading-5 text-muted-foreground'
							>
								{count}
							</span>
						</Button>
					</CollapsibleTrigger>
				</h2>
				<CollapsibleContent>
					<div className='space-y-3 pt-3'>{children}</div>
				</CollapsibleContent>
			</section>
		</Collapsible>
	)
}
