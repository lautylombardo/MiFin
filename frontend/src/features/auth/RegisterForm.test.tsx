import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, it } from 'vitest'
import { stubFakeApi } from '../../test/fakeApi.ts'
import { renderApp } from '../../test/renderApp.tsx'

const REGISTER_PATH = '/api/auth/register'
const VALID_PASSWORD = 'Example-Passw0rd'

async function fillForm(email: string, password: string, confirmPassword = password) {
  await userEvent.type(await screen.findByLabelText('Email'), email)
  await userEvent.type(screen.getByLabelText('Contraseña'), password)
  await userEvent.type(screen.getByLabelText('Repetir contraseña'), confirmPassword)
}

const submit = () => userEvent.click(screen.getByRole('button', { name: 'Crear cuenta' }))

it('registers the user and starts the session', async () => {
  const api = stubFakeApi()
  renderApp('/registro')

  await fillForm('ana@example.com', VALID_PASSWORD)
  await submit()

  expect(await screen.findByText('Sesión iniciada como ana@example.com')).toBeInTheDocument()
  expect(api.requests.find(({ path }) => path === REGISTER_PATH)?.body).toEqual({
    email: 'ana@example.com',
    password: VALID_PASSWORD,
  })
})

it('validates the data without calling the API', async () => {
  const api = stubFakeApi()
  renderApp('/registro')

  await screen.findByLabelText('Email')
  await submit()
  expect(await screen.findByText('Ingresá tu email.')).toBeInTheDocument()
  expect(screen.getByText('Ingresá una contraseña.')).toBeInTheDocument()
  expect(screen.getByText('Repetí la contraseña.')).toBeInTheDocument()

  await userEvent.type(screen.getByLabelText('Email'), 'not-an-email')
  expect(await screen.findByText('Ingresá un email válido.')).toBeInTheDocument()
  expect(api.countOf(REGISTER_PATH)).toBe(0)
})

// Same passwords as RegisterTests in the backend.
it.each([
  ['Abcde1!', '8 caracteres como mínimo'],
  ['abcdef1!', 'Una mayúscula'],
  ['ABCDEF1!', 'Una minúscula'],
  ['Abcdefg!', 'Un número'],
  ['Abcdefg1', 'Un símbolo'],
])('rejects %s and shows the pending requirement', async (password, requirement) => {
  const api = stubFakeApi()
  renderApp('/registro')

  await fillForm('ana@example.com', password)
  await submit()

  expect(await screen.findByText('La contraseña no cumple todos los requisitos.')).toBeInTheDocument()
  const list = within(screen.getByRole('list', { name: 'Requisitos de la contraseña' }))
  const pending = list.getAllByRole('listitem').filter((item) => within(item).queryByTitle('Pendiente:'))
  expect(pending).toHaveLength(1)
  expect(pending[0]).toHaveTextContent(requirement)
  expect(api.countOf(REGISTER_PATH)).toBe(0)
})

it('requires both passwords to match, and checks again when the first one changes', async () => {
  const api = stubFakeApi()
  renderApp('/registro')

  await fillForm('ana@example.com', VALID_PASSWORD, VALID_PASSWORD + '2')
  await submit()
  expect(await screen.findByText('Las contraseñas no coinciden.')).toBeInTheDocument()
  expect(api.countOf(REGISTER_PATH)).toBe(0)

  await userEvent.type(screen.getByLabelText('Contraseña'), '2')

  expect(screen.queryByText('Las contraseñas no coinciden.')).not.toBeInTheDocument()
})

it.each([
  [
    'the email is already registered',
    () => Response.json({ title: 'Conflict' }, { status: 409 }),
    'El email ya está registrado.',
  ],
  [
    'the API rejects the email',
    () => Response.json({ errors: { Email: ['Invalid'] } }, { status: 400 }),
    'El email no es válido o tiene caracteres no permitidos.',
  ],
])('shows the error in the field when %s', async (_, response, message) => {
  const api = stubFakeApi()
  api.respondTo(REGISTER_PATH, response)
  renderApp('/registro')

  await fillForm('ana@example.com', VALID_PASSWORD)
  await submit()

  expect(await screen.findByText(message)).toBeInTheDocument()
  expect(screen.getByLabelText('Email')).toBeInvalid()
  expect(screen.queryByRole('alert')).not.toBeInTheDocument()
})

it('reports a server failure and keeps the form', async () => {
  const api = stubFakeApi()
  api.respondTo(REGISTER_PATH, () => new Response(null, { status: 500 }))
  renderApp('/registro')

  await fillForm('ana@example.com', VALID_PASSWORD)
  await submit()

  expect(await screen.findByRole('alert')).toHaveTextContent('problema de conexión')
  expect(screen.getByLabelText('Email')).toHaveValue('ana@example.com')
})

it('shows each password separately', async () => {
  stubFakeApi()
  renderApp('/registro')
  const passwordField = await screen.findByLabelText('Contraseña')
  const confirmField = screen.getByLabelText('Repetir contraseña')

  const [showPassword, showConfirmation] = screen.getAllByRole('button', { name: 'Mostrar contraseña' })
  await userEvent.click(showPassword)
  expect(passwordField).toHaveAttribute('type', 'text')
  expect(confirmField).toHaveAttribute('type', 'password')

  await userEvent.click(showConfirmation)
  expect(confirmField).toHaveAttribute('type', 'text')
})
