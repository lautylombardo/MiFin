import ReceiptLongOutlinedIcon from '@mui/icons-material/ReceiptLongOutlined'
import SearchOffIcon from '@mui/icons-material/SearchOff'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Collapse from '@mui/material/Collapse'
import List from '@mui/material/List'
import Paper from '@mui/material/Paper'
import Typography from '@mui/material/Typography'
import { useState } from 'react'
import { CONNECTION_ERROR_MESSAGE } from '../../api/errorMessages.ts'
import { ConfirmDialog } from '../../components/ConfirmDialog.tsx'
import { ErrorSnackbar } from '../../components/ErrorSnackbar.tsx'
import { LoadErrorAlert } from '../../components/LoadErrorAlert.tsx'
import { LoadingIndicator } from '../../components/LoadingIndicator.tsx'
import { formatDate } from '../../utils/date.ts'
import { DEFAULT_ORDER, sortTransactions, type TransactionOrder } from './transactionOrder.ts'
import type { Transaction } from './transactionApi.ts'
import {
  countPanelFilters,
  emptyFilters,
  filterTransactions,
  type TransactionFilters,
} from './transactionFilters.ts'
import { TransactionFilterPanel } from './TransactionFilterPanel.tsx'
import { TransactionFormDialog } from './TransactionFormDialog.tsx'
import { TransactionRow } from './TransactionRow.tsx'
import { TransactionToolbar } from './TransactionToolbar.tsx'
import { formatSignedAmount, getTitle } from './transactionText.ts'
import { useDeleteTransaction, useTransactions } from './useTransactions.ts'

export function TransactionList() {
  const { data: transactions, isFetching, refetch } = useTransactions()
  const [order, setOrder] = useState<TransactionOrder>(DEFAULT_ORDER)
  const [filters, setFilters] = useState(emptyFilters)
  const [isPanelOpen, setIsPanelOpen] = useState(false)
  const [editing, setEditing] = useState<Transaction | null>(null)
  const [deleting, setDeleting] = useState<Transaction | null>(null)
  const remove = useDeleteTransaction()

  const changeFilters = (changes: Partial<TransactionFilters>) =>
    setFilters((current) => ({ ...current, ...changes }))
  const clearFilters = () => setFilters(emptyFilters)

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

  const visible = sortTransactions(filterTransactions(transactions, filters), order)
  const panelFilterCount = countPanelFilters(filters)
  const isFiltering = panelFilterCount > 0 || filters.search.trim() !== ''

  return (
    <>
      <TransactionToolbar
        search={filters.search}
        onSearchChange={(search) => changeFilters({ search })}
        filterCount={panelFilterCount}
        isPanelOpen={isPanelOpen}
        onTogglePanel={() => setIsPanelOpen((isOpen) => !isOpen)}
        order={order}
        onOrderChange={setOrder}
      />
      <Collapse in={isPanelOpen} unmountOnExit>
        <TransactionFilterPanel filters={filters} onChange={changeFilters} />
      </Collapse>
      {isFiltering && visible.length > 0 && (
        <Box
          sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1 }}
        >
          <Typography role="status" variant="body2" color="textSecondary">
            {visible.length} de {transactions.length} movimientos
          </Typography>
          <Button size="small" onClick={clearFilters}>
            Limpiar filtros
          </Button>
        </Box>
      )}
      {visible.length === 0 ? (
        <Box sx={{ py: 6, textAlign: 'center', color: 'text.secondary' }}>
          <SearchOffIcon sx={{ fontSize: 48, opacity: 0.4 }} />
          <Typography role="status" sx={{ mb: 1 }}>
            Ningún movimiento coincide
          </Typography>
          <Button onClick={clearFilters}>Limpiar filtros</Button>
        </Box>
      ) : (
        <Paper variant="outlined">
          <List
            disablePadding
            aria-label="Movimientos"
            sx={{ '& > li + li': { borderTop: 1, borderColor: 'divider' } }}
          >
            {visible.map((transaction) => (
              <TransactionRow
                key={transaction.id}
                transaction={transaction}
                onEdit={setEditing}
                onDelete={setDeleting}
              />
            ))}
          </List>
        </Paper>
      )}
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
