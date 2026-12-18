import { useEffect, useRef, useState } from 'react'
import { accountRequest } from '../../../shared/api/accountRequest.js'
import { getAuthSession } from '../../authentication/index.js'
import { Panel } from '../../../shared/ui/UI.jsx'
import { downloadClassroomExport, parseClassroomWorkbook } from '../classroomExcel.js'

const blankQuestion = () => ({ prompt: '', choices: ['', '', '', ''], correct: 0, explanation: '' })
const blankTest = () => ({ title: '', questions: [blankQuestion()] })
const endpoint = '/classroom/me/practice-tests'

export default function PersonalPracticeTests() {
  const [tests, setTests] = useState([])
  const [mode, setMode] = useState('list')
  const [draft, setDraft] = useState(blankTest)
  const [selected, setSelected] = useState(null)
  const [answers, setAnswers] = useState({})
  const [submitted, setSubmitted] = useState(false)
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const importInput = useRef(null)
  const feedback = useRef(null)

  useEffect(() => {
    if (error || notice) feedback.current?.scrollIntoView({ block: 'nearest' })
  }, [error, notice])

  async function request(path = '', method = 'GET', body) {
    return accountRequest(endpoint + path, await getAuthSession(), method, body)
  }

  useEffect(() => {
    let active = true
    getAuthSession().then(session => accountRequest(endpoint, session))
      .then(items => { if (active) setTests(items) })
      .catch(() => { if (active) setError('Không tải được bài tự ôn. Hãy đăng nhập và tải lại trang.') })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [])

  function changeQuestion(index, changes) {
    setDraft(current => ({ ...current, questions: current.questions.map((question, at) => at === index ? { ...question, ...changes } : question) }))
  }

  async function importExcel(event) {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    setError('')
    try {
      const { items, errors } = parseClassroomWorkbook(await file.arrayBuffer())
      if (errors.length) {
        setError('Lỗi Excel: ' + errors.slice(0, 5).map(error => `Dòng ${error.row}: ${error.message}`).join(' '))
        return
      }
      if (!items.length) { setError('File Excel chưa có câu hỏi.'); return }
      if (items.some(item => item.prompt.length > 500 || item.explanation.length > 500 || item.choices.some(choice => choice.text.length > 300))) {
        setError('Câu hỏi hoặc giải thích tối đa 500 ký tự, mỗi đáp án tối đa 300 ký tự.')
        return
      }
      const questions = items.map(item => ({
        prompt: item.prompt,
        choices: item.choices.map(choice => choice.text),
        correct: 'abcd'.indexOf(item.correct),
        explanation: item.explanation,
      }))
      const existing = mode === 'edit'
        ? draft.questions.filter(q => q.prompt.trim() || q.choices.some(choice => choice.trim()) || q.explanation.trim())
        : []
      if (existing.length + questions.length > 50) {
        setError('Mỗi bài tự ôn chỉ được có tối đa 50 câu hỏi.')
        return
      }
      setDraft(mode === 'edit'
        ? { ...draft, questions: [...existing, ...questions] }
        : { title: file.name.replace(/\.(xlsx|xls)$/i, '').replace(/[-_]/g, ' ').slice(0, 120), questions })
      setMode('edit')
    } catch {
      setError('Không đọc được Excel. Hãy kiểm tra định dạng file.')
    }
  }

  const importControls = <div className="classroom-actions">
    <button type="button" className="secondary" onClick={() => importInput.current?.click()}>Nhập Excel</button>
    <input ref={importInput} type="file" accept=".xlsx,.xls" hidden onChange={importExcel} />
    <button type="button" className="secondary" onClick={() => downloadClassroomExport([])}>Tải file mẫu</button>
  </div>

  async function save(event) {
    event.preventDefault()
    if (busy) return
    if (!draft.title.trim() || draft.questions.some(q => !q.prompt.trim() || q.choices.some(c => !c.trim()))) {
      setError('Nhập tên bài, câu hỏi và đủ 4 đáp án.')
      return
    }
    setBusy(true)
    setError('')
    try {
      const saved = await request(draft.id ? '/' + draft.id : '', draft.id ? 'PUT' : 'POST', draft)
      setTests(items => [saved, ...items.filter(item => item.id !== saved.id)])
      setNotice('Đã lưu bài tự ôn.')
      setMode('list')
    } catch (problem) {
      setError(problem.status === 401 || problem.status === 403
        ? 'Phiên đăng nhập không hợp lệ hoặc bạn không có quyền. Hãy đăng nhập lại.'
        : problem.status === 404
          ? draft.id ? 'Không tìm thấy bài tự ôn cần cập nhật.' : 'API lưu bài tự ôn chưa sẵn sàng. Hãy kiểm tra và khởi động lại backend mới nhất.'
          : problem.status === 400
            ? 'Dữ liệu bài chưa hợp lệ. Kiểm tra tên bài, câu hỏi và đáp án.'
            : 'Không lưu được bài tự ôn. Kiểm tra kết nối máy chủ và thử lại.')
    }
    finally { setBusy(false) }
  }

  async function remove(id) {
    if (!window.confirm('Xóa bài tự ôn này?')) return
    setBusy(true)
    setError('')
    try {
      await request('/' + id, 'DELETE')
      setTests(items => items.filter(item => item.id !== id))
    } catch { setError('Không xóa được bài tự ôn.') }
    finally { setBusy(false) }
  }

  function start(test) {
    setSelected(test)
    setAnswers({})
    setSubmitted(false)
    setError('')
    setMode('take')
  }

  const score = selected?.questions.filter((q, index) => answers[index] === q.correct).length ?? 0
  return <Panel className="classroom-form">
    {mode !== 'edit' && (error || notice) && <p ref={feedback} role={error ? 'alert' : 'status'}>{error || notice}</p>}
    {loading ? <p role="status">Đang tải bài tự ôn…</p> : mode === 'list' ? <>
      <button type="button" onClick={() => { setDraft(blankTest()); setError(''); setNotice(''); setMode('edit') }}>＋ Tạo bài tự ôn</button>
      {importControls}
      {!tests.length && <p>Bạn chưa có bài tự ôn nào.</p>}
      {tests.map(test => <div key={test.id} className="classroom-form">
        <strong>{test.title}</strong><span>{test.questions.length} câu hỏi</span>
        <div className="classroom-actions">
          <button type="button" onClick={() => start(test)}>Làm bài</button>
          <button type="button" className="secondary" onClick={() => { setDraft(test); setError(''); setNotice(''); setMode('edit') }}>Sửa</button>
          <button type="button" className="secondary" disabled={busy} onClick={() => remove(test.id)}>Xóa</button>
        </div>
      </div>)}
    </> : mode === 'edit' ? <form className="classroom-form" onSubmit={save} onInvalid={() => setError('Vui lòng điền tên bài, nội dung câu hỏi và đủ 4 đáp án cho mỗi câu.')}>
      <label>Tên bài tự ôn<input required maxLength={120} value={draft.title} onChange={event => setDraft({ ...draft, title: event.target.value })} /></label>
      {importControls}
      {draft.questions.map((question, index) => <fieldset className="classroom-form" key={index}>
        <legend>Câu {index + 1}</legend>
        <label>Nội dung câu hỏi<textarea required maxLength={500} value={question.prompt} onChange={event => changeQuestion(index, { prompt: event.target.value })} /></label>
        {question.choices.map((choice, at) => <label key={at}>Đáp án {'ABCD'[at]}<input required maxLength={300} value={choice}
          onChange={event => changeQuestion(index, { choices: question.choices.map((value, pos) => pos === at ? event.target.value : value) })} /></label>)}
        <label>Đáp án đúng<select value={question.correct} onChange={event => changeQuestion(index, { correct: Number(event.target.value) })}>
          {Array.from('ABCD', (letter, at) => <option key={letter} value={at}>{letter}</option>)}
        </select></label>
        <label>Giải thích<textarea maxLength={500} value={question.explanation} onChange={event => changeQuestion(index, { explanation: event.target.value })} /></label>
        <button type="button" className="secondary" disabled={draft.questions.length === 1} onClick={() => setDraft({ ...draft, questions: draft.questions.filter((_, at) => at !== index) })}>Xóa câu</button>
      </fieldset>)}
      {error && <p ref={feedback} role="alert">{error}</p>}
      <div className="classroom-actions">
        <button type="button" className="secondary" disabled={draft.questions.length >= 50} onClick={() => setDraft({ ...draft, questions: [...draft.questions, blankQuestion()] })}>＋ Thêm câu hỏi</button>
        <button type="submit" disabled={busy}>{busy ? 'Đang lưu…' : 'Lưu bài'}</button>
        <button type="button" className="secondary" onClick={() => { setError(''); setMode('list') }}>Hủy</button>
      </div>
    </form> : <form className="classroom-form" onSubmit={event => { event.preventDefault(); setSubmitted(true) }}>
      <h2>{selected.title}</h2>
      {selected.questions.map((question, index) => <fieldset className="classroom-form" key={index}>
        <legend>Câu {index + 1}</legend><p>{question.prompt}</p>
        {question.choices.map((choice, at) => <label key={at}><span><input type="radio" name={'question-' + index} required disabled={submitted}
          checked={answers[index] === at} onChange={() => setAnswers(current => ({ ...current, [index]: at }))} /> {'ABCD'[at]}. {choice}</span></label>)}
        {submitted && <p role="status">{answers[index] === question.correct ? 'Đúng' : 'Chưa đúng'} · Đáp án {'ABCD'[question.correct]}. {question.explanation}</p>}
      </fieldset>)}
      {submitted && <p role="status">Kết quả {score}/{selected.questions.length} câu đúng.</p>}
      <div className="classroom-actions">
        {submitted ? <button type="button" onClick={() => start(selected)}>Làm lại</button> : <button type="submit">Nộp bài</button>}
        <button type="button" className="secondary" onClick={() => setMode('list')}>Về danh sách</button>
      </div>
    </form>}
  </Panel>
}
