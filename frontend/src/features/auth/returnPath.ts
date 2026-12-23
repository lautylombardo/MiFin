import type { Location } from 'react-router'

/** State for the login route, to go back to the page that the user tried to open. */
export const createReturnState = ({ pathname, search, hash }: Location) => ({
  returnPath: pathname + search + hash,
})

export function getReturnPath(state: unknown): string {
  const returnPath = (state as { returnPath?: unknown } | null)?.returnPath
  return typeof returnPath === 'string' ? returnPath : '/'
}
