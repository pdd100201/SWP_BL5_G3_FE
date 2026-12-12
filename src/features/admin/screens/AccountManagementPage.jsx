import { useState } from 'react'
import { Page, Panel } from '../../../shared/components/UI.jsx'
import ApiStatus from '../../../shared/components/ApiStatus.jsx'
import { useApiData } from '../../../shared/services/useApiData.js'
import { updateAccount } from '../api/accountsApi.js'
import './accounts.css'

const roles = { LEARNER: 'Học viên', MANAGER: 'Manager', ADMIN: 'Admin' }

export default function AccountManagementPage() {
  const [query, setQuery] = useState('')
  const [page, setPage] = useState(0)
  const [notice, setNotice] = useState('')
  const [saving, setSaving] = useState(null)
  const list = useApiData('/api/v1/admin/accounts?' + new URLSearchParams({ q: query, page, size: 20 }))
  return <Page category="QUẢN TRỊ" title="Quản lý tài khoản" description="Quản lý vai trò và trạng thái truy cập của tài khoản trong hệ thống.">
    <label className="catalog-search">Tìm tài khoản<input type="search" value={query} maxLength={200} placeholder="Email hoặc tên hiển thị..." onChange={event => { setQuery(event.target.value); setPage(0) }} /></label>
    {notice && <p role="status">{notice}</p>}
    <ApiStatus error={list.error} retry={list.retry} loading={!list.data && !list.error} empty={list.data?.items.length === 0} />
    <div className="account-management-list">{list.data?.items.map(account => <Panel key={account.id}>
      <div className="account-management-heading"><div><h2>{account.displayName}</h2><p>{account.email}</p></div><span className={'badge' + (account.status === 'ACTIVE' ? ' success' : '')}>{account.status === 'ACTIVE' ? 'Hoạt động' : account.status === 'LOCKED' ? 'Đã khóa' : 'Chờ xác minh'}</span></div>
      <form key={account.role + account.status} className="account-management-form" onSubmit={async event => {
        event.preventDefault()
        const fields = new FormData(event.currentTarget)
        setSaving(account.id); setNotice('')
        try { await updateAccount(account.id, Object.fromEntries(fields)); list.retry(); setNotice('Đã cập nhật tài khoản.') }
        catch(error) { setNotice(error.status === 409 ? 'Bạn không thể tự khóa hoặc hạ quyền tài khoản đang đăng nhập.' : 'Không lưu được thay đổi. Hãy thử lại.') }
        finally { setSaving(null) }
      }}>
        <label>Vai trò<select name="role" defaultValue={account.role}>{Object.entries(roles).map(([id,label]) => <option key={id} value={id}>{label}</option>)}</select></label>
        <label>Trạng thái<select name="status" defaultValue={account.status}><option value="ACTIVE">Hoạt động</option><option value="LOCKED">Khóa</option>{account.status === 'PENDING' && <option value="PENDING" disabled>Chờ xác minh</option>}</select></label>
        <button disabled={saving !== null}>{saving === account.id ? 'Đang lưu…' : 'Lưu thay đổi'}</button>
      </form>
    </Panel>)}</div>
    <div className="actions"><button className="secondary" disabled={page === 0} onClick={() => setPage(page - 1)}>Trang trước</button><span>Trang {page + 1}</span><button className="secondary" disabled={!list.data?.hasNext} onClick={() => setPage(page + 1)}>Trang sau</button></div>
  </Page>
}
