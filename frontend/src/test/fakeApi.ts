import { vi } from 'vitest'

interface ReceivedRequest {
  method: string
  path: string
  token: string | null
  body: unknown
}

interface FakeCategory {
  id: string
  name: string
  type: string
  isActive: boolean
}

interface FakeUser {
  id: string
  email: string
}

/** Replaces fetch with an API that binds each token to the current session, like the real one. */
export function stubFakeApi(initialUser: FakeUser | null = null) {
  const requests: ReceivedRequest[] = []
  let session = 0
  let user = initialUser
  let account = { name: 'Cuenta personal', initialBalance: 1500.5, currentBalance: 2300.25 }
  let categories: FakeCategory[] = []
  let failure: (() => Response) | undefined
  const overrides = new Map<string, () => Response | Promise<Response>>()

  const json = (status: number, body: unknown) => Response.json(body, { status })
  const currentToken = () => `token-${session}`

  const changeSession = (email: string | null) => {
    session++
    user = email ? { id: '1', email } : null
  }

  const saveCategory = (category: FakeCategory, status = 200) => {
    const existing = categories.find(
      ({ id, name, type }) =>
        id !== category.id &&
        type === category.type &&
        name.toLowerCase() === category.name.toLowerCase(),
    )
    if (existing) {
      return json(409, { code: 'category_name_taken', existingCategory: existing })
    }

    categories = [...categories.filter(({ id }) => id !== category.id), category]
    return json(status, category)
  }

  const writeCategory = (path: string, body: unknown) => {
    const [id, action] = path.split('/').slice(3)
    if (!id) {
      const data = body as Pick<FakeCategory, 'name' | 'type'>
      return saveCategory({ ...data, id: `new-${categories.length}`, isActive: true }, 201)
    }

    const category = categories.find((other) => other.id === id)
    if (!category) {
      return new Response(null, { status: 404 })
    }

    return saveCategory(
      action === 'name'
        ? { ...category, name: (body as { name: string }).name }
        : { ...category, isActive: action === 'reactivate' },
    )
  }

  const handle = (request: ReceivedRequest): Response | Promise<Response> => {
    if (failure) {
      return failure()
    }

    if (request.path === '/api/auth/csrf-token') {
      return json(200, { token: currentToken() })
    }

    if (request.path === '/api/auth/me') {
      return user ? json(200, user) : new Response(null, { status: 401 })
    }

    if (request.path === '/api/account' && user) {
      return json(200, account)
    }

    if (request.method === 'GET' && request.path === '/api/categories' && user) {
      return json(200, categories)
    }

    if (request.method === 'GET') {
      return user ? json(200, { ownerId: user.id }) : new Response(null, { status: 401 })
    }

    if (request.token !== currentToken()) {
      return json(400, { title: 'Invalid token', code: 'invalid_csrf_token' })
    }

    const override = overrides.get(request.path)
    if (override) {
      return override()
    }

    if (request.path.startsWith('/api/categories')) {
      return writeCategory(request.path, request.body)
    }

    switch (request.path) {
      case '/api/auth/register':
      case '/api/auth/login':
        changeSession((request.body as { email: string }).email)
        return json(200, user)
      case '/api/auth/logout':
        changeSession(null)
        return new Response(null, { status: 204 })
      case '/api/account/initial-balance': {
        const { initialBalance } = request.body as { initialBalance: number }
        const currentBalance = account.currentBalance - account.initialBalance + initialBalance
        account = { ...account, initialBalance, currentBalance }
        return json(200, account)
      }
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
    /** The session continues, but the tokens already issued are no longer valid. */
    expireToken: () => {
      session++
    },
    setCategories: (newCategories: FakeCategory[]) => {
      categories = newCategories
    },
    switchUser: (newUser: FakeUser) => {
      session++
      user = newUser
    },
    /** Changes the response of a write, or restores it if no response is given. */
    respondTo: (path: string, response?: () => Response | Promise<Response>) => {
      if (response) {
        overrides.set(path, response)
      } else {
        overrides.delete(path)
      }
    },
    /** Makes every request fail until it is called without arguments. */
    failWith: (newFailure?: () => Response) => {
      failure = newFailure
    },
    countOf: (path: string) => requests.filter((request) => request.path === path).length,
  }
}
