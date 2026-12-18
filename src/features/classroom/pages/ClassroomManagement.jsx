import { useEffect, useState } from 'react'
import { Page, Panel, LinkButton } from '../../../shared/ui/UI.jsx'
import { accountRequest } from '../../../shared/api/accountRequest.js'
import { getAuthSession } from '../../authentication/index.js'
import ClassroomQuestionManager from './ClassroomQuestionManager.jsx'

const sections = {
  matches: ['Thi đấu cùng bạn', 'Quản lý câu hỏi và kết quả các trận thi đấu.'],
}

export default function ClassroomManagement({ area, section }) {
  const [activities, setActivities] = useState([])
  const [error, setError] = useState('')
  useEffect(() => {
    let active = true
    getAuthSession().then(session => Promise.all([
      accountRequest('/classroom/classes/activities', session),
    ])).then(([activityItems]) => { if (active) setActivities(activityItems) })
      .catch(() => { if (active) setError('Không tải được dữ liệu lớp học.') })
    return () => { active = false }
  }, [])
  const matches = activities.filter(item => item.type === 'MATCH')
  const base = '/' + area + '/classroom'

  async function removeActivity(id) {
    if (!window.confirm('Xóa hoạt động này?')) return
    try {
      const session = await getAuthSession()
      await accountRequest('/classroom/classes/activities/' + id, session, 'DELETE')
      setActivities(items => items.filter(item => item.id !== id))
      setError('')
    } catch { setError('Không xóa được hoạt động.') }
  }

  function activityTable(items) {
    return <div className="classroom-table-wrap"><table className="classroom-table">
      <thead><tr><th>Tên hoạt động</th><th>Ngày tạo</th><th>Chi tiết</th><th>Thao tác</th></tr></thead>
      <tbody>{items.map(item => <tr key={item.id}>
        <td>{item.title}</td><td>{new Date(item.createdAt).toLocaleString('vi-VN')}</td>
        <td>{item.details?.scores?.join(' - ') ?? 'Chưa có kết quả'}</td>
        <td><button type="button" className="secondary" onClick={() => removeActivity(item.id)}>Xóa</button></td>
      </tr>)}</tbody>
    </table>{!items.length && <p>Chưa có hoạt động nào.</p>}</div>
  }

  if (!section) return <Page title="Quản lý chế độ lớp học" description="Chọn nội dung cần quản lý.">
    {error && <p role="alert">{error}</p>}
    <div className="classroom-management classroom-management-hub">
      <a className="panel classroom-management-card" href={'#' + base + '/matches'}><h2>{sections.matches[0]}</h2><p>{matches.length} trận đã lưu.</p><span>Mở quản lý thi đấu →</span></a>
    </div>
  </Page>

  if (!Object.hasOwn(sections, section)) return <Page title="Không tìm thấy màn hình"><LinkButton to={base}>Quay lại</LinkButton></Page>

  return <Page title={sections[section][0]} description={sections[section][1]}
    breadcrumb={<LinkButton to={base} secondary>← Quản lý chế độ lớp học</LinkButton>}>
    {error && <p role="alert">{error}</p>}
    {section === 'matches' && <>
      <ClassroomQuestionManager />
      <Panel className="classroom-management-list"><h2>Kết quả thi đấu</h2>{activityTable(matches)}</Panel>
    </>}
  </Page>
}
