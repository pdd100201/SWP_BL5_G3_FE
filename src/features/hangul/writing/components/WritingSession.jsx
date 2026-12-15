import { useEffect, useRef, useState } from 'react'
import Listen from '../../../../shared/ui/Listen.jsx'
import { useStrokeReplay } from '../useStrokeReplay.js'
import StrokeCanvas from './StrokeCanvas.jsx'
import StrokeCompletion from './StrokeCompletion.jsx'
import StrokeDetails from './StrokeDetails.jsx'
import StrokePreview from './StrokePreview.jsx'
import { useLandingLanguage, useText } from '../../../language-settings/index.js'

const challengeSeconds = 20
const instructions = {
  guided: 'Tô chậm theo chữ mẫu mờ trên bảng.',
  memory: 'Quan sát chữ mẫu. Khi sẵn sàng, ẩn mẫu và viết theo trí nhớ.',
  challenge: 'Viết đủ các nét theo thứ tự trong 20 giây.',
  pronunciation: 'Nghe âm mẫu, lặp lại thành tiếng rồi luyện với từ ví dụ.',
  dictation: 'Nghe âm rồi viết chữ tương ứng. Mẫu sẽ hiện sau khi viết đủ nét.',
}

export default function WritingSession({ letter, template, mode, settings, onPracticed, onConfirm, confirmed, onNext, catalog }) {
  const [language] = useLandingLanguage(); const t = useText(language)
  const pad = useRef(null)
  const [step, setStep] = useState(0)
  const [errors, setErrors] = useState(0)
  const [streak, setStreak] = useState(0)
  const [note, setNote] = useState('')
  const [started, setStarted] = useState(false)
  const [deadline, setDeadline] = useState(0)
  const [remaining, setRemaining] = useState(challengeSeconds)
  const [canvasVersion, setCanvasVersion] = useState(0)
  const total = template.strokes.length
  const replay = useStrokeReplay(total)
  const replaying = replay.step !== null
  const done = total > 0 && step === total
  const timedOut = mode === 'challenge' && started && !remaining && !done
  const locked = done || timedOut || (mode !== 'guided' && !started)
  const preview = (mode === 'memory' || mode === 'challenge') && !started
  const reveal = mode === 'guided' || mode === 'pronunciation' || preview || done || timedOut
  const sound = letter.sound || letter.text

  useEffect(() => {
    if (!deadline || done || timedOut) return
    const timer = window.setInterval(() => setRemaining(Math.max(0, Math.ceil((deadline - Date.now()) / 1000))), 150)
    return () => window.clearInterval(timer)
  }, [deadline, done, timedOut])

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

  function start() {
    replay.stop()
    if (mode === 'challenge') setDeadline(Date.now() + challengeSeconds * 1000)
    setStarted(true)
  }

  function recordStroke(aligns) {
    if (locked || replaying || (deadline && Date.now() >= deadline)) return false
    if (!aligns) {
      setErrors(count => count + 1)
      setStreak(0)
      setNote(mode === 'dictation' ? 'Nét chưa khớp. Nghe lại âm và thử tiếp.' : `Nét ${step + 1} chưa khớp. Hãy thử lại nét này.`)
      return false
    }
    const next = step + 1
    if (step === 0) onPracticed?.(letter.text || letter.id)
    setStep(next)
    setStreak(count => count + 1)
    setNote(next === total ? 'Bạn đã viết đủ nét.' : `Đã xong nét ${next}. Tiếp tục nét ${next + 1}.`)
    return true
  }

  return <div className="hangul-practice-grid">
    <aside className="panel hangul-reference">
      <h2>{reveal ? t('Chữ đang luyện') : mode === 'dictation' ? t('Âm cần viết') : t('Mẫu đã ẩn')}</h2>
      {reveal && <>
        <div className="hangul-large" lang="ko">{letter.text || '—'}</div>
        {letter.word && <p><strong lang="ko">{letter.word}</strong>{letter.meaning && <> · {letter.meaning}</>}</p>}
        {settings.hints && letter.note && <p>{letter.note}</p>}
      </>}
      {sound && (reveal || mode === 'dictation') && <Listen phrase={sound} label={mode === 'dictation' ? (started ? t('Nghe lại âm') : t('Nghe âm để bắt đầu')) : t('Nghe phát âm')}
        onStart={mode === 'dictation' ? start : undefined} />}
      {!sound && mode === 'dictation' && <p>{t('Chữ này chưa có âm mẫu.')}</p>}
      {catalog}
    </aside>

    <section ref={pad} className="panel hangul-pad" aria-label={t('Bài luyện')} tabIndex={-1}>
      <p className="hangul-instruction">{t(instructions[mode])}</p>
      {mode === 'pronunciation' ? <>
        <div className="stroke-detail-preview"><StrokePreview template={template} /></div>
        <div className="hangul-actions">
          {sound && <Listen phrase={sound} rate={.75} label={t('Nghe chậm')} />}
          {letter.word && <Listen phrase={letter.word} label={t('Nghe từ ví dụ')} />}
        </div>
      </> : total > 0 ? <>
        {mode === 'challenge' && <p className="hangul-time"><strong role="timer" aria-label="Thời gian còn lại">{remaining} giây</strong></p>}
        <StrokeCanvas key={canvasVersion} template={template} settings={settings} step={step}
          showGuide={mode === 'guided' || preview || done || timedOut}
          replayStep={replay.step} disabled={locked || replaying} onStroke={recordStroke} />
        <p className="hangul-feedback" role="status">{replaying ? t('Đang xem thứ tự nét mẫu…') : timedOut ? t('Hết giờ. Luyện lại để thử lần nữa.') : t(note)}</p>
        <div className="hangul-actions">
          {reveal && <button type="button" className="secondary" onClick={replaying ? replay.stop : replay.start}>
            {replaying ? t('Dừng xem nét') : t('Xem nét')}
          </button>}
          {preview && <button type="button" onClick={start}>{mode === 'memory' ? t('Ẩn mẫu và viết') : t('Bắt đầu thử thách')}</button>}
          {!preview && (step > 0 || errors > 0 || started) && <button type="button" className="secondary" onClick={restart}>{t('Luyện lại')}</button>}
          {onConfirm && (done || confirmed) && <button type="button" onClick={onConfirm} disabled={confirmed}>{confirmed ? t('Đã xác nhận') : t('Xác nhận đã luyện')}</button>}
        </div>
      </> : <p>Chữ này chưa có mẫu nét để luyện.</p>}
    </section>

    <aside className="hangul-help">
      <section className="panel hangul-coach" aria-label={t('Hướng dẫn luyện nét')}><span aria-hidden="true">🐼</span><p>{done ? t('Bạn đã hoàn thành chữ này!') : errors ? t('Chậm lại một chút và thử nét hiện tại.') : t('Cứ chậm rãi tô theo nét mờ.')}</p></section>
      {mode !== 'pronunciation' && <section className="panel hangul-progress" aria-labelledby="stroke-progress-title">
        <div className="hangul-pad-heading"><h2 id="stroke-progress-title">{t('Tiến độ nét')}</h2><strong>{mode === 'dictation' && !done ? step : `${step}/${total}`}</strong></div>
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
        <dl className="stroke-facts"><div><dt>{t('Lỗi')}</dt><dd>{errors}</dd></div><div><dt>{t('Nét đúng liên tiếp')}</dt><dd>{streak}</dd></div></dl>
      </section>}
      {reveal && <div className="panel hangul-tip">
        <h2>{t('Mẹo viết')}</h2>
        <p>{letter.note || t('Xem thứ tự và hình dạng của từng nét trước khi viết.')}</p>
        <StrokeDetails letter={letter} template={template} />
      </div>}
    </aside>
    {done && <StrokeCompletion letter={letter} strokes={total} errors={errors} confirmed={confirmed} reducedMotion={settings.reducedMotion}
      onConfirm={onConfirm} onReturn={() => pad.current?.focus()} onRestart={restart} onNext={onNext} />}
  </div>
}
