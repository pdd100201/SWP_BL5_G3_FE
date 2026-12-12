// Community reference lists remain frontend content until a database model exists.
import { posts } from '../../features/resources/index.js'
import { tutors } from '../../features/tutors/index.js'
export function useCommunityCatalog(kind) {
  const lists = { blog: posts, tutors }
  return { items: kind ? lists[kind] : undefined, error: false, loading: false, retry() {} }
}
