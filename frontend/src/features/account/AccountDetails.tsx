import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'
import { useState } from 'react'
import { LoadErrorAlert } from '../../components/LoadErrorAlert.tsx'
import { LoadingIndicator } from '../../components/LoadingIndicator.tsx'
import { InitialBalanceForm } from './InitialBalanceForm.tsx'
import { formatMoney } from '../../utils/money.ts'
import { useAccount } from './useAccount.ts'

export function AccountDetails() {
  const { data: account, isFetching, refetch } = useAccount()
  const [isEditing, setIsEditing] = useState(false)

  if (!account) {
    return isFetching ? (
      <LoadingIndicator label="Cargando la cuenta" />
    ) : (
      <LoadErrorAlert onRetry={() => refetch()} />
    )
  }

  return (
    <>
      <Typography component="h2" variant="h6" gutterBottom>
        {account.name}
      </Typography>
      <Typography color="textSecondary">Saldo actual</Typography>
      <Typography variant="h4" component="p" sx={{ overflowWrap: 'anywhere' }}>
        {formatMoney(account.currentBalance)}
      </Typography>
      <Typography variant="body2" color="textSecondary" sx={{ mb: 3 }}>
        Incluye todos tus movimientos, también los de fechas futuras.
      </Typography>
      {isEditing ? (
        <InitialBalanceForm
          initialBalance={account.initialBalance}
          onClose={() => setIsEditing(false)}
        />
      ) : (
        <>
          <Typography color="textSecondary">Saldo inicial</Typography>
          <Typography variant="h5" component="p" sx={{ mb: 2, overflowWrap: 'anywhere' }}>
            {formatMoney(account.initialBalance)}
          </Typography>
          <Button variant="outlined" onClick={() => setIsEditing(true)}>
            Editar saldo inicial
          </Button>
        </>
      )}
    </>
  )
}
