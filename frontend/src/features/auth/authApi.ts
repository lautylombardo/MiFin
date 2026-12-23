import { apiClient } from '../../api/apiClient.ts'
import { ApiError } from '../../api/apiError.ts'
import { clearCsrfToken } from '../../api/csrfToken.ts'

export interface User {
  id: string
  email: string
}

export interface Credentials {
  email: string
  password: string
}

// The CSRF token is bound to the user, so it is renewed whenever the session changes.
async function changeSession<T>(request: Promise<T>): Promise<T> {
  const result = await request
  clearCsrfToken()
  return result
}

export const register = (credentials: Credentials) =>
  changeSession(apiClient.post<User>('/api/auth/register', credentials))

export const login = (credentials: Credentials) =>
  changeSession(apiClient.post<User>('/api/auth/login', credentials))

export const logout = () => changeSession(apiClient.post('/api/auth/logout'))

/** Returns null when there is no session, which is not an error for the application. */
export async function getCurrentUser(): Promise<User | null> {
  try {
    return await apiClient.get<User>('/api/auth/me')
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) {
      return null
    }

    throw error
  }
}
