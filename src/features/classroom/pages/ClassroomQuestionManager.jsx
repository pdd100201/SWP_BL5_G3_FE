import { useEffect, useState } from 'react'
import { accountRequest } from '../../../shared/api/accountRequest.js'
import { getAuthSession } from '../../authentication/index.js'

const empty = { kind: 'meaning', prompt: '', choices: ['a', 'b', 'c', 'd'].map(id => ({ id, text: '' })), correct: 'a', explanation: '' }

export default function ClassroomQuestionManager() {
  const [questions, setQuestions] = useState([])
  const [draft, setDraft] = useState(empty)
  const [editing, setEditing] = useState(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [showForm, setShowForm] = useState(false)
  useEffect(() => {
    getAuthSession().then(session => accountRequest('/classroom/match-questions', session)).then(setQuestions)
      .catch(() => setError('Không tải được câu hỏi. Kiểm tra kết nối và bảng classroom_match_questions.'))
  }, [])

  async function save(event) {
    event.preventDefault()
    setBusy(true); setError('')
    try {
      const session = await getAuthSession()
      const items = await accountRequest('/classroom/match-questions' + (editing ? '/' + editing : ''), session, editing ? 'PUT' : 'POST', draft)
      setQuestions(items); setDraft(empty); setEditing(null); setShowForm(false)
    } catch { setError('Không lưu được câu hỏi. Kiểm tra dữ liệu và kết nối.') }
    finally { setBusy(false) }
  }

  async function remove(id) {
    if (!window.confirm('Xóa câu hỏi này?')) return
    setBusy(true); setError('')
    try {
      const session = await getAuthSession()
      await accountRequest('/classroom/match-questions/' + id, session, 'DELETE')
      setQuestions(items => items.filter(item => item.id !== id))
      if (editing === id) { setEditing(null); setDraft(empty) }
    } catch { setError('Không xóa được câu hỏi.') }
    finally { setBusy(false) }
  }

  return <section className="classroom-question-manager panel">
    <div className="classroom-management-toolbar"><h2>Ngân hàng câu hỏi thi đấu</h2><button type="button" onClick={() => { setEditing(null); setDraft(empty); setShowForm(true) }}>Thêm câu hỏi</button></div>
    <p>{questions.length} câu hỏi đã lưu. Học viên dùng các câu này khi bắt đầu trận.</p>
    {error && <p role="alert">{error}</p>}
    <div className="classroom-question-list">{questions.map(item => <div className="classroom-activity" key={item.id}>
      <strong>{item.prompt}</strong><span>{item.kind === 'listen' ? 'Nghe' : item.kind === 'sentence' ? 'Câu đúng' : 'Chọn nghĩa'} · Đáp án {item.correct.toUpperCase()}: {item.choices.find(choice => choice.id === item.correct)?.text}</span>
      <div className="classroom-actions"><button type="button" className="secondary" onClick={() => { setEditing(item.id); setDraft(item); setShowForm(true) }}>Sửa</button><button type="button" className="secondary" disabled={busy} onClick={() => remove(item.id)}>Xóa</button></div>
    </div>)}{!questions.length && <p>Chưa có câu hỏi nào.</p>}</div>
    {showForm && <form className="classroom-form" onSubmit={save}>
      <h3>{editing ? 'Sửa câu hỏi' : 'Thêm câu hỏi'}</h3>
      <label>Loại câu hỏi<select value={draft.kind} onChange={event => setDraft({ ...draft, kind: event.target.value })}>
        <option value="meaning">Chọn nghĩa</option><option value="listen">Nghe và chọn</option><option value="sentence">Chọn câu đúng</option>
      </select></label>
      <label>{draft.kind === 'listen' ? 'Nội dung đọc tiếng Hàn' : 'Câu hỏi'}<input required maxLength={500} value={draft.prompt} onChange={event => setDraft({ ...draft, prompt: event.target.value })} /></label>
      {draft.choices.map((choice, index) => <label key={choice.id}>Đáp án {choice.id.toUpperCase()}<input required maxLength={300} value={choice.text} onChange={event => setDraft({ ...draft, choices: draft.choices.map((item, i) => i === index ? { ...item, text: event.target.value } : item) })} /></label>)}
      <label>Đáp án đúng<select value={draft.correct} onChange={event => setDraft({ ...draft, correct: event.target.value })}>
        {draft.choices.map(choice => <option key={choice.id} value={choice.id}>{choice.id.toUpperCase()}</option>)}
      </select></label>
      <label>Giải thích<input maxLength={500} value={draft.explanation} onChange={event => setDraft({ ...draft, explanation: event.target.value })} /></label>
      <div className="classroom-actions"><button disabled={busy} type="submit">{editing ? 'Lưu thay đổi' : 'Thêm câu hỏi'}</button><button type="button" className="secondary" onClick={() => { setEditing(null); setDraft(empty); setShowForm(false) }}>Hủy</button></div>
    </form>}
  </section>
}
