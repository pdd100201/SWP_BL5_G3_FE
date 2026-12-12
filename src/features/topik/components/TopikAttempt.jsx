import { useEffect, useRef, useState } from 'react'
import { Panel } from '../../../shared/ui/UI.jsx'
import Listen from '../../../shared/ui/Listen.jsx'
import { useDemoSession } from '../../../shared/hooks/useDemoSession.js'
import { topikQuestions } from '../topikQuestions.js'
import { finishTopik } from '../topikState.js'

export function Topik({ onStart, onComplete, test, timed, grade }) {
  const storageKey = grade ? 'topik-api:' + test.id + ':' + timed
    : test.id === 'demo' && timed ? 'topik-attempt' : 'topik-attempt:' + test.id + ':' + timed
  const [attempt, setAttempt, storageError] = useDemoSession(storageKey, null)
  const [now, setNow] = useState(Date.now)
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState('')
  const finished = useRef(false)
  const questions = attempt ? (attempt.questions ?? topikQuestions) : test.questions
  const remaining = timed && attempt ? Math.max(0, Math.ceil((attempt.deadline - now) / 1000)) : null

  useEffect(() => {
    if (!timed || !attempt || attempt.result) return
    const timer = setInterval(() => setNow(Date.now()), 250)
    return () => clearInterval(timer)
  }, [attempt, timed])

  async function submit() {
    if (!attempt || attempt.result || finished.current) return
    finished.current = true
    setSubmitting(true)
    setSubmitError('')
    try {
      if (grade) {
        const result = await grade(test.id, attempt.revision, attempt.answers)
        setAttempt({ ...attempt, result: result.scores, correctAnswers: result.correctAnswers })
      } else setAttempt(finishTopik(attempt, questions))
      onComplete()
    } catch (error) {
      finished.current = false
      setSubmitError(error.status === 409 || error.status === 404
        ? 'Bộ đề đã thay đổi. Hãy bắt đầu lượt mới để làm bản hiện tại.'
        : 'Chưa chấm được bài. Hãy thử nộp lại.')
    } finally {
      setSubmitting(false)
    }
  }

  function start() {
    const started = Date.now()
    finished.current = false
    setNow(started)
    setSubmitError('')
    setAttempt({ deadline: timed ? started + test.duration * 60000 : null, answers: {}, questions: test.questions, revision: test.revision })
  }

  return <Panel className="exercise">
    {storageError && <p role="status">Không lưu được lượt thi trong trình duyệt.</p>}
    {!attempt ? <>
      <h2>Bắt đầu làm bài</h2><p>{questions.length} câu · {timed ? test.duration + ' phút' : 'Không giới hạn thời gian'}</p><button onClick={() => { start(); onStart?.() }}>Bắt đầu</button>
    </> : attempt.result ? <>
      <h2>Kết quả lượt thi mẫu</h2>
      {Object.entries(attempt.result).map(([section, score]) => <p key={section}>{section} · {score.correct}/{score.total} câu đúng</p>)}
      <ol>{questions.map((question, index) => <li key={index}>
        {question.section} · Bạn chọn {question.options[attempt.answers[index]] ?? 'chưa trả lời'}. Đáp án: {question.options[attempt.correctAnswers?.[index] ?? question.correct]}.
      </li>)}</ol>
      <button className="secondary" onClick={start}>Làm lại</button>
    </> : <>
      <h2>Bài thi đang làm</h2>
      {timed && <p>Thời gian còn lại <strong>{remaining} giây</strong></p>}
      <TopikTimeout expired={remaining === 0 && !submitError} onSubmit={submit} />
      {questions.map((question, index) => <fieldset className="options" key={index} disabled={remaining === 0 || submitting}>
        <legend>Câu {index + 1} · {question.prompt}</legend>
        {question.audio && <Listen phrase={question.audio} />}
        {question.korean && <p lang="ko">{question.korean}</p>}
        {question.options.map((option, choice) => <label key={option}>
          <input type="radio" name={'topik-' + index} checked={attempt.answers[index] === choice} onChange={() => {
            if (!timed || Date.now() < attempt.deadline) setAttempt({ ...attempt, answers: { ...attempt.answers, [index]: choice } })
          }} />{option}
        </label>)}
      </fieldset>)}
      {submitError && <p role="alert">{submitError}</p>}
      <button disabled={submitting} onClick={submit}>{submitting ? 'Đang chấm…' : 'Nộp bài'}</button>
      {submitError && <button type="button" className="secondary" disabled={submitting} onClick={start}>Bắt đầu lượt mới</button>}
    </>}
  </Panel>
}

function TopikTimeout({ expired, onSubmit }) {
  useEffect(() => {
    if (expired) onSubmit()
  }, [expired, onSubmit])
  return null
}
