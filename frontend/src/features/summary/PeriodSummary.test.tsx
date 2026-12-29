import { fireEvent, screen, within } from '@testing-library/react'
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
  api.setSummary('period=Month&date=2027-01-01', { income: 1000, expenses: 1500.5 })
  api.setSummary('period=Month&date=2026-12-01', { income: 850000, expenses: 312500 })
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
  api.respondTo('/api/summary?period=Month&date=2026-12-01', () => new Promise(() => {}))

  await userEvent.click(screen.getByRole('button', { name: 'Mes anterior' }))

  expect(card('Ingresos').getByLabelText('Cargando')).toBeInTheDocument()
  expect(screen.queryByText('$ 1.000,00')).not.toBeInTheDocument()
})

it('shows an error and tries again', async () => {
  const api = openPage()
  const path = '/api/summary?period=Month&date=2027-01-01'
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
  api.setSummary('period=Month&date=2027-01-01', {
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

it('shows the largest expenses, in the order of the API', async () => {
  const api = openPage()
  const expense = { type: 'Expense', category: null, description: null }
  api.setSummary('period=Month&date=2027-01-01', {
    income: 0,
    expenses: 1000,
    largestExpenses: [
      {
        ...expense,
        id: 't1',
        amount: 900,
        transactionDate: '2027-01-05',
        category: { id: 'c1', name: 'Vivienda' },
        description: 'Alquiler',
      },
      { ...expense, id: 't2', amount: 100, transactionDate: '2027-01-10' },
    ],
  })
  renderApp('/')

  const section = within(await screen.findByRole('region', { name: 'Gastos más grandes' }))
  await section.findByText('Alquiler')

  const rows = section.getAllByRole('listitem').map((row) => row.textContent.replace(/\s/g, ' '))
  expect(rows).toEqual([
    'Alquiler05/01/2027 · Vivienda$ 900,00',
    'Gasto10/01/2027 · Sin categoría$ 100,00',
  ])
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

  expect(await screen.findByText('Sin gastos en este período')).toBeInTheDocument()
  expect(screen.getByText('Sin movimientos para mostrar')).toBeInTheDocument()
  expect(screen.queryByRole('table')).not.toBeInTheDocument()
  expect(screen.queryByRole('region', { name: 'Gastos más grandes' })).not.toBeInTheDocument()
})

const choosePeriod = (name: string) => userEvent.click(screen.getByRole('button', { name }))

// userEvent does not write in date fields like a browser.
const changeDate = (label: string, value: string) =>
  fireEvent.change(screen.getByLabelText(label), { target: { value } })

it('shows a year, and goes back to the current month', async () => {
  const api = openPage()
  api.setSummary('period=Year&date=2027-01-01', { income: 20, expenses: 5 })
  renderApp('/')
  await screen.findByRole('heading', { name: 'Enero 2027' })

  await choosePeriod('Año')

  expect(screen.getByRole('heading', { name: '2027' })).toBeInTheDocument()
  expect(screen.getByRole('button', { name: 'Año' })).toHaveAttribute('aria-pressed', 'true')
  await expectAmounts('$ 20,00', '$ 5,00', '+ $ 15,00')
  expect(screen.getByRole('region', { name: 'Últimos 5 años' })).toBeInTheDocument()

  await userEvent.click(screen.getByRole('button', { name: 'Año anterior' }))
  expect(screen.getByRole('heading', { name: '2026' })).toBeInTheDocument()
  await userEvent.click(screen.getByRole('button', { name: 'Año siguiente' }))
  await choosePeriod('Mes')
  expect(screen.getByRole('heading', { name: 'Enero 2027' })).toBeInTheDocument()
})

it('starts the range with the last seven days, and changes it', async () => {
  const api = openPage()
  api.setSummary('period=Range&from=2027-01-09&to=2027-01-15', { income: 70, expenses: 7 })
  api.setSummary('period=Range&from=2027-01-13&to=2027-01-15', { income: 30, expenses: 3 })
  renderApp('/')
  await screen.findByRole('heading', { name: 'Enero 2027' })

  await choosePeriod('Día')
  await expectAmounts('$ 70,00', '$ 7,00', '+ $ 63,00')

  changeDate('Desde', '2027-01-13')
  await expectAmounts('$ 30,00', '$ 3,00', '+ $ 27,00')

  await choosePeriod('Mes')
  await choosePeriod('Día')
  expect(screen.getByLabelText('Desde')).toHaveValue('2027-01-13')
})

it.each([
  ['Hasta', '2027-01-08', 'Tiene que ser igual o posterior a “Desde”.'],
  ['Desde', '', 'Completá la fecha.'],
  ['Desde', '0202-01-13', 'Completá la fecha.'],
])('keeps the last valid range when "%s" is "%s"', async (label, value, message) => {
  const api = openPage()
  api.setSummary('period=Range&from=2027-01-09&to=2027-01-15', { income: 70, expenses: 7 })
  renderApp('/')
  await screen.findByRole('heading', { name: 'Enero 2027' })
  await choosePeriod('Día')
  await expectAmounts('$ 70,00', '$ 7,00', '+ $ 63,00')
  const requestCount = api.requests.length

  changeDate(label, value)

  expect(screen.getByLabelText(label)).toHaveAccessibleDescription(message)
  await expectAmounts('$ 70,00', '$ 7,00', '+ $ 63,00')
  expect(api.requests).toHaveLength(requestCount)
})

it('always keeps a period chosen', async () => {
  openPage()
  renderApp('/')
  await screen.findByRole('heading', { name: 'Enero 2027' })

  await choosePeriod('Mes')

  expect(screen.getByRole('button', { name: 'Mes' })).toHaveAttribute('aria-pressed', 'true')
})

const january = {
  from: '2027-01-01',
  to: '2027-01-15',
  previousFrom: '2026-12-01',
  previousTo: '2026-12-15',
  income: 1000,
  previousIncome: 2000,
  expenses: 1500,
  previousExpenses: 1200,
}
const change = (name: string, amount: number, previousAmount: number) => ({
  category: { id: name, name },
  amount,
  previousAmount,
})

it('compares the month in progress and shows the three highest changes of each kind', async () => {
  const api = openPage()
  api.setSummary('period=Month&date=2027-01-01', {
    income: 1000,
    expenses: 1500,
    comparison: {
      ...january,
      expenseChanges: [
        change('Alquiler', 900, 100),
        { category: null, amount: 200, previousAmount: 0 },
        change('Comida', 150, 50),
        change('Libros', 60, 50),
        change('Regalos', 0, 10),
        change('Salud', 0, 50),
        change('Ropa', 0, 150),
        change('Viajes', 190, 790),
      ],
    },
  })
  renderApp('/')

  const section = within(await screen.findByRole('region', { name: 'Qué cambió' }))
  expect(
    await section.findByText('Gastaste $ 300,00 más que a esta altura de diciembre.'),
  ).toBeInTheDocument()
  const texts = (name: string) =>
    within(section.getByRole('list', { name }))
      .getAllByRole('listitem')
      .map((row) => row.textContent.replace(/\s/g, ' '))
  expect(texts('Gastaste más en')).toEqual([
    'Alquiler+ $ 800,00',
    'Sin categoría+ $ 200,00',
    'Comida+ $ 100,00',
  ])
  expect(texts('Gastaste menos en')).toEqual([
    'Viajes− $ 600,00',
    'Ropa− $ 150,00',
    'Salud− $ 50,00',
  ])
  expect(card('Ingresos').getByText('50% menos que a esta altura de diciembre')).toBeInTheDocument()
  expect(card('Gastos').getByText('25% más que a esta altura de diciembre')).toBeInTheDocument()
})

it('explains when there is nothing to compare', async () => {
  const api = openPage()
  api.setSummary('period=Month&date=2027-01-01', {
    income: 1000,
    expenses: 1500,
    comparison: { ...january, previousExpenses: 0, expenseChanges: [change('Comida', 1500, 0)] },
  })
  renderApp('/')

  expect(
    await screen.findByText('No hay gastos a esta altura de diciembre para comparar.'),
  ).toBeInTheDocument()

  await userEvent.click(screen.getByRole('button', { name: 'Mes siguiente' }))

  expect(await screen.findByText('Este período todavía no empezó.')).toBeInTheDocument()
})
