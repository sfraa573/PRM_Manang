import { API_BASE_URL } from '../config/api.js'

const ACCESS_TOKEN_KEY = 'prmManangAdminAccess'
const REFRESH_TOKEN_KEY = 'prmManangAdminRefresh'
const LOGIN_NOTICE_KEY = 'prmManangAdminLoginNotice'
let refreshRequest = null
let loginRedirectStarted = false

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

export function getAdminAccessToken() {
  return sessionStorage.getItem(ACCESS_TOKEN_KEY)
}

function getAdminRefreshToken() {
  return sessionStorage.getItem(REFRESH_TOKEN_KEY)
}

export function storeAdminTokens(tokens) {
  if (typeof tokens?.access !== 'string' || typeof tokens?.refresh !== 'string') {
    throw new Error('Server tidak mengembalikan token akses dan refresh yang valid.')
  }

  sessionStorage.setItem(ACCESS_TOKEN_KEY, tokens.access)
  sessionStorage.setItem(REFRESH_TOKEN_KEY, tokens.refresh)
}

export function clearAdminTokens() {
  sessionStorage.removeItem(ACCESS_TOKEN_KEY)
  sessionStorage.removeItem(REFRESH_TOKEN_KEY)
}

export function takeAdminLoginNotice() {
  const notice = sessionStorage.getItem(LOGIN_NOTICE_KEY) || ''
  sessionStorage.removeItem(LOGIN_NOTICE_KEY)
  return notice
}

export function redirectToAdminLogin(message = 'Sesi admin berakhir. Silakan masuk kembali.') {
  clearAdminTokens()
  sessionStorage.setItem(LOGIN_NOTICE_KEY, message)

  if (window.location.pathname === '/masuk' || loginRedirectStarted) return
  loginRedirectStarted = true
  window.location.replace('/masuk')
}

async function refreshAccessToken() {
  if (refreshRequest) return refreshRequest

  const refresh = getAdminRefreshToken()
  if (!refresh) return null

  refreshRequest = (async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/auth/token/refresh/`, {
        method: 'POST',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({ refresh }),
      })
      const tokens = await parseResponse(response)
      if (typeof tokens?.access !== 'string') return null

      sessionStorage.setItem(ACCESS_TOKEN_KEY, tokens.access)
      if (typeof tokens.refresh === 'string') {
        sessionStorage.setItem(REFRESH_TOKEN_KEY, tokens.refresh)
      }
      return tokens.access
    } catch {
      return null
    } finally {
      refreshRequest = null
    }
  })()

  return refreshRequest
}

async function request(path, { method = 'GET', body } = {}) {
  const normalizedPath = path.replace(/^\//, '')
  const isAdminRequest = normalizedPath.startsWith('kelola/')
  const headers = { Accept: 'application/json' }
  const options = {
    method,
    headers,
    credentials: 'include',
  }

  if (body !== undefined) {
    if (body instanceof FormData) {
      options.body = body
    } else {
      headers['Content-Type'] = 'application/json'
      options.body = JSON.stringify(body)
    }
  }

  let accessToken = isAdminRequest
    ? getAdminAccessToken() || await refreshAccessToken()
    : null
  if (isAdminRequest && !accessToken) {
    const message = 'Sesi admin tidak ditemukan atau sudah berakhir. Silakan masuk kembali.'
    redirectToAdminLogin(message)
    throw new Error(message)
  }

  const sendRequest = (token) => {
    if (isAdminRequest) headers.Authorization = `Bearer ${token}`
    return fetch(`${API_BASE_URL}/${normalizedPath}`, options)
  }

  let response = await sendRequest(accessToken)
  if (isAdminRequest && response.status === 401) {
    accessToken = await refreshAccessToken()
    if (!accessToken) {
      const message = 'Sesi admin berakhir. Silakan masuk kembali.'
      redirectToAdminLogin(message)
      throw new Error(message)
    }

    response = await sendRequest(accessToken)
    if (response.status === 401) {
      const message = 'Sesi admin sudah tidak valid. Silakan masuk kembali.'
      redirectToAdminLogin(message)
      throw new Error(message)
    }
  }

  return parseResponse(response)
}

export async function loginAdmin(username, password) {
  const response = await fetch(`${API_BASE_URL}/auth/token/`, {
    method: 'POST',
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/json',
    },
    credentials: 'include',
    body: JSON.stringify({ username, password }),
  })
  const tokens = await parseResponse(response)
  storeAdminTokens(tokens)
  sessionStorage.removeItem(LOGIN_NOTICE_KEY)
  loginRedirectStarted = false
  return tokens
}

export async function getAdminSession() {
  return {
    authenticated: Boolean(getAdminAccessToken() || getAdminRefreshToken()),
    username: 'Pengurus',
  }
}

export async function logoutAdmin() {
  clearAdminTokens()
  sessionStorage.removeItem(LOGIN_NOTICE_KEY)
  loginRedirectStarted = false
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
