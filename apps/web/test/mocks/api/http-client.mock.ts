import { vi, type Mock } from 'vitest'

type ApiClient = typeof import('@/shared/lib/api/client').client

type MockedApiClient = {
	get: Mock<ApiClient['get']>
	post: Mock<ApiClient['post']>
	patch: Mock<ApiClient['patch']>
	delete: Mock<ApiClient['delete']>
}

export const mockApiClient: MockedApiClient = {
	get: vi.fn<ApiClient['get']>(),
	post: vi.fn<ApiClient['post']>(),
	patch: vi.fn<ApiClient['patch']>(),
	delete: vi.fn<ApiClient['delete']>(),
}

export function resetApiClientMock() {
	for (const mockFn of Object.values(mockApiClient)) {
		mockFn.mockReset()
	}
}

vi.mock('@/shared/lib/api/client', () => ({
	client: mockApiClient,
}))
