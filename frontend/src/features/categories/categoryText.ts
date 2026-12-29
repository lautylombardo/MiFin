import type { Category } from './categoryApi.ts'

export const byName = (a: { name: string }, b: { name: string }): number =>
  a.name.localeCompare(b.name, 'es')

export const getCategoryLabel = ({ name, isActive }: Category): string =>
  isActive ? name : `${name} (desactivada)`
