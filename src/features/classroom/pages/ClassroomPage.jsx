import { useState } from 'react'
import { LinkButton, Panel } from '../../../shared/ui/UI.jsx'
import { useDemoSession } from '../../../shared/hooks/useDemoSession.js'
import { initialCatalog, publishedItems } from '../../content-management/index.js'
import { Topik } from '../../topik/index.jsx'
import ClassroomMatch from './ClassroomMatch.jsx'
import './classroom.css'

const cards = [
  ['/classroom/match', 'green', '♜', 'Thi đấu cùng bạn', 'Hai đội thay phiên trả lời câu hỏi tiếng Hàn và ghi điểm trên màn chiếu.', 'Thiết lập trận đấu'],
  ['/classroom/tests', 'red', '✎', 'Bài kiểm tra TOPIK', 'Chọn bộ đề mẫu và chia sẻ liên kết để học viên làm bài trên thiết bị của mình.', 'Tạo liên kết bài kiểm tra'],
  ['/classroom/roster', 'gold', '♙', 'Quản lý lớp học', 'Theo dõi điểm, học phí và nhận xét trên danh sách mẫu của lớp.', 'Mở quản lý lớp'],
]
const tests = publishedItems(initialCatalog.topik)
const initialRoster = [
  { id: 1, name: 'Học viên mẫu 1', score: '8', paid: true, notes: 'Cần luyện thêm phần nghe.' },
  { id: 2, name: 'Học viên mẫu 2', score: '9', paid: false, notes: 'Đọc hiểu tốt.' },
  { id: 3, name: 'Học viên mẫu 3', score: '', paid: false, notes: '' },
]

function ClassroomAssessment() {
  const [testId, setTestId] = useState(tests[0].id)
  const [notice, setNotice] = useState('')
  const test = tests.find(item => item.id === testId)
  const route = '/classroom/take?test=' + encodeURIComponent(test.id)
  const url = new URL('#' + route, window.location.href).href

  return <Panel className="classroom-form">
    <label>Bộ đề mẫu<select value={testId} onChange={event => { setTestId(event.target.value); setNotice('') }}>
      {tests.map(item => <option key={item.id} value={item.id}>{item.level} · {item.title}</option>)}
    </select></label>
    <p>{test.questions.length} câu · {test.duration} phút. Kết quả hiển thị trên thiết bị làm bài.</p>
    <label>Liên kết bài kiểm tra<input type="url" readOnly value={url} onFocus={event => event.target.select()} /></label>
    <div className="classroom-actions">
      <button type="button" onClick={async () => {
        try { await navigator.clipboard.writeText(url); setNotice('Đã sao chép liên kết.') }
        catch { setNotice('Chọn và sao chép liên kết trong ô bên trên.') }
      }}>Sao chép liên kết</button>
      <LinkButton to={route} secondary>Mở bài kiểm tra</LinkButton>
    </div>
    {notice && <p role="status">{notice}</p>}
  </Panel>
}

