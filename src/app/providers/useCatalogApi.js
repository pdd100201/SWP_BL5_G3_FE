import { useEffect, useRef, useState } from 'react'
import { catalogSections } from '../../features/content-management/index.js'
import {
  getCatalogSession, getPublishedCatalog, getStaffCatalog, gradeCatalogTest, saveCatalogItem,
} from '../../features/content-management/index.js'
import { accountRequest } from '../../shared/api/accountRequest.js'
import { login, logout } from '../../features/authentication/index.js'

const kinds = Object.keys(catalogSections)
const readKinds = (keys, load) => Promise.all(keys.map(async key => [key, await load(key)])).then(Object.fromEntries)

export function useCatalogApi(enabled) {
  const [data, setData] = useState(null)
  const [error, setError] = useState(false)
  const [reload, setReload] = useState(0)
  const staffRef = useRef(null)

  useEffect(() => {
    if (!enabled) return
    const controller = new AbortController()
    const { signal } = controller
    async function load() {
      // Establish the session cookie before starting the authenticated requests.
      const session = await getCatalogSession(signal)
      // Content-management API authorizes managers by role. Load all catalog
      // snapshots so a missing grant list cannot leave a section without its
      // revision required for mutations.
      const staffKinds = session.role === 'manager' ? kinds : []
      const [published, staff] = await Promise.all([
        readKinds(kinds, kind => getPublishedCatalog(kind, signal)),
        readKinds(staffKinds, kind => getStaffCatalog(kind, signal)),
      ])
      if (!signal.aborted) { staffRef.current = staff; setData({ session, published, staff }) }
    }
    load().catch(() => {
      if (!signal.aborted) setError(true)
    })
    return () => controller.abort()
  }, [enabled, reload])

  function refresh() {
    setError(false)
    staffRef.current = null
    setData(null)
    setReload(count => count + 1)
  }

  useEffect(() => {
    if (!enabled) return
    const invalidate = () => {
      staffRef.current = null
      setData(null)
      setError(false)
      setReload(count => count + 1)
    }
    window.addEventListener('dami:session-changed', invalidate)
    return () => window.removeEventListener('dami:session-changed', invalidate)
  }, [enabled])

  async function authenticate(email, password) {
    const current = await login(email, password)
    refresh()
    return current.role
  }

  async function register(details) {
    const session = await getCatalogSession()
    await accountRequest('/auth/register', session, 'POST', details)
  }

  async function signOut() {
    await logout()
    refresh()
  }

  async function mutate(kind, id, action, item, optimisticRecords) {
    const { session, staff } = data
    const current = staffRef.current?.[kind] ?? staff[kind]
    if (!current) throw new Error(`Chưa tải được phiên bản dữ liệu của mô-đun ${kind}. Hãy tải lại trang.`)
    const snapshot = await saveCatalogItem(session, kind, id, { version: current.version, action, data: item })
    const visibleSnapshot = optimisticRecords && Array.isArray(optimisticRecords)
      ? { ...snapshot, records: optimisticRecords }
      : snapshot
    staffRef.current = { ...(staffRef.current ?? staff), [kind]: visibleSnapshot }
    setData(previous => previous?.session === session
      ? { ...previous, staff: { ...previous.staff, [kind]: visibleSnapshot } } : previous)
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

  return { data, error, refresh, authenticate, register, signOut, mutate, grade }
}
