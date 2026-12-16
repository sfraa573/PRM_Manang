const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || '/api').replace(/\/$/, '')
let csrfToken = ''

async function parseResponse(response) {
  if (response.status === 204) return null

  let payload
  try {
    payload = await response.json()
  } catch {
    if (response.ok) {
      throw new Error('Server mengirim respons yang tidak dapat dibaca.')
    }
  }

  if (!response.ok) {
    if (payload?.detail) {
      throw new Error(payload.detail)
    }

    if (payload && typeof payload === 'object') {
      const messages = Object.entries(payload)
        .map(([field, errors]) => {
          const text = Array.isArray(errors) ? errors.join(' ') : String(errors)
          return field === 'non_field_errors' ? text : `${field}: ${text}`
        })
        .join(' ')
      if (messages) throw new Error(messages)
    }

    throw new Error(`Permintaan gagal (HTTP ${response.status}).`)
  }

  return payload
}

async function request(path, { method = 'GET', body } = {}) {
  const headers = { Accept: 'application/json' }
  const options = {
    method,
    headers,
    credentials: 'same-origin',
  }

  if (body !== undefined) {
    if (body instanceof FormData) {
      options.body = body
    } else {
      headers['Content-Type'] = 'application/json'
      options.body = JSON.stringify(body)
    }
  }

  if (!['GET', 'HEAD', 'OPTIONS'].includes(method)) {
    if (!csrfToken) await fetchCsrfToken()
    headers['X-CSRFToken'] = csrfToken
  }

  const response = await fetch(`${API_BASE_URL}/${path.replace(/^\//, '')}`, options)
  return parseResponse(response)
}

export async function fetchCsrfToken() {
  const response = await fetch(`${API_BASE_URL}/auth/csrf/`, {
    credentials: 'same-origin',
    headers: { Accept: 'application/json' },
  })
  const payload = await parseResponse(response)
  csrfToken = payload.csrfToken
  return csrfToken
}

export async function loginAdmin(username, password) {
  const result = await request('auth/login/', {
    method: 'POST',
    body: { username, password },
  })
  csrfToken = ''
  await fetchCsrfToken()
  return result
}

export function getAdminSession() {
  return request('auth/session/')
}

export function logoutAdmin() {
  return request('auth/logout/', { method: 'POST', body: {} })
}

export function getDashboardSummary() {
  return request('kelola/dashboard/')
}

export function getAdminCollection(resource) {
  return request(`kelola/${resource}/`)
}

export function saveAdminRecord(resource, id, values) {
  const path = `kelola/${resource}/${id ? `${id}/` : ''}`
  return request(path, {
    method: id ? 'PATCH' : 'POST',
    body: values,
  })
}

export function deleteAdminRecord(resource, id) {
  return request(`kelola/${resource}/${id}/`, { method: 'DELETE' })
}
