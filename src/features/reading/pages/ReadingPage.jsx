import { useState } from 'react'
import { LinkButton, Page, Panel } from '../../../shared/ui/UI.jsx'
import ApiStatus from '../../../shared/ui/ApiStatus.jsx'
import { useApiData } from '../../../shared/hooks/useApiData.js'
import { checkReadingAnswers } from '../api/readingApi.js'

function ReadingAttempt({ passage, onComplete, reload }) {
  const [answers, setAnswers] = useState({})
  const [result, setResult] = useState(null)
  const [pending, setPending] = useState(false)
  const [notice, setNotice] = useState('')
  const [changed, setChanged] = useState(false)

  async function submit(event) {
    event.preventDefault()
    if (pending || changed) return
    setPending(true)
    setNotice('')
    try {
      const checked = await checkReadingAnswers(passage, answers)
      setResult(checked)
      if (checked.total > 0 && checked.correct === checked.total) onComplete?.()
    } catch (error) {
      setResult(null)
      setChanged(error.status === 409)
      setNotice(error.status === 409 ? 'Bài đọc đã thay đổi. Hãy tải nội dung mới trước khi làm tiếp.'
        : error.status === 400 ? 'Hãy chọn một đáp án cho mỗi câu hỏi.'
          : error.status === 401 || error.status === 403 ? 'Phiên đăng nhập đã hết hạn. Hãy đăng nhập lại.'
            : 'Không kiểm tra được bài làm. Hãy thử lại.')
    } finally {
      setPending(false)
    }
  }

  return <div className="practice-grid">
    <Panel><h2>{passage.title}</h2><p className="korean-text" lang="ko">{passage.korean}</p>
      <details><summary>Xem bản dịch</summary><p>{passage.translation}</p></details>
      <LinkButton secondary to="/grammar">Ôn ngữ pháp</LinkButton>
    </Panel>
    <Panel>{passage.questions.length ? <form onSubmit={submit}>
      <fieldset disabled={pending || changed} className="options">
        <legend>Câu hỏi đọc hiểu</legend>
        {passage.questions.map((question, index) => <fieldset key={question.id} className="options">
          <legend>{index + 1}. {question.prompt}</legend>
          {question.choices.map(choice => <label key={choice.id}>
            <input type="radio" name={'reading-' + question.id} value={choice.id}
              checked={answers[question.id] === choice.id} required
              onChange={() => { setAnswers(previous => ({ ...previous, [question.id]: choice.id })); setResult(null) }} />
            {choice.text}
          </label>)}
          {result && <p>{result.feedback.find(item => item.questionId === question.id)?.explanation}</p>}
        </fieldset>)}
      </fieldset>
      <button disabled={pending || changed || Object.keys(answers).length !== passage.questions.length}>
        {pending ? 'Đang kiểm tra…' : 'Kiểm tra đáp án'}
      </button>
      {result && <p role="status">Đúng {result.correct}/{result.total} câu.
        {result.correct === result.total ? ' Bạn đã hoàn thành bài đọc.' : ' Hãy đọc lại và thử tiếp.'}</p>}
    </form> : <p>Chưa có câu hỏi được công bố cho bài đọc này.</p>}
      {notice && <p role="alert">{notice}</p>}
      {changed && <button type="button" onClick={reload}>Tải nội dung mới</button>}
    </Panel>
  </div>
}

export default function ReadingPage({ code = '', onComplete, canSwitchSource }) {
  const [page, setPage] = useState(0)
  const [selected, setSelected] = useState(code)
  const list = useApiData('/api/v1/reading/passages?page=' + page + '&size=12')
  const current = selected || list.data?.items[0]?.code || ''
  const detail = useApiData(current ? '/api/v1/reading/passages/' + encodeURIComponent(current) : null)

  function changePage(next) { setSelected(''); setPage(next) }

  return <Page title="Đọc hiểu tiếng Hàn" description="Đọc bài đã công bố và kiểm tra câu trả lời.">
    {canSwitchSource && <div className="page-tools"><LinkButton secondary to="/learn/reading/practice?source=sample">Bài đọc mẫu</LinkButton></div>}
    <ApiStatus error={list.error} loading={!list.data && !list.error} retry={list.retry} empty={list.data?.items.length === 0} />
    <div className="page-tools">{list.data?.items.map(item => <button key={item.code} type="button"
      className={current === item.code ? '' : 'secondary'} aria-pressed={current === item.code}
      onClick={() => setSelected(item.code)}>{item.title}</button>)}</div>
    {list.data && <div className="page-tools"><button type="button" className="secondary" disabled={page === 0} onClick={() => changePage(page - 1)}>Trang trước</button>
      <span>Trang {page + 1}</span><button type="button" className="secondary" disabled={!list.data.hasNext} onClick={() => changePage(page + 1)}>Trang sau</button></div>}
    {current && <ApiStatus error={detail.error} loading={!detail.data && !detail.error} retry={detail.retry} />}
    {detail.data && <ReadingAttempt key={detail.data.contentVersion} passage={detail.data} onComplete={onComplete} reload={detail.retry} />}
  </Page>
}
