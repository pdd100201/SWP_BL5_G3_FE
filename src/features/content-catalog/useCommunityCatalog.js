// Community reference lists remain frontend content until a database model exists.
import { posts } from '../blog/posts.js'
import { tutors } from '../tutors/tutors.js'
export function useCommunityCatalog(kind) {
  const lists = { blog: posts, tutors }
  return { items: kind ? lists[kind] : undefined, error: false, loading: false, retry() {} }
}
