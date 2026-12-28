import { fetchAuthSession } from 'aws-amplify/auth'

const API_BASE_URL = import.meta.env.VITE_API_URL?.replace(/\/+$/, '')

export async function apiRequest(endpoint, options = {}) {
  if (!API_BASE_URL) {
    throw new Error('VITE_API_URL is not configured.')
  }

  const normalizedEndpoint = endpoint.startsWith('/')
    ? endpoint
    : `/${endpoint}`

  const headers = {
    ...(options.headers || {}),
  }

  if (options.body && !(options.body instanceof FormData)) {
    headers['Content-Type'] = 'application/json'
  }

  const publicEndpoint = normalizedEndpoint === '/health'

  if (!publicEndpoint) {
    const session = await fetchAuthSession()
    const accessToken = session.tokens?.accessToken?.toString()

    if (!accessToken) {
      throw new Error('Authentication required. Please sign in again.')
    }

    headers.Authorization = `Bearer ${accessToken}`
  }

  const response = await fetch(
    `${API_BASE_URL}${normalizedEndpoint}`,
    {
      ...options,
      headers,
    }
  )

  const responseText = await response.text()
  let data = null

  if (responseText) {
    try {
      data = JSON.parse(responseText)
    } catch {
      data = responseText
    }
  }

  if (!response.ok) {
    const message =
      typeof data === 'object' && data !== null
        ? data.message || data.error
        : data

    throw new Error(message || `API request failed: ${response.status}`)
  }

  return data
}

export async function checkBackendHealth() {
  return apiRequest('/health')
}