import { getJson } from '../../../shared/api/apiClient.js'
import { accountRequest } from '../../../shared/api/accountRequest.js'

export function getAuthSession(signal) {
  return getJson('/api/v1/auth/session', { signal, cache: 'no-store', credentials: 'same-origin' })
}

export async function login(email, password) {
  const session = await getAuthSession()
  await accountRequest('/auth/login', session, 'POST', { email: email.trim(), password })
  return getAuthSession()
}

export async function logout() {
  const session = await getAuthSession()
  if (!session.authenticated) return
  try {
    await accountRequest('/auth/session', session, 'DELETE')
  } catch (error) {
    if (error.status !== 401) throw error
  }
}

export function getAuthProviders(signal) {
  return getJson('/api/v1/auth/providers', { signal, cache: 'no-store', credentials: 'same-origin' })
}

export function getGoogleSignInChallenge(signal) {
  return getJson('/api/v1/auth/google/challenge', { signal, cache: 'no-store', credentials: 'same-origin' })
}

export async function loginWithGoogle(credential, currentPassword) {
  const session = await getAuthSession()
  await accountRequest('/auth/google', session, 'POST', {
    credential,
    ...(currentPassword ? { currentPassword } : {}),
  })
  return getAuthSession()
}
