const jakartaDateFormatter = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Asia/Jakarta',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
})

export function formatDate(value, options = { dateStyle: 'long' }) {
  if (!value) return 'Tanggal belum tersedia'

  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return 'Tanggal belum tersedia'

  return new Intl.DateTimeFormat('id-ID', {
    ...options,
    timeZone: 'Asia/Jakarta',
  }).format(date)
}

export function getJakartaDateKey(value) {
  const date = value instanceof Date ? value : new Date(value)
  if (Number.isNaN(date.getTime())) return null

  const parts = Object.fromEntries(
    jakartaDateFormatter.formatToParts(date).map(({ type, value: part }) => [type, part]),
  )
  return `${parts.year}-${parts.month}-${parts.day}`
}

export function compareAgendaStartTimes(first, second) {
  return new Date(first.mulai_pada) - new Date(second.mulai_pada)
}
