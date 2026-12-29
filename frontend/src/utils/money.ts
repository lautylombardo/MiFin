const currencyFormat = new Intl.NumberFormat('es-AR', { style: 'currency', currency: 'ARS' })
const compactFormat = new Intl.NumberFormat('es-AR', {
  notation: 'compact',
  maximumFractionDigits: 2,
})
const percentFormat = new Intl.NumberFormat('es-AR', { style: 'percent' })
const inputFormat = new Intl.NumberFormat('es-AR', { minimumFractionDigits: 2 })

// 1234 | 1234,5 | 1.234,56
const ARGENTINE_AMOUNT = /^-?(\d+|\d{1,3}(\.\d{3})+)(,\d{1,2})?$/
// 1234.56. With three digits, the point separates thousands, as in the previous format.
const DECIMAL_POINT_AMOUNT = /^-?\d+\.\d{1,2}$/

export const formatMoney = (value: number): string => currencyFormat.format(value)

export function formatSignedMoney(value: number): string {
  const sign = value > 0 ? '+ ' : value < 0 ? '− ' : ''

  return sign + formatMoney(Math.abs(value))
}

/** For the axis of a chart: 850 k, 1,05 M. */
export const formatCompactNumber = (value: number): string => compactFormat.format(value)

/** Without decimals. The value is a share: 0.18 is 18%. */
export const formatPercent = (share: number): string =>
  share > 0 && share < 0.01 ? `< ${percentFormat.format(0.01)}` : percentFormat.format(share)

/** Same format without the currency symbol, to edit the value. */
export const formatMoneyInput = (value: number): string => inputFormat.format(value)

/** Reads an amount typed by the user. Returns null if it is not valid. */
export function parseMoney(text: string): number | null {
  if (ARGENTINE_AMOUNT.test(text)) {
    return Number(text.replaceAll('.', '').replace(',', '.'))
  }

  return DECIMAL_POINT_AMOUNT.test(text) ? Number(text) : null
}
