import { ApiError } from './apiError.ts'
import { clearCsrfToken, CSRF_HEADER, getCsrfToken, INVALID_CSRF_TOKEN } from './csrfToken.ts'

/**
 * Single entry point to the API. It handles the CSRF token (DEC-040),
 * so the rest of the application does not need to know about it.
 */
export const apiClient = {
  get: async <T>(path: string): Promise<T> => readBody<T>(await fetch(path)),
  post: <T = void>(path: string, body?: unknown): Promise<T> => write<T>('POST', path, body),
  put: <T = void>(path: string, body?: unknown): Promise<T> => write<T>('PUT', path, body),
  delete: (path: string): Promise<void> => write<void>('DELETE', path, undefined),
}

async function write<T>(method: string, path: string, body: unknown): Promise<T> {
  try {
    return await sendWithToken<T>(method, path, body)
  } catch (error) {
    if (!(error instanceof ApiError && error.code === INVALID_CSRF_TOKEN)) {
      throw error
    }

    // The token no longer matches the session, for example because it expired.
    // The API rejected the request before processing it, so it is safe to repeat it once.
    return await sendWithToken<T>(method, path, body)
  }
}

async function sendWithToken<T>(method: string, path: string, body: unknown): Promise<T> {
  const tokenRequest = getCsrfToken()
  const headers: Record<string, string> = { [CSRF_HEADER]: await tokenRequest }

  if (body !== undefined) {
    headers['Content-Type'] = 'application/json'
  }

  const response = await fetch(path, { method, headers, body: JSON.stringify(body) })

  try {
    return await readBody<T>(response)
  } catch (error) {
    if (error instanceof ApiError && error.code === INVALID_CSRF_TOKEN) {
      clearCsrfToken(tokenRequest)
    }

    throw error
  }
}

async function readBody<T>(response: Response): Promise<T> {
  if (!response.ok) {
    throw await ApiError.fromResponse(response)
  }

  return response.status === 204 ? (undefined as T) : await response.json()
}
