import { Button } from '@repo/ui'
import { Plus } from '@repo/ui/icons'

export function BoardAddColumn({
	disabled,
	onAdd,
}: {
	disabled: boolean
	onAdd: () => void
}) {
	return (
		<Button
			type='button'
			variant='ghost'
			disabled={disabled}
			onClick={(event) => {
				event.currentTarget.focus()
				onAdd()
			}}
			className='group/add-column h-auto min-h-80 w-[310px] shrink-0 self-stretch rounded-[var(--radius-control)] border-2 border-transparent bg-transparent p-4 font-medium text-muted-foreground hover:border-primary hover:bg-primary/5 hover:text-foreground focus-visible:border-primary focus-visible:bg-primary/5 focus-visible:text-foreground focus-visible:ring-0 sm:w-[300px] md:w-[330px] dark:hover:bg-primary/5'
		>
			<span
				aria-hidden='true'
				className='inline-flex size-6 shrink-0 items-center justify-center'
			>
				<Plus className='size-[18px] group-focus-visible/add-column:text-primary' />
			</span>
			Добавить колонку
		</Button>
	)
}
