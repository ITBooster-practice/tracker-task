import { afterEach, describe, expect, it, vi } from 'vitest'

import { FEATURE_KEYS, type FeatureFlagsSnapshot } from '@repo/types'

import {
	getDevelopmentSnapshot,
	hasFeature,
} from '@/shared/lib/feature-flags/feature-flags'

const snapshot: FeatureFlagsSnapshot = {
	version: 4,
	flags: Object.values(FEATURE_KEYS).map((key) => ({
		key,
		enabled: true,
		updatedAt: '2026-10-10T00:00:00.000Z',
	})),
}
describe('Runtime flags', () => {
	afterEach(() => vi.unstubAllEnvs())
	it('fails closed without a snapshot or an unknown key', () => {
		expect(hasFeature(null, FEATURE_KEYS.BACKLOG)).toBe(false)
		expect(hasFeature(snapshot, 'unknown')).toBe(false)
	})
	it('проверяет доступ к разделам независимо друг от друга', () => {
		const disabled = {
			...snapshot,
			flags: snapshot.flags.map((flag) => ({
				...flag,
				enabled: flag.key !== FEATURE_KEYS.BACKLOG,
			})),
		}
		expect(hasFeature(disabled, FEATURE_KEYS.BACKLOG)).toBe(false)
		expect(hasFeature(disabled, FEATURE_KEYS.NOTIFICATIONS)).toBe(true)
		expect(hasFeature(snapshot, FEATURE_KEYS.BACKLOG)).toBe(true)
	})
	it('matches exact keys and does not attach the next release flag to the old key', () => {
		const nextRelease = {
			version: 5,
			flags: [
				{
					key: 'search-v3',
					enabled: true,
					updatedAt: '2026-10-10T00:00:00.000Z',
				},
			],
		}
		expect(hasFeature(nextRelease, 'search-v2')).toBe(false)
		expect(hasFeature(nextRelease, 'search-v3')).toBe(true)
	})
	it('never applies a debug fallback in production', () => {
		vi.stubEnv('NODE_ENV', 'production')
		vi.stubEnv('NEXT_PUBLIC_FEATURE_FLAGS_DEV_FALLBACK', 'true')
		expect(getDevelopmentSnapshot()).toBeUndefined()
	})
	it('requires an explicit development opt-in', () => {
		vi.stubEnv('NODE_ENV', 'development')
		vi.stubEnv('NEXT_PUBLIC_FEATURE_FLAGS_DEV_FALLBACK', '')
		expect(getDevelopmentSnapshot()).toBeUndefined()
		vi.stubEnv('NEXT_PUBLIC_FEATURE_FLAGS_DEV_FALLBACK', 'true')
		expect(
			getDevelopmentSnapshot()
				?.flags.map(({ key }) => key)
				.sort(),
		).toEqual(Object.values(FEATURE_KEYS).sort())
		expect(hasFeature(getDevelopmentSnapshot(), FEATURE_KEYS.AI_ASSISTANT)).toBe(false)
		expect(hasFeature(getDevelopmentSnapshot(), FEATURE_KEYS.NOTIFICATIONS)).toBe(false)
		expect(hasFeature(getDevelopmentSnapshot(), FEATURE_KEYS.BACKLOG)).toBe(true)
	})
})
