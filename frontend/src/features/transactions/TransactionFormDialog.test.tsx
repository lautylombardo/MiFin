import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, it } from 'vitest'
import { stubFakeApi } from '../../test/fakeApi.ts'
import { renderApp } from '../../test/renderApp.tsx'
import { getToday } from '../../utils/date.ts'

const PATH = '/api/transactions'
const ana = { id: 'ana', email: 'ana@example.com' }
const food = { id: 'c1', name: 'Comida', type: 'Expense', isActive: true }
const salary = { id: 'c2', name: 'Sueldo', type: 'Income', isActive: true }
const gym = { id: 'c3', name: 'Gimnasio', type: 'Expense', isActive: false }
const groceries = {
  id: '1',
  type: 'Expense',
  amount: 1500.5,
  transactionDate: '2026-12-28',
  category: { id: 'c1', name: 'Comida' },
  description: 'Supermercado',
}

async function openPage(transaction = groceries) {
  const api = stubFakeApi(ana)
  api.setCategories([food, salary, gym])
  api.setTransactions([transaction])
  const { queryClient } = renderApp('/movimientos')
  await screen.findByRole('list', { name: 'Movimientos' })
  return { ...api, queryClient }
}

const click = async (name: string) => userEvent.click(await screen.findByRole('button', { name }))

async function fill(label: string, value: string) {
  const field = await screen.findByLabelText(label)
  await userEvent.clear(field)
  if (value) await userEvent.type(field, value)
}

const categoryField = () => screen.findByRole('combobox', { name: 'Categoría (opcional)' })

async function openCategories() {
  await userEvent.click(await categoryField())
  return (await screen.findAllByRole('option')).map((option) => option.textContent)
}

async function chooseCategory(name: string) {
  await openCategories()
  await userEvent.click(screen.getByRole('option', { name }))
}

const waitForDialogToClose = () =>
  waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())

const rows = () =>
  within(screen.getByRole('list', { name: 'Movimientos' })).getAllByRole('listitem')

type Api = Awaited<ReturnType<typeof openPage>>

const writes = (api: Api) => api.requests.filter(({ method }) => method !== 'GET')

it('creates an expense with all the data', async () => {
  const api = await openPage()

  await click('Nuevo movimiento')
  expect(await screen.findByLabelText('Fecha')).toHaveValue(getToday())
  await fill('Importe', '2.000,75')
  await fill('Fecha', '2030-01-31')
  await chooseCategory('Comida')
  await fill('Descripción (opcional)', '  Verdulería ')
  await click('Crear')

  await waitForDialogToClose()
  expect(writes(api)).toMatchObject([
    {
      method: 'POST',
      path: PATH,
      body: {
        type: 'Expense',
        amount: 2000.75,
        transactionDate: '2030-01-31',
        categoryId: 'c1',
        description: 'Verdulería',
      },
    },
  ])
  expect(rows()).toHaveLength(2)
  expect(within(rows()[0]).getByText('Verdulería')).toBeInTheDocument()
})

it('creates an income without category or description', async () => {
  const api = await openPage()

  await click('Nuevo movimiento')
  await userEvent.click(await screen.findByRole('radio', { name: 'Ingreso' }))
  await fill('Importe', '10')
  await click('Crear')

  await waitForDialogToClose()
  expect(writes(api)[0].body).toEqual({
    type: 'Income',
    amount: 10,
    transactionDate: getToday(),
    categoryId: null,
    description: null,
  })
})

it('marks the account as outdated, because its balance changed', async () => {
  const { queryClient } = await openPage()
  queryClient.setQueryData(['account'], { name: 'Cuenta personal' })

  await click('Nuevo movimiento')
  await fill('Importe', '10')
  await click('Crear')

  await waitForDialogToClose()
  expect(queryClient.getQueryState(['account'])?.isInvalidated).toBe(true)
})

