import { getAuthRedirectPath } from '@/shared/config'

export function redirectAfterAuth(from: string | null) {
	// Запрашиваем страницу с новой сессией, чтобы не использовать кешированный редирект гостя на вход.
	window.location.replace(getAuthRedirectPath(from))
}
