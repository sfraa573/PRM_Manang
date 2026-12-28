export function stripHtml(value = '') {
  const htmlWithSeparators = value
    .replace(/<br\s*\/?>/gi, ' ')
    .replace(/<\/(?:p|div|li|h[1-6]|blockquote|section|article)\s*>/gi, ' ')
  const parsedHtml = new DOMParser().parseFromString(htmlWithSeparators, 'text/html')

  parsedHtml.querySelectorAll('script, style').forEach((element) => element.remove())

  return (parsedHtml.body.textContent || '').replace(/\s+/g, ' ').trim()
}
