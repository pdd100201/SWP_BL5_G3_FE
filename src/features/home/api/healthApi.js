import { getJson } from '../../../shared/services/apiClient.js'

export function getBackendHealth(signal) {
  return getJson('/api/health', { signal })
}
