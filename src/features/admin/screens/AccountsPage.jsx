import { useState } from 'react'
import { Page, Panel } from '../../../shared/components/UI.jsx'
import { demoRoles } from '../../../shared/services/demoRoles.js'
import { modules } from '../../learning/modules.js'
import './accounts.css'

export default function AccountsPage({ grants, saveGrants, storageError }) {
  const [account, setAccount] = useState('expert')
  const [feedback, setFeedback] = useState('')
  const selected = grants[account] ?? []

  function updateGrant(moduleId, allowed) {
    const next = allowed ? [...selected, moduleId] : selected.filter(id => id !== moduleId)
    saveGrants({ ...grants, [account]: next })
    setFeedback('Đã áp dụng quyền cho ' + demoRoles[account].label + ' mẫu.')
  }

  return <Page title="Tài khoản & phân quyền" description="Quản lý quyền theo mô-đun cho các tài khoản mẫu trong phiên này.">
    <div className="admin-accounts-grid">
      <Panel>
        <h2>Tài khoản mẫu</h2>
        <div className="admin-account-list" role="group" aria-label="Chọn tài khoản">
          {Object.entries(demoRoles).map(([id, { label }]) => <button type="button" key={id} className="secondary"
            aria-pressed={account === id} onClick={() => {
              setAccount(id)
              setFeedback('')
            }}>{label} mẫu</button>)}
        </div>
      </Panel>
      <Panel>
        <h2>Quyền của {demoRoles[account].label}</h2>
        {account === 'expert' || account === 'manager' ? <>
          <p>{account === 'expert' ? 'Cho phép soạn và gửi duyệt trong các mô-đun đã chọn.' : 'Cho phép xem và duyệt bài trong các mô-đun đã chọn.'}</p>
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
