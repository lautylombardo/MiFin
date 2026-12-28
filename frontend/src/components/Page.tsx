import Box from '@mui/material/Box'
import Container from '@mui/material/Container'
import Typography from '@mui/material/Typography'
import type { ReactNode } from 'react'

interface PageProps {
  title: string
  /** Main action of the page, next to the title. */
  action?: ReactNode
  children: ReactNode
}

/** Title and margins shared by the private pages. */
export function Page({ title, action, children }: PageProps) {
  return (
    <Container maxWidth="lg" sx={{ py: 3 }}>
      <Box
        sx={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          columnGap: 2,
          rowGap: 1,
          mb: action ? 2 : 0,
        }}
      >
        <Typography component="h1" variant="h4" gutterBottom={!action}>
          {title}
        </Typography>
        {action}
      </Box>
      {children}
    </Container>
  )
}
