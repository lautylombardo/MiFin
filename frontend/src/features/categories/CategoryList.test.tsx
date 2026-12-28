import { cleanup, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, it } from 'vitest'
import { stubFakeApi } from '../../test/fakeApi.ts'
import { renderApp } from '../../test/renderApp.tsx'

const PATH = '/api/categories'
const ana = { id: 'ana', email: 'ana@example.com' }
const salary = { id: '1', name: 'Sueldo', type: 'Income', isActive: true }
const food = { id: '2', name: 'Comida', type: 'Expense', isActive: true }
const gym = { id: '3', name: 'Gimnasio', type: 'Expense', isActive: false }
const transport = { id: '4', name: 'Transporte', type: 'Expense', isActive: true }

async function openPage(categories = [salary, food, gym, transport]) {
  const api = stubFakeApi(ana)
  api.setCategories(categories)
  renderApp('/categorias')
  await screen.findByRole('heading', { name: 'Gastos' })
  return api
}

const click = async (name: string) =>
  userEvent.click(await screen.findByRole('button', { name }))

const namesIn = (group: string) =>
  within(screen.getByRole('list', { name: group }))
    .getAllByRole('listitem')
    .map((item) => item.querySelector('span')?.textContent)

async function fillAndSubmit(name: string, button: string) {
  const field = await screen.findByLabelText('Nombre')
  await userEvent.clear(field)
  if (name) await userEvent.type(field, name)
  await click(button)
}

const waitForDialogToClose = () =>
  waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())

it('separates expenses and income', async () => {
  await openPage()

  expect(namesIn('Gastos')).toEqual(['Comida', 'Transporte'])
  expect(namesIn('Ingresos')).toEqual(['Sueldo'])
})

it('keeps the inactive categories folded until the user opens them', async () => {
  await openPage()
  expect(screen.queryByText('Gimnasio')).not.toBeInTheDocument()

  await click('Desactivadas (1)')

  expect(namesIn('Gastos: desactivadas')).toEqual(['Gimnasio'])
})

it('says when there are no categories', async () => {
  await openPage([salary, { ...salary, id: '9', isActive: false }, gym])
  expect(screen.getByText('Sin categorías activas')).toBeInTheDocument()
  cleanup()

  await openPage([])
  expect(screen.getAllByText('Sin categorías')).toHaveLength(2)
})

it('creates a category', async () => {
  const api = await openPage()

  await click('Nueva categoría')
  await userEvent.click(await screen.findByRole('radio', { name: 'Ingreso' }))
  await fillAndSubmit(' Alquiler ', 'Crear')

  await waitForDialogToClose()
  expect(namesIn('Ingresos')).toEqual(['Alquiler', 'Sueldo'])
  expect(api.requests.find(({ method, path }) => method === 'POST' && path === PATH)?.body).toEqual({
    name: 'Alquiler',
    type: 'Income',
  })
})

it.each([
  ['', 'Ingresá un nombre.'],
  ['a'.repeat(101), 'El nombre puede tener hasta 100 caracteres.'],
])('validates the name without calling the API', async (name, message) => {
  const api = await openPage()

  await click('Nueva categoría')
  await fillAndSubmit(name, 'Crear')

  expect(await screen.findByText(message)).toBeInTheDocument()
  expect(api.requests.filter(({ method }) => method === 'POST')).toHaveLength(0)
})

it('reports a repeated name, and accepts it for the other type', async () => {
  await openPage()

  await click('Nueva categoría')
  await fillAndSubmit('comida', 'Crear')
  expect(await screen.findByText('Ya tenés una categoría con ese nombre.')).toBeInTheDocument()
  expect(screen.queryByRole('button', { name: /^Reactivar “/ })).not.toBeInTheDocument()

  await userEvent.click(screen.getByRole('radio', { name: 'Ingreso' }))
  expect(screen.queryByText('Ya tenés una categoría con ese nombre.')).not.toBeInTheDocument()
  await click('Crear')

  await waitForDialogToClose()
  expect(namesIn('Ingresos')).toEqual(['comida', 'Sueldo'])
})

it('offers to reactivate the category that already has the name', async () => {
  await openPage()

  await click('Nueva categoría')
  await fillAndSubmit('Gimnasio', 'Crear')
  expect(await screen.findByText(/pero está desactivada/)).toBeInTheDocument()

  // The offer belongs to that name only.
  await userEvent.type(screen.getByLabelText('Nombre'), 's')
  expect(screen.queryByRole('button', { name: 'Reactivar “Gimnasio”' })).not.toBeInTheDocument()

  await fillAndSubmit('Gimnasio', 'Crear')
  await click('Reactivar “Gimnasio”')

  await waitForDialogToClose()
  expect(namesIn('Gastos')).toEqual(['Comida', 'Gimnasio', 'Transporte'])
})

it('renames a category', async () => {
  const api = await openPage()

  await click('Renombrar Comida')
  expect(await screen.findByLabelText('Nombre')).toHaveValue('Comida')
  expect(screen.queryByRole('radio')).not.toBeInTheDocument()
  await fillAndSubmit('Supermercado', 'Guardar')

  await waitForDialogToClose()
  expect(namesIn('Gastos')).toEqual(['Supermercado', 'Transporte'])
  expect(api.requests.find(({ method }) => method === 'PUT')).toMatchObject({
    path: `${PATH}/2/name`,
    body: { name: 'Supermercado' },
  })
})

it('does not offer to reactivate another category when renaming', async () => {
  await openPage()

  await click('Renombrar Comida')
  await fillAndSubmit('Gimnasio', 'Guardar')

  expect(await screen.findByText(/pero está desactivada/)).toBeInTheDocument()
  expect(screen.queryByRole('button', { name: /^Reactivar “/ })).not.toBeInTheDocument()
})

it('asks for confirmation to deactivate, but not to reactivate', async () => {
  const api = await openPage()

  await click('Desactivar Comida')
  expect(await screen.findByRole('dialog')).toHaveTextContent('Los que ya la tienen no cambian')
  expect(api.countOf(`${PATH}/2/deactivate`)).toBe(0)
  await click('Confirmar')

  await waitForDialogToClose()
  expect(namesIn('Gastos')).toEqual(['Transporte'])
  await click('Desactivadas (2)')
  expect(namesIn('Gastos: desactivadas')).toEqual(['Comida', 'Gimnasio'])

  await click('Reactivar Gimnasio')

  expect(await screen.findByRole('button', { name: 'Desactivar Gimnasio' })).toBeInTheDocument()
})

it('reports a failure to deactivate and keeps the category active', async () => {
  const api = await openPage()
  api.respondTo(`${PATH}/2/deactivate`, () => new Response(null, { status: 500 }))

  await click('Desactivar Comida')
  await click('Confirmar')

  expect(await screen.findByRole('alert')).toHaveTextContent('problema de conexión')
  await waitForDialogToClose()
  expect(screen.getByRole('button', { name: 'Desactivar Comida' })).toBeInTheDocument()
})

it('keeps the form when saving fails', async () => {
  const api = await openPage()
  api.respondTo(PATH, () => new Response(null, { status: 500 }))

  await click('Nueva categoría')
  await fillAndSubmit('Regalos', 'Crear')

  expect(await screen.findByRole('alert')).toHaveTextContent('problema de conexión')
  expect(screen.getByLabelText('Nombre')).toHaveValue('Regalos')
})
