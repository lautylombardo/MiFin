import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, it, vi } from 'vitest'
import { stubFakeApi } from '../test/fakeApi.ts'
import { renderApp } from '../test/renderApp.tsx'

const ana = { id: 'ana', email: 'ana@example.com' }
const sections = ['Inicio', 'Movimientos', 'Categorías', 'Cuenta']

function stubScreen(size: 'desktop' | 'mobile') {
  vi.stubGlobal('matchMedia', (query: string) => ({
    media: query,
    matches: size === 'desktop' && query.includes('min-width'),
    addEventListener: () => {},
    removeEventListener: () => {},
  }))
}

it('navigates between the sections with the sidebar', async () => {
  stubScreen('desktop')
  stubFakeApi(ana)
  renderApp('/')
  const navigation = within(await screen.findByRole('navigation', { name: 'Principal' }))

  for (const section of sections) {
    await userEvent.click(navigation.getByRole('link', { name: section }))

    expect(await screen.findByRole('heading', { level: 1, name: section })).toBeInTheDocument()
    const current = navigation.getAllByRole('link', { current: 'page' })
    expect(current).toHaveLength(1)
    expect(current[0]).toHaveTextContent(section)
  }
})

it('navigates with the menu on small screens, and closes it', async () => {
  stubScreen('mobile')
  stubFakeApi(ana)
  renderApp('/')

  await userEvent.click(await screen.findByRole('button', { name: 'Abrir menú de navegación' }))
  await userEvent.click(await screen.findByRole('link', { name: 'Movimientos' }))

  expect(await screen.findByRole('heading', { name: 'Movimientos' })).toBeInTheDocument()
  await waitFor(() => expect(screen.queryByRole('navigation')).not.toBeInTheDocument())
})

it('does not show the navigation without a session', async () => {
  stubScreen('desktop')
  stubFakeApi()
  renderApp('/movimientos')

  expect(await screen.findByRole('heading', { name: 'Ingresar' })).toBeInTheDocument()
  expect(screen.queryByRole('navigation')).not.toBeInTheDocument()
})
