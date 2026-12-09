import { useEffect, useState } from 'react'
import { catalogSections } from './catalog.js'
import {
  getCatalogSession, getPublishedCatalog, getStaffCatalog, gradeCatalogTest, saveCatalogItem,
  getCatalogGrants, replaceCatalogGrants,
} from './api/catalogApi.js'
import { accountRequest } from '../auth/api/accountAuthApi.js'

const kinds = Object.keys(catalogSections)
const readKinds = (keys, load) => Promise.all(keys.map(async key => [key, await load(key)])).then(Object.fromEntries)

export function useCatalogApi(enabled) {
  const [data, setData] = useState(null)
  const [error, setError] = useState(false)
  const [reload, setReload] = useState(0)

  useEffect(() => {
    if (!enabled) return
    const controller = new AbortController()
    const { signal } = controller
    async function load() {
      // Establish the session cookie before starting the authenticated requests.
      const session = await getCatalogSession(signal)
      const staffKinds = session.role === 'admin' ? kinds : session.managerModules
      const [published, staff, grants] = await Promise.all([
        readKinds(kinds, kind => getPublishedCatalog(kind, signal)),
        readKinds(staffKinds, kind => getStaffCatalog(kind, signal)),
        session.role === 'admin' ? getCatalogGrants(signal) : null,
      ])
      if (!signal.aborted) setData({ session, published, staff, grants })
    }
    load().catch(() => {
      if (!signal.aborted) setError(true)
    })
    return () => controller.abort()
  }, [enabled, reload])

  function refresh() {
    setError(false)
    setData(null)
    setReload(count => count + 1)
  }

  async function authenticate(email, password) {
    const session = await getCatalogSession()
    await accountRequest('/auth/login', session, 'POST', { email, password })
    const current = await getCatalogSession()
    refresh()
    return current.role
  }

  async function register(details) {
    const session = await getCatalogSession()
    await accountRequest('/auth/register', session, 'POST', details)
  }

  async function signOut() {
    await accountRequest('/auth/session', data.session, 'DELETE')
    refresh()
  }

  async function mutate(kind, id, action, item) {
    const { session, staff } = data
    const snapshot = await saveCatalogItem(session, kind, id, { version: staff[kind].version, action, data: item })
    setData(previous => previous?.session === session
      ? { ...previous, staff: { ...previous.staff, [kind]: snapshot } } : previous)
    try {
      const items = await getPublishedCatalog(kind)
      setData(previous => previous?.session === session
        ? { ...previous, published: { ...previous.published, [kind]: items } } : previous)
    } catch {
      refresh()
    }
  }

  function grade(id, revision, answers) {
    return gradeCatalogTest(data.session, id, { revision, answers })
  }

  async function saveGrants(modules) {
    const grants = await replaceCatalogGrants(data.session, modules)
    setData(previous => previous && { ...previous, grants })
    return grants
  }

  return { data, error, refresh, authenticate, register, signOut, mutate, grade, saveGrants }
}
