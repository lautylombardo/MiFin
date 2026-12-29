import { AmountCard } from '../../components/AmountCard.tsx'
import { LoadErrorAlert } from '../../components/LoadErrorAlert.tsx'
import { formatMoney } from '../../utils/money.ts'
import { useAccount } from './useAccount.ts'

export function CurrentBalanceCard() {
  const { data: account, isFetching, refetch } = useAccount()

  if (!account && !isFetching) {
    return <LoadErrorAlert onRetry={() => refetch()} />
  }

  return (
    <AmountCard
      size="large"
      label="Saldo actual"
      value={account && formatMoney(account.currentBalance)}
    />
  )
}
