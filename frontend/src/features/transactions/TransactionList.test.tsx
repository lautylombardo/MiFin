import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, it } from 'vitest'
import { stubFakeApi } from '../../test/fakeApi.ts'
import { renderApp } from '../../test/renderApp.tsx'

const ana = { id: 'ana', email: 'ana@example.com' }
const groceries = {
  id: '1',
  type: 'Expense',
  amount: 1500.5,
  transactionDate: '2026-12-28',
  category: { id: 'c1', name: 'Comida' },
  description: 'Supermercado',
}
const salary = {
  id: '2',
  type: 'Income',
  amount: 850000,
  transactionDate: '2026-12-27',
  category: { id: 'c2', name: 'Sueldo' },
  description: null,
}
const rent = { ...groceries, id: '3', amount: 95000, transactionDate: '2026-12-01', description: 'Alquiler' }
const sale = { ...salary, id: '4', amount: 2500, transactionDate: '2025-03-10', description: 'Venta' }

async function openPage(transactions: Parameters<ReturnType<typeof stubFakeApi>['setTransactions']>[0]) {
  const api = stubFakeApi(ana)
  api.setTransactions(transactions)
  renderApp('/movimientos')
  await screen.findByRole('list', { name: 'Movimientos' })
  return api
}

const rows = () =>
  within(screen.getByRole('list', { name: 'Movimientos' })).getAllByRole('listitem')

const titles = () => rows().map((row) => row.querySelector('.MuiListItemText-primary')?.textContent)

it('shows the date, the category, and the amount with its sign', async () => {
  await openPage([groceries, salary])

  const [expense, income] = rows()
  expect(within(expense).getByText('Supermercado')).toBeInTheDocument()
  expect(within(expense).getByText('28/12/2026 · Comida')).toBeInTheDocument()
  expect(within(expense).getByText('− $ 1.500,50')).toBeInTheDocument()
  expect(within(income).getByText('Ingreso')).toBeInTheDocument()
  expect(within(income).getByText('27/12/2026 · Sueldo')).toBeInTheDocument()
  expect(within(income).getByText('+ $ 850.000,00')).toBeInTheDocument()
})

it('names the transactions without category or description', async () => {
  await openPage([
    { ...groceries, category: null },
    { ...groceries, id: '5', category: null, description: null },
    { ...salary, category: null },
  ])

  expect(titles()).toEqual(['Supermercado', 'Gasto', 'Ingreso'])
  for (const row of rows()) {
    expect(within(row).getByText(/ · Sin categoría$/)).toBeInTheDocument()
  }
})

it('starts with the newest and changes the order without calling the API again', async () => {
  const api = await openPage([groceries, salary, rent, sale])
  expect(titles()).toEqual(['Supermercado', 'Ingreso', 'Alquiler', 'Venta'])
  const requestCount = api.countOf('/api/transactions')

  for (const [option, expected] of [
    ['Más antiguos', ['Venta', 'Alquiler', 'Ingreso', 'Supermercado']],
    ['Mayor importe', ['Ingreso', 'Venta', 'Supermercado', 'Alquiler']],
    ['Menor importe', ['Alquiler', 'Supermercado', 'Venta', 'Ingreso']],
    ['Más recientes', ['Supermercado', 'Ingreso', 'Alquiler', 'Venta']],
  ] as const) {
    await userEvent.click(screen.getByRole('combobox', { name: 'Ordenar por' }))
    await userEvent.click(await screen.findByRole('option', { name: option }))
    expect(titles()).toEqual(expected)
  }

  expect(api.countOf('/api/transactions')).toBe(requestCount)
})

const PATH = '/api/transactions/1'

const deleteRequests = (api: Awaited<ReturnType<typeof openPage>>) =>
  api.requests.filter(({ method }) => method === 'DELETE')

async function askToDelete(name: string) {
  await userEvent.click(screen.getByRole('button', { name: `Eliminar ${name}` }))
  return within(await screen.findByRole('dialog'))
}

const waitForDialogToClose = () =>
  waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())

it('deletes a transaction after confirming which one it is', async () => {
  const api = await openPage([groceries, salary])

  const dialog = await askToDelete('Supermercado')
  expect(
    dialog.getByText('Supermercado, del 28/12/2026: − $ 1.500,50. No se puede deshacer.'),
  ).toBeInTheDocument()
  expect(deleteRequests(api)).toHaveLength(0)
  await userEvent.click(dialog.getByRole('button', { name: 'Confirmar' }))

  await waitForDialogToClose()
  expect(deleteRequests(api).map(({ path }) => path)).toEqual([PATH])
  expect(titles()).toEqual(['Ingreso'])
})

it('shows the empty state after deleting the last transaction', async () => {
  await openPage([groceries])

  const dialog = await askToDelete('Supermercado')
  await userEvent.click(dialog.getByRole('button', { name: 'Confirmar' }))

  expect(await screen.findByText('Sin movimientos')).toBeInTheDocument()
  await waitForDialogToClose()
})

it('does not delete without the confirmation', async () => {
  const api = await openPage([groceries])

  const dialog = await askToDelete('Supermercado')
  await userEvent.click(dialog.getByRole('button', { name: 'Cancelar' }))

  await waitForDialogToClose()
  expect(deleteRequests(api)).toHaveLength(0)
  expect(titles()).toEqual(['Supermercado'])
})

it('keeps the transaction and reports the error when deleting fails', async () => {
  const api = await openPage([groceries])
  api.respondTo(PATH, () => new Response(null, { status: 500 }))

  const dialog = await askToDelete('Supermercado')
  await userEvent.click(dialog.getByRole('button', { name: 'Confirmar' }))

  expect(await screen.findByRole('alert')).toHaveTextContent('problema de conexión')
  await waitForDialogToClose()
  expect(titles()).toEqual(['Supermercado'])
})

it('updates the list when the transaction was already deleted', async () => {
  const api = await openPage([groceries, salary])
  api.setTransactions([salary])
  api.respondTo(PATH, () => new Response(null, { status: 404 }))

  const dialog = await askToDelete('Supermercado')
  await userEvent.click(dialog.getByRole('button', { name: 'Confirmar' }))

  await waitForDialogToClose()
  expect(titles()).toEqual(['Ingreso'])
  expect(screen.queryByRole('alert')).not.toBeInTheDocument()
})

it('says when there are no transactions', async () => {
  stubFakeApi(ana)
  renderApp('/movimientos')

  expect(await screen.findByText('Sin movimientos')).toBeInTheDocument()
  expect(screen.queryByRole('combobox')).not.toBeInTheDocument()
})

it('allows trying again when the transactions cannot be loaded', async () => {
  const api = stubFakeApi(ana)
  api.setTransactions([groceries])
  const { router } = renderApp('/')
  await screen.findByRole('heading', { name: 'Inicio' })
  api.failWith(() => new Response(null, { status: 500 }))
  await router.navigate('/movimientos')

  const retry = await screen.findByRole('button', { name: 'Reintentar' })
  api.failWith()
  await userEvent.click(retry)

  expect(await screen.findByText('Supermercado')).toBeInTheDocument()
})
