import { apiClient } from '../../api/apiClient.ts'
import { ApiError } from '../../api/apiError.ts'

export type TransactionType = 'Income' | 'Expense'

export interface Category {
  id: string
  name: string
  type: TransactionType
  isActive: boolean
}

export interface CategoryData {
  name: string
  type: TransactionType
}

const NAME_TAKEN = 'category_name_taken'

export const getCategories = () => apiClient.get<Category[]>('/api/categories')

export const createCategory = (data: CategoryData) =>
  apiClient.post<Category>('/api/categories', data)

export const renameCategory = ({ id, name }: { id: string; name: string }) =>
  apiClient.put<Category>(`/api/categories/${id}/name`, { name })

export const setCategoryActive = ({ id, isActive }: { id: string; isActive: boolean }) =>
  apiClient.post<Category>(`/api/categories/${id}/${isActive ? 'reactivate' : 'deactivate'}`)

export const isNameTaken = (error: unknown): error is ApiError =>
  error instanceof ApiError && error.code === NAME_TAKEN

/** The inactive category that already has the name, if that is the reason for the error. */
export function getInactiveConflict(error: unknown): Category | null {
  const existing = isNameTaken(error)
    ? (error.details.existingCategory as Category | null | undefined)
    : null

  return existing && !existing.isActive ? existing : null
}
