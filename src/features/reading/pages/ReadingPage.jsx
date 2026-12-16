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
            : error.status === 503 ? 'Máy chủ không truy cập được cơ sở dữ liệu hoặc cấu trúc bảng chưa sẵn sàng. Hãy kiểm tra backend và MySQL.'
            : 'Không kiểm tra được bài làm. Hãy thử lại.')
    } finally {
      setPending(false)
    }
  }

  if (result) return <ReadingResult passage={passage} result={result} answers={answers} onRetry={() => { setAnswers({}); setResult(null); setNotice('') }} />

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

function ReadingResult({ passage, result, answers, onRetry }) {
  const [showGrammar, setShowGrammar] = useState(false)
  const grammarCode = passage.content?.grammarCode ?? ''
  const grammarNote = passage.content?.grammarNote ?? ''
  const grammar = useApiData(grammarCode ? '/api/v1/reading/grammar-topics/' + encodeURIComponent(grammarCode) : null)
  const total = result.total || passage.questions.length
  const correct = result.correct || 0
  const percent = total ? Math.round(correct / total * 100) : 0
  const feedback = result.feedback || []
  const explanationFor = questionId => feedback.find(item => item.questionId === questionId)?.explanation || 'Đáp án đã được đối chiếu với nội dung bài đọc.'
  const correctChoice = question => question.choices.find(choice => choice.id === (feedback.find(item => item.questionId === question.id)?.correctChoiceId ?? feedback.find(item => item.questionId === question.id)?.correctAnswer))
  return <div className="reading-result">
    <div className="reading-result-toolbar"><strong>Bài 1 · {passage.title}</strong><div><button type="button" className="secondary" onClick={onRetry}>Làm lại bài</button><button type="button" onClick={() => window.location.hash = '/learn/reading'}>Bài tiếp theo →</button></div></div>
    <div className="reading-result-grid">
      <Panel className="reading-result-summary"><div className="reading-result-badge">✓ Hoàn thành</div><div className="reading-score-ring"><strong>{correct}/{total}</strong><span>{percent}% Chính xác</span></div><h2>{percent === 100 ? 'Xuất sắc! Bạn đã nắm vững bài đọc' : 'Hãy xem lại phần giải thích'}</h2><p className="reading-result-placeholder">✦ Kinh nghiệm nhận được: <strong>+{result.xp ?? 25} XP</strong></p><section className="reading-translation"><h3>Bản dịch & Từ vựng trọng tâm</h3><p className="korean-text" lang="ko">{passage.korean}</p><p>{passage.translation}</p></section>{(grammarCode || grammarNote) && <><div className="reading-result-actions"><button type="button" className="secondary" aria-expanded={showGrammar} onClick={() => setShowGrammar(value => !value)}>Ôn ngữ pháp trong bài</button></div>{showGrammar && <section className="reading-lesson-grammar"><h3>Ngữ pháp trong bài</h3>{grammarNote && <p>{grammarNote}</p>}{grammarCode && (grammar.data ? <><h4>{grammar.data.title}</h4><strong lang="ko">{grammar.data.pattern}</strong><p>{grammar.data.explanation}</p>{grammar.data.examples?.map((example, index) => <p key={index}><span lang="ko">{example.korean}</span><br />{example.translation}</p>)}</> : <p role={grammar.error ? 'alert' : 'status'}>{grammar.error ? 'Không tải được ngữ pháp liên quan.' : 'Đang tải ngữ pháp…'}</p>)}</section>}</>}</Panel>
      <Panel className="reading-result-details"><div className="reading-details-heading"><h2>Chi tiết câu trả lời & Giải thích</h2><span>Chính xác: {correct}/{total} câu</span></div>{passage.questions.map((question, index) => { const item = feedback.find(entry => entry.questionId === question.id); const isCorrect = item?.correct ?? item?.isCorrect ?? answers[question.id] === item?.correctChoiceId; const answerId = answers[question.id]; const rightChoice = correctChoice(question); return <section className="reading-answer-detail" key={question.id}><div className="reading-answer-title"><strong>{index + 1}. {question.prompt}</strong><span className={isCorrect ? 'answer-state correct' : 'answer-state wrong'}>{isCorrect ? '✓ Đúng' : '✕ Sai'}</span></div>{question.choices.map(choice => <div className={'reading-answer-option ' + (choice.id === answerId ? (isCorrect ? 'selected-correct' : 'selected-wrong') : '') + (rightChoice?.id === choice.id ? ' expected' : '')} key={choice.id}><span className="answer-radio">{choice.id === answerId ? '●' : '○'}</span>{choice.text}{rightChoice?.id === choice.id && <span className="answer-check">✓</span>}</div>)}<div className="reading-explanation">💡 <span><strong>Giải thích:</strong> {explanationFor(question.id)}</span></div></section>})}</Panel>
    </div>
  </div>
}

