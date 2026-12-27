const configuredApiUrl = import.meta.env.VITE_API_URL?.replace(/\/+$/, '')

export const API_BASE_URL = import.meta.env.DEV || !configuredApiUrl
  ? '/api'
  : `${configuredApiUrl}/api`
