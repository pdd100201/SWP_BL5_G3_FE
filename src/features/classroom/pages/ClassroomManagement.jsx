import { useEffect, useState } from 'react'
import { Page, Panel, LinkButton } from '../../../shared/ui/UI.jsx'
import { accountRequest } from '../../../shared/api/accountRequest.js'
import { getAuthSession } from '../../authentication/index.js'
import { ClassroomRoster } from './ClassroomPage.jsx'
import ClassroomQuestionManager from './ClassroomQuestionManager.jsx'

const sections = {
  classes: ['Lớp và học viên', 'Quản lý lớp, học viên, điểm, học phí và nhận xét.'],
  matches: ['Thi đấu cùng bạn', 'Quản lý câu hỏi và kết quả các trận thi đấu.'],
  tests: ['Bài kiểm tra TOPIK', 'Theo dõi các lần giao bài kiểm tra.'],
}

export default function ClassroomManagement({ area, section }) {
  const [classes, setClasses] = useState([])
  const [activities, setActivities] = useState([])
  const [error, setError] = useState('')
  useEffect(() => {
    let active = true
    getAuthSession().then(session => Promise.all([
      accountRequest('/classroom/classes', session),
      accountRequest('/classroom/classes/activities', session),
    ])).then(([classItems, activityItems]) => { if (active) { setClasses(classItems); setActivities(activityItems) } })
      .catch(() => { if (active) setError('Không tải được dữ liệu lớp học.') })
    return () => { active = false }
  }, [])
  const matches = activities.filter(item => item.type === 'MATCH')
  const tests = activities.filter(item => item.type === 'TEST')
  const base = '/' + area + '/classroom'
  const className = id => classes.find(item => item.id === id)?.name || 'Chưa gắn lớp'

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
      <thead><tr><th>Tên hoạt động</th><th>Lớp</th><th>Ngày tạo</th><th>Chi tiết</th><th>Thao tác</th></tr></thead>
      <tbody>{items.map(item => <tr key={item.id}>
        <td>{item.title}</td><td>{className(item.classId)}</td><td>{new Date(item.createdAt).toLocaleString('vi-VN')}</td>
        <td>{item.type === 'MATCH' ? item.details?.scores?.join(' - ') ?? 'Chưa có kết quả' : item.details?.url ? <a href={item.details.url}>Mở bài kiểm tra</a> : '—'}</td>
        <td><button type="button" className="secondary" onClick={() => removeActivity(item.id)}>Xóa</button></td>
      </tr>)}</tbody>
    </table>{!items.length && <p>Chưa có hoạt động nào.</p>}</div>
  }

  if (!section) return <Page title="Quản lý chế độ lớp học" description="Chọn nội dung cần quản lý.">
    {error && <p role="alert">{error}</p>}
    <div className="classroom-management classroom-management-hub">
      <a className="panel classroom-management-card" href={'#' + base + '/classes'}><h2>{sections.classes[0]}</h2><p>{classes.length} lớp đang quản lý.</p><span>Mở quản lý lớp →</span></a>
      <a className="panel classroom-management-card" href={'#' + base + '/matches'}><h2>{sections.matches[0]}</h2><p>{matches.length} trận đã lưu.</p><span>Mở quản lý thi đấu →</span></a>
      <a className="panel classroom-management-card" href={'#' + base + '/tests'}><h2>{sections.tests[0]}</h2><p>{tests.length} lần giao bài đã lưu.</p><span>Mở quản lý bài kiểm tra →</span></a>
    </div>
  </Page>

  return <Page title={sections[section][0]} description={sections[section][1]}
    breadcrumb={<LinkButton to={base} secondary>← Quản lý chế độ lớp học</LinkButton>}>
    {error && <p role="alert">{error}</p>}
    {section === 'classes' && <ClassroomRoster />}
    {section === 'matches' && <>
      <ClassroomQuestionManager />
      <Panel className="classroom-management-list"><h2>Kết quả thi đấu</h2>{activityTable(matches)}</Panel>
    </>}
    {section === 'tests' && <Panel className="classroom-management-list">
      <div className="classroom-management-toolbar"><h2>Lần giao bài</h2><LinkButton to="/classroom/tests">Tạo liên kết bài kiểm tra</LinkButton></div>
      {activityTable(tests)}
    </Panel>}
  </Page>
}
