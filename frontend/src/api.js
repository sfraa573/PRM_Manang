import { API_BASE_URL } from './config/api.js'

async function readJsonResponse(response) {
  let payload

  try {
    payload = await response.json()
  } catch {
    if (response.ok) {
      throw new Error('Server mengirim respons yang tidak dapat dibaca.')
    }
  }

  if (!response.ok) {
    const detail = payload?.detail || payload?.non_field_errors?.[0]
    const error = new Error(detail || `Permintaan gagal (HTTP ${response.status}).`)
    error.status = response.status
    error.payload = payload
    throw error
  }

  return payload
}

export async function fetchCollection(resource) {
  const response = await fetch(`${API_BASE_URL}/${resource}/`, {
    headers: { Accept: 'application/json' },
  })
  const payload = await readJsonResponse(response)
  const items = Array.isArray(payload)
    ? payload
    : Array.isArray(payload?.results)
      ? payload.results
      : resource === 'profil' && payload && typeof payload === 'object'
        ? [payload]
        : null

  if (!Array.isArray(items)) {
    throw new Error('Format data dari server tidak sesuai.')
  }

  return items.filter((item) => item.status === 'published' && item.is_dummy !== true)
}

export async function fetchCollectionPage(resource, { page = 1, search = '' } = {}) {
  const params = new URLSearchParams({ page: String(page) })
  if (search) params.set('search', search)

  const response = await fetch(`${API_BASE_URL}/${resource}/?${params}`, {
    headers: { Accept: 'application/json' },
  })
  const payload = await readJsonResponse(response)
  const items = Array.isArray(payload?.results) ? payload.results : null

  if (!items) {
    throw new Error('Format data dari server tidak sesuai.')
  }

  return {
    items: items.filter((item) => item.status === 'published' && item.is_dummy !== true),
    count: Number.isInteger(payload.count) ? payload.count : items.length,
    hasNext: Boolean(payload.next),
    hasPrevious: Boolean(payload.previous),
  }
}

export async function fetchItem(resource, id) {
  const response = await fetch(`${API_BASE_URL}/${resource}/${encodeURIComponent(id)}/`, {
    headers: { Accept: 'application/json' },
  })
  const item = await readJsonResponse(response)

  if (item.status !== 'published' || item.is_dummy === true) {
    const error = new Error('Informasi yang diminta tidak tersedia.')
    error.status = 404
    throw error
  }

  return item
}

export async function createMessage(message) {
  const response = await fetch(`${API_BASE_URL}/pesan/`, {
    method: 'POST',
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(message),
  })

  return readJsonResponse(response)
}
