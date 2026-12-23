import { ApiError } from './apiError.ts'

export const CSRF_HEADER = 'X-CSRF-TOKEN'
export const INVALID_CSRF_TOKEN = 'invalid_csrf_token'

// Holds the request instead of the token, so simultaneous writes share it.
let tokenRequest: Promise<string> | undefined

export function getCsrfToken(): Promise<string> {
  if (!tokenRequest) {
    const request = fetchCsrfToken()
    tokenRequest = request
    // A failed request must not be reused.
    request.catch(() => clearCsrfToken(request))
  }

  return tokenRequest
}

/**
 * Makes the next write request a new token.
 * @param usedRequest If given, only clears that one, to keep a newer token.
 */
export function clearCsrfToken(usedRequest?: Promise<string>): void {
  if (!usedRequest || usedRequest === tokenRequest) {
    tokenRequest = undefined
  }
}

async function fetchCsrfToken(): Promise<string> {
  const response = await fetch('/api/auth/csrf-token')

  if (!response.ok) {
    throw await ApiError.fromResponse(response)
  }

  const body: { token: string } = await response.json()
  return body.token
}
