import { useState } from 'react'
import { LinkButton, Page, Panel } from '../../../shared/ui/UI.jsx'
import { demoRoles } from '../demoRoles.js'
import { modules } from '../../../shared/lib/learningModules.js'
import './accounts.css'

const sampleAccounts = {
  learner: { name: 'Học viên Dami', email: 'learner@example.test' },
  manager: { name: 'Quản lý học liệu', email: 'manager@example.test' },
  admin: { name: 'Quản trị Dami', email: 'admin@example.test' },
}

export default function AccountsPage({ grants, saveGrants, storageError, canSwitchSource }) {
  const [account, setAccount] = useState('manager')
  const [feedback, setFeedback] = useState('')
  const selected = grants[account] ?? []

  function updateGrant(moduleId, allowed) {
    const next = allowed ? [...selected, moduleId] : selected.filter(id => id !== moduleId)
    saveGrants({ ...grants, [account]: next })
    setFeedback('Đã áp dụng quyền cho ' + demoRoles[account].label + ' mẫu.')
  }

  return <Page title="Tài khoản & phân quyền" description="Quản lý quyền theo mô-đun cho các tài khoản mẫu trong phiên này.">
    <div className="page-tools">
      <LinkButton to={'/admin/catalog' + (canSwitchSource ? '?source=sample' : '')} secondary>Tổng quan học liệu mẫu</LinkButton>
      {canSwitchSource && <LinkButton to="/accounts" secondary>Phân quyền máy chủ</LinkButton>}
    </div>
    <div className="admin-accounts-grid">
      <Panel>
        <h2>Tài khoản mẫu · {Object.keys(sampleAccounts).length}</h2>
        <div className="admin-account-list" role="group" aria-label="Chọn tài khoản">
          {Object.entries(demoRoles).map(([id, { label }]) => <button type="button" key={id} className="secondary"
            aria-pressed={account === id} onClick={() => {
              setAccount(id)
              setFeedback('')
            }}>{sampleAccounts[id].name} · {label}</button>)}
        </div>
      </Panel>
      <Panel>
        <h2>Quyền của {demoRoles[account].label}</h2>
        <p>{sampleAccounts[account].email}</p>
        {account === 'manager' ? <>
          <p>Cho phép quản lý nội dung trong các mô-đun đã chọn.</p>
          <fieldset className="admin-module-grants">
            <legend>Mô-đun được giao</legend>
            {modules.map(module => <label key={module.id}>
              <input type="checkbox" checked={selected.includes(module.id)} onChange={event => updateGrant(module.id, event.target.checked)} />
              {module.name}
            </label>)}
          </fieldset>
        </> : <p>{account === 'admin' ? 'Quản lý quyền của tài khoản mẫu.' : 'Truy cập các màn học của Student.'}</p>}
        {storageError ? <p role="alert">Quyền đã áp dụng trong ứng dụng đang mở. Trình duyệt không cho lưu phiên.</p>
          : <p role="status">{feedback}</p>}
      </Panel>
    </div>
  </Page>
}
