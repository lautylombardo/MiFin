import { expect, it } from 'vitest'
import { stubFakeApi } from '../../test/fakeApi.ts'
import { getCurrentUser, login, logout, register } from './authApi.ts'

const credentials = { email: 'user@example.com', password: 'Example-Passw0rd' }

it('renews the token after registering, logging out and logging in', async () => {
  const api = stubFakeApi()

  await register(credentials)
  await logout()
  await login(credentials)
  await logout()

  const writes = api.requests.filter((request) => request.method === 'POST')
  // No request was rejected and repeated: each one already had the right token.
  expect(writes.map((request) => [request.path, request.token])).toEqual([
    ['/api/auth/register', 'token-0'],
    ['/api/auth/logout', 'token-1'],
    ['/api/auth/login', 'token-2'],
    ['/api/auth/logout', 'token-3'],
  ])
})

it('returns the current user, or null without a session', async () => {
  stubFakeApi()

  expect(await getCurrentUser()).toBeNull()
  await login(credentials)
  expect(await getCurrentUser()).toEqual({ id: '1', email: credentials.email })
})
