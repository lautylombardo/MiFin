import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, it } from 'vitest'
import { stubFakeApi } from '../../test/fakeApi.ts'
import { renderApp } from '../../test/renderApp.tsx'

const INITIAL_BALANCE_PATH = '/api/account/initial-balance'
const ana = { id: 'ana', email: 'ana@example.com' }

async function openForm() {
  const api = stubFakeApi(ana)
  renderApp('/cuenta')
  await userEvent.click(await screen.findByRole('button', { name: 'Editar saldo inicial' }))
  return api
}

async function save(value: string) {
  const field = screen.getByLabelText('Saldo inicial')
  await userEvent.clear(field)
  if (value) await userEvent.type(field, value)
  await userEvent.click(screen.getByRole('button', { name: 'Guardar' }))
}

it('shows the account', async () => {
  stubFakeApi(ana)
  renderApp('/cuenta')

  expect(await screen.findByRole('heading', { name: 'Cuenta personal' })).toBeInTheDocument()
  expect(screen.getByText('$ 1.500,50')).toBeInTheDocument()
})

it('changes the initial balance, which can be negative', async () => {
  const api = await openForm()
  expect(screen.getByLabelText('Saldo inicial')).toHaveValue('1.500,50')

  await save('-2.000,75')

  expect(await screen.findByText('-$ 2.000,75')).toBeInTheDocument()
  expect(screen.queryByLabelText('Saldo inicial')).not.toBeInTheDocument()
  const request = api.requests.find(({ path }) => path === INITIAL_BALANCE_PATH)
  expect(request).toMatchObject({ method: 'PUT', body: { initialBalance: -2000.75 } })
})

it.each([
  ['', 'Ingresá el saldo inicial.'],
  ['10,001', /hasta dos decimales/],
  ['1000000000000', 'El importe es demasiado grande.'],
])('rejects "%s" without calling the API', async (value, message) => {
  const api = await openForm()

  await save(value)

  expect(await screen.findByText(message)).toBeInTheDocument()
  expect(api.countOf(INITIAL_BALANCE_PATH)).toBe(0)
})

it('discards the changes when canceling', async () => {
  const api = await openForm()
  await userEvent.type(screen.getByLabelText('Saldo inicial'), '9')

  await userEvent.click(screen.getByRole('button', { name: 'Cancelar' }))

  expect(screen.getByText('$ 1.500,50')).toBeInTheDocument()
  expect(api.countOf(INITIAL_BALANCE_PATH)).toBe(0)
})

it('keeps what the user typed when saving fails, and allows trying again', async () => {
  const api = await openForm()
  api.respondTo(INITIAL_BALANCE_PATH, () => new Response(null, { status: 500 }))

  await save('300')

  expect(await screen.findByRole('alert')).toHaveTextContent('problema de conexión')
  expect(screen.getByLabelText('Saldo inicial')).toHaveValue('300')

  api.respondTo(INITIAL_BALANCE_PATH)
  await userEvent.click(screen.getByRole('button', { name: 'Guardar' }))

  expect(await screen.findByText('$ 300,00')).toBeInTheDocument()
})

it('allows trying again when the account cannot be loaded', async () => {
  const api = stubFakeApi(ana)
  const { router } = renderApp('/')
  await screen.findByRole('heading', { name: 'Inicio' })
  api.failWith(() => new Response(null, { status: 500 }))
  await router.navigate('/cuenta')

  const retry = await screen.findByRole('button', { name: 'Reintentar' })
  api.failWith()
  await userEvent.click(retry)

  expect(await screen.findByText('$ 1.500,50')).toBeInTheDocument()
})
