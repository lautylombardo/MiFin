import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, it } from 'vitest'
import { stubFakeApi } from '../../test/fakeApi.ts'
import { renderApp } from '../../test/renderApp.tsx'

const LOGIN_PATH = '/api/auth/login'
const REJECTED = 'Email o contraseña incorrectos.'

async function submitLogin(email: string, password: string) {
  const emailField = await screen.findByLabelText('Email')
  const passwordField = screen.getByLabelText('Contraseña')
  await userEvent.clear(emailField)
  await userEvent.clear(passwordField)
  if (email) await userEvent.type(emailField, email)
  if (password) await userEvent.type(passwordField, password)
  await userEvent.click(screen.getByRole('button', { name: 'Ingresar' }))
}

it('logs in and goes to the page that the user tried to open', async () => {
  const api = stubFakeApi()
  const { queryClient, router } = renderApp('/pagina?filtro=1')

  await submitLogin(' ana@example.com ', 'any password')

  expect(await screen.findByRole('heading', { name: 'Página no encontrada' })).toBeInTheDocument()
  expect(router.state.location).toMatchObject({ pathname: '/pagina', search: '?filtro=1' })
  expect(api.requests.find(({ path }) => path === LOGIN_PATH)?.body).toEqual({
    email: 'ana@example.com',
    password: 'any password',
  })
  // The password does not stay in memory.
  await waitFor(() => expect(queryClient.getMutationCache().getAll()).toHaveLength(0))
})

it('asks for the missing data without calling the API', async () => {
  const api = stubFakeApi()
  renderApp('/ingresar')

  await submitLogin('', '')

  expect(await screen.findByText('Ingresá tu email.')).toBeInTheDocument()
  expect(screen.getByText('Ingresá tu contraseña.')).toBeInTheDocument()
  expect(api.countOf(LOGIN_PATH)).toBe(0)
})

it('reports a rejected login, and suggests waiting after several attempts', async () => {
  const api = stubFakeApi()
  api.respondTo(LOGIN_PATH, () => Response.json({ title: 'Rejected' }, { status: 401 }))
  renderApp('/ingresar')

  await submitLogin('ana@example.com', 'wrong')
  expect(await screen.findByRole('alert')).toHaveTextContent(REJECTED)
  await submitLogin('ana@example.com', 'wrong')
  await waitFor(() => expect(api.countOf(LOGIN_PATH)).toBe(2))
  expect(await screen.findByRole('alert')).not.toHaveTextContent('Esperá unos minutos')

  await submitLogin('ana@example.com', 'wrong')

  expect(await screen.findByText(/Esperá unos minutos/)).toHaveTextContent(REJECTED)
  expect(screen.getByLabelText('Email')).toHaveValue('ana@example.com')
})

it('does not confuse a server failure with wrong credentials', async () => {
  const api = stubFakeApi()
  api.respondTo(LOGIN_PATH, () => new Response(null, { status: 500 }))
  renderApp('/ingresar')

  await submitLogin('ana@example.com', 'any password')

  const alert = await screen.findByRole('alert')
  expect(alert).toHaveTextContent('problema de conexión')
  expect(alert).not.toHaveTextContent(REJECTED)

  api.respondTo(LOGIN_PATH)
  await userEvent.click(screen.getByRole('button', { name: 'Ingresar' }))

  expect(await screen.findByText('Sesión iniciada como ana@example.com')).toBeInTheDocument()
})

it('shows and hides the password without submitting the form', async () => {
  const api = stubFakeApi()
  renderApp('/ingresar')
  const passwordField = await screen.findByLabelText('Contraseña')
  await userEvent.type(passwordField, 'any password')
  expect(passwordField).toHaveAttribute('type', 'password')

  await userEvent.click(screen.getByRole('button', { name: 'Mostrar contraseña' }))
  expect(passwordField).toHaveAttribute('type', 'text')
  expect(passwordField).toHaveValue('any password')
  expect(passwordField).toHaveFocus()

  await userEvent.click(screen.getByRole('button', { name: 'Ocultar contraseña' }))
  expect(passwordField).toHaveAttribute('type', 'password')
  expect(api.countOf(LOGIN_PATH)).toBe(0)
})
