import { useEffect, useId, useRef } from 'react'

export default function StrokeCompletion({ letter, strokes, errors, confirmed, rewardXp, rewardError, reducedMotion, onConfirm, onReturn, onRestart, onNext }) {
  const dialog = useRef(null)
  const headingId = useId()

  useEffect(() => {
    const modal = dialog.current
    const instant = reducedMotion || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    const timer = window.setTimeout(() => { if (!modal.open) modal.showModal() }, instant ? 0 : 520)
    return () => window.clearTimeout(timer)
  }, [reducedMotion])

  function leave(action) {
    dialog.current.close()
    action()
  }

  return <dialog ref={dialog} className="stroke-completion" aria-labelledby={headingId} onClose={onReturn}>
    <p className="stroke-completion-badge">🎉 HOÀN THÀNH LUYỆN NÉT</p>
    <h2 id={headingId}>Xong một chữ Hangul!</h2>
    <p className="stroke-completion-subtitle">Chữ đã được ghi nhận vào hành trình học</p>
    <div className="stroke-completion-letter" lang="ko">{letter.text}</div>
    {(letter.sound || letter.word) && <p className="stroke-completion-example">
      {letter.sound && <strong lang="ko">{letter.sound}</strong>}
      {letter.word && <span lang="ko">{letter.word}</span>}
      {letter.word && letter.meaning && <span>{letter.meaning}</span>}
    </p>}
    <dl className="stroke-completion-stats">
      <div><dt>Nét hoàn thành</dt><dd>{strokes}</dd></div>
      <div><dt>Số lỗi</dt><dd>{errors}</dd></div>
    </dl>
    {confirmed && <div className="stroke-completion-reward" aria-live="polite"><span>✦ Kinh nghiệm nhận được</span><strong>+{Number.isFinite(rewardXp) ? rewardXp : 0} XP ⭐</strong></div>}
    {onConfirm && <div className="stroke-completion-confirm" aria-live="polite">
      {confirmed ? <span>✓ Đã xác nhận luyện viết{Number.isFinite(rewardXp) && ` · +${rewardXp} XP`}</span> :
        <button type="button" className="secondary" onClick={onConfirm}>Xác nhận đã luyện</button>}
      {rewardError && <span role="alert">{rewardError}</span>}
    </div>}
    <div className="hangul-actions stroke-completion-actions">
      <button type="button" className="secondary" onClick={() => dialog.current.close()}>← Quay lại</button>
      <button type="button" className={onNext ? 'secondary' : undefined} onClick={() => leave(onRestart)}>Viết lại</button>
      {onNext && <button type="button" onClick={() => leave(onNext)}>Chữ tiếp theo →</button>}
    </div>
  </dialog>
}
