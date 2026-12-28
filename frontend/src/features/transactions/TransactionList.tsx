import ReceiptLongOutlinedIcon from '@mui/icons-material/ReceiptLongOutlined'
import Box from '@mui/material/Box'
import List from '@mui/material/List'
import MenuItem from '@mui/material/MenuItem'
import Paper from '@mui/material/Paper'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'
import { useState } from 'react'
import { CONNECTION_ERROR_MESSAGE } from '../../api/errorMessages.ts'
import { ConfirmDialog } from '../../components/ConfirmDialog.tsx'
import { ErrorSnackbar } from '../../components/ErrorSnackbar.tsx'
import { LoadErrorAlert } from '../../components/LoadErrorAlert.tsx'
import { LoadingIndicator } from '../../components/LoadingIndicator.tsx'
import { formatDate } from '../../utils/date.ts'
import { orderOptions, sortTransactions, type TransactionOrder } from './transactionOrder.ts'
import type { Transaction } from './transactionApi.ts'
import { TransactionFormDialog } from './TransactionFormDialog.tsx'
import { TransactionRow } from './TransactionRow.tsx'
import { formatSignedAmount, getTitle } from './transactionText.ts'
import { useDeleteTransaction, useTransactions } from './useTransactions.ts'

export function TransactionList() {
  const { data: transactions, isFetching, refetch } = useTransactions()
  const [order, setOrder] = useState<TransactionOrder>('newest')
  const [editing, setEditing] = useState<Transaction | null>(null)
  const [deleting, setDeleting] = useState<Transaction | null>(null)
  const remove = useDeleteTransaction()

  if (!transactions) {
    return isFetching ? (
      <LoadingIndicator label="Cargando los movimientos" />
    ) : (
      <LoadErrorAlert onRetry={() => refetch()} />
    )
  }

  if (transactions.length === 0) {
    return (
      <Box sx={{ py: 6, textAlign: 'center', color: 'text.secondary' }}>
        <ReceiptLongOutlinedIcon sx={{ fontSize: 48, opacity: 0.4 }} />
        <Typography>Sin movimientos</Typography>
      </Box>
    )
  }

  return (
    <>
      <Box sx={{ display: 'flex', justifyContent: 'flex-end', mb: 2 }}>
        <TextField
          select
          id="transaction-order"
          label="Ordenar por"
          size="small"
          value={order}
          onChange={(event) => setOrder(event.target.value as TransactionOrder)}
          sx={{ width: { xs: '100%', sm: 200 } }}
        >
          {orderOptions.map(({ value, label }) => (
            <MenuItem key={value} value={value}>
              {label}
            </MenuItem>
          ))}
        </TextField>
      </Box>
      <Paper variant="outlined" sx={{ overflow: 'hidden' }}>
        <List
          disablePadding
          aria-label="Movimientos"
          sx={{ '& > li + li': { borderTop: 1, borderColor: 'divider' } }}
        >
          {sortTransactions(transactions, order).map((transaction) => (
            <TransactionRow
              key={transaction.id}
              transaction={transaction}
              onEdit={setEditing}
              onDelete={setDeleting}
            />
          ))}
        </List>
      </Paper>
      {editing && <TransactionFormDialog transaction={editing} onClose={() => setEditing(null)} />}
      {deleting && (
        <ConfirmDialog
          title="¿Eliminar este movimiento?"
          isPending={remove.isPending}
          onConfirm={() => remove.mutate(deleting.id, { onSettled: () => setDeleting(null) })}
          onCancel={() => setDeleting(null)}
        >
          {getTitle(deleting)}, del {formatDate(deleting.transactionDate)}:{' '}
          {formatSignedAmount(deleting)}. No se puede deshacer.
        </ConfirmDialog>
      )}
      <ErrorSnackbar open={remove.isError} onClose={() => remove.reset()}>
        {CONNECTION_ERROR_MESSAGE}
      </ErrorSnackbar>
    </>
  )
}
