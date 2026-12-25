import { useCallback, useEffect, useRef, useState } from 'react'
import Listen from '../../../../shared/ui/Listen.jsx'
import { useStrokeReplay } from '../useStrokeReplay.js'
import StrokeCanvas from './StrokeCanvas.jsx'
import StrokeCompletion from './StrokeCompletion.jsx'
import StrokeDetails from './StrokeDetails.jsx'
import StrokePreview from './StrokePreview.jsx'

const challengeSeconds = 20
const instructions = {
  guided: 'Tô chậm theo chữ mẫu mờ trên bảng.',
  memory: 'Quan sát chữ mẫu. Khi sẵn sàng, ẩn mẫu và viết theo trí nhớ.',
  challenge: 'Viết đủ các nét theo thứ tự trong 20 giây.',
  pronunciation: 'Nghe âm mẫu, lặp lại thành tiếng rồi luyện với từ ví dụ.',
  dictation: 'Nghe âm rồi viết chữ tương ứng. Mẫu sẽ hiện sau khi viết đủ nét.',
}

/**
 * Điều phối phiên luyện một chữ: nhận mẫu và chế độ, giữ step/errors/streak, timer và kết quả lưu XP.
 * Truyền recordStroke xuống StrokeCanvas; khi đủ nét thì gọi onConfirm do trang cha cung cấp.
 */