function ClassroomRoster() {
  const [roster, save, storageError] = useDemoSession('classroom-roster', initialRoster)
  const [name, setName] = useState('')
  const [editing, setEditing] = useState(null)
  const student = roster.find(item => item.id === editing)

  function update(changes) {
    save(roster.map(item => item.id === editing ? { ...item, ...changes } : item))
  }

  return <Panel className="classroom-form">
    <p>Danh sách mẫu · Lưu trong phiên trình duyệt.</p>
    {storageError && <p role="alert">Trình duyệt không lưu được danh sách cho lần tải lại.</p>}
    <form className="classroom-actions classroom-no-print" onSubmit={event => {
      event.preventDefault()
      if (!name.trim()) return
      save([...roster, { id: Math.max(0, ...roster.map(item => item.id)) + 1, name: name.trim(), score: '', paid: false, notes: '' }])
      setName('')
    }}>
      <label>Tên học viên<input required maxLength={70} value={name} onChange={event => setName(event.target.value)} /></label>
      <button type="submit">Thêm học viên</button>
    </form>
    <div className="classroom-table-wrap">
      <table className="classroom-table">
        <thead><tr><th scope="col">Học viên</th><th scope="col">Điểm / 10</th><th scope="col">Học phí</th><th scope="col">Nhận xét</th><th scope="col" className="classroom-no-print">Thao tác</th></tr></thead>
        <tbody>{roster.map(item => <tr key={item.id}>
          <th scope="row">{item.name}</th><td>{item.score || '—'}</td><td>{item.paid ? 'Đã đóng' : 'Chưa đóng'}</td><td>{item.notes || '—'}</td>
          <td className="classroom-no-print"><button type="button" className="secondary" aria-label={'Sửa hồ sơ ' + item.name} onClick={() => setEditing(item.id)}>Sửa</button></td>
        </tr>)}</tbody>
      </table>
    </div>
    {student && <form className="classroom-form classroom-no-print" onSubmit={event => {
      event.preventDefault()
      const values = new FormData(event.currentTarget)
      update({ score: values.get('score'), paid: values.get('paid') === 'on', notes: values.get('notes').trim() })
      setEditing(null)
    }} key={student.id}>
      <h2>{student.name}</h2>
      <label>Điểm / 10<input name="score" type="number" min="0" max="10" step="0.1" defaultValue={student.score} /></label>
      <label className="classroom-check"><input name="paid" type="checkbox" defaultChecked={student.paid} /> Đã đóng học phí</label>
      <label>Nhận xét<textarea name="notes" rows="3" maxLength={300} defaultValue={student.notes} /></label>
      <div className="classroom-actions"><button type="submit">Lưu hồ sơ</button><button type="button" className="secondary" onClick={() => setEditing(null)}>Hủy</button></div>
    </form>}
    <button type="button" className="secondary classroom-no-print" onClick={() => window.print()}>In / Lưu PDF danh sách</button>
  </Panel>
}

export default function ClassroomPage({ path, testId }) {
  const hub = path === '/classroom'
  const match = path === '/classroom/match'
  const take = path === '/classroom/take'
  const test = tests.find(item => item.id === testId)
  const title = hub ? 'Chế độ lớp học' : match ? 'Thi đấu cùng bạn' : take ? 'Làm bài kiểm tra TOPIK'
    : cards.find(([route]) => route === path)?.[3] ?? 'Không tìm thấy màn hình'

  return <main className={'classroom-page' + (match ? ' classroom-page-match' : '')}>
    <div className={'classroom-frame' + (hub ? ' classroom-hub' : '')}>
      <header className="classroom-header">
        <div><h1>{title}</h1>{hub && <p>Thi đấu theo đội, giao bài kiểm tra hoặc theo dõi lớp học.</p>}</div>
        <LinkButton to={hub ? '/study' : take ? '/classroom/tests' : '/classroom'} secondary>{hub ? '× Thoát' : '← Quay lại'}</LinkButton>
      </header>
      {hub ? <div className="classroom-cards">{cards.map(([route, tone, icon, heading, description, action]) => <Panel className={'classroom-card classroom-' + tone} key={route}>
        <span className="classroom-card-icon" aria-hidden="true">{icon}</span>
        <h2>{heading}</h2><p>{description}</p><LinkButton to={route}>{action} →</LinkButton>
      </Panel>)}</div>
        : match ? <ClassroomMatch />
          : path === '/classroom/tests' ? <ClassroomAssessment />
            : path === '/classroom/roster' ? <ClassroomRoster />
              : take && test ? <Topik key={test.id} test={{ ...test, id: 'classroom-' + test.id }} timed onComplete={() => {}} />
                : <p>Đường dẫn này không có nội dung. Hãy quay lại để chọn chức năng.</p>}
    </div>
  </main>
}
