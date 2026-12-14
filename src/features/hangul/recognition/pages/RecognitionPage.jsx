import { useState } from 'react'
import { Panel } from '../../../../shared/ui/UI.jsx'
import ApiStatus from '../../../../shared/ui/ApiStatus.jsx'
import { useApiData } from '../../../../shared/hooks/useApiData.js'
import { getCatalogSession } from '../../../content-management/index.js'
import { accountRequest } from '../../../../shared/api/accountRequest.js'
import { demoConfig, demoGroups, demoQuestions } from '../recognitionDemo.js'
import './recognition.css'

export default function RecognitionPage({ apiEnabled }) {
  const config = useApiData(apiEnabled ? '/api/v1/writing/recognition/config' : null)
  const options = apiEnabled ? config.data : demoConfig
  const [mode, setMode] = useState('MEANING')
  const [group, setGroup] = useState('syllables')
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
    {!apiEnabled && !attempt && <div className="page-tools" role="group" aria-label="Nhóm từ">
      {Object.entries(demoGroups).map(([id, label]) => <button type="button" key={id} aria-pressed={group === id} className={group === id ? '' : 'secondary'} onClick={() => setGroup(id)}>{label}</button>)}
    </div>}
    {!attempt && options && <div className={apiEnabled ? undefined : 'recognition-demo-layout'}>
      {!apiEnabled && <Panel className="recognition-summary"><span>Phiên luyện mẫu · {count} câu</span><strong lang="ko">{demoQuestions(mode, 4, group).map(item => item.prompt).join(' · ')}</strong><span>{mode === 'MEANING' ? 'Nhìn chữ → chọn nghĩa' : 'Nghe → chọn chữ'}</span></Panel>}
      <div className="recognition-mode-grid">{options.modes.map(value => <button key={value} className={'recognition-mode' + (value === mode ? ' selected' : '')} aria-pressed={value === mode} onClick={() => setMode(value)}>{value === 'MEANING' ? 'Nhìn chữ → chọn nghĩa' : 'Nghe → chọn chữ'}</button>)}</div>
      <div className="recognition-controls"><fieldset><legend>Số câu</legend>{options.questionCounts.map(value => <button key={value} aria-pressed={count === value} className={count === value ? 'selected' : ''} onClick={() => setCount(value)}>{value}</button>)}</fieldset>
      <button disabled={pending} onClick={async () => {
        if (!apiEnabled) {
          setAttempt({ mode, questions: demoQuestions(mode, count, group) })
          setAnswers({}); setIndex(0); setResult(null); setNotice('')
          return
        }
        setPending(true); setNotice('')
        try { const session = await getCatalogSession(); const data = await accountRequest('/writing/recognition/sessions', session, 'POST', { mode, questionCount: count }); setAttempt({ ...data, session }); setAnswers({}); setIndex(0); setResult(null) }
        catch(error) { setNotice(error.status === 409 ? 'Chưa đủ câu hỏi được công bố cho lựa chọn này.' : 'Không mở được phiên luyện.') }
        finally { setPending(false) }
      }}>{pending ? 'Đang tải…' : 'Bắt đầu'}</button></div>
    </div>}
    {attempt && !result && question && <Panel className="recognition-session">
      <p>Câu {index + 1}/{attempt.questions.length}</p>
      <div className="recognition-question">{attempt.mode === 'LISTENING'
        ? question.audioUrl ? <audio controls src={question.audioUrl} /> : <button onClick={() => {
          if (!window.speechSynthesis || !window.SpeechSynthesisUtterance) { setNotice('Trình duyệt không hỗ trợ phát âm.'); return }
          const speak = () => {
            const voices = window.speechSynthesis.getVoices()
            const voice = voices.find(item => item.lang.toLowerCase().startsWith('ko'))
            const phrase = new SpeechSynthesisUtterance(question.prompt)
            phrase.lang = 'ko-KR'
            phrase.voice = voice ?? null
            phrase.rate = 0.8
            phrase.volume = 1
            phrase.onstart = () => setNotice('Đang phát âm tiếng Hàn…')
            phrase.onend = () => setNotice('')
            phrase.onerror = () => setNotice('Không phát được âm. Kiểm tra âm lượng và giọng đọc tiếng Hàn của trình duyệt.')
            window.speechSynthesis.cancel()
            window.speechSynthesis.resume()
            window.speechSynthesis.speak(phrase)
          }
          if (window.speechSynthesis.getVoices().length) speak()
          else {
            window.speechSynthesis.addEventListener('voiceschanged', speak, { once: true })
            window.setTimeout(speak, 800)
          }
        }}>Nghe âm tiếng Hàn</button>
        : <strong className={question.prompt.length > 3 ? 'is-text' : 'is-glyph'} lang="ko">{question.prompt}</strong>}</div>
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
