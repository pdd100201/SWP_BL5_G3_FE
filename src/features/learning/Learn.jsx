import { useEffect, useRef, useState } from 'react'
import { LinkButton, Page, Panel } from '../../shared/components/UI.jsx'
import { useDemoSession } from '../../shared/services/session.js'
import { shadowingLines, topikQuestions } from './modules.js'
import { finishTopik } from './learningState.js'

function Listen({ phrase }) {
  const [notice, setNotice] = useState('')
  function speak() {
    if (!window.speechSynthesis || !window.SpeechSynthesisUtterance) {
      setNotice('Thiết bị này chưa hỗ trợ đọc mẫu.')
      return
    }
    const voice = speechSynthesis.getVoices().find(item => item.lang.startsWith('ko'))
    if (!voice) {
      setNotice('Chưa tìm thấy giọng tiếng Hàn trên thiết bị.')
      return
    }
    speechSynthesis.cancel()
    const utterance = new SpeechSynthesisUtterance(phrase)
    utterance.voice = voice
    utterance.lang = 'ko-KR'
    utterance.onerror = event => {
      if (event.error !== 'interrupted' && event.error !== 'canceled') setNotice('Không thể phát âm thanh. Hãy thử lại.')
    }
    setNotice('')
    speechSynthesis.speak(utterance)
  }
  return <div><button className="secondary" onClick={speak}>Nghe mẫu</button>{notice && <p role="status">{notice}</p>}</div>
}

function Hangul({ onComplete }) {
  const pad = useRef(null)
  const drawing = useRef(false)
  const [marked, setMarked] = useState(false)

  function point(event) {
    const rect = pad.current.getBoundingClientRect()
    return [(event.clientX - rect.left) * pad.current.width / rect.width,
      (event.clientY - rect.top) * pad.current.height / rect.height]
  }

  function start(event) {
    if (!event.isPrimary || event.button !== 0) return
    const ctx = pad.current.getContext('2d')
    const [x, y] = point(event)
    event.currentTarget.setPointerCapture(event.pointerId)
    drawing.current = true
    ctx.beginPath()
    ctx.moveTo(x, y)
    ctx.strokeStyle = '#315D49'
    ctx.lineWidth = 8
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
  }

  function move(event) {
    if (!drawing.current || !event.isPrimary) return
    const ctx = pad.current.getContext('2d')
    ctx.lineTo(...point(event))
    ctx.stroke()
    setMarked(true)
  }

  function clear() {
    pad.current.getContext('2d').clearRect(0, 0, 320, 320)
    setMarked(false)
  }

  return <div className="practice-grid">
    <Panel className="writing-panel">
      <h2>Luyện viết <span lang="ko">ㅏ</span></h2>
      <canvas ref={pad} width={320} height={320} aria-label="Ô tập viết nguyên âm ㅏ" onPointerDown={start} onPointerMove={move} onLostPointerCapture={() => { drawing.current = false }} />
      <button className="secondary" onClick={clear} disabled={!marked}>Viết lại</button>
    </Panel>
    <Panel>
      <p className="eyebrow">NGUYÊN ÂM</p>
      <p className="korean-sample" lang="ko">ㅏ</p>
      <p>Kẻ nét dọc từ trên xuống. Sau đó kẻ một nét ngắn sang phải ở giữa.</p>
      <Listen phrase="아" />
      <p>Từ mẫu <strong lang="ko">아기</strong> · em bé.</p>
      <p>Viết vào ô hoặc tập trên giấy, sau đó tự xác nhận.</p>
      <button onClick={onComplete}>Xác nhận đã luyện</button>
    </Panel>
  </div>
}

function Reading({ onComplete }) {
  const [answer, setAnswer] = useState('')
  const [checked, setChecked] = useState(false)
  return <div className="practice-grid">
    <Panel>
      <h2>Đọc đoạn văn</h2>
      <p className="korean-text" lang="ko">저는 오늘 도서관에 가요. 도서관에서 한국어 책을 읽어요.</p>
      <details><summary>Xem bản dịch</summary><p>Hôm nay tôi đến thư viện. Tôi đọc sách tiếng Hàn ở thư viện.</p></details>
      <h3>Mẫu câu <span lang="ko">장소 + 에서</span></h3>
      <p>Dùng <span lang="ko">에서</span> sau địa điểm xảy ra hành động.</p>
    </Panel>
    <Panel>
      <form onSubmit={event => {
        event.preventDefault()
        if (!answer) return
        setChecked(true)
        onComplete()
      }}>
        <fieldset className="options">
          <legend>Người viết đọc sách ở đâu?</legend>
          {[['home', 'Ở nhà'], ['library', 'Ở thư viện'], ['park', 'Ở công viên']].map(([value, label]) =>
            <label key={value}><input type="radio" name="reading-answer" checked={value === answer} onChange={() => { setAnswer(value); setChecked(false) }} />{label}</label>)}
        </fieldset>
        <button disabled={!answer}>Kiểm tra đáp án</button>
        {checked && <p role="status">{answer === 'library' ? 'Đúng. Bạn đã hoàn thành bài.' : 'Chưa đúng. Bạn đã hoàn thành bài và có thể đọc lại câu thứ hai để thử lại.'}</p>}
      </form>
    </Panel>
  </div>
}

