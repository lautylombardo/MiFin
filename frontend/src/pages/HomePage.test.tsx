import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen } from '@testing-library/react'
import { expect, it, vi } from 'vitest'
import { stubFakeApi } from '../test/fakeApi.ts'
import { HomePage } from './HomePage.tsx'

function renderPage() {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  render(
    <QueryClientProvider client={queryClient}>
      <HomePage />
    </QueryClientProvider>,
  )
}

it('shows that the API responds without a session', async () => {
  stubFakeApi()
  renderPage()

  expect(await screen.findByText('API conectada. No hay una sesión iniciada.')).toBeInTheDocument()
})

it('shows an error when the API does not respond', async () => {
  vi.stubGlobal('fetch', async () => new Response(null, { status: 500 }))
  renderPage()

  expect(await screen.findByText('No se pudo conectar con la API.')).toBeInTheDocument()
})
