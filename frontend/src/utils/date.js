export function formatDate(value, options = { dateStyle: 'long' }) {
  if (!value) return 'Tanggal belum tersedia'

  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return 'Tanggal belum tersedia'

  return new Intl.DateTimeFormat('id-ID', {
    ...options,
    timeZone: 'Asia/Jakarta',
  }).format(date)
}
