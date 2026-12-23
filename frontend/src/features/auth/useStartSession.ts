import { useMutation, useQueryClient } from '@tanstack/react-query'
import { login, register, type Credentials, type User } from './authApi.ts'
import { startSession } from './session.ts'

function useStartSession(request: (credentials: Credentials) => Promise<User>) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: request,
    onSuccess: (user) => startSession(queryClient, user),
    // Does not keep the password in memory after leaving the form.
    gcTime: 0,
  })
}

export const useLogin = () => useStartSession(login)

export const useRegister = () => useStartSession(register)
