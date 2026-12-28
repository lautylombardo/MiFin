import AddIcon from '@mui/icons-material/Add'
import Button from '@mui/material/Button'
import Divider from '@mui/material/Divider'
import { useState } from 'react'
import { Page } from '../components/Page.tsx'
import { TransactionFormDialog } from '../features/transactions/TransactionFormDialog.tsx'
import { TransactionList } from '../features/transactions/TransactionList.tsx'

export function TransactionsPage() {
  const [isCreating, setIsCreating] = useState(false)

  return (
    <Page
      title="Movimientos"
      action={
        <Button variant="contained" startIcon={<AddIcon />} onClick={() => setIsCreating(true)}>
          Nuevo movimiento
        </Button>
      }
    >
      <Divider sx={{ mb: 2 }} />
      <TransactionList />
      {isCreating && <TransactionFormDialog onClose={() => setIsCreating(false)} />}
    </Page>
  )
}