export default function WritingSession({ letter, template, mode, settings, onPracticed, onConfirm, confirmed, onNext, catalog, onStrokeResult }) {
  const pad = useRef(null)
  const completionStarted = useRef(false)
  const [step, setStep] = useState(0)
  const [errors, setErrors] = useState(0)
  const [streak, setStreak] = useState(0)
  const [note, setNote] = useState('')
  const [started, setStarted] = useState(false)
  const [deadline, setDeadline] = useState(0)
  const [remaining, setRemaining] = useState(challengeSeconds)
  const [canvasVersion, setCanvasVersion] = useState(0)
  const [rewardXp, setRewardXp] = useState(null)
  const [rewardError, setRewardError] = useState('')
  const [attemptId] = useState(() => globalThis.crypto?.randomUUID?.() || `${Date.now()}-${Math.random().toString(36).slice(2)}`)
  const total = template.strokes.length
  const replay = useStrokeReplay(total)
  const replaying = replay.step !== null
  const done = total > 0 && step === total
  const timedOut = mode === 'challenge' && started && !remaining && !done
  const locked = done || timedOut || (mode !== 'guided' && !started)
  const preview = (mode === 'memory' || mode === 'challenge') && !started
  const reveal = mode === 'guided' || mode === 'pronunciation' || preview || done || timedOut
  const sound = letter.sound || letter.text

  /** Cập nhật giây còn lại từ deadline thật; dừng interval khi xong chữ, hết giờ hoặc rời phiên. */
  useEffect(() => {
    if (!deadline || done || timedOut) return
    const timer = window.setInterval(() => setRemaining(Math.max(0, Math.ceil((deadline - Date.now()) / 1000))), 150)
    return () => window.clearInterval(timer)
  }, [deadline, done, timedOut])

  /** Reset bảng, lỗi/combo và timer để luyện lại; hiện không tạo lại attemptId hay reset completionStarted. */
  function restart() {
    replay.stop()
    setStep(0)
    setErrors(0)
    setStreak(0)
    setNote('')
    setStarted(false)
    setDeadline(0)
    setRemaining(challengeSeconds)
    setCanvasVersion(version => version + 1)
  }

  /** Mở bảng cho chế độ cần bắt đầu; riêng challenge đặt deadline 20 giây, các chế độ khác không đặt timer. */
  function start() {
    replay.stop()
    if (mode === 'challenge') setDeadline(Date.now() + challengeSeconds * 1000)
    setStarted(true)
  }

  /**
   * Gọi onConfirm với thống kê để trang cha lưu server; correctStrokes hiện là max(0, total-errors).
   * Nhận XP để hiển thị; trả false và lưu rewardError nếu callback thất bại để không tự chuyển chữ.
   */
  const confirmWriting = useCallback(async () => {
    if (!onConfirm) return true
    setRewardError('')
    try {
      const result = await onConfirm({ attemptId, letter: letter.text || letter.id, totalStrokes: total, correctStrokes: Math.max(0, total - errors), errors })
      if (result && Number.isFinite(result.xp)) setRewardXp(result.xp)
      return true
    } catch (error) {
      setRewardError(error?.message || 'Không thể lưu XP. Hãy kiểm tra kết nối rồi thử lại.')
      return false
    }
  }, [attemptId, errors, letter.id, letter.text, onConfirm, total])

  /** Khi đủ nét, khởi chạy lưu một lần trong instance hiện tại; lưu thành công mới hẹn chữ tiếp sau 1 giây. */
  useEffect(() => {
    if (!done || completionStarted.current) return
    completionStarted.current = true
    let timer
    confirmWriting().then(saved => {
      if (saved && onNext) timer = window.setTimeout(onNext, 1000)
    })
    return () => window.clearTimeout(timer)
  }, [confirmWriting, done, onNext])

  /**
   * Nhận kết quả chấm nét từ canvas: sai tăng errors, reset streak và giữ step; đúng tăng step và streak.
   * Nét đúng đầu tiên gọi onPracticed cho mục tiêu ngày; bảng khóa/replay/hết giờ thì không ghi nhận nét.
   */
  function recordStroke(aligns) {
    if (locked || replaying || (deadline && Date.now() >= deadline)) return false
    if (!aligns) {
      setErrors(count => count + 1)
      setStreak(0)
      onStrokeResult?.(false)
      setNote(mode === 'dictation' ? 'Nét chưa khớp. Nghe lại âm và thử tiếp.' : `Nét ${step + 1} chưa khớp. Hãy thử lại nét này.`)
      return false
    }
    const next = step + 1
    if (step === 0) onPracticed?.(letter.text || letter.id)
    setStep(next)
    setStreak(count => count + 1)
    onStrokeResult?.(true)
    setNote(next === total ? 'Bạn đã viết đủ nét.' : `Đã xong nét ${next}. Tiếp tục nét ${next + 1}.`)
    return true
  }

  return <div className="hangul-practice-grid">
    <aside className="panel hangul-reference">
      <h2>{reveal ? 'Chữ đang luyện' : mode === 'dictation' ? 'Âm cần viết' : 'Mẫu đã ẩn'}</h2>
      {reveal && <>
        <div className="hangul-large" lang="ko">{letter.text || '—'}</div>
        {letter.word && <p><strong lang="ko">{letter.word}</strong>{letter.meaning && <> · {letter.meaning}</>}</p>}
        {settings.hints && letter.note && <p>{letter.note}</p>}
      </>}
      {sound && (reveal || mode === 'dictation') && <Listen phrase={sound} label={mode === 'dictation' ? (started ? 'Nghe lại âm' : 'Nghe âm để bắt đầu') : 'Nghe phát âm'}
        onStart={mode === 'dictation' ? start : undefined} />}
      {!sound && mode === 'dictation' && <p>Chữ này chưa có âm mẫu.</p>}
      {catalog}
    </aside>

    <section ref={pad} className="panel hangul-pad" aria-label="Bài luyện" tabIndex={-1}>
      <p className="hangul-instruction">{instructions[mode]}</p>
      {mode === 'pronunciation' ? <>
        <div className="stroke-detail-preview"><StrokePreview template={template} /></div>
        <div className="hangul-actions">
          {sound && <Listen phrase={sound} rate={.75} label="Nghe chậm" />}
          {letter.word && <Listen phrase={letter.word} label="Nghe từ ví dụ" />}
        </div>
      </> : total > 0 ? <>
        {mode === 'challenge' && <p className="hangul-time"><strong role="timer" aria-label="Thời gian còn lại">{remaining} giây</strong></p>}
        <StrokeCanvas key={canvasVersion} template={template} settings={settings} step={step}
          showGuide={mode === 'guided' || preview || done || timedOut}
          replayStep={replay.step} disabled={locked || replaying} onStroke={recordStroke} />
        <p className="hangul-feedback" role="status">{replaying ? 'Đang xem thứ tự nét mẫu…' : timedOut ? 'Hết giờ. Luyện lại để thử lần nữa.' : note}</p>
        <div className="hangul-actions">
          {reveal && <button type="button" className="secondary" onClick={replaying ? replay.stop : replay.start}>
            {replaying ? 'Dừng xem nét' : 'Xem nét'}
          </button>}
          {preview && <button type="button" onClick={start}>{mode === 'memory' ? 'Ẩn mẫu và viết' : 'Bắt đầu thử thách'}</button>}
          {!preview && (step > 0 || errors > 0 || started) && <button type="button" className="secondary" onClick={restart}>Luyện lại</button>}
        </div>
      </> : <p>Chữ này chưa có mẫu nét để luyện.</p>}
    </section>

    <aside className="hangul-help">
      <section className="panel hangul-coach" aria-label="Hướng dẫn luyện nét"><span aria-hidden="true">🐼</span><p>{done ? 'Bạn đã hoàn thành chữ này!' : errors ? 'Chậm lại một chút và thử nét hiện tại.' : 'Cứ chậm rãi tô theo nét mờ.'}</p></section>
      {mode !== 'pronunciation' && <section className="panel hangul-progress" aria-labelledby="stroke-progress-title">
        <div className="hangul-pad-heading"><h2 id="stroke-progress-title">Tiến độ nét</h2><strong>{mode === 'dictation' && !done ? step : `${step}/${total}`}</strong></div>
        {(mode !== 'dictation' || done) && total > 0 && <>
          <progress value={step} max={total} aria-label="Số nét hoàn thành" />
          <ol className="stroke-indicators" aria-label="Trạng thái từng nét">
            {template.strokes.map(({ strokeNo }, index) => <li key={strokeNo}
              data-state={index < step ? 'done' : index === step ? 'current' : 'waiting'}
              aria-current={index === step ? 'step' : undefined}
              aria-label={`Nét ${index + 1}: ${index < step ? 'đã xong' : index === step ? 'đang luyện' : 'chưa luyện'}`}>
              {index < step ? '✓' : index + 1}
            </li>)}
          </ol>
        </>}
        <dl className="stroke-facts"><div><dt>Lỗi</dt><dd>{errors}</dd></div><div><dt>Nét đúng liên tiếp</dt><dd>{streak}</dd></div></dl>
      </section>}
      {reveal && <div className="panel hangul-tip">
        <h2>Mẹo viết</h2>
        <p>{letter.note || 'Xem thứ tự và hình dạng của từng nét trước khi viết.'}</p>
        <StrokeDetails letter={letter} template={template} />
      </div>}
    </aside>
    {done && <StrokeCompletion letter={letter} strokes={total} errors={errors} confirmed={confirmed} rewardXp={rewardXp} rewardError={rewardError} reducedMotion={settings.reducedMotion}
      onConfirm={undefined}
      onReturn={() => pad.current?.focus()} onRestart={restart} onNext={onNext} />}
  </div>
}
