/** Shows a date of the API (yyyy-mm-dd). It is not a Date, because it has no time zone (BR-014). */
export const formatDate = (date: string): string => date.split('-').reverse().join('/')

/** Local date of a Date, as yyyy-mm-dd. */
export function toIsoDate(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')

  return `${date.getFullYear()}-${month}-${day}`
}

/** Today for the user, as yyyy-mm-dd. */
export const getToday = (): string => toIsoDate(new Date())
