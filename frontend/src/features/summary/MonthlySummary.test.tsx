import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { stubFakeApi } from '../../test/fakeApi.ts'
import { renderApp } from '../../test/renderApp.tsx'

const ana = { id: 'ana', email: 'ana@example.com' }

// Only the date is fake: findBy and userEvent need the real timers.
beforeEach(() => {
  vi.useFakeTimers({ now: new Date(2027, 0, 15), toFake: ['Date'] })
})

afterEach(() => {
  vi.useRealTimers()
})

function openPage() {
  const api = stubFakeApi(ana)
  api.setMonthTotals('2027-01', { income: 1000, expenses: 1500.5 })
  api.setMonthTotals('2026-12', { income: 850000, expenses: 312500 })
  return api
}

const card = (name: string) => within(screen.getByRole('group', { name }))

async function expectAmounts(income: string, expenses: string, balance: string) {
  await screen.findByRole('group', { name: 'Ingresos' })
  expect(await card('Ingresos').findByText(income)).toBeInTheDocument()
  expect(card('Gastos').getByText(expenses)).toBeInTheDocument()
  expect(card('Balance').getByText(balance)).toBeInTheDocument()
}

it('shows the current balance and the totals of the current month', async () => {
  openPage()
  renderApp('/')

  expect(await screen.findByRole('heading', { name: 'Enero 2027' })).toBeInTheDocument()
  await expectAmounts('$ 1.000,00', '$ 1.500,50', '− $ 500,50')
  expect(await card('Saldo actual').findByText('$ 2.300,25')).toBeInTheDocument()
})

it('changes the month without changing the current balance', async () => {
  openPage()
  renderApp('/')
  await expectAmounts('$ 1.000,00', '$ 1.500,50', '− $ 500,50')

  await userEvent.click(screen.getByRole('button', { name: 'Mes anterior' }))

  expect(screen.getByRole('heading', { name: 'Diciembre 2026' })).toBeInTheDocument()
  await expectAmounts('$ 850.000,00', '$ 312.500,00', '+ $ 537.500,00')
  expect(card('Saldo actual').getByText('$ 2.300,25')).toBeInTheDocument()

  await userEvent.click(screen.getByRole('button', { name: 'Mes siguiente' }))
  await userEvent.click(screen.getByRole('button', { name: 'Mes siguiente' }))

  expect(screen.getByRole('heading', { name: 'Febrero 2027' })).toBeInTheDocument()
  await expectAmounts('$ 0,00', '$ 0,00', '$ 0,00')
})

it('does not show the amounts of the previous month while the new one loads', async () => {
  const api = openPage()
  renderApp('/')
  await expectAmounts('$ 1.000,00', '$ 1.500,50', '− $ 500,50')
  api.respondTo('/api/summary?month=2026-12', () => new Promise(() => {}))

  await userEvent.click(screen.getByRole('button', { name: 'Mes anterior' }))

  expect(card('Ingresos').getByLabelText('Cargando')).toBeInTheDocument()
  expect(screen.queryByText('$ 1.000,00')).not.toBeInTheDocument()
})

it('shows an error and tries again', async () => {
  const api = openPage()
  const path = '/api/summary?month=2027-01'
  api.respondTo(path, () => new Response(null, { status: 400 }))
  renderApp('/')

  const retry = await screen.findByRole('button', { name: 'Reintentar' })
  expect(await card('Saldo actual').findByText('$ 2.300,25')).toBeInTheDocument()
  api.respondTo(path)
  await userEvent.click(retry)

  await expectAmounts('$ 1.000,00', '$ 1.500,50', '− $ 500,50')
})

it('shows how much of the expenses each category has, in the order of the API', async () => {
  const api = openPage()
  api.setMonthTotals('2027-01', {
    income: 0,
    expenses: 1000,
    expensesByCategory: [
      { category: { id: 'c1', name: 'Alquiler' }, amount: 747 },
      { category: null, amount: 250 },
      { category: { id: 'c2', name: 'Comida' }, amount: 3 },
    ],
  })
  renderApp('/')

  const section = within(await screen.findByRole('region', { name: 'Gastos por categoría' }))
  await section.findByText('Alquiler')

  const rows = section.getAllByRole('listitem')
  expect(rows).toHaveLength(3)
  for (const [index, texts] of [
    ['Alquiler', '$ 747,00', '75%'],
    ['Sin categoría', '$ 250,00', '25%'],
    ['Comida', '$ 3,00', '< 1%'],
  ].entries()) {
    for (const text of texts) {
      expect(within(rows[index]).getByText(text)).toBeInTheDocument()
    }
  }
})

it('shows the evolution of the last six months', async () => {
  openPage()
  renderApp('/')

  const table = await screen.findByRole('table')

  const rows = within(table).getAllByRole('row').slice(1)
  expect(rows).toHaveLength(6)
  expect(rows[0]).toHaveTextContent(/^Agosto 2026/)
  expect(within(rows[4]).getByText('$ 850.000,00')).toBeInTheDocument()
  expect(within(rows[4]).getByText('$ 312.500,00')).toBeInTheDocument()
  expect(within(rows[5]).getByText('$ 1.500,50')).toBeInTheDocument()
})

it('explains that there is nothing to show', async () => {
  stubFakeApi(ana)
  renderApp('/')

  expect(await screen.findByText('Sin gastos este mes')).toBeInTheDocument()
  expect(screen.getByText('Sin movimientos en estos meses')).toBeInTheDocument()
  expect(screen.queryByRole('table')).not.toBeInTheDocument()
})
