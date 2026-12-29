export interface DateRange {
  /** Dates as yyyy-mm-dd, both included. Empty while the user is typing. */
  from: string
  to: string
}

// Same limits as the API. They also reject the years that are still being typed, such as 0202.
export const MIN_DATE = '1900-01-01'
export const MAX_DATE = '2100-12-31'

const isComplete = (date: string): boolean => date >= MIN_DATE && date <= MAX_DATE

/** Message for each date that cannot be used. Without errors, the range is valid. */
export function getRangeErrors({ from, to }: DateRange): Partial<DateRange> {
  if (!isComplete(from) || !isComplete(to)) {
    return {
      ...(!isComplete(from) && { from: 'Completá la fecha.' }),
      ...(!isComplete(to) && { to: 'Completá la fecha.' }),
    }
  }

  return from > to ? { to: 'Tiene que ser igual o posterior a “Desde”.' } : {}
}