it.each([
  ['Importe', '', 'Ingresá el importe.'],
  ['Importe', '0', 'El importe tiene que ser mayor que cero.'],
  ['Importe', '-10', 'El importe tiene que ser mayor que cero.'],
  ['Importe', '10,001', /hasta dos decimales/],
  ['Importe', '1000000000000', 'El importe es demasiado grande.'],
  ['Fecha', '', 'Ingresá una fecha válida.'],
])('validates %s "%s" without calling the API', async (label, value, message) => {
  const api = await openPage()

  await click('Nuevo movimiento')
  await fill('Importe', '10')
  await fill(label, value)
  await click('Crear')

  expect(await screen.findByText(message)).toBeInTheDocument()
  expect(writes(api)).toHaveLength(0)
})

it('validates the length of the description', async () => {
  const api = await openPage()

  await click('Nuevo movimiento')
  await fill('Importe', '10')
  await userEvent.click(screen.getByLabelText('Descripción (opcional)'))
  await userEvent.paste('a'.repeat(251))
  await click('Crear')

  expect(
    await screen.findByText('La descripción puede tener hasta 250 caracteres.'),
  ).toBeInTheDocument()
  expect(writes(api)).toHaveLength(0)
})

it('offers only the active categories of the chosen type', async () => {
  await openPage()
  await click('Nuevo movimiento')

  expect(await openCategories()).toEqual(['Sin categoría', 'Comida'])
  await userEvent.click(screen.getByRole('option', { name: 'Comida' }))

  await userEvent.click(screen.getByRole('radio', { name: 'Ingreso' }))
  expect(await categoryField()).toHaveTextContent('Sin categoría')
  expect(await openCategories()).toEqual(['Sin categoría', 'Sueldo'])
})

it('edits a transaction, starting with its data', async () => {
  const api = await openPage()

  await click('Editar Supermercado')
  expect(await screen.findByLabelText('Importe')).toHaveValue('1.500,50')
  expect(screen.getByLabelText('Fecha')).toHaveValue('2026-12-28')
  expect(await categoryField()).toHaveTextContent('Comida')
  expect(screen.getByLabelText('Descripción (opcional)')).toHaveValue('Supermercado')
  await userEvent.click(screen.getByRole('radio', { name: 'Ingreso' }))
  await chooseCategory('Sueldo')
  await fill('Descripción (opcional)', '')
  await click('Guardar')

  await waitForDialogToClose()
  expect(writes(api)).toMatchObject([
    {
      method: 'PUT',
      path: `${PATH}/1`,
      body: {
        type: 'Income',
        amount: 1500.5,
        transactionDate: '2026-12-28',
        categoryId: 'c2',
        description: null,
      },
    },
  ])
  expect(within(rows()[0]).getByText('28/12/2026 · Sueldo')).toBeInTheDocument()
})

it('allows keeping an inactive category that the transaction already had', async () => {
  const api = await openPage({ ...groceries, category: { id: 'c3', name: 'Gimnasio' } })

  await click('Editar Supermercado')
  expect(await categoryField()).toHaveTextContent('Gimnasio (desactivada)')
  await fill('Importe', '20')
  await click('Guardar')

  await waitForDialogToClose()
  expect(writes(api)[0].body).toMatchObject({ amount: 20, categoryId: 'c3' })
})

it('explains that the category is no longer available', async () => {
  const api = await openPage()
  api.respondTo(PATH, () =>
    Response.json({ errors: { CategoryId: ['Not available'] } }, { status: 400 }),
  )

  await click('Nuevo movimiento')
  await fill('Importe', '10')
  await chooseCategory('Comida')
  await click('Crear')

  expect(await screen.findByText(/ya no está disponible/)).toBeInTheDocument()
  expect(screen.queryByRole('alert')).not.toBeInTheDocument()
})

it.each([
  [500, /problema de conexión/],
  [404, 'Este movimiento ya no existe.'],
])('keeps what the user typed when saving fails with %d', async (status, message) => {
  const api = await openPage()
  api.respondTo(`${PATH}/1`, () => new Response(null, { status }))

  await click('Editar Supermercado')
  await fill('Importe', '20')
  await click('Guardar')

  expect(await screen.findByRole('alert')).toHaveTextContent(message)
  expect(screen.getByLabelText('Importe')).toHaveValue('20')
})
