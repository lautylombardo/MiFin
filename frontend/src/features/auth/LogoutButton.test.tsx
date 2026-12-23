import { act, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, it, vi } from 'vitest'
import { apiClient } from '../../api/apiClient.ts'
import { stubFakeApi } from '../../test/fakeApi.ts'
import { renderApp } from '../../test/renderApp.tsx'
import { currentUserKey } from './session.ts'

const LOGOUT_PATH = '/api/auth/logout'
const privateKey = ['categories']
const ana = { id: 'ana', email: 'ana@example.com' }

/** Opens the home page with a session and some data loaded for that user. */
async function openHomePage() {
  const api = stubFakeApi(ana)
  const app = renderApp('/')
  await screen.findByText('Sesión iniciada como ana@example.com')
  app.queryClient.setQueryData(privateKey, ['private'])
  return { api, ...app }
}

const clickLogout = () => userEvent.click(screen.getByRole('button', { name: 'Cerrar sesión' }))
const findLoginPage = () => screen.findByRole('heading', { name: 'Ingresar' })

async function logIn(email: string) {
  await userEvent.type(await screen.findByLabelText('Email'), email)
  await userEvent.type(screen.getByLabelText('Contraseña'), 'any password')
  await userEvent.click(screen.getByRole('button', { name: 'Ingresar' }))
}

it('closes the session, clears the data and goes to login', async () => {
  const { api, queryClient, router } = await openHomePage()

  await clickLogout()

  await findLoginPage()
  expect(router.state.location).toMatchObject({ pathname: '/ingresar', state: null })
  expect(queryClient.getQueryData(currentUserKey)).toBeNull()
  expect(queryClient.getQueryData(privateKey)).toBeUndefined()
  expect(api.countOf(LOGOUT_PATH)).toBe(1)
})

it('keeps the session and the data when there is no connection', async () => {
  const { api, queryClient } = await openHomePage()
  api.failWith(() => {
    throw new TypeError('Failed to fetch')
  })

  await clickLogout()

  expect(await screen.findByRole('alert')).toHaveTextContent('No se pudo cerrar la sesión')
  expect(screen.getByText('Sesión iniciada como ana@example.com')).toBeInTheDocument()
  expect(queryClient.getQueryData(privateKey)).toEqual(['private'])

  api.failWith()
  await clickLogout()

  expect(await findLoginPage()).toBeInTheDocument()
})

it.each(['expireToken', 'expireSession'] as const)(
  'renews the CSRF token and repeats the request after %s',
  async (expire) => {
    const { api } = await openHomePage()
    await apiClient.post('/api/items')
    api[expire]()

    await clickLogout()

    expect(await findLoginPage()).toBeInTheDocument()
    const tokens = api.requests.filter(({ path }) => path === LOGOUT_PATH).map(({ token }) => token)
    expect(tokens).toEqual(['token-0', 'token-1'])
  },
)

it('does not remember the page after logging out', async () => {
  const { router } = await openHomePage()
  await clickLogout()
  await findLoginPage()

  // For example, with the browser's back button.
  await act(() => router.navigate('/pagina'))

  await findLoginPage()
  expect(router.state.location).toMatchObject({ pathname: '/ingresar', state: null })
  await logIn('beto@example.com')
  expect(await screen.findByText('Sesión iniciada como beto@example.com')).toBeInTheDocument()
  expect(router.state.location.pathname).toBe('/')
})

it('remembers the page when the session expires, even after an earlier logout', async () => {
  const { api, queryClient, router } = await openHomePage()
  await clickLogout()
  await logIn('ana@example.com')
  await screen.findByText('Sesión iniciada como ana@example.com')
  await act(() => router.navigate('/pagina'))

  api.expireSession()
  await act(() => queryClient.refetchQueries({ queryKey: currentUserKey }))

  await findLoginPage()
  expect(router.state.location.state).toEqual({ returnPath: '/pagina' })
  await logIn('ana@example.com')
  await screen.findByRole('heading', { name: 'Página no encontrada' })
  expect(router.state.location.pathname).toBe('/pagina')
})

it('does not show the data of the previous user to the next one', async () => {
  const { queryClient } = await openHomePage()
  await clickLogout()

  await logIn('beto@example.com')

  expect(await screen.findByText('Sesión iniciada como beto@example.com')).toBeInTheDocument()
  expect(queryClient.getQueryData(privateKey)).toBeUndefined()
})

it.each(['cancelQueries', 'removeQueries'] as const)(
  'does not show the user as logged in if %s fails after logging out',
  async (method) => {
    const { queryClient } = await openHomePage()
    vi.spyOn(queryClient, method).mockImplementationOnce(() => {
      throw new Error('Cleanup failed')
    })

    await clickLogout()

    expect(await findLoginPage()).toBeInTheDocument()
    expect(queryClient.getQueryData(currentUserKey)).toBeNull()
  },
)
