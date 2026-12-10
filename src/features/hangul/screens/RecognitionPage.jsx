import { useState } from 'react'
import { Panel } from '../../../shared/components/UI.jsx'
import ApiStatus from '../../../shared/components/ApiStatus.jsx'
import { useApiData } from '../../../shared/services/useApiData.js'
import { getCatalogSession } from '../../content-catalog/api/catalogApi.js'
import { accountRequest } from '../../auth/api/accountAuthApi.js'
import { demoConfig, demoQuestions } from '../recognitionDemo.js'
import './recognition.css'

export default function RecognitionPage({ apiEnabled }) {
  const config = useApiData(apiEnabled ? '/api/v1/writing/recognition/config' : null)
  const options = apiEnabled ? config.data : demoConfig
  const [mode, setMode] = useState('MEANING')
  const [count, setCount] = useState(10)
  const [attempt, setAttempt] = useState(null)
  const [answers, setAnswers] = useState({})
  const [index, setIndex] = useState(0)
  const [result, setResult] = useState(null)
  const [notice, setNotice] = useState('')
  const [pending, setPending] = useState(false)
  const question = attempt?.questions[index]
  return <section className="recognition-page"><h1>Nhận diện</h1><p className="lede">Nhìn chữ chọn nghĩa · Nghe âm chọn chữ</p>
    {apiEnabled && <ApiStatus error={config.error} retry={config.retry} loading={!config.data && !config.error} />}
    {notice && <p role="status">{notice}</p>}
    {!attempt && options && <>
      {!apiEnabled && <p>Dữ liệu mẫu</p>}
      <div className="recognition-mode-grid">{options.modes.map(value => <button key={value} className={'recognition-mode' + (value === mode ? ' selected' : '')} aria-pressed={value === mode} onClick={() => setMode(value)}>{value === 'MEANING' ? 'Nhìn chữ → chọn nghĩa' : 'Nghe → chọn chữ'}</button>)}</div>
      <div className="recognition-controls"><fieldset><legend>Số câu</legend>{options.questionCounts.map(value => <button key={value} aria-pressed={count === value} className={count === value ? 'selected' : ''} onClick={() => setCount(value)}>{value}</button>)}</fieldset>
      <button disabled={pending} onClick={async () => {
        if (!apiEnabled) {
          setAttempt({ mode, questions: demoQuestions(mode, count) })
          setAnswers({}); setIndex(0); setResult(null); setNotice('')
          return
        }
        setPending(true); setNotice('')
        try { const session = await getCatalogSession(); const data = await accountRequest('/writing/recognition/sessions', session, 'POST', { mode, questionCount: count }); setAttempt({ ...data, session }); setAnswers({}); setIndex(0); setResult(null) }
        catch(error) { setNotice(error.status === 409 ? 'Chưa đủ câu hỏi được công bố cho lựa chọn này.' : 'Không mở được phiên luyện.') }
        finally { setPending(false) }
      }}>{pending ? 'Đang tải…' : 'Bắt đầu'}</button></div>
    </>}
    {attempt && !result && question && <Panel className="recognition-session">
      <p>Câu {index + 1}/{attempt.questions.length}</p>
      <div className="recognition-question">{attempt.mode === 'LISTENING'
        ? question.audioUrl ? <audio controls src={question.audioUrl} /> : !apiEnabled ? <button onClick={() => {
          if (!window.speechSynthesis) { setNotice('Thiết bị không hỗ trợ đọc mẫu.'); return }
          const phrase = new SpeechSynthesisUtterance(question.prompt)
          phrase.lang = 'ko-KR'
          phrase.onerror = () => setNotice('Không phát được âm mẫu.')
          window.speechSynthesis.speak(phrase)
        }}>Nghe từ mẫu</button> : <p>Chưa có âm thanh mẫu.</p>
        : <strong lang="ko">{question.prompt}</strong>}</div>
      <div className="recognition-answers">{question.choices.map(choice => <button key={choice.id} aria-pressed={answers[question.id] === choice.id} onClick={() => setAnswers({ ...answers, [question.id]: choice.id })}>{choice.text}</button>)}</div>
      <div className="recognition-session-actions"><button disabled={index === 0 || pending} className="secondary" onClick={() => setIndex(index - 1)}>Câu trước</button>
        {index < attempt.questions.length - 1 ? <button disabled={!answers[question.id]} onClick={() => setIndex(index + 1)}>Câu tiếp</button>
          : <button disabled={pending || Object.keys(answers).length !== attempt.questions.length} onClick={async () => {
            if (!apiEnabled) {
              setResult({
                correct: attempt.questions.filter(item => answers[item.id] === item.correct).length,
                total: attempt.questions.length,
                feedback: attempt.questions.map(item => ({ questionId: item.id, explanation: item.explanation })),
              })
              return
            }
            setPending(true)
            try { setResult(await accountRequest('/writing/recognition/sessions/' + attempt.id + '/submission', attempt.session, 'PUT', { answers: Object.entries(answers).map(([questionId,choiceId]) => ({ questionId, choiceId })) })) }
            catch { setNotice('Không nộp được bài. Bạn có thể thử lại.') }
            finally { setPending(false) }
          }}>Nộp bài</button>}</div>
    </Panel>}
    {result && <Panel><h2>Kết quả: {result.correct}/{result.total} câu đúng</h2>{result.feedback.map(item => <p key={item.questionId}>{item.explanation}</p>)}<button onClick={() => { setAttempt(null); setResult(null) }}>Phiên mới</button></Panel>}
  </section>
}
