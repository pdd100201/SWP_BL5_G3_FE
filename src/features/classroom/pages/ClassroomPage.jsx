import { useEffect, useState } from 'react'
import * as XLSX from 'xlsx'
import { LinkButton, Panel } from '../../../shared/ui/UI.jsx'
import { accountRequest } from '../../../shared/api/accountRequest.js'
import { getAuthSession } from '../../authentication/index.js'
import { initialCatalog, publishedItems } from '../../content-management/index.js'
import { Topik } from '../../topik/index.jsx'
import ClassroomMatch from './ClassroomMatch.jsx'
import './classroom.css'

const cards = [
  ['/classroom/match', 'green', '♜', 'Thi đấu cùng bạn', 'Hai đội thay phiên trả lời câu hỏi tiếng Hàn và ghi điểm trên màn chiếu.', 'Thiết lập trận đấu'],
  ['/classroom/tests', 'red', '✎', 'Bài kiểm tra TOPIK', 'Chọn bộ đề mẫu và chia sẻ liên kết để học viên làm bài trên thiết bị của mình.', 'Tạo liên kết bài kiểm tra'],
  ['/classroom/roster', 'gold', '♙', 'Quản lý lớp học', 'Theo dõi học viên, điểm, học phí và nhận xét của từng lớp.', 'Mở quản lý lớp'],
]
const tests = publishedItems(initialCatalog.topik)

function ClassroomAssessment() {
  const [testId, setTestId] = useState(tests[0].id)
  const [notice, setNotice] = useState('')
  const [classes, setClasses] = useState([])
  const [classId, setClassId] = useState('')
  useEffect(() => { getAuthSession().then(session => accountRequest('/classroom/classes', session)).then(setClasses).catch(() => {}) }, [])
  const test = tests.find(item => item.id === testId)
  const route = '/classroom/take?test=' + encodeURIComponent(test.id)
  const url = new URL('#' + route, window.location.href).href

  return <Panel className="classroom-form">
    <label>Bộ đề mẫu<select value={testId} onChange={event => { setTestId(event.target.value); setNotice('') }}>
      {tests.map(item => <option key={item.id} value={item.id}>{item.level} · {item.title}</option>)}
    </select></label>
    <p>{test.questions.length} câu · {test.duration} phút. Kết quả hiển thị trên thiết bị làm bài.</p>
    <label>Liên kết bài kiểm tra<input type="url" readOnly value={url} onFocus={event => event.target.select()} /></label>
    <label>Gắn với lớp<select value={classId} onChange={event => setClassId(event.target.value)}><option value="">Không gắn lớp</option>{classes.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}</select></label>
    <div className="classroom-actions">
      <button type="button" onClick={async () => { try { const session = await getAuthSession(); await accountRequest('/classroom/classes/activities', session, 'POST', { type: 'TEST', title: test.title, classId: classId ? Number(classId) : null, details: { testId: test.id, url } }); setNotice('Đã lưu lần giao bài vào quản lý lớp học.') } catch { setNotice('Không lưu được lần giao bài. Hãy đăng nhập rồi thử lại.') } }}>Lưu lần giao bài</button>
      <button type="button" onClick={async () => {
        try { await navigator.clipboard.writeText(url); setNotice('Đã sao chép liên kết.') }
        catch { setNotice('Chọn và sao chép liên kết trong ô bên trên.') }
      }}>Sao chép liên kết</button>
      <LinkButton to={route} secondary>Mở bài kiểm tra</LinkButton>
    </div>
    {notice && <p role="status">{notice}</p>}
  </Panel>
}

