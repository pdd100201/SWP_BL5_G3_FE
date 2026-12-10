import { useState } from 'react'
import { Page, Panel } from '../../../shared/components/UI.jsx'
import { catalogSections } from '../../content-catalog/catalog.js'
import './accounts.css'

export default function CatalogGrantsPage({ grants, save }) {
  const [modules, setModules] = useState(grants.modules)
  const [pending, setPending] = useState(false)
  const [status, setStatus] = useState('')

  return <Page title="Phân quyền học liệu" description="Quyền quản lý của tài khoản Manager được áp dụng từ máy chủ.">
    <Panel className="exercise">
      <h2>{grants.username || 'Chưa có tài khoản Manager'}</h2>
      <form onSubmit={async event => {
        event.preventDefault()
        setPending(true)
        setStatus('')
        try {
          const result = await save(modules)
          setModules(result.modules)
          setStatus('Đã lưu quyền theo mô-đun.')
        } catch {
          setStatus('Không lưu được quyền. Hãy kiểm tra phiên đăng nhập và thử lại.')
        } finally {
          setPending(false)
        }
      }}>
        <fieldset className="admin-module-grants" disabled={pending}>
          <legend>Mô-đun được giao</legend>
          {Object.entries(catalogSections).map(([id, section]) => <label key={id}>
            <input type="checkbox" checked={modules.includes(id)} onChange={event => {
              const checked = event.target.checked
              setModules(current => checked ? [...current, id] : current.filter(item => item !== id))
              setStatus('')
            }} />{section.title}
          </label>)}
        </fieldset>
        <button type="submit" disabled={pending || !grants.username}>{pending ? 'Đang lưu…' : 'Lưu quyền'}</button>
        {status && <p role="status">{status}</p>}
      </form>
    </Panel>
  </Page>
}
