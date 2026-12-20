import { FEATURE_KEYS, type FeatureFlagsSnapshot } from '@repo/types'

export function hasFeature(
	snapshot: FeatureFlagsSnapshot | null | undefined,
	key: string,
): boolean {
	return snapshot?.flags.some((flag) => flag.key === key && flag.enabled) ?? false
}

// The local fallback requires an explicit opt-in and is limited to development.
export function getDevelopmentSnapshot(): FeatureFlagsSnapshot | undefined {
	if (
		process.env.NODE_ENV !== 'development' ||
		process.env.NEXT_PUBLIC_FEATURE_FLAGS_DEV_FALLBACK !== 'true'
	)
		return undefined
	return {
		version: 0,
		flags: Object.values(FEATURE_KEYS).map((key) => ({
			key,
			enabled: key !== FEATURE_KEYS.AI_ASSISTANT && key !== FEATURE_KEYS.NOTIFICATIONS,
			updatedAt: '1970-01-01T00:00:00.000Z',
		})),
	}
}
