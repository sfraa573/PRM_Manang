const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || '/api').replace(/\/$/, '')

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
    throw new Error(detail || `Permintaan gagal (HTTP ${response.status}).`)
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

export async function fetchItem(resource, id) {
  const response = await fetch(`${API_BASE_URL}/${resource}/${encodeURIComponent(id)}/`, {
    headers: { Accept: 'application/json' },
  })
  const item = await readJsonResponse(response)

  if (item.status !== 'published' || item.is_dummy === true) {
    throw new Error('Informasi yang diminta tidak tersedia.')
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
