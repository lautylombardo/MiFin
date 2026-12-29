import { fireEvent, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, it } from 'vitest'
import { stubFakeApi } from '../../test/fakeApi.ts'
import { renderApp } from '../../test/renderApp.tsx'

const ana = { id: 'ana', email: 'ana@example.com' }
const food = { id: 'c1', name: 'Comida', type: 'Expense', isActive: true }
const gym = { id: 'c2', name: 'Gimnasio', type: 'Expense', isActive: false }
const salary = { id: 'c3', name: 'Sueldo', type: 'Income', isActive: true }
const transactions = [
  ['1', 'Expense', '2026-12-28', food, 'Supermercado'],
  ['2', 'Expense', '2026-12-20', gym, 'Cuota'],
  ['3', 'Income', '2026-12-01', salary, 'Aguinaldo'],
  ['4', 'Expense', '2026-11-15', null, 'Supermercado chino'],
].map(([id, type, transactionDate, category, description]) => ({
  id: id as string,
  type: type as string,
  amount: 10,
  transactionDate: transactionDate as string,
  category: category as typeof food | null,
  description: description as string,
}))

async function openPage() {
  const api = stubFakeApi(ana)
  api.setCategories([food, gym, salary])
  api.setTransactions(transactions)
  renderApp('/movimientos')
  await screen.findByRole('list', { name: 'Movimientos' })
  return api
}

const click = (name: string) => userEvent.click(screen.getByRole('button', { name }))

const titles = () =>
  within(screen.getByRole('list', { name: 'Movimientos' }))
    .getAllByRole('listitem')
    .map((row) => row.querySelector('.MuiListItemText-primary')?.textContent)

const search = (text: string) =>
  userEvent.type(screen.getByRole('searchbox', { name: 'Buscar por descripción' }), text)

const open = async (field: string) => {
  await userEvent.click(screen.getByRole('combobox', { name: field }))
  return (await screen.findAllByRole('option')).map((option) => option.textContent)
}

async function choose(field: string, option: string) {
  await open(field)
  await userEvent.click(screen.getByRole('option', { name: option }))
}

it('searches while the user types, without calling the API again', async () => {
  const api = await openPage()
  const requestCount = api.countOf('/api/transactions')

  await search('super')

  expect(titles()).toEqual(['Supermercado', 'Supermercado chino'])
  expect(screen.getByText('2 de 4 movimientos')).toBeInTheDocument()
  expect(api.countOf('/api/transactions')).toBe(requestCount)
})

it('combines the filters with the search, and counts them on the button', async () => {
  await openPage()
  await search('super')
  await click('Filtros')

  await choose('Tipo', 'Gastos')
  await choose('Categoría', 'Sin categoría')

  expect(titles()).toEqual(['Supermercado chino'])
  expect(screen.getByRole('button', { name: 'Filtros (2)' })).toBeInTheDocument()
})

it('filters by date, and explains a reversed range', async () => {
  await openPage()
  await click('Filtros')

  fireEvent.change(screen.getByLabelText('Desde'), { target: { value: '2026-12-01' } })
  fireEvent.change(screen.getByLabelText('Hasta'), { target: { value: '2026-12-20' } })
  expect(titles()).toEqual(['Cuota', 'Aguinaldo'])

  fireEvent.change(screen.getByLabelText('Hasta'), { target: { value: '2026-11-30' } })
  expect(screen.getByText('Tiene que ser igual o posterior a “Desde”.')).toBeInTheDocument()
})

it('offers the categories of the chosen type, including the inactive ones', async () => {
  await openPage()
  await click('Filtros')
  expect(await open('Categoría')).toEqual([
    'Todas',
    'Sin categoría',
    'Comida',
    'Gimnasio (desactivada)',
    'Sueldo',
  ])
  await userEvent.click(screen.getByRole('option', { name: 'Gimnasio (desactivada)' }))
  expect(titles()).toEqual(['Cuota'])

  await choose('Tipo', 'Ingresos')

  expect(screen.getByRole('combobox', { name: 'Categoría' })).toHaveTextContent('Todas')
  expect(titles()).toEqual(['Aguinaldo'])
  expect(await open('Categoría')).toEqual(['Todas', 'Sin categoría', 'Sueldo'])
})

it('tells apart the categories with the same name', async () => {
  const api = await openPage()
  api.setCategories([food, { ...food, id: 'c4', type: 'Income' }, salary])
  await click('Filtros')

  await userEvent.click(screen.getByRole('combobox', { name: 'Categoría' }))

  expect(await screen.findByRole('option', { name: 'Comida (gasto)' })).toBeInTheDocument()
  expect(screen.getByRole('option', { name: 'Comida (ingreso)' })).toBeInTheDocument()
  expect(screen.getByRole('option', { name: 'Sueldo' })).toBeInTheDocument()
})

it('says when nothing matches, and clears everything except the order', async () => {
  await openPage()
  await choose('Ordenar por', 'Más antiguos')
  await click('Filtros')
  await choose('Tipo', 'Ingresos')
  await search('no existe')
  expect(screen.getByText('Ningún movimiento coincide')).toBeInTheDocument()

  await click('Limpiar filtros')

  expect(titles()).toEqual(['Supermercado chino', 'Aguinaldo', 'Cuota', 'Supermercado'])
  expect(screen.getByRole('searchbox')).toHaveValue('')
  expect(screen.getByRole('button', { name: 'Filtros' })).toBeInTheDocument()
})
