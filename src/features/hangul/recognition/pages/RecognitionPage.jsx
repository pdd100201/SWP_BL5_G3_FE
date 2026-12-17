import { useState } from 'react'
import { Panel } from '../../../../shared/ui/UI.jsx'
import ApiStatus from '../../../../shared/ui/ApiStatus.jsx'
import { useApiData } from '../../../../shared/hooks/useApiData.js'
import { getCatalogSession } from '../../../content-management/index.js'
import { accountRequest } from '../../../../shared/api/accountRequest.js'
import { demoConfig, demoGroups, demoQuestions } from '../recognitionDemo.js'
import { useLandingLanguage } from '../../../language-settings/index.js'
import './recognition.css'

export default function RecognitionPage({ apiEnabled }) {
  const [language] = useLandingLanguage()
  const en = language === 'en'
  const text = en ? {
    title: 'Recognition', quick: 'Quick practice', intro: 'Build language reflexes: look at Hangul and choose the meaning, or listen and choose the character.',
    chooseMode: 'Choose a practice mode', meaningTitle: 'Look → choose meaning', meaningDescription: 'See Hangul vocabulary and choose the matching meaning or sound.', meaningTags: ['Character recognition', 'Vocabulary recall'], listeningTitle: 'Listen → choose character', listeningDescription: 'Listen to Korean pronunciation and choose the matching Hangul character.', listeningTags: ['Listening practice', 'Sound reflex'],
    settings: 'PRACTICE SETTINGS', count: 'Number of questions', demoGroup: 'Practice set', groups: { syllables: 'One syllable', words: 'Multiple syllables' }, start: 'Start practice', loading: 'Loading…', estimate: 'Estimated time: about', minute: 'min', unavailable: 'Not enough published questions for this choice.', openFailed: 'Could not open the practice session.',
    question: 'Question', previous: 'Previous', next: 'Next', submit: 'Submit', listen: 'Listen to Korean audio', speechUnsupported: 'Your browser does not support speech.', speaking: 'Playing Korean pronunciation…', speechFailed: 'Could not play audio. Check your volume and Korean voice settings.', submitFailed: 'Could not submit the practice. You can try again.', result: 'Result', correct: 'correct', newSession: 'New session', excellent: 'Excellent! You completed the practice session', completed: 'Great work! You recognized the characters in this session.', details: 'PRACTICE DETAILS', allCorrect: 'All answers', right: 'Correct', wrong: 'Incorrect', home: 'Back to home', retryWrong: 'Retry incorrect', continuePractice: 'Continue practice',
  } : {
    title: 'Nhận diện', quick: 'Luyện tập nhanh', intro: 'Rèn luyện phản xạ ngôn ngữ: Nhìn mặt chữ chọn nghĩa hoặc nghe âm thanh chọn chữ Hangul.',
    chooseMode: 'Chọn chế độ luyện tập', meaningTitle: 'Nhìn chữ → chọn nghĩa', meaningDescription: 'Xem từ vựng, cụm từ Hangul và chọn nghĩa hoặc âm tương ứng.', meaningTags: ['Nhận diện mặt chữ', 'Ghi nhớ từ vựng'], listeningTitle: 'Nghe → chọn chữ', listeningDescription: 'Nghe phát âm tiếng Hàn và chọn đúng ký tự Hangul tương ứng.', listeningTags: ['Luyện tai nghe', 'Phản xạ âm thanh'],
    settings: 'CÀI ĐẶT PHIÊN LUYỆN TẬP', count: 'Chọn số lượng câu hỏi', demoGroup: 'Nhóm từ luyện mẫu', groups: { syllables: 'Một âm tiết', words: 'Nhiều âm tiết' }, start: 'Bắt đầu luyện tập', loading: 'Đang tải…', estimate: 'Thời gian dự kiến: khoảng', minute: 'phút', unavailable: 'Chưa đủ câu hỏi được công bố cho lựa chọn này.', openFailed: 'Không mở được phiên luyện.',
    question: 'Câu', previous: 'Câu trước', next: 'Câu tiếp', submit: 'Nộp bài', listen: 'Nghe âm tiếng Hàn', speechUnsupported: 'Trình duyệt không hỗ trợ phát âm.', speaking: 'Đang phát âm tiếng Hàn…', speechFailed: 'Không phát được âm. Kiểm tra âm lượng và giọng đọc tiếng Hàn của trình duyệt.', submitFailed: 'Không nộp được bài. Bạn có thể thử lại.', result: 'Kết quả', correct: 'câu đúng', newSession: 'Phiên mới', excellent: 'Xuất sắc! Bạn đã hoàn thành phiên học', completed: 'Tuyệt vời! Bạn đã hoàn thành phần nhận diện trong phiên này.', details: 'CHI TIẾT PHIÊN LUYỆN TẬP', allCorrect: 'Tất cả câu đúng', right: 'Đúng', wrong: 'Chưa đúng', home: 'Về trang chính', retryWrong: 'Luyện lại câu sai', continuePractice: 'Luyện tập tiếp',
  }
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
  const resultDetails = result?.feedback?.map(item => {
    const questionItem = attempt?.questions.find(value => value.id === item.questionId)
    const selectedChoiceId = answers[item.questionId]
    const correctChoiceId = item.correctChoiceId ?? questionItem?.correct
    const selectedChoice = questionItem?.choices.find(value => value.id === selectedChoiceId)
    const correctChoice = questionItem?.choices.find(value => value.id === correctChoiceId)
    return { ...item, question: questionItem, selectedChoice, correctChoice, isCorrect: selectedChoiceId === correctChoiceId }
  }) ?? []
  const incorrectQuestions = resultDetails.filter(item => !item.isCorrect).map(item => item.question).filter(Boolean)
  return <section className="recognition-page">
    <header className="recognition-intro"><div className="recognition-title-row"><h1>{text.title}</h1><span className="recognition-quick-badge">{text.quick}</span></div>
      <p className="lede">{text.intro}</p>
    </header>
    {apiEnabled && <ApiStatus error={config.error} retry={config.retry} loading={!config.data && !config.error} />}
    {notice && <p role="status">{notice}</p>}
    {!attempt && options && <div className="recognition-setup">
      <div className="recognition-mode-grid" role="group" aria-label={text.chooseMode}>{options.modes.map(value => <button type="button" key={value} className={'recognition-mode' + (value === mode ? ' selected' : '')} aria-pressed={value === mode} disabled={pending} onClick={() => setMode(value)}>
        <span className="recognition-mode-top"><ModeIcon listening={value === 'LISTENING'} /><span className="recognition-mode-check" aria-hidden="true">{value === mode ? '✓' : ''}</span></span>
        <strong className="recognition-mode-title">{value === 'MEANING' ? text.meaningTitle : text.listeningTitle}</strong>
        <span className="recognition-mode-description">{value === 'MEANING' ? text.meaningDescription : text.listeningDescription}</span>
        <span className="recognition-mode-tags"><span>{value === 'MEANING' ? text.meaningTags[0] : text.listeningTags[0]}</span><span>{value === 'MEANING' ? text.meaningTags[1] : text.listeningTags[1]}</span></span>
      </button>)}</div>
      <Panel className="recognition-settings">
        <div className="recognition-settings-fields"><p className="eyebrow">{text.settings}</p>
          <fieldset className="recognition-count-options"><legend>{text.count}</legend>{options.questionCounts.map(value => <button type="button" key={value} disabled={pending} aria-pressed={count === value} className={count === value ? 'selected' : ''} onClick={() => setCount(value)}>{value} {en ? 'questions' : 'câu'}</button>)}</fieldset>
          {!apiEnabled && <fieldset className="recognition-count-options recognition-demo-groups"><legend>{text.demoGroup}</legend>{Object.entries(demoGroups).map(([id]) => <button type="button" key={id} disabled={pending} aria-pressed={group === id} className={group === id ? 'selected' : ''} onClick={() => setGroup(id)}>{text.groups[id]}</button>)}</fieldset>}
        </div>
        <div className="recognition-start-area"><button type="button" className="recognition-start-button" disabled={pending} onClick={async () => {
        if (!apiEnabled) {
          setAttempt({ mode, questions: demoQuestions(mode, count, group) })
          setAnswers({}); setIndex(0); setResult(null); setNotice('')
          return
        }
        setPending(true); setNotice('')
        try {
          const session = await getCatalogSession()
          let data
          let actualCount = count
          try {
            data = await accountRequest('/writing/recognition/sessions', session, 'POST', { mode, questionCount: count })
          } catch (error) {
            if (error.status !== 409 || count === 5) throw error
            actualCount = 5
            data = await accountRequest('/writing/recognition/sessions', session, 'POST', { mode, questionCount: 5 })
          }
          setCount(actualCount)
          setAttempt({ ...data, session }); setAnswers({}); setIndex(0); setResult(null)
        }
        catch(error) { setNotice(error.status === 409 ? text.unavailable : text.openFailed) }
        finally { setPending(false) }
      }}><svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M8 4v16l13-8z" /></svg>{pending ? text.loading : text.start}</button>
          <small>{text.estimate} {Math.max(1, Math.ceil(count / 5))} {text.minute}</small>
        </div>
      </Panel>
    </div>}
    {attempt && !result && question && <Panel className="recognition-session">
      <p>{text.question} {index + 1}/{attempt.questions.length}</p>
      <div className="recognition-question">{attempt.mode === 'LISTENING'
        ? question.audioUrl ? <audio controls src={question.audioUrl} /> : <button onClick={() => {
          if (!window.speechSynthesis || !window.SpeechSynthesisUtterance) { setNotice(text.speechUnsupported); return }
          const speak = () => {
            const voices = window.speechSynthesis.getVoices()
            const voice = voices.find(item => item.lang.toLowerCase().startsWith('ko'))
            const phrase = new SpeechSynthesisUtterance(question.prompt)
            phrase.lang = 'ko-KR'
            phrase.voice = voice ?? null
            phrase.rate = 0.8
            phrase.volume = 1
            phrase.onstart = () => setNotice(text.speaking)
            phrase.onend = () => setNotice('')
            phrase.onerror = () => setNotice(text.speechFailed)
            window.speechSynthesis.cancel()
            window.speechSynthesis.resume()
            window.speechSynthesis.speak(phrase)
          }
          if (window.speechSynthesis.getVoices().length) speak()
          else {
            window.speechSynthesis.addEventListener('voiceschanged', speak, { once: true })
            window.setTimeout(speak, 800)
          }
        }}>{text.listen}</button>
        : <strong className={question.prompt.length > 3 ? 'is-text' : 'is-glyph'} lang="ko">{question.prompt}</strong>}</div>
      <div className="recognition-answers">{question.choices.map(choice => <button key={choice.id} aria-pressed={answers[question.id] === choice.id} onClick={() => setAnswers({ ...answers, [question.id]: choice.id })}>{choice.text}</button>)}</div>
      <div className="recognition-session-actions"><button disabled={index === 0 || pending} className="secondary" onClick={() => setIndex(index - 1)}>{text.previous}</button>
        {index < attempt.questions.length - 1 ? <button disabled={!answers[question.id]} onClick={() => setIndex(index + 1)}>{text.next}</button>
          : <button disabled={pending || Object.keys(answers).length !== attempt.questions.length} onClick={async () => {
            if (!apiEnabled) {
              setResult({
                correct: attempt.questions.filter(item => answers[item.id] === item.correct).length,
                total: attempt.questions.length,
                feedback: attempt.questions.map(item => ({ questionId: item.id, correctChoiceId: item.correct, explanation: item.explanation })),
              })
              return
            }
            setPending(true)
            try { setResult(await accountRequest('/writing/recognition/sessions/' + attempt.id + '/submission', attempt.session, 'PUT', { answers: Object.entries(answers).map(([questionId,choiceId]) => ({ questionId, choiceId })) })) }
            catch { setNotice(text.submitFailed) }
            finally { setPending(false) }
          }}>{text.submit}</button>}</div>
    </Panel>}
    {result && <Panel className="recognition-result">
      <div className="recognition-result-header">
        <div className="recognition-result-score"><strong>{Math.round((result.correct / Math.max(1, result.total)) * 100)}%</strong><span>{result.correct}/{result.total}<br />{en ? 'CORRECT' : 'CÂU ĐÚNG'}</span></div>
        <div className="recognition-result-message"><h2>{text.excellent}</h2><p>{text.completed}</p></div>
      </div>
      <div className="recognition-result-divider" />
      <div className="recognition-result-details"><div className="recognition-result-detail-heading"><strong>{text.details}</strong><span>{text.allCorrect} ({result.correct})</span></div>
        {resultDetails.map(item => <article className={'recognition-result-item ' + (item.isCorrect ? 'is-correct' : 'is-wrong')} key={item.questionId}>
          <div className="recognition-result-glyph" lang="ko">{item.question?.prompt ?? item.questionId}</div>
          <div className="recognition-result-item-copy"><strong>{item.question?.prompt ?? item.questionId}{item.correctChoice?.text ? ' · ' + item.correctChoice.text : ''}</strong><small>{item.explanation}</small></div>
          <span className="recognition-result-status">{item.isCorrect ? '✓ ' + text.right : '× ' + text.wrong}</span>
        </article>)}
      </div>
      <div className="recognition-result-actions"><a className="secondary" href="#/study">← {text.home}</a><button className="secondary" disabled={!incorrectQuestions.length} onClick={() => { setAttempt({ ...attempt, questions: incorrectQuestions }); setAnswers({}); setIndex(0); setResult(null) }}>{text.retryWrong}</button><button onClick={() => { setAttempt(null); setResult(null); setAnswers({}); setIndex(0) }}>{text.continuePractice} →</button></div>
    </Panel>}
  </section>
}

function ModeIcon({ listening }) {
  return <svg className="recognition-choice-icon" aria-hidden="true" width="44" height="44" viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    {listening ? <><path d="M8 26v-6a16 16 0 0 1 32 0v6M8 23H5v13h8V23zm32 0h3v13h-8V23zM20 26l7-5v17l-7-5h-4v-7zM31 25q5 5 0 10" /></> : <><path d="M29 40H9V5h22l7 7v13M30 5v9h8M15 27h10M15 32h7" /><text x="13" y="22" stroke="none" fill="currentColor" fontSize="14">한</text><circle cx="33" cy="33" r="8" /><path d="m39 39 6 6" /></>}
  </svg>
}
