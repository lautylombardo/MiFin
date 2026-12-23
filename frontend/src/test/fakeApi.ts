import { vi } from 'vitest'

interface ReceivedRequest {
  method: string
  path: string
  token: string | null
  body: unknown
}

/** Replaces fetch with an API that binds each token to the current session, like the real one. */
export function stubFakeApi() {
  const requests: ReceivedRequest[] = []
  let session = 0
  let user: { id: string; email: string } | null = null

  const json = (status: number, body: unknown) => Response.json(body, { status })
  const currentToken = () => `token-${session}`

  const changeSession = (email: string | null) => {
    session++
    user = email ? { id: '1', email } : null
  }

  const handle = (request: ReceivedRequest): Response => {
    if (request.path === '/api/auth/csrf-token') {
      return json(200, { token: currentToken() })
    }

    if (request.path === '/api/auth/me') {
      return user ? json(200, user) : new Response(null, { status: 401 })
    }

    if (request.token !== currentToken()) {
      return json(400, { title: 'Invalid token', code: 'invalid_csrf_token' })
    }

    switch (request.path) {
      case '/api/auth/register':
      case '/api/auth/login':
        changeSession((request.body as { email: string }).email)
        return json(200, user)
      case '/api/auth/logout':
        changeSession(null)
        return new Response(null, { status: 204 })
      case '/api/invalid':
        return json(400, { title: 'Invalid data', errors: { Email: ['Required'] } })
      default:
        return json(200, { ok: true })
    }
  }

  vi.stubGlobal('fetch', async (path: string, init?: RequestInit) => {
    const request = {
      method: init?.method ?? 'GET',
      path,
      token: new Headers(init?.headers).get('X-CSRF-TOKEN'),
      body: typeof init?.body === 'string' ? JSON.parse(init.body) : undefined,
    }
    requests.push(request)
    return handle(request)
  })

  return {
    requests,
    expireSession: () => changeSession(null),
    countOf: (path: string) => requests.filter((request) => request.path === path).length,
  }
}
