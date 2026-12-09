'use client'

import type { CSSProperties } from 'react'
import { Toaster as Sonner, toast, type ToasterProps } from 'sonner'
import {
	CircleCheckIcon,
	InfoIcon,
	TriangleAlertIcon,
	OctagonXIcon,
	Loader2Icon,
} from 'lucide-react'
import { useMediaQuery } from '@repo/ui/hooks/use-media-query'

const topOffset = 'max(16px, env(safe-area-inset-top))'
const mobileSideOffset =
	'max(16px, env(safe-area-inset-left), env(safe-area-inset-right))'

const Toaster = ({ ...props }: ToasterProps) => {
	const wide = useMediaQuery('(min-width: 768px)')

	return (
		<Sonner
			className='toaster group motion-reduce:transition-none!'
			position={wide ? 'top-right' : 'top-center'}
			offset={{ top: topOffset, right: 24 }}
			mobileOffset={{ top: topOffset, left: mobileSideOffset, right: mobileSideOffset }}
			containerAriaLabel='Уведомления'
			icons={{
				success: <CircleCheckIcon className='size-4 text-choice-success' />,
				info: <InfoIcon className='size-4 text-primary' />,
				warning: <TriangleAlertIcon className='size-4 text-choice-warning' />,
				error: <OctagonXIcon className='size-4 text-destructive' />,
				loading: (
					<Loader2Icon className='size-4 animate-spin motion-reduce:animate-none' />
				),
			}}
			style={
				{
					'--normal-bg': 'var(--popover)',
					'--normal-text': 'var(--popover-foreground)',
					'--normal-border': 'var(--border)',
					'--border-radius': 'var(--radius-surface)',
				} as CSSProperties
			}
			toastOptions={{
				classNames: {
					title: 'text-sm! leading-5!',
					description: 'text-sm! leading-5! text-muted-foreground!',
				},
			}}
			{...props}
		/>
	)
}

export { Toaster, toast }
