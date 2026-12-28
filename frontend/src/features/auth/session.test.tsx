import { act, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { apiClient } from '../../api/apiClient.ts'
import { stubFakeApi } from '../../test/fakeApi.ts'
import { renderApp } from '../../test/renderApp.tsx'
import { currentUserKey } from './session.ts'

const ana = { id: '1', email: 'ana@example.com' }
const beto = { id: '2', email: 'beto@example.com' }

const findHeading = (name: string) => screen.findByRole('heading', { name })
const queryHeading = (name: string) => screen.queryByRole('heading', { name })

const itemsQuery = { queryKey: ['items'], queryFn: () => apiClient.get('/api/items') }

describe('routes', () => {
  it('recovers the session from the API and stores nothing in the browser', async () => {
    stubFakeApi(ana)
    renderApp('/')

    expect(screen.getByRole('progressbar', { name: 'Comprobando la sesión' })).toBeInTheDocument()
    expect(queryHeading('Ingresar')).not.toBeInTheDocument()

    expect(await screen.findByText('Sesión iniciada como ana@example.com')).toBeInTheDocument()
    expect(localStorage).toHaveLength(0)
    expect(sessionStorage).toHaveLength(0)
  })

  it('goes from a private route to login and remembers the page', async () => {
    stubFakeApi()
    const { router } = renderApp('/pagina?filtro=1#detalle')

    await findHeading('Ingresar')

    expect(router.state.location.pathname).toBe('/ingresar')
    expect(router.state.location.state).toEqual({ returnPath: '/pagina?filtro=1#detalle' })
  })

  it('keeps the remembered page when going from login to register', async () => {
    stubFakeApi()
    const { router } = renderApp('/pagina')

    await userEvent.click(await screen.findByRole('link', { name: 'Crear una cuenta' }))

    await findHeading('Crear cuenta')
    expect(router.state.location.state).toEqual({ returnPath: '/pagina' })
  })

  it.each(['/ingresar', '/registro'])('goes from %s to the home page with a session', async (path) => {
    stubFakeApi(ana)
    const { router } = renderApp(path)

    await findHeading('Inicio')

    expect(router.state.location.pathname).toBe('/')
  })

  it('goes from login to the remembered page with a session', async () => {
    stubFakeApi(ana)
    const { router } = renderApp({ pathname: '/ingresar', state: { returnPath: '/pagina?filtro=1' } })

    await findHeading('Página no encontrada')

    expect(router.state.location).toMatchObject({ pathname: '/pagina', search: '?filtro=1' })
  })
})

describe('API errors', () => {
  it.each([
    ['the API fails', () => new Response(null, { status: 500 })],
    ['there is no network', () => { throw new TypeError('Failed to fetch') }],
  ])('shows a recoverable error instead of login when %s', async (_, failure) => {
    const api = stubFakeApi(ana)
    api.failWith(failure)
    const { router } = renderApp('/')

    expect(await screen.findByText('No se pudo conectar con el servidor.')).toBeInTheDocument()
    expect(router.state.location.pathname).toBe('/')

    api.failWith()
    await userEvent.click(screen.getByRole('button', { name: 'Reintentar' }))

    expect(await findHeading('Inicio')).toBeInTheDocument()
  })

  it('keeps the session when a later check fails', async () => {
    const api = stubFakeApi(ana)
    const { queryClient } = renderApp('/')
    await findHeading('Inicio')

    api.failWith(() => new Response(null, { status: 500 }))
    await act(() => queryClient.refetchQueries({ queryKey: currentUserKey }))

    expect(queryClient.getQueryState(currentUserKey)?.status).toBe('error')
    expect(queryHeading('Inicio')).toBeInTheDocument()
  })
})

describe('end of the session', () => {
  it('goes to login and clears the data when a request returns 401', async () => {
    const api = stubFakeApi(ana)
    const { queryClient } = renderApp('/')
    await findHeading('Inicio')
    queryClient.setQueryData(['categories'], ['private'])

    api.expireSession()
    await act(() => queryClient.prefetchQuery(itemsQuery))

    expect(await findHeading('Ingresar')).toBeInTheDocument()
    expect(queryClient.getQueryData(['categories'])).toBeUndefined()
  })

  it('goes to login and clears the data when a later check finds no session', async () => {
    const api = stubFakeApi(ana)
    const { queryClient } = renderApp('/')
    await findHeading('Inicio')
    queryClient.setQueryData(['categories'], ['private'])

    api.expireSession()
    await act(() => queryClient.refetchQueries({ queryKey: currentUserKey }))

    expect(await findHeading('Ingresar')).toBeInTheDocument()
    expect(queryClient.getQueryData(['categories'])).toBeUndefined()
  })

  it('clears the data when another user logged in from another tab', async () => {
    const api = stubFakeApi(ana)
    const { queryClient } = renderApp('/')
    await findHeading('Inicio')
    queryClient.setQueryData(['categories'], ['private'])

    api.switchUser(beto)
    await act(() => queryClient.refetchQueries({ queryKey: currentUserKey }))

    expect(await screen.findByText('Sesión iniciada como beto@example.com')).toBeInTheDocument()
    expect(queryClient.getQueryData(['categories'])).toBeUndefined()
  })
})
