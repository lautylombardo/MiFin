import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  createCategory,
  getCategories,
  renameCategory,
  setCategoryActive,
  type Category,
} from './categoryApi.ts'

const categoriesKey = ['categories'] as const

export const useCategories = () => useQuery({ queryKey: categoriesKey, queryFn: getCategories })

function useCategoryMutation<T>(mutationFn: (variables: T) => Promise<Category>) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn,
    onSuccess: async (saved) => {
      // A read that is still running must not restore the previous list.
      await queryClient.cancelQueries({ queryKey: categoriesKey })
      queryClient.setQueryData<Category[]>(categoriesKey, (categories) =>
        categories && [...categories.filter(({ id }) => id !== saved.id), saved],
      )
      void queryClient.invalidateQueries({ queryKey: categoriesKey })
    },
  })
}

export const useCreateCategory = () => useCategoryMutation(createCategory)

export const useRenameCategory = () => useCategoryMutation(renameCategory)

export const useSetCategoryActive = () => useCategoryMutation(setCategoryActive)