function Topik({ onComplete }) {
  const [attempt, setAttempt, storageError] = useDemoSession('topik-attempt', null)
  const [now, setNow] = useState(Date.now)
  const finished = useRef(false)
  const remaining = attempt ? Math.max(0, Math.ceil((attempt.deadline - now) / 1000)) : 60

  useEffect(() => {
    if (!attempt || attempt.result) return
    const timer = setInterval(() => setNow(Date.now()), 250)
    return () => clearInterval(timer)
  }, [attempt])

  function submit() {
    if (!attempt || attempt.result || finished.current) return
    finished.current = true
    setAttempt(finishTopik(attempt, topikQuestions))
    onComplete()
  }

  function start() {
    const started = Date.now()
    finished.current = false
    setNow(started)
    setAttempt({ deadline: started + 60000, answers: {} })
  }

  return <Panel className="exercise">
    {storageError && <p role="status">Không lưu được lượt thi trong trình duyệt.</p>}
    {!attempt ? <>
      <h2>Bắt đầu lượt thi mẫu</h2><p>2 câu · 60 giây · Nghe và đọc.</p><button onClick={start}>Bắt đầu</button>
    </> : attempt.result ? <>
      <h2>Kết quả lượt thi mẫu</h2>
      {Object.entries(attempt.result).map(([section, score]) => <p key={section}>{section} · {score.correct}/{score.total} câu đúng</p>)}
      <ol>{topikQuestions.map((question, index) => <li key={question.prompt}>
        {question.section} · Bạn chọn {question.options[attempt.answers[index]] ?? 'chưa trả lời'}. Đáp án: {question.options[question.correct]}.
      </li>)}</ol>
      <button className="secondary" onClick={start}>Làm lại</button>
    </> : <>
      <h2>Bài thi đang làm</h2>
      <p>Thời gian còn lại <strong>{remaining} giây</strong></p>
      <TopikTimeout expired={remaining === 0} onSubmit={submit} />
      {topikQuestions.map((question, index) => <fieldset className="options" key={question.prompt} disabled={remaining === 0}>
        <legend>Câu {index + 1} · {question.prompt}</legend>
        {question.audio && <Listen phrase={question.audio} />}
        {question.korean && <p lang="ko">{question.korean}</p>}
        {question.options.map((option, choice) => <label key={option}>
          <input type="radio" name={'topik-' + index} checked={attempt.answers[index] === choice} onChange={() => {
            if (Date.now() < attempt.deadline) setAttempt({ ...attempt, answers: { ...attempt.answers, [index]: choice } })
          }} />{option}
        </label>)}
      </fieldset>)}
      <button onClick={submit}>Nộp bài</button>
    </>}
  </Panel>
}

function TopikTimeout({ expired, onSubmit }) {
  useEffect(() => {
    if (expired) onSubmit()
  }, [expired, onSubmit])
  return null
}

function Shadowing({ onSave, saved }) {
  const [index, setIndex] = useState(saved?.complete ? 0 : (saved?.step ?? 0))
  const [phrase, meaning] = shadowingLines[index]
  function advance() {
    const next = index + 1
    const complete = next === shadowingLines.length
    onSave({ complete, step: complete ? 0 : next })
    if (!complete) setIndex(next)
  }

  return <div className="practice-grid">
    <Panel className="subtitle-panel">
      <p>Câu {index + 1}/{shadowingLines.length}</p>
      <p className="korean-text" lang="ko">{phrase}</p>
      <p>{meaning}</p>
    </Panel>
    <Panel>
      <h2>Nghe và nhắc lại</h2>
      <p>Nghe câu mẫu, nhìn phụ đề và nhắc lại thành tiếng.</p>
      <Listen key={phrase} phrase={phrase} />
      <p>Màn mẫu dùng phụ đề và giọng đọc của thiết bị.</p>
      <button onClick={advance}>{index === shadowingLines.length - 1 ? 'Hoàn thành bài' : 'Đã nhắc lại, sang câu tiếp'}</button>
    </Panel>
  </div>
}

export default function Learn({ module, lesson, saved, onSave }) {
  const complete = () => onSave({ complete: true })
  return <Page category={module.category} title={lesson ? module.title : module.name} description={module.description}>
    {!lesson ? <Panel className="exercise">
      <span className={'module-icon ' + module.color} aria-hidden="true">{module.mark}</span>
      <h2>{module.title}</h2><p>{saved?.complete ? 'Đã hoàn thành' : saved?.step ? 'Đang học' : 'Bài luyện mẫu cho người mới bắt đầu.'}</p>
      <LinkButton to={'/learn/' + module.id + '/practice'}>{saved?.complete ? 'Xem lại bài' : 'Mở bài luyện'}</LinkButton>
      {module.id === 'hangul' && <p><a href="/hangul">Mở danh mục Hangul từ máy chủ</a></p>}
    </Panel> : <>
      <div className="page-tools">
        <LinkButton to={'/learn/' + module.id} secondary>← Về thư viện</LinkButton>
        {saved?.complete && <span className="badge success" role="status">Đã hoàn thành</span>}
      </div>
      {module.id === 'hangul' && <Hangul onComplete={complete} />}
      {module.id === 'reading' && <Reading onComplete={complete} />}
      {module.id === 'topik' && <Topik onComplete={complete} />}
      {module.id === 'shadowing' && <Shadowing saved={saved} onSave={onSave} />}
    </>}
  </Page>
}