export default function ReadingPage({ code = '', onComplete }) {
  const [language] = useLandingLanguage()
  const en = language === 'en'
  const tx = (vi, english) => en ? english : vi
  const [page, setPage] = useState(0)
  const [selected, setSelected] = useState(code)
  const [query, setQuery] = useState('')
  const [level, setLevel] = useState('')
  const list = useApiData('/api/v1/reading/passages?page=' + page + '&size=12' + (level ? '&level=' + level : ''))
  const current = selected || code || ''
  const detail = useApiData(current ? '/api/v1/reading/passages/' + encodeURIComponent(current) : null)

  function changePage(next) { setSelected(''); setPage(next) }

  if (list.data && !current) {
    const items = list.data.items.filter(item => !query || item.title.toLocaleLowerCase('vi').includes(query.toLocaleLowerCase('vi')))
    return <Page className="reading-page reading-list-page" title={tx('Đọc hiểu tiếng Hàn', 'Korean reading')} description={tx('Chọn một bài đọc để bắt đầu luyện tập và nâng cao vốn từ vựng, ngữ pháp.', 'Choose a reading lesson to practise vocabulary and grammar.') }>
    <div className="reading-list-toolbar"><input type="search" value={query} onChange={event => { setQuery(event.target.value); setPage(0) }} placeholder={tx('⌕  Tìm bài đọc...', '⌕  Search readings...')} aria-label={tx('Tìm bài đọc', 'Search readings')} /></div>
    <nav className="reading-status-tabs"><button type="button" className={!level ? 'active' : ''} onClick={() => { setLevel(''); setPage(0) }}>{tx('Tất cả bài đọc', 'All readings')}</button>{[1, 2, 3, 4, 5, 6].map(value => <button key={value} type="button" className={level === String(value) ? 'active' : ''} onClick={() => { setLevel(String(value)); setPage(0) }}>TOPIK {value}</button>)}</nav>
    <h2 className="reading-list-title">{tx('Danh sách bài đọc', 'Reading lessons')}</h2>
    <div className="reading-list">{items.map(item => <button key={item.code} type="button" className="reading-list-item" onClick={() => setSelected(item.code)}><div><strong>{item.title}</strong><small>{item.code}</small></div><b>{tx('Mở bài đọc →', 'Open reading →')}</b></button>)}</div>
    {!items.length && <p role="status">{tx('Không tìm thấy bài đọc phù hợp.', 'No matching reading lessons found.')}</p>}
    <div className="reading-navigation"><strong>{tx('Trang', 'Page')} {page + 1}</strong><div><button type="button" className="secondary" disabled={page === 0} onClick={() => changePage(page - 1)}>‹ {tx('Trang trước', 'Previous')}</button><button type="button" className="secondary" disabled={!list.data.hasNext} onClick={() => changePage(page + 1)}>{tx('Trang sau', 'Next')} ›</button></div></div>
  </Page>
  }

  return <Page className="reading-page" title="Đọc hiểu tiếng Hàn" description="Đọc bài đã công bố và kiểm tra câu trả lời.">
    <ApiStatus error={list.error} loading={!list.data && !list.error} retry={list.retry} empty={list.data?.items.length === 0} />
    {current && <ApiStatus error={detail.error} loading={!detail.data && !detail.error} retry={detail.retry} />}
    {detail.data && <ReadingAttempt key={detail.data.contentVersion} passage={detail.data} onComplete={onComplete} reload={detail.retry} />}
    {list.data && <div className="reading-navigation">{current ? <button type="button" className="secondary" onClick={() => { setSelected(''); list.retry() }}>← Quay lại danh sách</button> : <span />}<strong>Trang {page + 1}</strong><div><button type="button" className="secondary" disabled={page === 0} onClick={() => changePage(page - 1)}>‹ Trang trước</button><button type="button" className="secondary" disabled={!list.data.hasNext} onClick={() => changePage(page + 1)}>Trang sau ›</button></div></div>}
  </Page>
}
