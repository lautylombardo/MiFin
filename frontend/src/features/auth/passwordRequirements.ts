/** Same rules as ASP.NET Core Identity. RegisterTests in the backend verifies them. */
export const passwordRequirements = [
  { label: '8 caracteres como mínimo', isMet: (password: string) => password.length >= 8 },
  { label: 'Una mayúscula', isMet: (password: string) => /[A-Z]/.test(password) },
  { label: 'Una minúscula', isMet: (password: string) => /[a-z]/.test(password) },
  { label: 'Un número', isMet: (password: string) => /[0-9]/.test(password) },
  { label: 'Un símbolo', isMet: (password: string) => /[^A-Za-z0-9]/.test(password) },
]
