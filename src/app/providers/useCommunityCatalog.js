// Community reference lists use the public database catalog when API mode is enabled.
import { usePublicCatalog } from '../../features/resources/index.js'
export function useCommunityCatalog(kind, options = {}) {
  return usePublicCatalog(kind, { apiEnabled: Boolean(kind), ...options })
}
