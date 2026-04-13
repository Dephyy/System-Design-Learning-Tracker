import type { RegisterResponse, TokenResponse, UserProfile } from './types'

const ACCESS = 'sdlt_access_token'
const REFRESH = 'sdlt_refresh_token'
const USER = 'sdlt_user'

/** Optional full origin for the API (e.g. http://127.0.0.1:8000). Empty uses same-origin `/api` (Vite proxy in dev). */
export function apiUrl(path: string): string {
  const normalized = path.startsWith('/') ? path : `/${path}`
  const withApi = normalized.startsWith('/api') ? normalized : `/api${normalized}`
  const origin = (import.meta.env.VITE_API_ORIGIN as string | undefined)?.replace(/\/$/, '') ?? ''
  return origin ? `${origin}${withApi}` : withApi
}

function isUnauthenticatedOnlyPath(path: string): boolean {
  const p = path.split('?')[0] ?? ''
  if (p.includes('/health')) return true
  if (p.includes('auth/register')) return true
  if (p.includes('auth/token/refresh')) return true
  return /auth\/token\/?$/.test(p)
}

export function getStoredUser(): UserProfile | null {
  const raw = localStorage.getItem(USER)
  if (!raw) return null
  try {
    return JSON.parse(raw) as UserProfile
  } catch {
    return null
  }
}

export function setSession(tokens: TokenResponse, user: UserProfile): void {
  localStorage.setItem(ACCESS, tokens.access)
  localStorage.setItem(REFRESH, tokens.refresh)
  localStorage.setItem(USER, JSON.stringify(user))
}

export function clearSession(): void {
  localStorage.removeItem(ACCESS)
  localStorage.removeItem(REFRESH)
  localStorage.removeItem(USER)
}

export function hasAccessToken(): boolean {
  return Boolean(localStorage.getItem(ACCESS))
}

/** Turn DRF validation payloads into a readable string (not just "Bad Request"). */
function formatApiErrorBody(body: unknown): string {
  if (body === null || typeof body !== 'object') return ''
  const o = body as Record<string, unknown>

  if (Array.isArray(o.non_field_errors) && o.non_field_errors.length) {
    return o.non_field_errors.map(String).join(' ')
  }
  if (typeof o.detail === 'string') return o.detail
  if (Array.isArray(o.detail)) return o.detail.map(String).join(' ')

  const lines: string[] = []
  for (const [key, val] of Object.entries(o)) {
    if (key === 'detail') continue
    if (Array.isArray(val)) lines.push(`${key}: ${val.join(', ')}`)
    else if (typeof val === 'string') lines.push(`${key}: ${val}`)
    else if (val && typeof val === 'object') lines.push(`${key}: ${JSON.stringify(val)}`)
  }
  if (lines.length) return lines.join('; ')
  if (o.detail !== undefined) return JSON.stringify(o.detail)
  return JSON.stringify(body)
}

async function refreshAccessToken(): Promise<boolean> {
  const refresh = localStorage.getItem(REFRESH)
  if (!refresh) return false
  const res = await fetch(apiUrl('auth/token/refresh/'), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ refresh }),
  })
  if (!res.ok) {
    clearSession()
    return false
  }
  const data = (await res.json()) as { access: string }
  localStorage.setItem(ACCESS, data.access)
  return true
}

export async function apiFetch<T>(path: string, init: RequestInit = {}, retry = true): Promise<T> {
  const headers = new Headers(init.headers)
  if (init.body && !(init.body instanceof FormData) && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json')
  }

  const access = localStorage.getItem(ACCESS)
  if (access && !isUnauthenticatedOnlyPath(path)) {
    headers.set('Authorization', `Bearer ${access}`)
  }

  const res = await fetch(apiUrl(path), { ...init, headers })

  if (res.status === 401 && retry && access && !isUnauthenticatedOnlyPath(path)) {
    const ok = await refreshAccessToken()
    if (ok) return apiFetch<T>(path, init, false)
    clearSession()
    throw new Error('Session expired. Please sign in again.')
  }

  if (!res.ok) {
    const raw = await res.text()
    let message = res.statusText || 'Request failed'
    if (raw) {
      try {
        const parsed = JSON.parse(raw) as unknown
        const formatted = formatApiErrorBody(parsed)
        if (formatted) message = formatted
        else message = raw.slice(0, 800)
      } catch {
        message = raw.slice(0, 800)
      }
    }
    throw new Error(message)
  }

  if (res.status === 204) return undefined as T
  const ct = res.headers.get('content-type')
  if (ct?.includes('application/json')) return (await res.json()) as T
  return undefined as T
}

export async function loginRequest(email: string, password: string): Promise<void> {
  const data = await apiFetch<TokenResponse>('auth/token/', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  })
  setSession(data, { email, name: '' })
}

export async function registerRequest(
  email: string,
  password: string,
  name: string,
): Promise<void> {
  const data = await apiFetch<RegisterResponse>('auth/register/', {
    method: 'POST',
    body: JSON.stringify({ email, password, name }),
  })
  const profile = data.user ?? { email, name }
  setSession({ access: data.access, refresh: data.refresh }, profile)
}