export function ClassroomRoster() {
  const [classes, setClasses] = useState([])
  const [classId, setClassId] = useState(null)
  const [roster, setRoster] = useState([])
  const [className, setClassName] = useState('')
  const [name, setName] = useState('')
  const [editing, setEditing] = useState(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)
  const student = roster.find(item => item.id === editing)
  const selectedClass = classes.find(item => item.id === classId)

  async function request(path, method = 'GET', body) {
    return accountRequest('/classroom/classes' + path, await getAuthSession(), method, body)
  }
  async function loadClasses() {
    const result = await request('')
    setClasses(result)
    setClassId(current => result.some(item => item.id === current) ? current : result[0]?.id ?? null)
  }
  useEffect(() => { loadClasses().catch(() => setError('Không tải được lớp học. Hãy đăng nhập rồi thử lại.')).finally(() => setLoading(false)) }, [])
  useEffect(() => {
    if (!classId) { setRoster([]); return }
    let active = true
    request(`/${classId}/students`).then(result => { if (active) setRoster(result) }).catch(() => { if (active) setError('Không tải được danh sách học viên.') })
    return () => { active = false }
  }, [classId])
  async function run(task) { try { setError(''); await task() } catch { setError('Không lưu được thay đổi. Hãy thử lại.') } }

  function exportExcel() {
    const rows = roster.map(item => ({
      'Tên học viên': item.name,
      'Điểm / 10': item.score ?? '',
      'Học phí': item.paid ? 'Đã đóng' : 'Chưa đóng',
      'Nhận xét': item.notes ?? '',
    }))
    const workbook = XLSX.utils.book_new()
    const sheet = XLSX.utils.json_to_sheet(rows.length ? rows : [{ 'Tên học viên': '', 'Điểm / 10': '', 'Học phí': 'Chưa đóng', 'Nhận xét': '' }])
    sheet['!cols'] = [{ wch: 24 }, { wch: 12 }, { wch: 16 }, { wch: 40 }]
    XLSX.utils.book_append_sheet(workbook, sheet, 'Danh sách học viên')
    XLSX.writeFile(workbook, `${selectedClass?.name || 'danh-sach-lop'}.xlsx`)
  }

  async function importExcel(event) {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file || !classId) return
    try {
      const workbook = XLSX.read(await file.arrayBuffer(), { type: 'array' })
      const sheet = workbook.Sheets[workbook.SheetNames[0]]
      const rows = XLSX.utils.sheet_to_json(sheet, { defval: '' })
      const imported = rows.map((row, index) => {
        const name = String(row['Tên học viên'] ?? row['Tên'] ?? row.name ?? '').trim()
        const rawScore = row['Điểm / 10'] ?? row['Điểm'] ?? row.score ?? ''
        const score = rawScore === '' ? null : Number(rawScore)
        const paidValue = String(row['Học phí'] ?? row['Đã đóng'] ?? row.paid ?? '').trim().toLowerCase()
        const paid = ['đã đóng', 'da dong', 'yes', 'true', '1', 'x'].includes(paidValue)
        const notes = String(row['Nhận xét'] ?? row.notes ?? '').trim()
        if (!name) throw new Error(`Dòng ${index + 2}: thiếu Tên học viên.`)
        if (score !== null && (!Number.isFinite(score) || score < 0 || score > 10)) throw new Error(`Dòng ${index + 2}: Điểm / 10 phải từ 0 đến 10.`)
        return { name, score, paid, notes }
      })
      if (!rows.length) throw new Error('File Excel không có dữ liệu.')
      await run(async () => {
        for (const item of imported) await request(`/${classId}/students`, 'POST', item)
        setRoster(await request(`/${classId}/students`))
      })
    } catch (reason) {
      setError(reason.message || 'Không đọc được file Excel.')
    }
  }

  return <Panel className="classroom-form">
    {loading && <p role="status">Đang tải lớp học…</p>}
    {error && <p role="alert">{error}</p>}
    <form className="classroom-actions classroom-no-print" onSubmit={event => { event.preventDefault(); run(async () => { const result = await request('', 'POST', { name: className.trim() }); setClasses(result); setClassId(result[0].id); setClassName('') }) }}>
      <label>Tên lớp mới<input required maxLength={120} value={className} onChange={event => setClassName(event.target.value)} /></label>
      <button type="submit">Tạo lớp</button>
    </form>
    {classes.length > 0 && <div className="classroom-actions classroom-no-print"><label>Chọn lớp<select value={classId ?? ''} onChange={event => { setClassId(Number(event.target.value)); setEditing(null) }}>{classes.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}</select></label><button type="button" className="secondary" onClick={() => { const current = classes.find(item => item.id === classId); const next = window.prompt('Tên lớp mới', current?.name ?? ''); if (next?.trim()) run(async () => { await request(`/${classId}`, 'PUT', { name: next.trim() }); await loadClasses() }) }}>Đổi tên lớp</button><button type="button" className="secondary" onClick={() => { if (window.confirm('Xóa lớp và toàn bộ học viên trong lớp này?')) run(async () => { await request(`/${classId}`, 'DELETE'); await loadClasses() }) }}>Xóa lớp</button></div>}
    {classId && <form className="classroom-actions classroom-no-print" onSubmit={event => {
      event.preventDefault()
      if (!name.trim()) return
      run(async () => { setRoster(await request(`/${classId}/students`, 'POST', { name: name.trim() })); setName('') })
    }}>
      <label>Tên học viên<input required maxLength={70} value={name} onChange={event => setName(event.target.value)} /></label>
      <button type="submit">Thêm học viên</button>
      <input id="classroom-excel-input" type="file" accept=".xlsx,.xls,.csv" hidden onChange={importExcel} />
      <button type="button" className="secondary" onClick={() => document.getElementById('classroom-excel-input')?.click()}>Nhập Excel</button>
      <button type="button" className="secondary" onClick={exportExcel}>Xuất Excel</button>
    </form>}
    <div className="classroom-table-wrap">
      <table className="classroom-table">
        <thead><tr><th scope="col">Học viên</th><th scope="col">Điểm / 10</th><th scope="col">Học phí</th><th scope="col">Nhận xét</th><th scope="col" className="classroom-no-print">Thao tác</th></tr></thead>
        <tbody>{roster.map(item => <tr key={item.id}>
          <th scope="row">{item.name}</th><td>{item.score || '—'}</td><td>{item.paid ? 'Đã đóng' : 'Chưa đóng'}</td><td>{item.notes || '—'}</td>
          <td className="classroom-no-print"><button type="button" className="secondary" aria-label={'Sửa hồ sơ ' + item.name} onClick={() => setEditing(item.id)}>Sửa</button> <button type="button" className="secondary" onClick={() => { if (window.confirm('Xóa học viên này khỏi lớp?')) run(async () => { await request(`/${classId}/students/${item.id}`, 'DELETE'); setRoster(await request(`/${classId}/students`)) }) }}>Xóa</button></td>
        </tr>)}</tbody>
      </table>
    </div>
    {student && <form className="classroom-form classroom-no-print" onSubmit={event => {
      event.preventDefault()
      const values = new FormData(event.currentTarget)
      run(async () => { await request(`/${classId}/students/${student.id}`, 'PUT', { name: values.get('name').trim(), score: values.get('score') === '' ? null : Number(values.get('score')), paid: values.get('paid') === 'on', notes: values.get('notes').trim() }); setRoster(await request(`/${classId}/students`)); setEditing(null) })
    }} key={student.id}>
      <h2>{student.name}</h2>
      <label>Tên học viên<input name="name" required maxLength={70} defaultValue={student.name} /></label>
      <label>Điểm / 10<input name="score" type="number" min="0" max="10" step="0.1" defaultValue={student.score ?? ''} /></label>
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

  return <div className={'classroom-page' + (match ? ' classroom-page-match' : '')}>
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
  </div>
}
