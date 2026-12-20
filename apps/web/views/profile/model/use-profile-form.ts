import { useEffect, useState } from 'react'

type ProfileFormSource = {
	name?: string | null
	email?: string | null
}

function useProfileForm(profile?: ProfileFormSource | null) {
	const [formName, setFormName] = useState('')
	const [formEmail, setFormEmail] = useState('')
	const hasProfile = Boolean(profile)
	const name = profile?.name
	const email = profile?.email

	useEffect(() => {
		if (!hasProfile) {
			return
		}

		setFormName(name ?? '')
		setFormEmail(email ?? '')
	}, [hasProfile, name, email])

	const isDirty = formName !== (name ?? '') || formEmail !== (email ?? '')

	return {
		formName,
		formEmail,
		isDirty,
		setFormName,
		setFormEmail,
	}
}

export { useProfileForm }
