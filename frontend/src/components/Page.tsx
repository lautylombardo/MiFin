import Container from '@mui/material/Container'
import Typography from '@mui/material/Typography'
import type { ReactNode } from 'react'

interface PageProps {
  title: string
  children: ReactNode
}

/** Title and margins shared by the private pages. */
export function Page({ title, children }: PageProps) {
  return (
    <Container maxWidth="lg" sx={{ py: 3 }}>
      <Typography component="h1" variant="h4" gutterBottom>
        {title}
      </Typography>
      {children}
    </Container>
  )
}
