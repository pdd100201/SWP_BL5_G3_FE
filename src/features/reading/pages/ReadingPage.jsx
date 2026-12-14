import { useState } from 'react'
import { LinkButton, Page, Panel } from '../../../shared/ui/UI.jsx'
import ApiStatus from '../../../shared/ui/ApiStatus.jsx'
import { useApiData } from '../../../shared/hooks/useApiData.js'
import { checkReadingAnswers } from '../api/readingApi.js'
import { useLandingLanguage } from '../../language-settings/index.js'
import './reading.css'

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

  return <div className="practice-grid reading-practice-grid">
    <Panel className="reading-passage-panel"><div className="reading-panel-heading"><strong>ĐOẠN VĂN ĐỌC HIỂU</strong><span>{passage.questions.length} câu hỏi</span></div><h2>{passage.title}</h2><p className="korean-text" lang="ko">{passage.korean}</p>
      <details><summary>Xem bản dịch</summary><p>{passage.translation}</p></details>
      <LinkButton secondary to="/grammar">Ôn ngữ pháp</LinkButton>
    </Panel>
    <Panel className="reading-question-panel">{passage.questions.length ? <form onSubmit={submit}>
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

export default function ReadingPage({ code = '', onComplete }) {
  const [language] = useLandingLanguage()
  const en = language === 'en'
  const tx = (vi, english) => en ? english : vi
  const [page, setPage] = useState(0)
  const [selected, setSelected] = useState(code)
  const [query, setQuery] = useState('')
  const list = useApiData('/api/v1/reading/passages?page=' + page + '&size=12')
  const current = selected || code || ''
  const detail = useApiData(current ? '/api/v1/reading/passages/' + encodeURIComponent(current) : null)

  function changePage(next) { setSelected(''); setPage(next) }

  if (list.data && !current) {
    const items = list.data.items.filter(item => !query || item.title.toLocaleLowerCase('vi').includes(query.toLocaleLowerCase('vi')))
    return <Page className="reading-page reading-list-page" title={tx('Đọc hiểu tiếng Hàn', 'Korean reading')} description={tx('Chọn một bài đọc để bắt đầu luyện tập và nâng cao vốn từ vựng, ngữ pháp.', 'Choose a reading lesson to practise vocabulary and grammar.') }>
    <div className="reading-list-toolbar"><input type="search" value={query} onChange={event => setQuery(event.target.value)} placeholder={tx('⌕  Tìm bài đọc...', '⌕  Search readings...')} aria-label={tx('Tìm bài đọc', 'Search readings')} /></div>
    <nav className="reading-status-tabs"><button type="button" className="active">{tx('Tất cả bài đọc', 'All readings')} ({items.length})</button></nav>
    <h2 className="reading-list-title">{tx('Danh sách bài đọc', 'Reading lessons')}</h2>
    <div className="reading-list">{items.map(item => <button key={item.code} type="button" className="reading-list-item" onClick={() => setSelected(item.code)}><div><strong>{item.title}</strong><small>{item.code}</small></div><b>{tx('Mở bài đọc →', 'Open reading →')}</b></button>)}</div>
    {!items.length && <p role="status">{tx('Không tìm thấy bài đọc phù hợp.', 'No matching reading lessons found.')}</p>}
    <div className="reading-navigation"><span /><strong>{tx('Trang', 'Page')} {page + 1}</strong><div><button type="button" className="secondary" disabled={page === 0} onClick={() => changePage(page - 1)}>‹ {tx('Trang trước', 'Previous')}</button><button type="button" className="secondary" disabled={!list.data.hasNext} onClick={() => changePage(page + 1)}>{tx('Trang sau', 'Next')} ›</button></div></div>
  </Page>
  }

  return <Page className="reading-page" title="Đọc hiểu tiếng Hàn" description="Đọc bài đã công bố và kiểm tra câu trả lời.">
    <ApiStatus error={list.error} loading={!list.data && !list.error} retry={list.retry} empty={list.data?.items.length === 0} />
    {list.data && <div className="reading-navigation"><LinkButton secondary to="/learn/reading">← Quay lại danh sách</LinkButton><strong>Trang {page + 1}</strong><div><button type="button" className="secondary" disabled={page === 0} onClick={() => changePage(page - 1)}>‹ Trang trước</button><button type="button" className="secondary" disabled={!list.data.hasNext} onClick={() => changePage(page + 1)}>Trang sau ›</button></div></div>}
    {current && <ApiStatus error={detail.error} loading={!detail.data && !detail.error} retry={detail.retry} />}
    {detail.data && <ReadingAttempt key={detail.data.contentVersion} passage={detail.data} onComplete={onComplete} reload={detail.retry} />}
  </Page>
}
