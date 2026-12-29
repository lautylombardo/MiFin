import { countDays, formatUnit } from '../../utils/dateUnit.ts'
import { formatPercent } from '../../utils/money.ts'
import type { Comparison, Period, Summary } from './summaryApi.ts'

export function describePrevious(period: Period, { to, comparison }: ComparedSummary): string {
  const { previousFrom, previousTo } = comparison

  if (period === 'Range') {
    const days = countDays(previousFrom, previousTo)
    return days === 1 ? 'el día anterior' : `en los ${days} días anteriores`
  }

  const name =
    period === 'Month'
      ? formatUnit('Month', previousFrom).split(' ')[0].toLowerCase()
      : formatUnit('Year', previousFrom)

  return comparison.to < to ? `a esta altura de ${name}` : `en ${name}`
}

export type ComparedSummary = Pick<Summary, 'to'> & { comparison: Comparison }

export function describeChange(amount: number, previousAmount: number, previous: string): string {
  if (amount === previousAmount) {
    return `Igual que ${previous}`
  }

  if (previousAmount === 0) {
    return `Sin datos ${previous}`
  }

  const share = Math.abs(amount - previousAmount) / previousAmount
  return `${formatPercent(share)} ${amount > previousAmount ? 'más' : 'menos'} que ${previous}`
}
