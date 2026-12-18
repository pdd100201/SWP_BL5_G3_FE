import { useEffect, useRef, useState } from 'react'
import ApiStatus from '../../../shared/ui/ApiStatus.jsx'
import { useApiData } from '../../../shared/hooks/useApiData.js'
import { createAccount, updateAccount } from '../api/accountsApi.js'
import { accountInitials, accountRoles, accountStatuses, filterAccounts, sortAccounts } from '../accountManagement.js'
import { useLandingLanguage } from '../../language-settings/index.js'
import './accounts.css'

const pageSizes = [10, 20, 50]

export default function AccountManagementPage({ onCountChange }) {
  const [language] = useLandingLanguage()
  const en = language === 'en'
  const t = value => en ? ({
    'Đường dẫn': 'Breadcrumb', 'Danh mục học liệu': 'Learning catalog', 'Hệ thống / Quản lý tài khoản': 'System / Account management', 'Quản lý tài khoản': 'Account management', 'tài khoản': 'accounts',
    'Quản lý vai trò, phân quyền nhân sự, học viên và trạng thái truy cập trong hệ thống.': 'Manage roles, staff permissions, learners, and access status in the system.', 'Thêm tài khoản': 'Add account', 'Tìm tài khoản': 'Search accounts', 'Tìm theo tên hiển thị, email, vai trò...': 'Search by display name, email, or role...', 'Vai trò': 'Role', 'Vai trò: Tất cả vai trò': 'Role: All roles', 'Trạng thái': 'Status', 'Trạng thái: Tất cả': 'Status: All', 'Kiểu hiển thị': 'View', 'Dạng bảng': 'Table', 'Lưới gọn 3 cột': 'Compact 3-column grid', 'Bộ lọc đang áp dụng': 'Active filters', 'Từ khóa: ': 'Keyword: ', 'Đã chọn ': 'Selected ', ' tài khoản': ' accounts', 'Gán vai trò…': 'Assign role…', 'Lưu vai trò': 'Save role', 'Khóa đã chọn': 'Lock selected', 'Bỏ chọn': 'Clear selection', 'Tài khoản & email': 'Account & email', 'Trạng thái truy cập': 'Access status', 'Thao tác': 'Actions', 'Xem': 'View', 'Chỉnh sửa': 'Edit', 'Khóa': 'Lock', 'Mở khóa': 'Unlock', 'Chưa có dữ liệu': 'No data yet', 'Hiển thị ': 'Showing ', ' trên ': ' of ', ' tài khoản · Trang ': ' accounts · Page ', 'Số mục mỗi trang': 'Items per page', ' / trang': ' / page', 'Đóng': 'Close', 'CHI TIẾT TÀI KHOẢN': 'ACCOUNT DETAILS', 
  }[value] ?? value) : value
  const roleLabel = id => en ? ({ LEARNER: 'Learner', MANAGER: 'Manager', ADMIN: 'Admin' }[id] ?? id) : accountRoles[id] ?? id
  const statusLabel = id => en ? ({ ACTIVE: 'Active', LOCKED: 'Locked', PENDING: 'Pending activation' }[id] ?? id) : accountStatuses[id] ?? id
  const [search, setSearch] = useState('')
  const [serverQuery, setServerQuery] = useState('')
  const [role, setRole] = useState('')
  const [status, setStatus] = useState('')
  const [page, setPage] = useState(0)
  const [size, setSize] = useState(10)
  const [view, setView] = useState('table')
  const [sort, setSort] = useState({ column: '', direction: 'asc' })
  const [selected, setSelected] = useState(() => new Set())
  const [editing, setEditing] = useState(null)
  const [preview, setPreview] = useState(null)
  const [bulkRole, setBulkRole] = useState('')
  const [notice, setNotice] = useState('')
  const [saving, setSaving] = useState(null)
  const [creating, setCreating] = useState(false)
  const list = useApiData('/api/v1/admin/accounts?' + new URLSearchParams({ q: serverQuery, page, size }))
  const accounts = list.data?.items ?? []
  const filtered = sortAccounts(filterAccounts(accounts, { role, status }), sort)
  const allSelected = filtered.length > 0 && filtered.every(account => selected.has(account.id))

  useEffect(() => {
    const timer = setTimeout(() => { setServerQuery(search.trim()); setPage(0) }, 240)
    return () => clearTimeout(timer)
  }, [search])
  useEffect(() => {
    const onKeyDown = event => {
      const target = event.target
      const typing = target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement || target instanceof HTMLSelectElement
      const key = typeof event.key === 'string' ? event.key.toLowerCase() : ''
      if ((key === '/' && !typing) || (key === 'k' && (event.ctrlKey || event.metaKey))) {
        event.preventDefault(); document.getElementById('account-search')?.focus()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])
  useEffect(() => {
    if (!onCountChange) return undefined
    onCountChange(list.data ? list.data.items.length + (list.data.hasNext ? '+' : '') : null)
    return () => onCountChange(null)
  }, [list.data, onCountChange])

  function toggle(id) { setSelected(previous => { const next = new Set(previous); if (next.has(id)) next.delete(id); else next.add(id); return next }) }
  function toggleAll() { setSelected(previous => { const next = new Set(previous); filtered.forEach(account => { if (account.role === 'ADMIN') return; if (allSelected) next.delete(account.id); else next.add(account.id) }); return next }) }
  function sortBy(column) { setSort(previous => previous.column === column ? { column, direction: previous.direction === 'asc' ? 'desc' : 'asc' } : { column, direction: 'asc' }) }
  function isProtected(account, changes = {}) { return account.role === 'ADMIN' && (changes.role && changes.role !== 'ADMIN' || changes.status === 'LOCKED') }
  async function save(account, changes) {
    if (isProtected(account, changes)) { setNotice(en ? 'The Admin account is protected and cannot be downgraded or locked here.' : 'Tài khoản Admin đang được bảo vệ, không thể hạ quyền hoặc khóa từ danh sách này.'); return }
    setSaving(account.id); setNotice('')
    try { await updateAccount(account.id, { role: changes.role ?? account.role, status: changes.status ?? account.status }); list.retry(); setNotice(en ? 'Account changes saved automatically.' : 'Đã tự động lưu thay đổi tài khoản.') }
    catch (error) { setNotice(error.status === 409 ? (en ? 'You cannot lock or downgrade the signed-in Admin account.' : 'Không thể tự khóa hoặc hạ quyền tài khoản Admin đang đăng nhập.') : (en ? 'Could not save the changes. Please try again.' : 'Không lưu được thay đổi. Hãy thử lại.')) }
    finally { setSaving(null) }
  }
  async function bulkUpdate(changes) {
    const targets = accounts.filter(account => selected.has(account.id) && !isProtected(account, changes))
    if (!targets.length) { setNotice(en ? 'There are no eligible accounts to update. The current Admin is protected.' : 'Không có tài khoản hợp lệ để cập nhật. Admin hiện tại được bảo vệ.'); return }
    setSaving('bulk'); setNotice('')
    try { for (const account of targets) await updateAccount(account.id, { role: changes.role ?? account.role, status: changes.status ?? account.status }); list.retry(); setSelected(new Set()); setNotice((en ? 'Automatically saved ' : 'Đã tự động lưu ') + targets.length + (en ? ' accounts.' : ' tài khoản.')) }
    catch { setNotice(en ? 'Some accounts were not updated. Reload and check permissions.' : 'Một số tài khoản chưa được cập nhật. Hãy tải lại và kiểm tra lại quyền.') }
    finally { setSaving(null) }
  }
  async function copyEmail(account) { try { await navigator.clipboard.writeText(account.email); setNotice((en ? 'Copied email ' : 'Đã sao chép email ') + account.email + '.') } catch { setNotice(en ? 'Could not copy the email.' : 'Không sao chép được email.') } }

  async function createMockAccount(event) {
    event.preventDefault()
    const values = new FormData(event.currentTarget)
    const displayName = String(values.get('displayName') ?? '').trim()
    const email = String(values.get('email') ?? '').trim()
    const password = String(values.get('password') ?? '')
    const confirmPassword = String(values.get('confirmPassword') ?? '')
    const role = String(values.get('role') ?? 'LEARNER')
    if (!displayName || !email || password.length < 12 || password !== confirmPassword) return
    setSaving('create'); setNotice('')
    try {
      await createAccount({ displayName, email, password, role })
      setCreating(false); list.retry(); setNotice(en ? 'Account created and saved.' : 'Đã tạo và lưu tài khoản vào database.')
    } catch (error) {
      setNotice(error.status === 409 ? (en ? 'This email already exists.' : 'Email này đã tồn tại.') : (en ? 'Could not create the account.' : 'Không thể tạo tài khoản.'))
    } finally { setSaving(null) }
  }

  return <section className="account-management-page" aria-busy={list.data == null && list.error == null || saving !== null}>
    <nav className="account-breadcrumb" aria-label={t('Đường dẫn')}><a href="#/admin/catalog">← {t('Danh mục học liệu')}</a><span aria-hidden="true">/</span><strong>{t('Hệ thống / Quản lý tài khoản')}</strong></nav>
    <div className="account-page-heading"><div><h1>{t('Quản lý tài khoản')} <span className="account-count">{accounts.length}{list.data?.hasNext ? '+' : ''} {t('tài khoản')}</span></h1><p>{t('Quản lý vai trò, phân quyền nhân sự, học viên và trạng thái truy cập trong hệ thống.')}</p></div><div className="account-heading-actions"><button type="button" onClick={() => setCreating(true)}>＋ {t('Thêm tài khoản')}</button></div></div>
    {notice && <p className="account-notice" role="status">{notice}</p>}
    <div className="account-toolbar"><label className="account-search"><span className="sr-only">{t('Tìm tài khoản')}</span><span aria-hidden="true">⌕</span><input id="account-search" type="search" maxLength={200} value={search} placeholder={t('Tìm theo tên hiển thị, email, vai trò...')} aria-keyshortcuts="/ Control+K" onChange={event => setSearch(event.target.value)} /></label><label className="sr-only" htmlFor="account-role">{t('Vai trò')}</label><select id="account-role" value={role} onChange={event => { setRole(event.target.value); setPage(0) }}><option value="">{t('Vai trò: Tất cả vai trò')}</option>{Object.keys(accountRoles).map(id => <option key={id} value={id}>{roleLabel(id)}</option>)}</select><label className="sr-only" htmlFor="account-status">{t('Trạng thái')}</label><select id="account-status" value={status} onChange={event => { setStatus(event.target.value); setPage(0) }}><option value="">{t('Trạng thái: Tất cả')}</option>{Object.keys(accountStatuses).map(id => <option key={id} value={id}>{statusLabel(id)}</option>)}</select><div className="account-view-toggle" role="group" aria-label={t('Kiểu hiển thị')}><button type="button" className={view === 'table' ? 'selected' : ''} aria-pressed={view === 'table'} onClick={() => setView('table')}>▤ {t('Dạng bảng')}</button><button type="button" className={view === 'grid' ? 'selected' : ''} aria-pressed={view === 'grid'} onClick={() => setView('grid')}>▦ {t('Lưới gọn 3 cột')}</button></div></div>
    {(search || role || status) && <div className="account-filter-chips" aria-label="Bộ lọc đang áp dụng">{search && <button type="button" onClick={() => setSearch('')}>Từ khóa: <strong>{search}</strong> ×</button>}{role && <button type="button" onClick={() => setRole('')}>Vai trò: <strong>{accountRoles[role]}</strong> ×</button>}{status && <button type="button" onClick={() => setStatus('')}>Trạng thái: <strong>{accountStatuses[status]}</strong> ×</button>}</div>}
    {selected.size > 0 && <div className="account-bulk"><strong>Đã chọn {selected.size} tài khoản</strong><select aria-label="Gán vai trò hàng loạt" value={bulkRole} onChange={event => setBulkRole(event.target.value)}><option value="">Gán vai trò…</option>{Object.entries(accountRoles).map(([id, label]) => <option key={id} value={id}>{label}</option>)}</select>{bulkRole && <button type="button" disabled={saving !== null} onClick={() => bulkUpdate({ role: bulkRole })}>Lưu vai trò</button>}<button type="button" className="secondary" disabled={saving !== null} onClick={() => bulkUpdate({ status: 'LOCKED' })}>Khóa đã chọn</button><button type="button" className="secondary" onClick={() => setSelected(new Set())}>Bỏ chọn</button></div>}
    <ApiStatus error={list.error} retry={list.retry} loading={!list.data && !list.error} empty={false} />
    {list.data && view === 'table' && <AccountTable accounts={filtered} allSelected={allSelected} selected={selected} editing={editing} saving={saving} onToggle={toggle} onToggleAll={toggleAll} onSort={sortBy} sort={sort} onEdit={setEditing} onPreview={setPreview} onCopy={copyEmail} onSave={save} t={t} roleLabel={roleLabel} statusLabel={statusLabel} />}
    {list.data && view === 'grid' && <AccountGrid accounts={filtered} selected={selected} editing={editing} saving={saving} onToggle={toggle} onEdit={setEditing} onPreview={setPreview} onCopy={copyEmail} onSave={save} t={t} roleLabel={roleLabel} statusLabel={statusLabel} />}
    {list.data && <footer className="account-footer"><span>{t('Hiển thị ')}{filtered.length}{t(' trên ')}{accounts.length}{list.data.hasNext ? '+' : ''}{t(' tài khoản · Trang ')}{page + 1}</span><div><button className="secondary" type="button" disabled={page === 0 || saving !== null} onClick={() => setPage(page - 1)}>‹</button><span className="account-page-number">{page + 1}</span><button className="secondary" type="button" disabled={!list.data.hasNext || saving !== null} onClick={() => setPage(page + 1)}>›</button><select aria-label={t('Số mục mỗi trang')} value={size} onChange={event => { setSize(Number(event.target.value)); setPage(0) }}>{pageSizes.map(value => <option key={value} value={value}>{value}{t(' / trang')}</option>)}</select></div></footer>}
    {preview && <AccountPreview account={preview} onClose={() => setPreview(null)} t={t} roleLabel={roleLabel} statusLabel={statusLabel} />}
    {creating && <div className="account-create-overlay" role="presentation" onMouseDown={event => { if (event.target === event.currentTarget && saving !== 'create') setCreating(false) }}><div className="account-create-dialog" role="dialog" aria-modal="true" aria-labelledby="account-create-title"><button type="button" className="secondary account-preview-close" disabled={saving === 'create'} onClick={() => setCreating(false)}>Đóng</button><form onSubmit={createMockAccount}><span className="eyebrow">TẠO TÀI KHOẢN</span><h2 id="account-create-title">Thêm tài khoản</h2><p className="account-create-note">Tài khoản sẽ được lưu trực tiếp vào database.</p><label>Tên hiển thị<input name="displayName" required maxLength={100} placeholder="Nguyễn Văn A" autoFocus /></label><label>Email<input name="email" type="email" required maxLength={254} placeholder="user@example.com" /></label><label>Mật khẩu<input name="password" type="password" required minLength={12} maxLength={72} placeholder="Tối thiểu 12 ký tự" /></label><label>Xác nhận mật khẩu<input name="confirmPassword" type="password" required minLength={12} maxLength={72} placeholder="Nhập lại mật khẩu" /></label><label>Role<select name="role" defaultValue="LEARNER">{Object.entries(accountRoles).map(([id, label]) => <option key={id} value={id}>{label}</option>)}</select></label><div className="account-create-actions"><button type="button" className="secondary" disabled={saving === 'create'} onClick={() => setCreating(false)}>Hủy</button><button type="submit" disabled={saving === 'create'}>{saving === 'create' ? 'Đang lưu…' : 'Tạo tài khoản'}</button></div></form></div></div>}
  </section>
}

function AccountTable({ accounts, allSelected, selected, editing, saving, onToggle, onToggleAll, onSort, sort, onEdit, onPreview, onCopy, onSave, t, roleLabel, statusLabel }) {
  return <div className="account-table-wrap"><table className="account-table"><thead><tr><th><input type="checkbox" checked={allSelected} onChange={onToggleAll} aria-label={t('Chọn tất cả tài khoản có thể thao tác')} /></th><SortHeader column="displayName" label={t('Tài khoản & email')} sort={sort} onSort={onSort} /><SortHeader column="role" label={t('Vai trò')} sort={sort} onSort={onSort} /><th>{t('Trạng thái truy cập')}</th><th>{t('Thao tác')}</th></tr></thead><tbody>{accounts.map(account => <AccountRow key={account.id} account={account} selected={selected.has(account.id)} editing={editing === account.id} saving={saving === account.id || saving === 'bulk'} onToggle={onToggle} onEdit={onEdit} onPreview={onPreview} onCopy={onCopy} onSave={onSave} t={t} roleLabel={roleLabel} statusLabel={statusLabel} />)}</tbody></table></div>
}

function AccountRow({ account, selected, editing, saving, onToggle, onEdit, onPreview, onCopy, onSave, t, roleLabel, statusLabel }) {
  const protectedAdmin = account.role === 'ADMIN'
  return <tr><td><input type="checkbox" checked={selected} disabled={protectedAdmin || saving} onChange={() => onToggle(account.id)} aria-label={(t('Chọn ') || '') + account.displayName} /></td><td><div className="account-identity"><span className={'account-avatar role-' + account.role.toLowerCase()}>{accountInitials(account)}</span><div><strong>{account.displayName}</strong><button type="button" className="account-email" title={account.email} onClick={() => onCopy(account)}>{account.email}</button></div></div></td><td>{editing ? <select className="account-inline-select" value={account.role} disabled={saving || protectedAdmin} onChange={event => onSave(account, { role: event.target.value })}>{Object.keys(accountRoles).map(id => <option key={id} value={id}>{roleLabel(id)}</option>)}</select> : <span className={'account-role role-' + account.role.toLowerCase()}>{roleLabel(account.role)}</span>}</td><td>{editing ? <select className="account-inline-select" value={account.status} disabled={saving || account.status === 'PENDING' || protectedAdmin} onChange={event => onSave(account, { status: event.target.value })}>{Object.keys(accountStatuses).filter(id => id !== 'PENDING' || account.status === 'PENDING').map(id => <option key={id} value={id}>{statusLabel(id)}</option>)}</select> : <span className={'account-status status-' + account.status.toLowerCase()}><span aria-hidden="true" />{statusLabel(account.status)}</span>}</td><td><div className="account-row-actions"><button type="button" className="secondary" onClick={() => onPreview(account)}>{t('Xem')}</button><button type="button" className="secondary" onClick={() => onEdit(editing ? null : account.id)}>{t('Chỉnh sửa')}</button><button type="button" className="secondary" disabled={protectedAdmin || saving} onClick={() => onSave(account, { status: account.status === 'LOCKED' ? 'ACTIVE' : 'LOCKED' })}>{account.status === 'LOCKED' ? t('Mở khóa') : t('Khóa')}</button></div></td></tr>
}

function AccountGrid({ accounts, selected, editing, saving, onToggle, onEdit, onPreview, onCopy, onSave, t, roleLabel, statusLabel }) {
  return <div className="account-grid">{accounts.map(account => <article className="account-card" key={account.id}><div className="account-card-top"><span className={'account-avatar role-' + account.role.toLowerCase()}>{accountInitials(account)}</span><span className={'account-status status-' + account.status.toLowerCase()}>{statusLabel(account.status)}</span></div><h2>{account.displayName}</h2><button type="button" className="account-email" onClick={() => onCopy(account)}>{account.email}</button><span className={'account-role role-' + account.role.toLowerCase()}>{roleLabel(account.role)}</span>{editing === account.id && <div className="account-grid-editor"><label>{t('Vai trò')}<select value={account.role} disabled={account.role === 'ADMIN' || saving} onChange={event => onSave(account, { role: event.target.value })}>{Object.keys(accountRoles).map(id => <option key={id} value={id}>{roleLabel(id)}</option>)}</select></label><label>{t('Trạng thái')}<select value={account.status} disabled={account.role === 'ADMIN' || saving} onChange={event => onSave(account, { status: event.target.value })}>{Object.keys(accountStatuses).map(id => <option key={id} value={id}>{statusLabel(id)}</option>)}</select></label></div>}<div className="account-row-actions"><input type="checkbox" checked={selected.has(account.id)} disabled={account.role === 'ADMIN' || saving} onChange={() => onToggle(account.id)} aria-label={t('Chọn ') + account.displayName} /><button type="button" className="secondary" onClick={() => onPreview(account)}>{t('Xem')}</button><button type="button" className="secondary" onClick={() => onEdit(editing === account.id ? null : account.id)}>{t('Chỉnh sửa')}</button><button type="button" className="secondary" disabled={account.role === 'ADMIN' || saving} onClick={() => onSave(account, { status: account.status === 'LOCKED' ? 'ACTIVE' : 'LOCKED' })}>{account.status === 'LOCKED' ? t('Mở khóa') : t('Khóa')}</button></div></article>)}</div>
}

function SortHeader({ column, label, sort, onSort }) { const active = sort.column === column; return <th aria-sort={active ? sort.direction === 'asc' ? 'ascending' : 'descending' : 'none'}><button type="button" className="account-sort" onClick={() => onSort(column)}>{label} <span aria-hidden="true">{active ? sort.direction === 'asc' ? '↑' : '↓' : '↕'}</span></button></th> }

function AccountPreview({ account, onClose, t, roleLabel, statusLabel }) {
  const ref = useRef(null)
  useEffect(() => { if (ref.current && !ref.current.open) ref.current.showModal() }, [])
  return <dialog ref={ref} className="account-preview" onClose={onClose}><button type="button" className="secondary account-preview-close" onClick={onClose}>{t('Đóng')}</button><span className="eyebrow">{t('CHI TIẾT TÀI KHOẢN')}</span><div className="account-preview-identity"><span className={'account-avatar role-' + account.role.toLowerCase()}>{accountInitials(account)}</span><div><h2>{account.displayName}</h2><p>{account.email}</p></div></div><dl><dt>{t('Vai trò')}</dt><dd>{roleLabel(account.role)}</dd><dt>{t('Trạng thái')}</dt><dd>{statusLabel(account.status)}</dd></dl></dialog>
}

