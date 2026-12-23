import { describe, expect, it, vi } from 'vitest'
import { stubFakeApi } from '../test/fakeApi.ts'
import { apiClient } from './apiClient.ts'

const TOKEN_PATH = '/api/auth/csrf-token'

describe('apiClient', () => {
  it('does not request a token to read', async () => {
    const api = stubFakeApi()

    await expect(apiClient.get('/api/auth/me')).rejects.toMatchObject({ status: 401 })

    expect(api.requests).toEqual([
      { method: 'GET', path: '/api/auth/me', token: null, body: undefined },
    ])
  })

  it('gets the token before the first write and reuses it', async () => {
    const api = stubFakeApi()

    await apiClient.post('/api/items', { name: 'one' })
    await apiClient.post('/api/items', { name: 'two' })

    expect(api.requests).toEqual([
      { method: 'GET', path: TOKEN_PATH, token: null, body: undefined },
      { method: 'POST', path: '/api/items', token: 'token-0', body: { name: 'one' } },
      { method: 'POST', path: '/api/items', token: 'token-0', body: { name: 'two' } },
    ])
  })

  it('shares one token request between simultaneous writes', async () => {
    const api = stubFakeApi()

    await Promise.all([apiClient.post('/api/items'), apiClient.post('/api/items')])

    expect(api.countOf(TOKEN_PATH)).toBe(1)
  })

  it('renews the token and repeats the request when the session expired', async () => {
    const api = stubFakeApi()
    await apiClient.post('/api/items')
    api.expireSession()

    await expect(apiClient.post('/api/items', { name: 'kept' })).resolves.toEqual({ ok: true })

    expect(api.requests.at(-1)).toMatchObject({ token: 'token-1', body: { name: 'kept' } })
  })

  it('repeats a request rejected by its token only once', async () => {
    const paths: string[] = []
    vi.stubGlobal('fetch', async (path: string) => {
      paths.push(path)
      return path === TOKEN_PATH
        ? Response.json({ token: 'never-valid' })
        : Response.json({ code: 'invalid_csrf_token' }, { status: 400 })
    })

    await expect(apiClient.post('/api/items')).rejects.toMatchObject({ code: 'invalid_csrf_token' })

    expect(paths).toEqual([TOKEN_PATH, '/api/items', TOKEN_PATH, '/api/items'])
  })

  it('reports validation errors without repeating the request', async () => {
    const api = stubFakeApi()

    await expect(apiClient.post('/api/invalid')).rejects.toMatchObject({
      status: 400,
      fieldErrors: { Email: ['Required'] },
    })

    expect(api.countOf('/api/invalid')).toBe(1)
  })

  it('requests the token again after failing to get it', async () => {
    vi.stubGlobal('fetch', async () => new Response('Proxy error', { status: 500 }))
    await expect(apiClient.post('/api/items')).rejects.toMatchObject({ status: 500 })
    stubFakeApi()

    await expect(apiClient.post('/api/items')).resolves.toEqual({ ok: true })
  })
})
