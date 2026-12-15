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
  const syncedResult = useRef(null)
  const questions = attempt ? (attempt.questions ?? topikQuestions) : test.questions
  const remaining = timed && attempt ? Math.max(0, Math.ceil((attempt.deadline - now) / 1000)) : null

  useEffect(() => {
    if (!grade || !attempt?.result || !attempt.revision || syncedResult.current === attempt) return
    syncedResult.current = attempt
    // Earlier completed attempts only lived in local storage. Grade them again to record progress.
    grade(test.id, attempt.revision, attempt.answers).catch(() => {})
  }, [grade, test.id, attempt])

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
        setAttempt({ ...attempt, result: result.scores, correctAnswers: result.correctAnswers, xp: result.xp ?? 0 })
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

  return <Panel className="exercise topik-exercise">
    {storageError && <p role="status">Không lưu được lượt thi trong trình duyệt.</p>}
    {!attempt ? <>
      <h2>Bắt đầu làm bài</h2><p>{questions.length} câu · {timed ? test.duration + ' phút' : 'Không giới hạn thời gian'}</p><button onClick={() => { start(); onStart?.() }}>Bắt đầu</button>
    </> : attempt.result ? <TopikResult test={test} timed={timed} attempt={attempt} questions={questions} onRetry={start} /> : <>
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

function TopikResult({ test, timed, attempt, questions, onRetry }) {
  const scores = Object.values(attempt.result)
  const correct = scores.reduce((sum, score) => sum + score.correct, 0)
  const total = scores.reduce((sum, score) => sum + score.total, 0)
  const percent = total ? Math.round(correct / total * 100) : 0
  const points = timed ? Math.round(percent) : correct
  return <div className={'topik-result ' + (timed ? 'topik-result-exam' : 'topik-result-practice')}>
    <div className="topik-result-breadcrumb"><button type="button" className="secondary" onClick={() => { window.location.hash = '/learn/topik' }}>← Các bộ đề</button><strong>{test.title}</strong><span>{timed ? 'Kết quả thi thật' : 'Kết quả luyện tập'}</span></div>
    <div className="topik-result-heading"><h2>{test.title}</h2><span className="topik-result-mode">{timed ? 'Chế độ thi thật · Đã nộp bài' : 'Chế độ luyện tập · Không tính giờ'}</span></div>
    <div className="topik-result-actions"><span>{timed ? '⏱ Chế độ: Thi thật' : 'Chế độ: Luyện tập tự do (Không giới hạn giờ)'}</span><div><button type="button" className="secondary" onClick={onRetry}>{timed ? 'Thi lại đề' : 'Luyện tập lại'}</button><button type="button" onClick={() => { window.location.hash = '/learn/topik' }}>Đề tiếp theo →</button></div></div>
    <div className="topik-result-grid"><Panel className="topik-score-card"><h3>{timed ? 'Phiếu điểm thi thật TOPIK' : 'Tổng kết phiên luyện tập'}</h3><div className="topik-score-ring"><strong>{timed ? points : correct}/{timed ? 100 : total}</strong><span>{timed ? 'Đạt cấp ' + (percent >= 80 ? '2' : '1') + ' · TOPIK I' : percent + '% Hoàn thành'}</span></div><div className="topik-result-status">{timed ? (percent >= 80 ? 'Đạt chuẩn TOPIK I (Cấp 2)' : 'Cần ôn tập thêm') : (percent === 100 ? 'Hoàn thành luyện tập' : 'Cần xem lại đáp án')}</div><h3 className="topik-result-message">{percent === 100 ? 'Tuyệt vời! Bạn đã nắm vững bài tập này' : 'Hãy xem lại phần giải thích'}</h3><dl className="topik-score-facts">{Object.entries(attempt.result).map(([section, score]) => <div key={section}><dt>Phần {section}</dt><dd>{score.correct}/{score.total} câu đúng</dd></div>)}<div><dt>{timed ? 'Thời gian hoàn thành' : 'Thời gian tự học'}</dt><dd>{timed ? 'Đã nộp bài' : 'Tự do (Không bấm giờ)'}</dd></div>{timed && <div><dt>Tốc độ trung bình</dt><dd>— giây / câu</dd></div>}</dl><div className="topik-result-buttons"><button type="button" className="secondary" disabled>{timed ? 'Xem thống kê tiến độ' : 'Lưu ngữ pháp vào sổ tay'}</button><button type="button" onClick={onRetry}>↻ {timed ? 'Thi lại từ đầu' : 'Luyện tập lại đề này'}</button></div></Panel>
      <Panel className="topik-detail-card"><div className="topik-detail-heading"><h3>{timed ? 'Bảng đối chiếu đáp án & Lời giải chi tiết' : 'Chi tiết bài làm & Phân tích ngữ pháp'}</h3><span>Tất cả ({questions.length})</span></div>{questions.map((question, index) => { const selected = attempt.answers[index]; const answer = attempt.correctAnswers?.[index] ?? question.correct; const isCorrect = selected === answer; return <section className="topik-answer" key={index}><div className="topik-answer-title"><strong>Câu {index + 1} · {question.section} ({question.section === 'Nghe' ? '듣기' : '읽기'})</strong><span className={isCorrect ? 'correct' : 'wrong'}>{isCorrect ? '✓ Đúng' : '✕ Sai'}</span></div>{question.korean && <p className="topik-answer-korean" lang="ko">{question.korean}</p>}<div className={'topik-choice-result ' + (isCorrect ? 'correct' : 'wrong')}>● Bạn chọn: {question.options[selected] ?? 'Chưa trả lời'}{!isCorrect && <span> · Đáp án đúng: {question.options[answer]}</span>}</div>{!isCorrect && <div className="topik-explanation">💡 <strong>Giải thích:</strong> Đáp án được đối chiếu theo nội dung và cấu trúc của câu hỏi.</div>}</section>})}</Panel></div>
  </div>
}

function TopikTimeout({ expired, onSubmit }) {
  useEffect(() => {
    if (expired) onSubmit()
  }, [expired, onSubmit])
  return null
}
