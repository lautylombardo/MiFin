/** Shows a date of the API (yyyy-mm-dd). It is not a Date, because it has no time zone (BR-014). */
export const formatDate = (date: string): string => date.split('-').reverse().join('/')

/** Today for the user, as yyyy-mm-dd. */
export function getToday(): string {
  const now = new Date()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')

  return `${now.getFullYear()}-${month}-${day}`
}
