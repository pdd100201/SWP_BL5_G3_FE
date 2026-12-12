import { getJson } from '../../../shared/api/apiClient.js'

export function getBackendHealth(signal) {
  return getJson('/api/health', { signal })
}
