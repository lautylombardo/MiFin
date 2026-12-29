import { screen, waitFor, within } from '@testing-library/react'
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

const confirm = async () =>
  userEvent.click(await screen.findByRole('button', { name: 'Confirmar' }))

it('shows the account', async () => {
  stubFakeApi(ana)
  renderApp('/cuenta')

  expect(await screen.findByRole('heading', { name: 'Cuenta personal' })).toBeInTheDocument()
  expect(screen.getByText('$ 1.500,50')).toBeInTheDocument()
  expect(screen.getByText('$ 2.300,25')).toBeInTheDocument()
  expect(screen.getByText(/también los de fechas futuras/)).toBeInTheDocument()
})

it('updates the current balance after changing the initial one', async () => {
  await openForm()
  expect(screen.getByText('$ 2.300,25')).toBeInTheDocument()

  await save('1000')
  await confirm()

  expect(await screen.findByText('$ 1.799,75')).toBeInTheDocument()
  expect(screen.queryByText('$ 2.300,25')).not.toBeInTheDocument()
})

it('changes the initial balance, which can be negative', async () => {
  const api = await openForm()
  expect(screen.getByLabelText('Saldo inicial')).toHaveValue('1.500,50')

  await save('-2.000,75')
  expect(await screen.findByRole('dialog')).toHaveTextContent('Pasará de $ 1.500,50 a -$ 2.000,75.')
  expect(api.countOf(INITIAL_BALANCE_PATH)).toBe(0)
  await confirm()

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

it('does not save without the confirmation, and keeps what the user typed', async () => {
  const api = await openForm()
  await save('300')

  const dialog = within(await screen.findByRole('dialog'))
  await userEvent.click(dialog.getByRole('button', { name: 'Cancelar' }))

  await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
  expect(screen.getByLabelText('Saldo inicial')).toHaveValue('300')
  expect(api.countOf(INITIAL_BALANCE_PATH)).toBe(0)
})

it('shows the progress and cannot be closed while saving', async () => {
  const api = await openForm()
  let respond = () => {}
  api.respondTo(
    INITIAL_BALANCE_PATH,
    () =>
      new Promise((resolve) => {
        respond = () =>
          resolve(
            Response.json({ name: 'Cuenta personal', initialBalance: 300, currentBalance: 1099.75 }),
          )
      }),
  )
  await save('300')
  await confirm()

  const dialog = within(screen.getByRole('dialog'))
  expect(await dialog.findByRole('progressbar')).toBeInTheDocument()
  expect(dialog.getByRole('button', { name: 'Cancelar' })).toBeDisabled()
  await userEvent.keyboard('{Escape}')
  expect(screen.getByRole('dialog')).toBeInTheDocument()

  await waitFor(() => expect(api.countOf(INITIAL_BALANCE_PATH)).toBe(1))
  respond()
  expect(await screen.findByText('$ 300,00')).toBeInTheDocument()
})

it('does not ask for confirmation when the balance is the same', async () => {
  const api = await openForm()

  await save('1500,5')

  expect(await screen.findByText('$ 1.500,50')).toBeInTheDocument()
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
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
  await confirm()

  expect(await screen.findByRole('alert')).toHaveTextContent('problema de conexión')
  expect(screen.getByLabelText('Saldo inicial')).toHaveValue('300')

  api.respondTo(INITIAL_BALANCE_PATH)
  await userEvent.click(await screen.findByRole('button', { name: 'Guardar' }))
  await confirm()

  expect(await screen.findByText('$ 300,00')).toBeInTheDocument()
})

it('allows trying again when the account cannot be loaded', async () => {
  const api = stubFakeApi(ana)
  const { router } = renderApp('/categorias')
  await screen.findByRole('heading', { name: 'Categorías' })
  api.failWith(() => new Response(null, { status: 500 }))
  await router.navigate('/cuenta')

  const retry = await screen.findByRole('button', { name: 'Reintentar' })
  api.failWith()
  await userEvent.click(retry)

  expect(await screen.findByText('$ 1.500,50')).toBeInTheDocument()
})
