import '@testing-library/jest-dom/vitest'
import { cleanup, configure } from '@testing-library/react'
import { afterEach, vi } from 'vitest'
import { clearCsrfToken } from '../api/csrfToken.ts'

// The first test of a file can take more than the default second on a busy computer.
configure({ asyncUtilTimeout: 3000 })

afterEach(() => {
  cleanup()
  clearCsrfToken()
  vi.unstubAllGlobals()
})
