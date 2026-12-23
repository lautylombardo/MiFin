import { useQuery } from '@tanstack/react-query'
import { getCurrentUser } from './authApi.ts'

export const useCurrentUser = () =>
  useQuery({ queryKey: ['currentUser'], queryFn: getCurrentUser })
